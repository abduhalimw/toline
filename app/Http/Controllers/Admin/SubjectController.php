<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Subject;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Illuminate\Routing\Controllers\Middleware;
use Illuminate\Routing\Controllers\HasMiddleware;

class SubjectController extends Controller implements HasMiddleware
{
    public static function middleware()
    {
        return [
            new Middleware('permission:subjects-access', only: ['index']),
            new Middleware('permission:subjects-create', only: ['create', 'store']),
            new Middleware('permission:subjects-update', only: ['edit', 'update', 'show']),
            new Middleware('permission:subjects-delete', only: ['destroy', 'bulkAction']),
        ];
    }

    /**
     * Display a listing of subjects with filters and search
     */
    public function index(Request $request)
    {
        $query = Subject::query()->with(['creator:id,name']);

        // Search functionality
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'LIKE', "%{$search}%")
                  ->orWhere('code', 'LIKE', "%{$search}%")
                  ->orWhere('description', 'LIKE', "%{$search}%");
            });
        }

        // Status filter
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        // Sorting
        $sortField = $request->get('sort', 'name');
        $sortOrder = $request->get('order', 'asc');

        // Validate sort field untuk security
        $allowedSortFields = ['name', 'code', 'status', 'created_at'];
        if (in_array($sortField, $allowedSortFields)) {
            $query->orderBy($sortField, $sortOrder);
        } else {
            $query->orderBy('name', 'asc');
        }

        // Pagination
        $subjects = $query->paginate(10)->withQueryString();

        // Add computed attributes
        $subjects->getCollection()->transform(function ($subject) {
            return $subject;
        });

        // Statistics for dashboard cards
        $statistics = [
            'total_subjects' => Subject::count(),
            'active_subjects' => Subject::where('status', 'active')->count(),
            'inactive_subjects' => Subject::where('status', 'inactive')->count(),
        ];

        // Available statuses for filter dropdown
        $statuses = [
            ['value' => 'active', 'label' => 'Aktif'],
            ['value' => 'inactive', 'label' => 'Tidak Aktif'],
        ];

        return Inertia::render('admin/subjects/index', [
            'subjects' => $subjects,
            'statistics' => $statistics,
            'statuses' => $statuses,
            'filters' => $request->only(['search', 'status', 'sort', 'order']),
        ]);
    }

    /**
     * Show the form for creating a new subject
     */
    public function create()
    {

        $statuses = [
            ['value' => 'active', 'label' => 'Aktif'],
            ['value' => 'inactive', 'label' => 'Tidak Aktif'],
        ];


        return Inertia::render('admin/subjects/create', [
            'statuses' => $statuses,
        ]);
    }

    /**
     * Store a newly created subject
     */
    public function store(Request $request)
    {
        Log::info('Subject creation attempt', ['request_data' => $request->all()]);

        try {
            $request->validate([
                'name' => 'required|string|max:255',
                'code' => 'required|string|max:10|unique:subjects,code',
                'description' => 'nullable|string',
                'status' => 'required|in:active,inactive',
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            Log::error('Validation failed during subject creation', ['errors' => $e->errors()]);
            return response()->json([
                'success' => false,
                'message' => 'Validasi gagal',
                'errors' => $e->errors()
            ], 422);
        }

        DB::beginTransaction();
        try {
            $subject = Subject::create([
                'name' => $request->name,
                'code' => strtoupper($request->code),
                'description' => $request->description,
                'status' => $request->status,
                'created_by' => $request->user()->id,
            ]);

            DB::commit();

            Log::info('Subject created successfully', ['subject_id' => $subject->id, 'name' => $subject->name]);

            return response()->json([
                'success' => true,
                'message' => 'Mata pelajaran berhasil dibuat!',
                'data' => $subject
            ]);
        } catch (\Exception $e) {
            DB::rollback();
            Log::error('Subject creation failed', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Gagal membuat mata pelajaran: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Display the specified subject
     */
    public function show(Subject $subject)
    {
        $subject = Subject::with(['creator:id,name'])->find($subject->id);

        return Inertia::render('admin/subjects/show', [
            'subject' => $subject,
        ]);
    }

    /**
     * Show the form for editing the specified subject
     */
    public function edit(Subject $subject)
    {


        $statuses = [
            ['value' => 'active', 'label' => 'Aktif'],
            ['value' => 'inactive', 'label' => 'Tidak Aktif'],
        ];

        return Inertia::render('admin/subjects/edit', [
            'subject' => $subject,
            'statuses' => $statuses,
        ]);
    }

    /**
     * Update the specified subject
     */
    public function update(Request $request, Subject $subject)
    {
        Log::info('Subject update attempt', [
            'subject_id' => $subject->id,
            'request_data' => $request->all(),
        ]);

        try {
            $request->validate([
                'name' => 'required|string|max:255',
                'code' => ['required', 'string', 'max:10', Rule::unique('subjects')->ignore($subject->id)],
                'description' => 'nullable|string',
                'status' => 'required|in:active,inactive',
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            Log::error('Validation failed during subject update', [
                'subject_id' => $subject->id,
                'errors' => $e->errors(),
            ]);
            return response()->json([
                'success' => false,
                'message' => 'Validasi gagal',
                'errors' => $e->errors()
            ], 422);
        }

        DB::beginTransaction();
        try {
            $subject->update([
                'name' => $request->name,
                'code' => strtoupper($request->code),
                'description' => $request->description,
                'status' => $request->status,
            ]);

            DB::commit();

            Log::info('Subject updated successfully', ['subject_id' => $subject->id]);

            return response()->json([
                'success' => true,
                'message' => 'Mata pelajaran berhasil diperbarui!',
                'data' => $subject
            ]);
        } catch (\Exception $e) {
            DB::rollback();
            Log::error('Subject update failed', [
                'subject_id' => $subject->id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Gagal memperbarui mata pelajaran: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Remove the specified subject
     */
    public function destroy(Subject $subject)
    {
        // Check if subject has question banks
        $questionBanksCount = 0; // Will be implemented when QuestionBank model exists

        if ($questionBanksCount > 0) {
            return response()->json([
                'success' => false,
                'message' => 'Tidak dapat menghapus mata pelajaran yang masih memiliki bank soal!'
            ], 422);
        }

        try {
            $subject->delete();

            Log::info('Subject deleted successfully', ['subject_id' => $subject->id]);

            return response()->json([
                'success' => true,
                'message' => 'Mata pelajaran berhasil dihapus!'
            ]);
        } catch (\Exception $e) {
            Log::error('Subject deletion failed', [
                'subject_id' => $subject->id,
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Gagal menghapus mata pelajaran: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Bulk actions for multiple subjects
     */
    public function bulkAction(Request $request)
    {
        $request->validate([
            'action' => 'required|in:delete,activate,deactivate',
            'subject_ids' => 'required|array|min:1',
            'subject_ids.*' => 'exists:subjects,id',
        ]);

        $subjectIds = $request->subject_ids;
        $action = $request->action;

        DB::beginTransaction();
        try {
            switch ($action) {
                case 'delete':
                    // Check if any subject has question banks
                    // This will be implemented when QuestionBank model exists
                    Subject::whereIn('id', $subjectIds)->delete();
                    $message = 'Mata pelajaran berhasil dihapus!';
                    break;
                case 'activate':
                    Subject::whereIn('id', $subjectIds)->update(['status' => 'active']);
                    $message = 'Mata pelajaran berhasil diaktifkan!';
                    break;
                case 'deactivate':
                    Subject::whereIn('id', $subjectIds)->update(['status' => 'inactive']);
                    $message = 'Mata pelajaran berhasil dinonaktifkan!';
                    break;
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => $message
            ]);
        } catch (\Exception $e) {
            DB::rollback();
            Log::error('Subject bulk action failed', [
                'action' => $action,
                'subject_ids' => $subjectIds,
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Gagal melakukan bulk action: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Export subjects data
     */
    public function export(Request $request)
    {
        $query = Subject::with(['creator:id,name']);

        // Apply same filters as index
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'LIKE', "%{$search}%")
                  ->orWhere('code', 'LIKE', "%{$search}%")
                  ->orWhere('description', 'LIKE', "%{$search}%");
            });
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }


        $subjects = $query->get(['id', 'name', 'code', 'status', 'created_at']);

        return response()->json([
            'success' => true,
            'data' => $subjects,
            'filename' => 'subjects_export_' . now()->format('Y-m-d_H-i-s') . '.json'
        ]);
    }
}
