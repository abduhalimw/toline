<?php

namespace App\Http\Controllers\Guest;

use App\Http\Controllers\Controller;
use App\Models\Video;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class VideoController extends Controller
{
    /**
     * Display a listing of videos for guest users (preview access only)
     */
    public function index(Request $request): Response
    {
        $query = Video::with('uploader:id,name')
            ->active()
            ->published()
            ->latest('published_at');

        // Basic filtering for guest users
        if ($request->filled('search')) {
            $query->where(function ($q) use ($request) {
                $q->where('title', 'LIKE', '%' . $request->search . '%')
                  ->orWhere('description', 'LIKE', '%' . $request->search . '%')
                  ->orWhere('topic', 'LIKE', '%' . $request->search . '%');
            });
        }

        if ($request->filled('subject')) {
            $query->bySubject($request->subject);
        }

        if ($request->filled('topic')) {
            $query->byTopic($request->topic);
        }

        if ($request->filled('grade_level')) {
            $query->byGradeLevel($request->grade_level);
        }

        // Guest can filter by free content only (no premium filter for guest)
        if ($request->filled('is_premium') && $request->is_premium === 'free') {
            $query->free();
        }

        // Sorting options (limited for guest)
        $sortField = $request->get('sort', 'published_at');
        $sortOrder = $request->get('order', 'desc');

        $allowedSortFields = ['published_at', 'title', 'view_count', 'duration_seconds'];
        if (in_array($sortField, $allowedSortFields)) {
            $query->orderBy($sortField, $sortOrder);
        }

        // Guest pagination: 9 items per page (vs 12 for premium)
        $videos = $query->paginate(9)->withQueryString();

        // Add additional data for each video (guest preview)
        $videos->getCollection()->transform(function ($video) {
            return array_merge($video->toArray(), [
                'formatted_duration' => $video->formatted_duration,
                'youtube_video_id' => $video->youtube_video_id,
                'youtube_thumbnail_url' => $video->youtube_thumbnail_url,
                'status_color' => $video->status_color,
                'status_label' => $video->status_label,
                'is_published' => $video->is_published,
                // Guest has no progress tracking
                'user_progress' => null,
                // Guest preview information
                'guest_preview' => [
                    'can_watch_preview' => !$video->is_premium, // Only free videos fully accessible
                    'preview_duration' => $video->is_premium ? min(300, $video->duration_seconds) : $video->duration_seconds, // 5 min preview for premium
                    'requires_upgrade' => $video->is_premium,
                ],
            ]);
        });

        // Get basic statistics for guest
        $statistics = [
            'total_videos' => Video::active()->published()->count(),
            'free_videos' => Video::active()->published()->free()->count(),
            'premium_videos' => Video::active()->published()->premium()->count(),
            'total_duration_hours' => round(Video::active()->published()->sum('duration_seconds') / 3600, 1),
            'total_views' => Video::active()->published()->sum('view_count'),
            'subjects_count' => Video::active()->published()->distinct('subject')->count('subject'),
        ];

        // Get unique values for filters (limited for guest)
        $filterOptions = [
            'subjects' => Video::getSubjects(),
            'grade_levels' => Video::getGradeLevels(),
            'topics' => Video::active()->published()
                ->distinct('topic')
                ->whereNotNull('topic')
                ->orderBy('topic')
                ->pluck('topic')
                ->toArray(),
        ];

        // Guest limitations information
        $guestLimitations = [
            'message' => 'Akses Guest - Fitur Video Terbatas',
            'restrictions' => [
                'Video premium hanya bisa preview 5 menit',
                'Tidak ada tracking progress pembelajaran',
                'Tidak ada riwayat tontonan',
                'Tidak ada rekomendasi personal',
                'Tidak ada fitur download atau bookmark'
            ],
            'premium_benefits' => [
                'Akses unlimited ke semua video premium',
                'Progress tracking otomatis',
                'Riwayat tontonan lengkap',
                'Rekomendasi video personal',
                'Fitur download dan bookmark',
                'Analytics pembelajaran mendalam'
            ],
            'upgrade_cta' => 'Upgrade ke Premium untuk akses penuh!'
        ];

        return Inertia::render('guest/videos/index', [
            'videos' => $videos,
            'statistics' => $statistics,
            'filterOptions' => $filterOptions,
            'guestLimitations' => $guestLimitations,
            'filters' => $request->only(['search', 'subject', 'topic', 'grade_level', 'is_premium', 'sort', 'order']),
        ]);
    }

    /**
     * Display the specified video with guest preview access
     */
    public function show(Request $request, Video $video): Response
    {
        // Ensure it's published and active
        if (!$video->is_published || $video->status !== 'active') {
            abort(404);
        }

        // Guest can still contribute to view count
        $video->incrementViewCount();

        // Load uploader relationship
        $video->load('uploader:id,name');

        // Add computed attributes for guest
        $videoData = array_merge($video->toArray(), [
            'formatted_duration' => $video->formatted_duration,
            'youtube_video_id' => $video->youtube_video_id,
            'youtube_thumbnail_url' => $video->youtube_thumbnail_url,
            'status_color' => $video->status_color,
            'status_label' => $video->status_label,
            'is_published' => $video->is_published,
            // Guest preview settings
            'guest_access' => [
                'can_watch_full' => !$video->is_premium,
                'preview_duration' => $video->is_premium ? min(300, $video->duration_seconds) : $video->duration_seconds,
                'requires_upgrade' => $video->is_premium,
                'access_type' => $video->is_premium ? 'preview' : 'full',
            ],
        ]);

        // Get related videos (limited for guest: 4 vs 6 for premium)
        $relatedVideos = Video::active()
            ->published()
            ->where('id', '!=', $video->id)
            ->where(function ($query) use ($video) {
                $query->where('subject', $video->subject)
                      ->orWhere('topic', $video->topic)
                      ->orWhere('grade_level', $video->grade_level);
            })
            ->latest('published_at')
            ->limit(4) // Limited to 4 for guest
            ->get()
            ->map(function ($item) {
                return array_merge($item->toArray(), [
                    'formatted_duration' => $item->formatted_duration,
                    'youtube_thumbnail_url' => $item->youtube_thumbnail_url,
                    'guest_preview' => [
                        'can_watch_full' => !$item->is_premium,
                        'requires_upgrade' => $item->is_premium,
                    ],
                ]);
            });

        // Basic video statistics for guest (no premium analytics)
        $basicStats = [
            'view_count' => $video->view_count,
            'like_count' => $video->like_count,
            'duration_formatted' => $video->formatted_duration,
            'published_date' => $video->published_at?->format('d M Y'),
            'subject_videos_count' => Video::active()
                ->published()
                ->where('subject', $video->subject)
                ->count(),
        ];

        // Guest limitations notice
        $guestNotice = [
            'message' => $video->is_premium ? 'Video Premium - Akses Terbatas' : 'Video Gratis - Akses Penuh',
            'access_info' => $video->is_premium
                ? 'Anda dapat menonton preview 5 menit pertama. Upgrade ke Premium untuk akses penuh.'
                : 'Video ini dapat ditonton secara penuh tanpa batasan.',
            'premium_features_locked' => [
                'Progress tracking otomatis',
                'Riwayat tontonan',
                'Bookmark dan download',
                'Rekomendasi personal',
                'Analytics pembelajaran'
            ],
            'upgrade_benefits' => [
                'Akses ke semua video premium',
                'Tidak ada batasan durasi',
                'Fitur pembelajaran advanced',
                'Support prioritas'
            ]
        ];

        return Inertia::render('guest/videos/show', [
            'video' => $videoData,
            'relatedVideos' => $relatedVideos,
            'basicStats' => $basicStats,
            'guestNotice' => $guestNotice,
        ]);
    }
}
