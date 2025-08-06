<?php

namespace App\Http\Controllers\Guest;

use App\Http\Controllers\Controller;
use App\Models\Ptn;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PtnController extends Controller
{
    /**
     * Display a listing of PTNs for guest users (public access)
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

        // Top ranked filter (guest can see top 50)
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

        // Guest pagination - 9 items per page (vs 12 for premium)
        $ptns = $query->paginate(9)->withQueryString();

        // Transform data for frontend - basic information only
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
                'description' => $ptn->description ? substr($ptn->description, 0, 120) . '...' : null,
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

        // Basic statistics for guest users
        $statistics = [
            'total_ptns' => Ptn::active()->count(),
            'top_ranked_ptns' => Ptn::active()->where('ranking_national', '<=', 50)->count(),
            'total_students' => Ptn::active()->sum('student_count'),
            'total_faculties' => Ptn::active()->sum('faculty_count'),
        ];

        // Filter options
        $filterOptions = [
            'types' => Ptn::getTypes(),
            'provinces' => Ptn::getProvinces(),
            'accreditations' => Ptn::getAccreditations(),
        ];

        // Guest access limitations
        $guestLimitations = [
            'message' => 'Akses Guest - Fitur Terbatas',
            'restrictions' => [
                'Informasi dasar PTN saja',
                'Tidak ada analisis mendalam',
                'Tidak ada rekomendasi personal',
                'Upgrade ke Premium untuk fitur lengkap'
            ],
            'premium_benefits' => [
                'Analisis ranking dan percentile',
                'Rekomendasi PTN personal',
                'Perbandingan PTN detail',
                'Analytics dan insights premium',
                'Akses tanpa batas'
            ]
        ];

        return Inertia::render('guest/ptns/index', [
            'ptns' => $ptns,
            'statistics' => $statistics,
            'filterOptions' => $filterOptions,
            'filters' => $request->only(['search', 'type', 'province', 'accreditation', 'top_ranked', 'sort', 'order']),
            'guestLimitations' => $guestLimitations,
        ]);
    }

    /**
     * Display the specified PTN for guest users
     */
    public function show(Ptn $ptn)
    {
        // Get similar PTNs (limited to 4 for guest vs 6 for premium)
        $similarPtns = Ptn::active()
            ->where('id', '!=', $ptn->id)
            ->where(function ($query) use ($ptn) {
                $query->where('province', $ptn->province)
                      ->orWhereBetween('ranking_national', [
                          max(1, $ptn->ranking_national - 5),
                          $ptn->ranking_national + 5
                      ]);
            })
            ->limit(4) // Limited for guest users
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

        // Basic comparison data for guest (no advanced analytics)
        $basicInfo = [
            'province_ranking' => Ptn::active()
                ->inProvince($ptn->province)
                ->whereNotNull('ranking_national')
                ->where('ranking_national', '<', $ptn->ranking_national)
                ->count() + 1,
            'total_in_province' => Ptn::active()->inProvince($ptn->province)->count(),
        ];

        // Guest limitations notice
        $guestLimitations = [
            'message' => 'Mode Guest - Fitur Terbatas',
            'available_features' => [
                'Informasi dasar PTN',
                'Data ranking dan akreditasi',
                'Informasi kontak dan website',
                'PTN serupa di provinsi'
            ],
            'premium_features' => [
                'Analisis percentile ranking',
                'Perbandingan detail dengan PTN lain',
                'Rekomendasi personal berdasarkan nilai',
                'Analytics mendalam',
                'Fitur simpan dan favorit'
            ],
            'upgrade_benefits' => [
                'Akses unlimited ke semua PTN',
                'Analisis dan insights premium',
                'Rekomendasi jurusan personal',
                'Tools perbandingan advanced'
            ]
        ];

        return Inertia::render('guest/ptns/show', [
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
            'basicInfo' => $basicInfo,
            'guestLimitations' => $guestLimitations,
        ]);
    }
}
