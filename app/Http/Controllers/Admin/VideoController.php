<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Video;
use App\Models\VideoProgress;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Illuminate\Routing\Controllers\Middleware;
use Illuminate\Routing\Controllers\HasMiddleware;

class VideoController extends Controller implements HasMiddleware
{
    public static function middleware()
    {
        return [
            new Middleware('permission:videos-access', only: ['index']),
            new Middleware('permission:videos-create', only: ['create', 'store']),
            new Middleware('permission:videos-update', only: ['edit', 'update', 'show', 'publish', 'unpublish']),
            new Middleware('permission:videos-delete', only: ['destroy', 'bulkAction']),
        ];
    }

    /**
     * Display a listing of videos with filters and search
     */
    public function index(Request $request)
    {
        $query = Video::with(['uploader:id,name'])
                     ->withCount(['progress']);

        // Search functionality
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('title', 'LIKE', "%{$search}%")
                  ->orWhere('description', 'LIKE', "%{$search}%")
                  ->orWhere('subject', 'LIKE', "%{$search}%")
                  ->orWhere('topic', 'LIKE', "%{$search}%");
            });
        }

        // Subject filter
        if ($request->filled('subject')) {
            $query->where('subject', $request->subject);
        }

        // Status filter
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        // Premium filter
        if ($request->filled('is_premium')) {
            $query->where('is_premium', $request->boolean('is_premium'));
        }

        // Grade level filter
        if ($request->filled('grade_level')) {
            $query->where('grade_level', $request->grade_level);
        }

        // Sorting
        $sortField = $request->get('sort', 'created_at');
        $sortOrder = $request->get('order', 'desc');

        // Validate sort field untuk security
        $allowedSortFields = [
            'title', 'subject', 'status', 'is_premium', 'view_count',
            'like_count', 'duration_seconds', 'published_at', 'created_at'
        ];

        if (in_array($sortField, $allowedSortFields)) {
            $query->orderBy($sortField, $sortOrder);
        } else {
            $query->orderBy('created_at', 'desc');
        }

        // Pagination
        $videos = $query->paginate(10)->withQueryString();

        // Transform data untuk frontend
        $videos->getCollection()->transform(function ($video) {
            return [
                'id' => $video->id,
                'title' => $video->title,
                'description' => $video->description,
                'subject' => $video->subject,
                'topic' => $video->topic,
                'grade_level' => $video->grade_level,
                'video_url' => $video->video_url,
                'thumbnail_url' => $video->youtube_thumbnail_url ?? $video->thumbnail_url,
                'duration_seconds' => $video->duration_seconds,
                'formatted_duration' => $video->formatted_duration,
                'view_count' => $video->view_count,
                'like_count' => $video->like_count,
                'status' => $video->status,
                'status_label' => $video->status_label,
                'status_color' => $video->status_color,
                'is_premium' => $video->is_premium,
                'is_published' => $video->is_published,
                'published_at' => $video->published_at?->format('Y-m-d H:i:s'),
                'uploader' => $video->uploader,
                'progress_count' => $video->progress_count,
                'created_at' => $video->created_at->format('Y-m-d H:i:s'),
                'updated_at' => $video->updated_at->format('Y-m-d H:i:s'),
            ];
        });

        // Statistics for dashboard cards
        $statistics = [
            'total_videos' => Video::count(),
            'active_videos' => Video::where('status', 'active')->count(),
            'premium_videos' => Video::where('is_premium', true)->count(),
            'total_views' => Video::sum('view_count'),
            'published_videos' => Video::whereNotNull('published_at')
                                      ->where('published_at', '<=', now())
                                      ->count(),
        ];

        // Filter options
        $subjects = Video::distinct('subject')->pluck('subject')->sort()->values();
        $gradeLevels = Video::distinct('grade_level')->whereNotNull('grade_level')->pluck('grade_level')->sort()->values();

        return Inertia::render('admin/videos/index', [
            'videos' => $videos,
            'statistics' => $statistics,
            'subjects' => $subjects,
            'gradeLevels' => $gradeLevels,
            'statuses' => Video::getStatuses(),
            'filters' => $request->only(['search', 'subject', 'status', 'is_premium', 'grade_level', 'sort', 'order']),
        ]);
    }

    /**
     * Show the form for creating a new video
     */
    public function create()
    {
        return Inertia::render('admin/videos/create', [
            'subjects' => Video::getSubjects(),
            'gradeLevels' => Video::getGradeLevels(),
            'statuses' => Video::getStatuses(),
        ]);
    }

    /**
     * Store a newly created video
     */
    public function store(Request $request)
    {
        Log::info('Video creation attempt', ['request_data' => $request->except(['description'])]);

        try {
            $validated = $request->validate([
                'title' => 'required|string|max:255',
                'description' => 'nullable|string|max:5000',
                'subject' => 'required|string|max:100',
                'topic' => 'nullable|string|max:100',
                'grade_level' => 'nullable|string|max:50',
                'video_url' => 'required|url|max:500',
                'thumbnail_url' => 'nullable|url|max:500',
                'duration_seconds' => 'nullable|integer|min:1|max:18000', // Max 5 hours
                'status' => 'required|in:active,inactive,draft,archived',
                'is_premium' => 'boolean',
                'published_at' => 'nullable|date',
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            Log::error('Validation failed during video creation', ['errors' => $e->errors()]);

            return response()->json([
                'success' => false,
                'message' => 'Data tidak valid',
                'errors' => $e->errors()
            ], 422);
        }

        DB::beginTransaction();
        try {
            $video = Video::create([
                'title' => $validated['title'],
                'description' => $validated['description'],
                'subject' => $validated['subject'],
                'topic' => $validated['topic'],
                'grade_level' => $validated['grade_level'],
                'video_url' => $validated['video_url'],
                'thumbnail_url' => $validated['thumbnail_url'],
                'duration_seconds' => $validated['duration_seconds'],
                'status' => $validated['status'],
                'is_premium' => $request->boolean('is_premium'),
                'uploaded_by' => $request->user()->id,
                'published_at' => $validated['status'] === 'active' ? ($validated['published_at'] ? $validated['published_at'] : now()) : null,
            ]);

            DB::commit();

            Log::info('Video created successfully', [
                'video_id' => $video->id,
                'title' => $video->title,
                'uploaded_by' => $request->user()->id
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Video berhasil dibuat!',
                'data' => $video,
                'redirect' => $request->has('save_and_new') ? null : route('admin.videos.index')
            ], 201);

        } catch (\Exception $e) {
            DB::rollback();
            Log::error('Video creation failed', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Gagal membuat video: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Display the specified video with detailed information
     */
    public function show(Video $video)
    {
        // Load relationships
        $video->load(['uploader:id,name,email', 'progress' => function ($query) {
            $query->with('user:id,name,email')->latest()->limit(10);
        }]);

        // Get video statistics
        $videoStats = [
            'total_views' => $video->view_count,
            'total_likes' => $video->like_count,
            'total_watchers' => $video->progress()->distinct('user_id')->count(),
            'completion_rate' => $video->progress()->where('completed', true)->count() / max($video->progress()->count(), 1) * 100,
            'avg_watch_time' => $video->progress()->avg('watched_duration_seconds') ?? 0,
        ];

        return Inertia::render('admin/videos/show', [
            'video' => [
                'id' => $video->id,
                'title' => $video->title,
                'description' => $video->description,
                'subject' => $video->subject,
                'topic' => $video->topic,
                'grade_level' => $video->grade_level,
                'video_url' => $video->video_url,
                'thumbnail_url' => $video->youtube_thumbnail_url ?? $video->thumbnail_url,
                'duration_seconds' => $video->duration_seconds,
                'formatted_duration' => $video->formatted_duration,
                'view_count' => $video->view_count,
                'like_count' => $video->like_count,
                'status' => $video->status,
                'status_label' => $video->status_label,
                'status_color' => $video->status_color,
                'is_premium' => $video->is_premium,
                'is_published' => $video->is_published,
                'published_at' => $video->published_at?->format('Y-m-d H:i:s'),
                'uploader' => $video->uploader,
                'progress' => $video->progress,
                'youtube_video_id' => $video->youtube_video_id,
                'created_at' => $video->created_at->format('Y-m-d H:i:s'),
                'updated_at' => $video->updated_at->format('Y-m-d H:i:s'),
            ],
            'statistics' => $videoStats,
        ]);
    }

    /**
     * Show the form for editing the specified video
     */
    public function edit(Video $video)
    {
        return Inertia::render('admin/videos/edit', [
            'video' => [
                'id' => $video->id,
                'title' => $video->title,
                'description' => $video->description,
                'subject' => $video->subject,
                'topic' => $video->topic,
                'grade_level' => $video->grade_level,
                'video_url' => $video->video_url,
                'thumbnail_url' => $video->thumbnail_url,
                'duration_seconds' => $video->duration_seconds,
                'status' => $video->status,
                'is_premium' => $video->is_premium,
                'published_at' => $video->published_at?->format('Y-m-d\TH:i'),
            ],
            'subjects' => Video::getSubjects(),
            'gradeLevels' => Video::getGradeLevels(),
            'statuses' => Video::getStatuses(),
        ]);
    }

    /**
     * Update the specified video
     */
    public function update(Request $request, Video $video)
    {
        Log::info('Video update attempt', [
            'video_id' => $video->id,
            'request_data' => $request->except(['description']),
        ]);

        try {
            $validated = $request->validate([
                'title' => 'required|string|max:255',
                'description' => 'nullable|string|max:5000',
                'subject' => 'required|string|max:100',
                'topic' => 'nullable|string|max:100',
                'grade_level' => 'nullable|string|max:50',
                'video_url' => 'required|url|max:500',
                'thumbnail_url' => 'nullable|url|max:500',
                'duration_seconds' => 'nullable|integer|min:1|max:18000',
                'status' => 'required|in:active,inactive,draft,archived',
                'is_premium' => 'boolean',
                'published_at' => 'nullable|date',
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            Log::error('Validation failed during video update', [
                'video_id' => $video->id,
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
            $video->update([
                'title' => $validated['title'],
                'description' => $validated['description'],
                'subject' => $validated['subject'],
                'topic' => $validated['topic'],
                'grade_level' => $validated['grade_level'],
                'video_url' => $validated['video_url'],
                'thumbnail_url' => $validated['thumbnail_url'],
                'duration_seconds' => $validated['duration_seconds'],
                'status' => $validated['status'],
                'is_premium' => $request->boolean('is_premium'),
                'published_at' => $validated['status'] === 'active' ? ($validated['published_at'] ? $validated['published_at'] : $video->published_at ?? now()) : null,
            ]);

            DB::commit();

            Log::info('Video updated successfully', [
                'video_id' => $video->id,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Video berhasil diperbarui!',
                'data' => $video->fresh(),
                'redirect' => $request->has('update_and_stay') ? null : route('admin.videos.index')
            ]);

        } catch (\Exception $e) {
            DB::rollback();
            Log::error('Video update failed', [
                'video_id' => $video->id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Gagal memperbarui video: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Remove the specified video
     */
    public function destroy(Video $video)
    {
        try {
            $video->delete();

            Log::info('Video deleted successfully', [
                'video_id' => $video->id,
                'title' => $video->title,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Video berhasil dihapus!',
                'redirect' => route('admin.videos.index')
            ]);

        } catch (\Exception $e) {
            Log::error('Video deletion failed', [
                'video_id' => $video->id,
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Gagal menghapus video: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Publish video
     */
    public function publish(Video $video)
    {
        try {
            $video->update([
                'status' => 'active',
                'published_at' => now()
            ]);

            Log::info('Video published successfully', [
                'video_id' => $video->id,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Video berhasil dipublikasikan!'
            ]);

        } catch (\Exception $e) {
            Log::error('Video publish failed', [
                'video_id' => $video->id,
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Gagal mempublikasikan video: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Unpublish video
     */
    public function unpublish(Video $video)
    {
        try {
            $video->update([
                'status' => 'draft',
                'published_at' => null
            ]);

            Log::info('Video unpublished successfully', [
                'video_id' => $video->id,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Video berhasil di-unpublish!'
            ]);

        } catch (\Exception $e) {
            Log::error('Video unpublish failed', [
                'video_id' => $video->id,
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Gagal meng-unpublish video: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Bulk actions for multiple videos
     */
    public function bulkAction(Request $request)
    {
        $request->validate([
            'action' => 'required|in:delete,publish,unpublish,archive,change_status',
            'video_ids' => 'required|array|min:1',
            'video_ids.*' => 'exists:videos,id',
            'status' => 'required_if:action,change_status|in:active,inactive,draft,archived',
        ]);

        $videoIds = $request->video_ids;
        $action = $request->action;

        DB::beginTransaction();
        try {
            $videos = Video::whereIn('id', $videoIds);

            switch ($action) {
                case 'delete':
                    $videos->delete();
                    $message = 'Video berhasil dihapus!';
                    break;

                case 'publish':
                    $videos->update([
                        'status' => 'active',
                        'published_at' => now()
                    ]);
                    $message = 'Video berhasil dipublikasikan!';
                    break;

                case 'unpublish':
                    $videos->update([
                        'status' => 'draft',
                        'published_at' => null
                    ]);
                    $message = 'Video berhasil di-unpublish!';
                    break;

                case 'archive':
                    $videos->update(['status' => 'archived']);
                    $message = 'Video berhasil diarsipkan!';
                    break;

                case 'change_status':
                    $videos->update(['status' => $request->status]);
                    $message = 'Status video berhasil diubah!';
                    break;
            }

            DB::commit();

            Log::info('Bulk action completed', [
                'action' => $action,
                'video_count' => count($videoIds),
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
     * Export videos data
     */
    public function export(Request $request)
    {
        $query = Video::with(['uploader:id,name']);

        // Apply same filters as index
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('title', 'LIKE', "%{$search}%")
                  ->orWhere('description', 'LIKE', "%{$search}%")
                  ->orWhere('subject', 'LIKE', "%{$search}%");
            });
        }

        if ($request->filled('subject')) {
            $query->where('subject', $request->subject);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        $videos = $query->get(['id', 'title', 'subject', 'topic', 'status', 'is_premium', 'view_count', 'created_at']);

        return response()->json([
            'success' => true,
            'data' => $videos,
            'filename' => 'videos_export_' . now()->format('Y-m-d_H-i-s') . '.json'
        ]);
    }
}
