<?php

namespace App\Http\Controllers\Premium;

use App\Http\Controllers\Controller;
use App\Models\Video;
use App\Models\VideoProgress;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Carbon\Carbon;
use Illuminate\Support\Facades\Auth;

class VideoController extends Controller
{
    /**
     * Display a listing of videos for premium users
     */
    public function index(Request $request): Response
    {
        $query = Video::with('uploader:id,name')
            ->active()
            ->published()
            ->latest('published_at');

        // Advanced filtering for premium users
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

        if ($request->filled('is_premium')) {
            if ($request->is_premium === 'premium') {
                $query->premium();
            } elseif ($request->is_premium === 'free') {
                $query->free();
            }
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        // Sorting options
        $sortField = $request->get('sort', 'published_at');
        $sortOrder = $request->get('order', 'desc');
        
        $allowedSortFields = ['published_at', 'title', 'view_count', 'like_count', 'duration_seconds', 'created_at'];
        if (in_array($sortField, $allowedSortFields)) {
            $query->orderBy($sortField, $sortOrder);
        }

        $videos = $query->paginate(12)->withQueryString();

        // Add additional data for each video
        $videos->getCollection()->transform(function ($video) {
            $userProgress = null;
            if (Auth::check()) {
                $userProgress = $video->userProgress(Auth::user()->id);
            }

            return array_merge($video->toArray(), [
                'formatted_duration' => $video->formatted_duration,
                'youtube_video_id' => $video->youtube_video_id,
                'youtube_thumbnail_url' => $video->youtube_thumbnail_url,
                'status_color' => $video->status_color,
                'status_label' => $video->status_label,
                'is_published' => $video->is_published,
                'user_progress' => $userProgress ? [
                    'progress_percentage' => round(($userProgress->watched_duration_seconds / max($video->duration_seconds, 1)) * 100, 1),
                    'completed' => $userProgress->completed,
                    'last_watched_at' => $userProgress->updated_at->diffForHumans(),
                ] : null,
            ]);
        });

        // Get statistics for premium dashboard
        $statistics = [
            'total_videos' => Video::active()->published()->count(),
            'premium_videos' => Video::active()->published()->premium()->count(),
            'free_videos' => Video::active()->published()->free()->count(),
            'total_duration_hours' => round(Video::active()->published()->sum('duration_seconds') / 3600, 1),
            'total_views' => Video::active()->published()->sum('view_count'),
            'total_likes' => Video::active()->published()->sum('like_count'),
            'subjects_count' => Video::active()->published()->distinct('subject')->count('subject'),
            'latest_publish_date' => Video::active()->published()->latest('published_at')->value('published_at'),
        ];

        // Get unique values for filters
        $filterOptions = [
            'subjects' => Video::getSubjects(),
            'grade_levels' => Video::getGradeLevels(),
            'statuses' => Video::getStatuses(),
            'topics' => Video::active()->published()
                ->distinct('topic')
                ->whereNotNull('topic')
                ->orderBy('topic')
                ->pluck('topic')
                ->toArray(),
        ];

        return Inertia::render('premium/videos/index', [
            'videos' => $videos,
            'statistics' => $statistics,
            'filterOptions' => $filterOptions,
            'filters' => $request->only(['search', 'subject', 'topic', 'grade_level', 'is_premium', 'status', 'sort', 'order']),
        ]);
    }

    /**
     * Display the specified video with premium features
     */
    public function show(Request $request, Video $video): Response
    {
        // Ensure it's published and active
        if (!$video->is_published || $video->status !== 'active') {
            abort(404);
        }

        // Increment view count
        $video->incrementViewCount();

        // Load uploader relationship
        $video->load('uploader:id,name');

        // Get or create user progress
        $userProgress = null;
        if (Auth::check()) {
            $userProgress = VideoProgress::firstOrCreate([
                'user_id' => Auth::user()->id,
                'video_id' => $video->id,
            ], [
                'watched_duration_seconds' => 0,
                'completed' => false,
            ]);
        }

        // Add computed attributes
        $videoData = array_merge($video->toArray(), [
            'formatted_duration' => $video->formatted_duration,
            'youtube_video_id' => $video->youtube_video_id,
            'youtube_thumbnail_url' => $video->youtube_thumbnail_url,
            'status_color' => $video->status_color,
            'status_label' => $video->status_label,
            'is_published' => $video->is_published,
            'user_progress' => $userProgress ? [
                'progress_percentage' => round(($userProgress->watched_duration_seconds / max($video->duration_seconds, 1)) * 100, 1),
                'completed' => $userProgress->completed,
                'watched_duration_seconds' => $userProgress->watched_duration_seconds,
                'last_watched_at' => $userProgress->updated_at->diffForHumans(),
            ] : null,
        ]);

        // Get related videos (premium feature)
        $relatedVideos = Video::active()
            ->published()
            ->where('id', '!=', $video->id)
            ->where(function ($query) use ($video) {
                $query->where('subject', $video->subject)
                      ->orWhere('topic', $video->topic)
                      ->orWhere('grade_level', $video->grade_level);
            })
            ->latest('published_at')
            ->limit(6)
            ->get()
            ->map(function ($item) {
                $userProgress = null;
                if (Auth::check()) {
                    $userProgress = $item->userProgress(Auth::user()->id);
                }

                return array_merge($item->toArray(), [
                    'formatted_duration' => $item->formatted_duration,
                    'youtube_thumbnail_url' => $item->youtube_thumbnail_url,
                    'user_progress' => $userProgress ? [
                        'progress_percentage' => round(($userProgress->watched_duration_seconds / max($item->duration_seconds, 1)) * 100, 1),
                        'completed' => $userProgress->completed,
                    ] : null,
                ]);
            });

        // Premium analytics data
        $analytics = [
            'view_rank' => Video::active()
                ->published()
                ->where('view_count', '>', $video->view_count)
                ->count() + 1,
            'total_published' => Video::active()->published()->count(),
            'subject_rank' => Video::active()
                ->published()
                ->where('subject', $video->subject)
                ->where('view_count', '>', $video->view_count)
                ->count() + 1,
            'subject_total' => Video::active()
                ->published()
                ->where('subject', $video->subject)
                ->count(),
            'popularity_score' => $this->calculatePopularityScore($video),
            'view_percentile' => $this->calculateViewPercentile($video),
            'engagement_rate' => $this->calculateEngagementRate($video),
        ];

        return Inertia::render('premium/videos/show', [
            'video' => $videoData,
            'relatedVideos' => $relatedVideos,
            'analytics' => $analytics,
        ]);
    }

    /**
     * Update video progress for premium users
     */
    public function updateProgress(Request $request, Video $video)
    {
        $request->validate([
            'watched_duration_seconds' => 'required|integer|min:0',
            'completed' => 'boolean',
        ]);

        if (!Auth::check()) {
            if ($request->expectsJson() || $request->ajax()) {
                return response()->json(['error' => 'Authentication required'], 401);
            }
            abort(401);
        }

        $progress = VideoProgress::updateOrCreate([
            'user_id' => Auth::user()->id,
            'video_id' => $video->id,
        ], [
            'watched_duration_seconds' => min($request->watched_duration_seconds, $video->duration_seconds),
            'completed' => $request->completed ?? false,
        ]);

        $progressData = [
            'progress_percentage' => round(($progress->watched_duration_seconds / max($video->duration_seconds, 1)) * 100, 1),
            'completed' => $progress->completed,
            'watched_duration_seconds' => $progress->watched_duration_seconds,
        ];

        // Return proper response for Inertia/AJAX requests
        if ($request->expectsJson() || $request->ajax()) {
            return response()->json([
                'success' => true,
                'progress' => $progressData
            ]);
        }

        // For regular requests, return back with success
        return back()->with('success', 'Progress updated successfully');
    }

    /**
     * Get user's video watch history (premium feature)
     */
    public function history(Request $request): Response
    {
        if (!Auth::check()) {
            abort(401);
        }

        $query = VideoProgress::with(['video' => function ($q) {
            $q->select('id', 'title', 'description', 'subject', 'topic', 'duration_seconds', 'thumbnail_url', 'video_url', 'is_premium');
        }])
        ->where('user_id', Auth::user()->id)
        ->latest('updated_at');

        // Filtering
        if ($request->filled('search')) {
            $query->whereHas('video', function ($q) use ($request) {
                $q->where('title', 'LIKE', '%' . $request->search . '%')
                  ->orWhere('subject', 'LIKE', '%' . $request->search . '%')
                  ->orWhere('topic', 'LIKE', '%' . $request->search . '%');
            });
        }

        if ($request->filled('subject')) {
            $query->whereHas('video', function ($q) use ($request) {
                $q->where('subject', $request->subject);
            });
        }

        if ($request->filled('completed')) {
            $query->where('completed', $request->completed === 'completed');
        }

        $history = $query->paginate(12)->withQueryString();

        // Transform data
        $history->getCollection()->transform(function ($progress) {
            return [
                'id' => $progress->id,
                'video' => array_merge($progress->video->toArray(), [
                    'formatted_duration' => $progress->video->formatted_duration,
                    'youtube_thumbnail_url' => $progress->video->youtube_thumbnail_url,
                ]),
                'progress_percentage' => round(($progress->watched_duration_seconds / max($progress->video->duration_seconds, 1)) * 100, 1),
                'completed' => $progress->completed,
                'watched_duration_seconds' => $progress->watched_duration_seconds,
                'last_watched_at' => $progress->updated_at->diffForHumans(),
                'formatted_last_watched' => $progress->updated_at->format('d M Y, H:i'),
            ];
        });

        // Statistics
        $totalWatched = VideoProgress::where('user_id', Auth::user()->id)->count();
        $totalCompleted = VideoProgress::where('user_id', Auth::user()->id)->where('completed', true)->count();
        $totalWatchTime = VideoProgress::where('user_id', Auth::user()->id)->sum('watched_duration_seconds');

        $statistics = [
            'total_watched' => $totalWatched,
            'total_completed' => $totalCompleted,
            'completion_rate' => $totalWatched > 0 ? round(($totalCompleted / $totalWatched) * 100, 1) : 0,
            'total_watch_time_hours' => round($totalWatchTime / 3600, 1),
        ];

        return Inertia::render('premium/videos/history', [
            'history' => $history,
            'statistics' => $statistics,
            'filters' => $request->only(['search', 'subject', 'completed']),
        ]);
    }

    /**
     * Calculate popularity score for analytics
     */
    private function calculatePopularityScore(Video $video): float
    {
        $views = $video->view_count;
        $likes = $video->like_count;
        $daysOnline = $video->published_at ? $video->published_at->diffInDays(now()) + 1 : 1;
        
        // Weighted popularity score
        $score = ($views * 0.6 + $likes * 0.4) / $daysOnline;
        
        return round($score, 2);
    }

    /**
     * Calculate view percentile for premium analytics
     */
    private function calculateViewPercentile(Video $video): float
    {
        $totalPublished = Video::active()->published()->count();
        
        if ($totalPublished <= 1) {
            return 100;
        }

        $lowerCount = Video::active()
            ->published()
            ->where('view_count', '<', $video->view_count)
            ->count();

        return round(($lowerCount / ($totalPublished - 1)) * 100, 1);
    }

    /**
     * Calculate engagement rate
     */
    private function calculateEngagementRate(Video $video): float
    {
        if ($video->view_count == 0) {
            return 0;
        }

        return round(($video->like_count / $video->view_count) * 100, 2);
    }
}