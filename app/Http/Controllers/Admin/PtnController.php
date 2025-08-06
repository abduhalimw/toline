<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Ptn;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Illuminate\Routing\Controllers\Middleware;
use Illuminate\Routing\Controllers\HasMiddleware;

class PtnController extends Controller implements HasMiddleware
{
    public static function middleware()
    {
        return [
            new Middleware('permission:ptn-info-access', only: ['index']),
            new Middleware('permission:ptn-info-create', only: ['create', 'store']),
            new Middleware('permission:ptn-info-update', only: ['edit', 'update', 'show']),
            new Middleware('permission:ptn-info-delete', only: ['destroy', 'bulkAction']),
        ];
    }

    /**
     * Display a listing of PTNs with filters and search
     */
    public function index(Request $request)
    {
        $query = Ptn::query();

        // Search functionality
        if ($request->filled('search')) {
            $search = $request->search;
            $query->search($search);
        }

        // Type filter
        if ($request->filled('type')) {
            $query->ofType($request->type);
        }

        // Province filter
        if ($request->filled('province')) {
            $query->inProvince($request->province);
        }

        // Accreditation filter
        if ($request->filled('accreditation')) {
            $query->withAccreditation($request->accreditation);
        }

        // Status filter
        if ($request->filled('is_active')) {
            $query->where('is_active', $request->boolean('is_active'));
        }

        // Sorting
        $sortField = $request->get('sort', 'created_at');
        $sortOrder = $request->get('order', 'desc');

        // Validate sort field untuk security
        $allowedSortFields = [
            'name', 'short_name', 'province', 'type', 'accreditation',
            'established_year', 'student_count', 'ranking_national', 'created_at'
        ];

        if (in_array($sortField, $allowedSortFields)) {
            if ($sortField === 'ranking_national') {
                // Handle null rankings - put them at the end
                $query->orderByRaw("ranking_national IS NULL, ranking_national {$sortOrder}");
            } else {
                $query->orderBy($sortField, $sortOrder);
            }
        } else {
            $query->orderBy('created_at', 'desc');
        }

        // Pagination
        $ptns = $query->paginate(10)->withQueryString();

        // Transform data untuk frontend
        $ptns->getCollection()->transform(function ($ptn) {
            return [
                'id' => $ptn->id,
                'name' => $ptn->name,
                'short_name' => $ptn->short_name,
                'location' => $ptn->location,
                'province' => $ptn->province,
                'type' => $ptn->type,
                'type_label' => $ptn->type_label,
                'website' => $ptn->website,
                'logo_url' => $ptn->logo_url,
                'description' => $ptn->description,
                'accreditation' => $ptn->accreditation,
                'accreditation_label' => $ptn->accreditation_label,
                'accreditation_color' => $ptn->accreditation_color,
                'established_year' => $ptn->established_year,
                'age' => $ptn->age,
                'student_count' => $ptn->student_count,
                'formatted_student_count' => $ptn->formatted_student_count,
                'faculty_count' => $ptn->faculty_count,
                'ranking_national' => $ptn->ranking_national,
                'is_top_ranked' => $ptn->is_top_ranked,
                'is_active' => $ptn->is_active,
                'status_label' => $ptn->status_label,
                'status_color' => $ptn->status_color,
                'created_at' => $ptn->created_at->format('Y-m-d H:i:s'),
                'updated_at' => $ptn->updated_at->format('Y-m-d H:i:s'),
            ];
        });

        // Statistics for dashboard cards
        $statistics = [
            'total_ptns' => Ptn::count(),
            'active_ptns' => Ptn::where('is_active', true)->count(),
            'ptn_count' => Ptn::where('type', 'PTN')->count(),
            'pts_count' => Ptn::where('type', 'PTS')->count(),
            'top_ranked_count' => Ptn::whereNotNull('ranking_national')->where('ranking_national', '<=', 50)->count(),
        ];

        // Filter options
        $provinces = Ptn::distinct('province')->whereNotNull('province')->pluck('province')->sort()->values();
        $accreditations = Ptn::distinct('accreditation')->whereNotNull('accreditation')->pluck('accreditation')->sort()->values();

        return Inertia::render('admin/ptns/index', [
            'ptns' => $ptns,
            'statistics' => $statistics,
            'provinces' => $provinces,
            'accreditations' => $accreditations,
            'types' => Ptn::getTypes(),
            'filters' => $request->only(['search', 'type', 'province', 'accreditation', 'is_active', 'sort', 'order']),
        ]);
    }

    /**
     * Show the form for creating a new PTN
     */
    public function create()
    {
        return Inertia::render('admin/ptns/create', [
            'types' => Ptn::getTypes(),
            'provinces' => Ptn::getProvinces(),
            'accreditations' => Ptn::getAccreditations(),
        ]);
    }

    /**
     * Store a newly created PTN
     */
    public function store(Request $request)
    {
        Log::info('PTN creation attempt', ['request_data' => $request->except(['description'])]);

        try {
            $validated = $request->validate([
                'name' => 'required|string|max:255|unique:ptns,name',
                'short_name' => 'nullable|string|max:50',
                'location' => 'required|string|max:255',
                'province' => 'required|string|max:100',
                'type' => 'required|in:PTN,PTS',
                'website' => 'nullable|url|max:500',
                'logo_url' => 'nullable|url|max:500',
                'description' => 'nullable|string|max:10000',
                'accreditation' => 'nullable|in:A,B,C,Baik,Baik Sekali,Unggul',
                'established_year' => 'nullable|integer|min:1900|max:' . now()->year,
                'student_count' => 'nullable|integer|min:0',
                'faculty_count' => 'nullable|integer|min:0',
                'ranking_national' => 'nullable|integer|min:1|unique:ptns,ranking_national',
                'is_active' => 'boolean',
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            Log::error('Validation failed during PTN creation', ['errors' => $e->errors()]);

            return response()->json([
                'success' => false,
                'message' => 'Data tidak valid',
                'errors' => $e->errors()
            ], 422);
        }

        DB::beginTransaction();
        try {
            $ptn = Ptn::create($validated);

            DB::commit();

            Log::info('PTN created successfully', [
                'ptn_id' => $ptn->id,
                'name' => $ptn->name,
                'created_by' => auth()->user()->id
            ]);

            return response()->json([
                'success' => true,
                'message' => 'PTN berhasil dibuat!',
                'data' => $ptn,
                'redirect' => $request->has('save_and_new') ? null : route('admin.ptns.index')
            ], 201);

        } catch (\Exception $e) {
            DB::rollback();
            Log::error('PTN creation failed', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Gagal membuat PTN: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Display the specified PTN with detailed information
     */
    public function show(Ptn $ptn)
    {
        return Inertia::render('admin/ptns/show', [
            'ptn' => [
                'id' => $ptn->id,
                'name' => $ptn->name,
                'short_name' => $ptn->short_name,
                'location' => $ptn->location,
                'province' => $ptn->province,
                'type' => $ptn->type,
                'type_label' => $ptn->type_label,
                'website' => $ptn->website,
                'logo_url' => $ptn->logo_url,
                'description' => $ptn->description,
                'accreditation' => $ptn->accreditation,
                'accreditation_label' => $ptn->accreditation_label,
                'accreditation_color' => $ptn->accreditation_color,
                'established_year' => $ptn->established_year,
                'age' => $ptn->age,
                'student_count' => $ptn->student_count,
                'formatted_student_count' => $ptn->formatted_student_count,
                'faculty_count' => $ptn->faculty_count,
                'ranking_national' => $ptn->ranking_national,
                'is_top_ranked' => $ptn->is_top_ranked,
                'is_active' => $ptn->is_active,
                'status_label' => $ptn->status_label,
                'status_color' => $ptn->status_color,
                'created_at' => $ptn->created_at->format('Y-m-d H:i:s'),
                'updated_at' => $ptn->updated_at->format('Y-m-d H:i:s'),
            ],
        ]);
    }

    /**
     * Show the form for editing the specified PTN
     */
    public function edit(Ptn $ptn)
    {
        return Inertia::render('admin/ptns/edit', [
            'ptn' => [
                'id' => $ptn->id,
                'name' => $ptn->name,
                'short_name' => $ptn->short_name,
                'location' => $ptn->location,
                'province' => $ptn->province,
                'type' => $ptn->type,
                'website' => $ptn->website,
                'logo_url' => $ptn->logo_url,
                'description' => $ptn->description,
                'accreditation' => $ptn->accreditation,
                'established_year' => $ptn->established_year,
                'student_count' => $ptn->student_count,
                'faculty_count' => $ptn->faculty_count,
                'ranking_national' => $ptn->ranking_national,
                'is_active' => $ptn->is_active,
            ],
            'types' => Ptn::getTypes(),
            'provinces' => Ptn::getProvinces(),
            'accreditations' => Ptn::getAccreditations(),
        ]);
    }

    /**
     * Update the specified PTN
     */
    public function update(Request $request, Ptn $ptn)
    {
        Log::info('PTN update attempt', [
            'ptn_id' => $ptn->id,
            'request_data' => $request->except(['description']),
        ]);

        try {
            $validated = $request->validate([
                'name' => ['required', 'string', 'max:255', Rule::unique('ptns')->ignore($ptn->id)],
                'short_name' => 'nullable|string|max:50',
                'location' => 'required|string|max:255',
                'province' => 'required|string|max:100',
                'type' => 'required|in:PTN,PTS',
                'website' => 'nullable|url|max:500',
                'logo_url' => 'nullable|url|max:500',
                'description' => 'nullable|string|max:10000',
                'accreditation' => 'nullable|in:A,B,C,Baik,Baik Sekali,Unggul',
                'established_year' => 'nullable|integer|min:1900|max:' . now()->year,
                'student_count' => 'nullable|integer|min:0',
                'faculty_count' => 'nullable|integer|min:0',
                'ranking_national' => ['nullable', 'integer', 'min:1', Rule::unique('ptns')->ignore($ptn->id)],
                'is_active' => 'boolean',
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            Log::error('Validation failed during PTN update', [
                'ptn_id' => $ptn->id,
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
            $ptn->update($validated);

            DB::commit();

            Log::info('PTN updated successfully', [
                'ptn_id' => $ptn->id,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'PTN berhasil diperbarui!',
                'data' => $ptn->fresh(),
                'redirect' => $request->has('update_and_stay') ? null : route('admin.ptns.index')
            ]);

        } catch (\Exception $e) {
            DB::rollback();
            Log::error('PTN update failed', [
                'ptn_id' => $ptn->id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Gagal memperbarui PTN: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Remove the specified PTN
     */
    public function destroy(Ptn $ptn)
    {
        try {
            $ptn->delete();

            Log::info('PTN deleted successfully', [
                'ptn_id' => $ptn->id,
                'name' => $ptn->name,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'PTN berhasil dihapus!',
                'redirect' => route('admin.ptns.index')
            ]);

        } catch (\Exception $e) {
            Log::error('PTN deletion failed', [
                'ptn_id' => $ptn->id,
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Gagal menghapus PTN: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Bulk actions for multiple PTNs
     */
    public function bulkAction(Request $request)
    {
        $request->validate([
            'action' => 'required|in:delete,activate,deactivate',
            'ptn_ids' => 'required|array|min:1',
            'ptn_ids.*' => 'exists:ptns,id',
        ]);

        $ptnIds = $request->ptn_ids;
        $action = $request->action;

        DB::beginTransaction();
        try {
            $ptns = Ptn::whereIn('id', $ptnIds);

            switch ($action) {
                case 'delete':
                    $ptns->delete();
                    $message = 'PTN berhasil dihapus!';
                    break;

                case 'activate':
                    $ptns->update(['is_active' => true]);
                    $message = 'PTN berhasil diaktifkan!';
                    break;

                case 'deactivate':
                    $ptns->update(['is_active' => false]);
                    $message = 'PTN berhasil dinonaktifkan!';
                    break;
            }

            DB::commit();

            Log::info('Bulk action completed', [
                'action' => $action,
                'ptn_count' => count($ptnIds),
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
     * Export PTNs data
     */
    public function export(Request $request)
    {
        $query = Ptn::query();

        // Apply same filters as index
        if ($request->filled('search')) {
            $search = $request->search;
            $query->search($search);
        }

        if ($request->filled('type')) {
            $query->ofType($request->type);
        }

        if ($request->filled('province')) {
            $query->inProvince($request->province);
        }

        if ($request->filled('accreditation')) {
            $query->withAccreditation($request->accreditation);
        }

        $ptns = $query->get([
            'id', 'name', 'short_name', 'location', 'province', 'type',
            'accreditation', 'established_year', 'student_count', 'faculty_count',
            'ranking_national', 'is_active', 'created_at'
        ]);

        return response()->json([
            'success' => true,
            'data' => $ptns,
            'filename' => 'ptns_export_' . now()->format('Y-m-d_H-i-s') . '.json'
        ]);
    }
}
