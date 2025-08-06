<?php

namespace App\Http\Controllers\Premium;

use App\Http\Controllers\Controller;
use App\Models\Ptn;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PtnController extends Controller
{
    /**
     * Display a listing of PTNs for premium users
     */
    public function index(Request $request)
    {
        $query = Ptn::active();

        // Search functionality
        if ($request->filled('search')) {
            $query->search($request->search);
        }

        // Type filter (PTN/PTS)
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

        // Ranking filter (top 50)
        if ($request->boolean('top_ranked')) {
            $query->where('ranking_national', '<=', 50);
        }

        // Sorting
        $sortField = $request->get('sort', 'ranking_national');
        $sortOrder = $request->get('order', 'asc');

        $allowedSortFields = [
            'name', 'ranking_national', 'student_count', 
            'established_year', 'accreditation', 'province'
        ];

        if (in_array($sortField, $allowedSortFields)) {
            if ($sortField === 'ranking_national') {
                $query->whereNotNull('ranking_national')->orderBy($sortField, $sortOrder);
            } else {
                $query->orderBy($sortField, $sortOrder);
            }
        } else {
            $query->byRanking('asc');
        }

        // Pagination
        $ptns = $query->paginate(12)->withQueryString();

        // Transform data for frontend
        $ptns->getCollection()->transform(function ($ptn) {
            return [
                'id' => $ptn->id,
                'name' => $ptn->name,
                'short_name' => $ptn->short_name,
                'location' => $ptn->location,
                'province' => $ptn->province,
                'type' => $ptn->type,
                'type_label' => $ptn->type_label,
                'logo_url' => $ptn->logo_url,
                'description' => $ptn->description ? substr($ptn->description, 0, 150) . '...' : null,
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
                'website' => $ptn->website,
            ];
        });

        // Statistics for dashboard
        $statistics = [
            'total_ptns' => Ptn::active()->count(),
            'top_ranked_ptns' => Ptn::active()->where('ranking_national', '<=', 50)->count(),
            'total_students' => Ptn::active()->sum('student_count'),
            'total_faculties' => Ptn::active()->sum('faculty_count'),
            'average_age' => Ptn::active()->whereNotNull('established_year')
                           ->selectRaw('AVG(? - established_year) as avg_age', [now()->year])
                           ->value('avg_age'),
        ];

        // Filter options
        $filterOptions = [
            'types' => Ptn::getTypes(),
            'provinces' => Ptn::getProvinces(),
            'accreditations' => Ptn::getAccreditations(),
        ];

        return Inertia::render('premium/ptns/index', [
            'ptns' => $ptns,
            'statistics' => $statistics,
            'filterOptions' => $filterOptions,
            'filters' => $request->only(['search', 'type', 'province', 'accreditation', 'top_ranked', 'sort', 'order']),
        ]);
    }

    /**
     * Display the specified PTN for premium users
     */
    public function show(Ptn $ptn)
    {
        // Get similar PTNs (same province or similar ranking)
        $similarPtns = Ptn::active()
            ->where('id', '!=', $ptn->id)
            ->where(function ($query) use ($ptn) {
                $query->where('province', $ptn->province)
                      ->orWhereBetween('ranking_national', [
                          max(1, $ptn->ranking_national - 10),
                          $ptn->ranking_national + 10
                      ]);
            })
            ->limit(6)
            ->get()
            ->map(function ($similarPtn) {
                return [
                    'id' => $similarPtn->id,
                    'name' => $similarPtn->name,
                    'short_name' => $similarPtn->short_name,
                    'location' => $similarPtn->location,
                    'province' => $similarPtn->province,
                    'type_label' => $similarPtn->type_label,
                    'logo_url' => $similarPtn->logo_url,
                    'ranking_national' => $similarPtn->ranking_national,
                    'accreditation' => $similarPtn->accreditation,
                    'accreditation_color' => $similarPtn->accreditation_color,
                ];
            });

        // PTN comparison data (for premium insights)
        $comparisonData = [
            'ranking_percentile' => $ptn->ranking_national ? 
                round((1 - ($ptn->ranking_national / Ptn::active()->whereNotNull('ranking_national')->count())) * 100, 1) : null,
            'student_count_percentile' => $ptn->student_count ?
                round((Ptn::active()->where('student_count', '<', $ptn->student_count)->count() / 
                       Ptn::active()->whereNotNull('student_count')->count()) * 100, 1) : null,
            'province_ranking' => Ptn::active()
                ->inProvince($ptn->province)
                ->whereNotNull('ranking_national')
                ->where('ranking_national', '<', $ptn->ranking_national)
                ->count() + 1,
            'total_in_province' => Ptn::active()->inProvince($ptn->province)->count(),
        ];

        return Inertia::render('premium/ptns/show', [
            'ptn' => [
                'id' => $ptn->id,
                'name' => $ptn->name,
                'short_name' => $ptn->short_name,
                'location' => $ptn->location,
                'province' => $ptn->province,
                'type' => $ptn->type,
                'type_label' => $ptn->type_label,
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
                'website' => $ptn->website,
                'status_label' => $ptn->status_label,
                'status_color' => $ptn->status_color,
            ],
            'similarPtns' => $similarPtns,
            'comparisonData' => $comparisonData,
        ]);
    }
} 