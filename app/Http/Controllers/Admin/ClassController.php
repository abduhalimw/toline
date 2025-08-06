<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Classes;
use App\Models\ClassMember;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Illuminate\Routing\Controllers\Middleware;
use Illuminate\Routing\Controllers\HasMiddleware;

class ClassController extends Controller implements HasMiddleware
{
    public static function middleware()
    {
        return [
            new Middleware('permission:classes-access', only: ['index']),
            new Middleware('permission:classes-create', only: ['create', 'store']),
            new Middleware('permission:classes-update', only: ['edit', 'update', 'show', 'addMember', 'removeMember', 'updateMemberStatus']),
            new Middleware('permission:classes-delete', only: ['destroy', 'bulkAction']),
        ];
    }

    /**
     * Display a listing of classes with filters and search
     */
    public function index(Request $request)
    {
        $query = Classes::with(['creator:id,name'])
                        ->withCount(['activeMembers']);

        // Search functionality
        if ($request->filled('search')) {
            $search = $request->search;
            $query->search($search);
        }

        // Status filter
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        // Capacity filter
        if ($request->filled('capacity_filter')) {
            $filter = $request->capacity_filter;
            switch ($filter) {
                case 'full':
                    $query->whereRaw('current_students >= max_students');
                    break;
                case 'available':
                    $query->whereRaw('current_students < max_students');
                    break;
                case 'empty':
                    $query->where('current_students', 0);
                    break;
            }
        }

        // Sorting
        $sortField = $request->get('sort', 'created_at');
        $sortOrder = $request->get('order', 'desc');

        // Validate sort field untuk security
        $allowedSortFields = [
            'name', 'code', 'status', 'max_students', 'current_students', 'created_at', 'updated_at'
        ];

        if (in_array($sortField, $allowedSortFields)) {
            $query->orderBy($sortField, $sortOrder);
        } else {
            $query->orderBy('created_at', 'desc');
        }

        // Pagination
        $classes = $query->paginate(10)->withQueryString();

        // Transform data untuk frontend dengan null checks
        $classes->getCollection()->transform(function ($class) {
            return [
                'id' => $class->id,
                'name' => $class->name ?? '',
                'code' => $class->code ?? '',
                'description' => $class->description ?? '',
                'max_students' => $class->max_students ?? 0,
                'current_students' => $class->current_students ?? 0,
                'available_slots' => $class->available_slots ?? 0,
                'occupancy_percentage' => $class->occupancy_percentage ?? 0,
                'status' => $class->status ?? 'inactive',
                'status_label' => $class->status_label ?? 'Tidak Aktif',
                'status_color' => $class->status_color ?? 'secondary',
                'is_full' => $class->isFull(),
                'creator' => $class->creator ? [
                    'id' => $class->creator->id,
                    'name' => $class->creator->name,
                ] : null,
                'active_members_count' => $class->active_members_count ?? 0,
                'created_at' => $class->created_at ? $class->created_at->format('Y-m-d H:i:s') : '',
                'updated_at' => $class->updated_at ? $class->updated_at->format('Y-m-d H:i:s') : '',
            ];
        });

        // Statistics for dashboard cards dengan default values
        $statistics = [
            'total_classes' => Classes::count() ?? 0,
            'active_classes' => Classes::where('status', 'active')->count() ?? 0,
            'total_students' => ClassMember::where('status', 'active')->count() ?? 0,
            'full_classes' => Classes::whereRaw('current_students >= max_students')->count() ?? 0,
            'empty_classes' => Classes::where('current_students', 0)->count() ?? 0,
            'average_occupancy' => Classes::where('max_students', '>', 0)->avg(DB::raw('(current_students / max_students) * 100')) ?? 0,
        ];

        // Ensure links are properly formatted
        $links = $classes->linkCollection()->toArray();
        if (empty($links)) {
            $links = [];
        }

        return Inertia::render('admin/classes/index', [
            'classes' => [
                'data' => $classes->items() ?? [],
                'links' => $links,
                'meta' => [
                    'current_page' => $classes->currentPage() ?? 1,
                    'from' => $classes->firstItem() ?? 0,
                    'last_page' => $classes->lastPage() ?? 1,
                    'per_page' => $classes->perPage() ?? 10,
                    'to' => $classes->lastItem() ?? 0,
                    'total' => $classes->total() ?? 0,
                ]
            ],
            'statistics' => $statistics,
            'statuses' => Classes::getStatuses() ?? [],
            'filters' => $request->only(['search', 'status', 'capacity_filter', 'sort', 'order']) ?? [],
        ]);
    }

    /**
     * Show the form for creating a new class
     */
    public function create()
    {
        return Inertia::render('admin/classes/create', [
            'statuses' => Classes::getStatuses(),
        ]);
    }

    /**
     * Store a newly created class
     */
    public function store(Request $request)
    {
        Log::info('Class creation attempt', ['request_data' => $request->except(['description'])]);

        try {
            $validated = $request->validate([
                'name' => 'required|string|max:255',
                'code' => 'nullable|string|max:50|unique:classes,code',
                'description' => 'nullable|string|max:5000',
                'max_students' => 'required|integer|min:1|max:1000',
                'status' => 'required|in:active,inactive,archived',
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            Log::error('Validation failed during class creation', ['errors' => $e->errors()]);

            return response()->json([
                'success' => false,
                'message' => 'Data tidak valid',
                'errors' => $e->errors()
            ], 422);
        }

        DB::beginTransaction();
        try {
            $class = Classes::create([
                'name' => $validated['name'],
                'code' => $validated['code'] ?: Classes::generateUniqueCode(),
                'description' => $validated['description'],
                'max_students' => $validated['max_students'],
                'current_students' => 0,
                'status' => $validated['status'],
                'created_by' => $request->user()->id,
            ]);

            DB::commit();

            Log::info('Class created successfully', [
                'class_id' => $class->id,
                'name' => $class->name,
                'created_by' => $request->user()->id
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Kelas berhasil dibuat!',
                'data' => $class,
                'redirect' => $request->has('save_and_new') ? null : '/admin/classes'
            ], 201);

        } catch (\Exception $e) {
            DB::rollback();
            Log::error('Class creation failed', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Gagal membuat kelas: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Display the specified class with detailed information
     */
    public function show(Classes $class)
    {
        // Load relationships
        $class->load([
            'creator:id,name,email',
            'members' => function ($query) {
                $query->with('user:id,name,email,status')
                      ->with('assignedBy:id,name')
                      ->latest();
            }
        ]);

        // Get class statistics
        $classStats = [
            'total_members' => $class->members()->count(),
            'active_members' => $class->activeMembers()->count(),
            'inactive_members' => $class->members()->where('status', 'inactive')->count(),
            'removed_members' => $class->members()->where('status', 'removed')->count(),
            'occupancy_rate' => $class->occupancy_percentage,
            'available_slots' => $class->available_slots,
        ];

        // Get recent activities (last 10 member additions/changes)
        $recentActivities = $class->members()
                                  ->with(['user:id,name', 'assignedBy:id,name'])
                                  ->latest('created_at')
                                  ->limit(10)
                                  ->get();

        return Inertia::render('admin/classes/show', [
            'class' => [
                'id' => $class->id,
                'name' => $class->name,
                'code' => $class->code,
                'description' => $class->description,
                'max_students' => $class->max_students,
                'current_students' => $class->current_students,
                'available_slots' => $class->available_slots,
                'occupancy_percentage' => $class->occupancy_percentage,
                'status' => $class->status,
                'status_label' => $class->status_label,
                'status_color' => $class->status_color,
                'is_full' => $class->isFull(),
                'creator' => $class->creator,
                'members' => $class->members,
                'created_at' => $class->created_at->format('Y-m-d H:i:s'),
                'updated_at' => $class->updated_at->format('Y-m-d H:i:s'),
            ],
            'statistics' => $classStats,
            'recentActivities' => $recentActivities,
            'availableUsers' => User::whereNotIn('id', $class->users()->pluck('users.id'))
                                   ->where('status', 'active')
                                   ->select('id', 'name', 'email')
                                   ->get(),
        ]);
    }

    /**
     * Show the form for editing the specified class
     */
    public function edit(Classes $class)
    {
        return Inertia::render('admin/classes/edit', [
            'class' => [
                'id' => $class->id,
                'name' => $class->name,
                'code' => $class->code,
                'description' => $class->description,
                'max_students' => $class->max_students,
                'status' => $class->status,
            ],
            'statuses' => Classes::getStatuses(),
        ]);
    }

    /**
     * Update the specified class
     */
    public function update(Request $request, Classes $class)
    {
        Log::info('Class update attempt', [
            'class_id' => $class->id,
            'request_data' => $request->except(['description']),
        ]);

        try {
            $validated = $request->validate([
                'name' => 'required|string|max:255',
                'code' => [
                    'nullable',
                    'string',
                    'max:50',
                    Rule::unique('classes', 'code')->ignore($class->id)
                ],
                'description' => 'nullable|string|max:5000',
                'max_students' => 'required|integer|min:1|max:1000',
                'status' => 'required|in:active,inactive,archived',
            ]);

            // Validate max_students tidak lebih kecil dari current_students
            if ($validated['max_students'] < $class->current_students) {
                return response()->json([
                    'success' => false,
                    'message' => 'Kapasitas maksimal tidak boleh lebih kecil dari jumlah siswa saat ini (' . $class->current_students . ')',
                    'errors' => [
                        'max_students' => ['Kapasitas maksimal tidak boleh lebih kecil dari jumlah siswa saat ini']
                    ]
                ], 422);
            }

        } catch (\Illuminate\Validation\ValidationException $e) {
            Log::error('Validation failed during class update', [
                'class_id' => $class->id,
                'errors' => $e->errors(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Data tidak valid',
                'errors' => $e->errors()
            ], 422);
        }

        DB::beginTransaction();
        try {
            $class->update([
                'name' => $validated['name'],
                'code' => $validated['code'] ?: $class->code,
                'description' => $validated['description'],
                'max_students' => $validated['max_students'],
                'status' => $validated['status'],
            ]);

            DB::commit();

            Log::info('Class updated successfully', [
                'class_id' => $class->id,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Kelas berhasil diperbarui!',
                'data' => $class->fresh(),
                'redirect' => $request->has('update_and_stay') ? null : '/admin/classes'
            ]);

        } catch (\Exception $e) {
            DB::rollback();
            Log::error('Class update failed', [
                'class_id' => $class->id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Gagal memperbarui kelas: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Remove the specified class
     */
    public function destroy(Classes $class)
    {
        try {
            // Check if class has active members
            if ($class->activeMembers()->count() > 0) {
                return response()->json([
                    'success' => false,
                    'message' => 'Tidak dapat menghapus kelas yang masih memiliki anggota aktif. Silakan pindahkan atau hapus semua anggota terlebih dahulu.'
                ], 400);
            }

            $class->delete();

            Log::info('Class deleted successfully', [
                'class_id' => $class->id,
                'name' => $class->name,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Kelas berhasil dihapus!',
                'redirect' => '/admin/classes'
            ]);

        } catch (\Exception $e) {
            Log::error('Class deletion failed', [
                'class_id' => $class->id,
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Gagal menghapus kelas: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Add member to class
     */
    public function addMember(Request $request, Classes $class)
    {
        $request->validate([
            'user_ids' => 'required|array|min:1',
            'user_ids.*' => 'exists:users,id',
        ]);

        DB::beginTransaction();
        try {
            $addedCount = 0;
            $errors = [];

            foreach ($request->user_ids as $userId) {
                // Check if user is already a member
                if ($class->members()->where('user_id', $userId)->exists()) {
                    $user = User::find($userId);
                    $errors[] = "User {$user->name} sudah menjadi anggota kelas ini";
                    continue;
                }

                // Check if class is full
                if ($class->isFull()) {
                    $errors[] = "Kelas sudah penuh";
                    break;
                }

                ClassMember::create([
                    'class_id' => $class->id,
                    'user_id' => $userId,
                    'joined_at' => now(),
                    'status' => 'active',
                    'assigned_by' => $request->user()->id,
                ]);

                $addedCount++;
            }

            DB::commit();

            $message = $addedCount > 0 ? "{$addedCount} anggota berhasil ditambahkan ke kelas" : "Tidak ada anggota yang ditambahkan";
            if (!empty($errors)) {
                $message .= ". Peringatan: " . implode(', ', $errors);
            }

            Log::info('Members added to class', [
                'class_id' => $class->id,
                'added_count' => $addedCount,
                'errors' => $errors,
            ]);

            return response()->json([
                'success' => true,
                'message' => $message,
                'added_count' => $addedCount,
                'errors' => $errors,
            ]);

        } catch (\Exception $e) {
            DB::rollback();
            Log::error('Failed to add members to class', [
                'class_id' => $class->id,
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Gagal menambahkan anggota: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Remove member from class
     */
    public function removeMember(Classes $class, ClassMember $member)
    {
        try {
            if ($member->class_id !== $class->id) {
                return response()->json([
                    'success' => false,
                    'message' => 'Anggota tidak ditemukan di kelas ini'
                ], 404);
            }

            $member->delete();

            Log::info('Member removed from class', [
                'class_id' => $class->id,
                'member_id' => $member->id,
                'user_id' => $member->user_id,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Anggota berhasil dihapus dari kelas!'
            ]);

        } catch (\Exception $e) {
            Log::error('Failed to remove member from class', [
                'class_id' => $class->id,
                'member_id' => $member->id,
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Gagal menghapus anggota: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update member status
     */
    public function updateMemberStatus(Request $request, Classes $class, ClassMember $member)
    {
        $request->validate([
            'status' => 'required|in:active,inactive,removed'
        ]);

        try {
            if ($member->class_id !== $class->id) {
                return response()->json([
                    'success' => false,
                    'message' => 'Anggota tidak ditemukan di kelas ini'
                ], 404);
            }

            $member->update([
                'status' => $request->status
            ]);

            Log::info('Member status updated', [
                'class_id' => $class->id,
                'member_id' => $member->id,
                'new_status' => $request->status,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Status anggota berhasil diperbarui!'
            ]);

        } catch (\Exception $e) {
            Log::error('Failed to update member status', [
                'class_id' => $class->id,
                'member_id' => $member->id,
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Gagal memperbarui status anggota: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Bulk actions for multiple classes
     */
    public function bulkAction(Request $request)
    {
        $request->validate([
            'action' => 'required|in:delete,archive,activate,deactivate',
            'class_ids' => 'required|array|min:1',
            'class_ids.*' => 'exists:classes,id',
        ]);

        $classIds = $request->class_ids;
        $action = $request->action;

        DB::beginTransaction();
        try {
            $classes = Classes::whereIn('id', $classIds);

            switch ($action) {
                case 'delete':
                    // Check if any class has active members
                    $classesWithMembers = Classes::whereIn('id', $classIds)
                                                ->whereHas('activeMembers')
                                                ->count();

                    if ($classesWithMembers > 0) {
                        return response()->json([
                            'success' => false,
                            'message' => 'Tidak dapat menghapus kelas yang masih memiliki anggota aktif.'
                        ], 400);
                    }

                    $classes->delete();
                    $message = 'Kelas berhasil dihapus!';
                    break;

                case 'archive':
                    $classes->update(['status' => 'archived']);
                    $message = 'Kelas berhasil diarsipkan!';
                    break;

                case 'activate':
                    $classes->update(['status' => 'active']);
                    $message = 'Kelas berhasil diaktifkan!';
                    break;

                case 'deactivate':
                    $classes->update(['status' => 'inactive']);
                    $message = 'Kelas berhasil dinonaktifkan!';
                    break;
            }

            DB::commit();

            Log::info('Bulk action completed', [
                'action' => $action,
                'class_count' => count($classIds),
            ]);

            return response()->json([
                'success' => true,
                'message' => $message
            ]);

        } catch (\Exception $e) {
            DB::rollback();
            Log::error('Bulk action failed', [
                'action' => $action,
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Gagal melakukan bulk action: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Export classes data
     */
    public function export(Request $request)
    {
        $query = Classes::with(['creator:id,name']);

        // Apply same filters as index
        if ($request->filled('search')) {
            $search = $request->search;
            $query->search($search);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        $classes = $query->get(['id', 'name', 'code', 'max_students', 'current_students', 'status', 'created_at']);

        return response()->json([
            'success' => true,
            'data' => $classes,
            'filename' => 'classes_export_' . now()->format('Y-m-d_H-i-s') . '.json'
        ]);
    }
}
