<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\NewsEvent;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Illuminate\Routing\Controllers\Middleware;
use Illuminate\Routing\Controllers\HasMiddleware;

class NewsEventController extends Controller implements HasMiddleware
{
    public static function middleware()
    {
        return [
            new Middleware('permission:news-events-access', only: ['index']),
            new Middleware('permission:news-events-create', only: ['create', 'store']),
            new Middleware('permission:news-events-update', only: ['edit', 'update', 'show', 'publish', 'unpublish', 'feature', 'unfeature']),
            new Middleware('permission:news-events-delete', only: ['destroy', 'bulkAction']),
        ];
    }

    /**
     * Display a listing of news/events with filters and search
     */
    public function index(Request $request)
    {
        $query = NewsEvent::with(['creator:id,name']);

        // Search functionality
        if ($request->filled('search')) {
            $search = $request->search;
            $query->search($search);
        }

        // Type filter
        if ($request->filled('type')) {
            $query->ofType($request->type);
        }

        // Status filter
        if ($request->filled('status')) {
            $query->withStatus($request->status);
        }

        // Category filter
        if ($request->filled('category')) {
            $query->inCategory($request->category);
        }

        // Featured filter
        if ($request->filled('is_featured')) {
            $query->where('is_featured', $request->boolean('is_featured'));
        }

        // Sorting
        $sortField = $request->get('sort', 'created_at');
        $sortOrder = $request->get('order', 'desc');

        // Validate sort field untuk security
        $allowedSortFields = [
            'title', 'type', 'category', 'status', 'is_featured', 'view_count',
            'publish_date', 'created_at'
        ];

        if (in_array($sortField, $allowedSortFields)) {
            $query->orderBy($sortField, $sortOrder);
        } else {
            $query->orderBy('created_at', 'desc');
        }

        // Pagination
        $perPage = $request->get('per_page', 5); // Default 5, tapi bisa diubah
        $newsEvents = $query->paginate($perPage)->withQueryString();

        // Transform data untuk frontend
        $transformedData = $newsEvents->getCollection()->map(function ($newsEvent) {
            return [
                'id' => $newsEvent->id,
                'title' => $newsEvent->title,
                'excerpt' => $newsEvent->display_excerpt,
                'type' => $newsEvent->type,
                'type_label' => $newsEvent->type_label,
                'type_color' => $newsEvent->type_color,
                'category' => $newsEvent->category,
                'category_label' => $newsEvent->category_label,
                'thumbnail_url' => $newsEvent->thumbnail_url,
                'external_link' => $newsEvent->external_link,
                'publish_date' => $newsEvent->publish_date->format('Y-m-d H:i:s'),
                'formatted_publish_date' => $newsEvent->formatted_publish_date,
                'status' => $newsEvent->status,
                'status_label' => $newsEvent->status_label,
                'status_color' => $newsEvent->status_color,
                'is_featured' => $newsEvent->is_featured,
                'is_published' => $newsEvent->is_published,
                'view_count' => $newsEvent->view_count,
                'formatted_view_count' => $newsEvent->formatted_view_count,
                'reading_time' => $newsEvent->reading_time,
                'creator' => $newsEvent->creator,
                'created_at' => $newsEvent->created_at->format('Y-m-d H:i:s'),
                'updated_at' => $newsEvent->updated_at->format('Y-m-d H:i:s'),
            ];
        });

        // Statistics for dashboard cards
        $statistics = [
            'total_news_events' => NewsEvent::count(),
            'active_news_events' => NewsEvent::where('status', 'active')->count(),
            'featured_news_events' => NewsEvent::where('is_featured', true)->count(),
            'draft_news_events' => NewsEvent::where('status', 'draft')->count(),
            'total_views' => NewsEvent::sum('view_count'),
        ];

        // Filter options
        $types = NewsEvent::distinct('type')->whereNotNull('type')->pluck('type')->sort()->values();
        $categories = NewsEvent::distinct('category')->whereNotNull('category')->pluck('category')->sort()->values();

        return Inertia::render('admin/news-events/index', [
            'newsEvents' => [
                'data' => $transformedData,
                'links' => $newsEvents->linkCollection()->toArray(),
                'meta' => [
                    'current_page' => $newsEvents->currentPage(),
                    'from' => $newsEvents->firstItem(),
                    'last_page' => $newsEvents->lastPage(),
                    'per_page' => $newsEvents->perPage(),
                    'to' => $newsEvents->lastItem(),
                    'total' => $newsEvents->total(),
                ]
            ],
            'statistics' => $statistics,
            'types' => $types,
            'categories' => $categories,
            'typeOptions' => NewsEvent::getTypes(),
            'statusOptions' => NewsEvent::getStatuses(),
            'categoryOptions' => NewsEvent::getCategories(),
            'filters' => $request->only(['search', 'type', 'status', 'category', 'is_featured', 'sort', 'order']),
        ]);
    }

    /**
     * Show the form for creating a new news/event
     */
    public function create()
    {
        return Inertia::render('admin/news-events/create', [
            'types' => NewsEvent::getTypes(),
            'categories' => NewsEvent::getCategories(),
            'statuses' => NewsEvent::getStatuses(),
        ]);
    }

    /**
     * Store a newly created news/event
     */
    public function store(Request $request)
    {
        Log::info('News/Event creation attempt', ['request_data' => $request->except(['content'])]);

        try {
            $validated = $request->validate([
                'title' => 'required|string|max:255',
                'content' => 'required|string|max:50000',
                'excerpt' => 'nullable|string|max:1000',
                'type' => 'required|in:news,event,announcement,tutorial',
                'category' => 'nullable|string|max:100',
                'thumbnail_url' => 'nullable|url|max:500',
                'external_link' => 'nullable|url|max:500',
                'publish_date' => 'nullable|date',
                'status' => 'required|in:draft,active,inactive,archived',
                'is_featured' => 'boolean',
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            Log::error('Validation failed during news/event creation', ['errors' => $e->errors()]);

            return response()->json([
                'success' => false,
                'message' => 'Data tidak valid',
                'errors' => $e->errors()
            ], 422);
        }

        DB::beginTransaction();
        try {
            $newsEvent = NewsEvent::create([
                'title' => $validated['title'],
                'content' => $validated['content'],
                'excerpt' => $validated['excerpt'],
                'type' => $validated['type'],
                'category' => $validated['category'],
                'thumbnail_url' => $validated['thumbnail_url'],
                'external_link' => $validated['external_link'],
                'publish_date' => $validated['status'] === 'active' ? ($validated['publish_date'] ? $validated['publish_date'] : now()) : $validated['publish_date'],
                'status' => $validated['status'],
                'is_featured' => $request->boolean('is_featured'),
                'created_by' => $request->user()->id,
            ]);

            DB::commit();

            Log::info('News/Event created successfully', [
                'news_event_id' => $newsEvent->id,
                'title' => $newsEvent->title,
                'created_by' => $request->user()->id
            ]);

            return response()->json([
                'success' => true,
                'message' => 'News/Event berhasil dibuat!',
                'data' => $newsEvent,
                'redirect' => $request->has('save_and_new') ? null : route('admin.news-events.index')
            ], 201);

        } catch (\Exception $e) {
            DB::rollback();
            Log::error('News/Event creation failed', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Gagal membuat news/event: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Display the specified news/event
     */
    public function show(NewsEvent $newsEvent)
    {
        // Load relationships
        $newsEvent->load(['creator:id,name,email']);

        return Inertia::render('admin/news-events/show', [
            'newsEvent' => [
                'id' => $newsEvent->id,
                'title' => $newsEvent->title,
                'content' => $newsEvent->content,
                'excerpt' => $newsEvent->excerpt,
                'display_excerpt' => $newsEvent->display_excerpt,
                'type' => $newsEvent->type,
                'type_label' => $newsEvent->type_label,
                'type_color' => $newsEvent->type_color,
                'category' => $newsEvent->category,
                'category_label' => $newsEvent->category_label,
                'thumbnail_url' => $newsEvent->thumbnail_url,
                'external_link' => $newsEvent->external_link,
                'publish_date' => $newsEvent->publish_date?->format('Y-m-d H:i:s'),
                'formatted_publish_date' => $newsEvent->formatted_publish_date,
                'status' => $newsEvent->status,
                'status_label' => $newsEvent->status_label,
                'status_color' => $newsEvent->status_color,
                'is_featured' => $newsEvent->is_featured,
                'is_published' => $newsEvent->is_published,
                'view_count' => $newsEvent->view_count,
                'formatted_view_count' => $newsEvent->formatted_view_count,
                'reading_time' => $newsEvent->reading_time,
                'creator' => $newsEvent->creator,
                'created_at' => $newsEvent->created_at->format('Y-m-d H:i:s'),
                'updated_at' => $newsEvent->updated_at->format('Y-m-d H:i:s'),
            ],
        ]);
    }

    /**
     * Show the form for editing the specified news/event
     */
    public function edit(NewsEvent $newsEvent)
    {
        return Inertia::render('admin/news-events/edit', [
            'newsEvent' => [
                'id' => $newsEvent->id,
                'title' => $newsEvent->title,
                'content' => $newsEvent->content,
                'excerpt' => $newsEvent->excerpt,
                'type' => $newsEvent->type,
                'category' => $newsEvent->category,
                'thumbnail_url' => $newsEvent->thumbnail_url,
                'external_link' => $newsEvent->external_link,
                'publish_date' => $newsEvent->publish_date?->format('Y-m-d\TH:i'),
                'status' => $newsEvent->status,
                'is_featured' => $newsEvent->is_featured,
            ],
            'types' => NewsEvent::getTypes(),
            'categories' => NewsEvent::getCategories(),
            'statuses' => NewsEvent::getStatuses(),
        ]);
    }

    /**
     * Update the specified news/event
     */
    public function update(Request $request, NewsEvent $newsEvent)
    {
        Log::info('News/Event update attempt', [
            'news_event_id' => $newsEvent->id,
            'request_data' => $request->except(['content']),
        ]);

        try {
            $validated = $request->validate([
                'title' => 'required|string|max:255',
                'content' => 'required|string|max:50000',
                'excerpt' => 'nullable|string|max:1000',
                'type' => 'required|in:news,event,announcement,tutorial',
                'category' => 'nullable|string|max:100',
                'thumbnail_url' => 'nullable|url|max:500',
                'external_link' => 'nullable|url|max:500',
                'publish_date' => 'nullable|date',
                'status' => 'required|in:draft,active,inactive,archived',
                'is_featured' => 'boolean',
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            Log::error('Validation failed during news/event update', [
                'news_event_id' => $newsEvent->id,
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
            $newsEvent->update([
                'title' => $validated['title'],
                'content' => $validated['content'],
                'excerpt' => $validated['excerpt'],
                'type' => $validated['type'],
                'category' => $validated['category'],
                'thumbnail_url' => $validated['thumbnail_url'],
                'external_link' => $validated['external_link'],
                'publish_date' => $validated['status'] === 'active' ? ($validated['publish_date'] ? $validated['publish_date'] : $newsEvent->publish_date ?? now()) : $validated['publish_date'],
                'status' => $validated['status'],
                'is_featured' => $request->boolean('is_featured'),
            ]);

            DB::commit();

            Log::info('News/Event updated successfully', [
                'news_event_id' => $newsEvent->id,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'News/Event berhasil diperbarui!',
                'data' => $newsEvent->fresh(),
                'redirect' => $request->has('update_and_stay') ? null : route('admin.news-events.index')
            ]);

        } catch (\Exception $e) {
            DB::rollback();
            Log::error('News/Event update failed', [
                'news_event_id' => $newsEvent->id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Gagal memperbarui news/event: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Remove the specified news/event
     */
    public function destroy(NewsEvent $newsEvent)
    {
        try {
            $newsEvent->delete();

            Log::info('News/Event deleted successfully', [
                'news_event_id' => $newsEvent->id,
                'title' => $newsEvent->title,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'News/Event berhasil dihapus!',
                'redirect' => route('admin.news-events.index')
            ]);

        } catch (\Exception $e) {
            Log::error('News/Event deletion failed', [
                'news_event_id' => $newsEvent->id,
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Gagal menghapus news/event: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Publish news/event
     */
    public function publish(NewsEvent $newsEvent)
    {
        try {
            $newsEvent->update([
                'status' => 'active',
                'publish_date' => now()
            ]);

            return response()->json([
                'success' => true,
                'message' => 'News/Event berhasil dipublikasikan!'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal mempublikasikan news/event: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Unpublish news/event
     */
    public function unpublish(NewsEvent $newsEvent)
    {
        try {
            $newsEvent->update(['status' => 'draft']);

            return response()->json([
                'success' => true,
                'message' => 'News/Event berhasil di-unpublish!'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal meng-unpublish news/event: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Bulk actions for multiple news/events
     */
    public function bulkAction(Request $request)
    {
        $request->validate([
            'action' => 'required|in:delete,publish,unpublish,archive,feature,unfeature',
            'news_event_ids' => 'required|array|min:1',
            'news_event_ids.*' => 'exists:news_events,id',
        ]);

        $newsEventIds = $request->news_event_ids;
        $action = $request->action;

        DB::beginTransaction();
        try {
            $newsEvents = NewsEvent::whereIn('id', $newsEventIds);

            switch ($action) {
                case 'delete':
                    $newsEvents->delete();
                    $message = 'News/Events berhasil dihapus!';
                    break;

                case 'publish':
                    $newsEvents->update([
                        'status' => 'active',
                        'publish_date' => now()
                    ]);
                    $message = 'News/Events berhasil dipublikasikan!';
                    break;

                case 'unpublish':
                    $newsEvents->update(['status' => 'draft']);
                    $message = 'News/Events berhasil di-unpublish!';
                    break;

                case 'archive':
                    $newsEvents->update(['status' => 'archived']);
                    $message = 'News/Events berhasil diarsipkan!';
                    break;

                case 'feature':
                    $newsEvents->update(['is_featured' => true]);
                    $message = 'News/Events berhasil di-feature!';
                    break;

                case 'unfeature':
                    $newsEvents->update(['is_featured' => false]);
                    $message = 'News/Events berhasil di-unfeature!';
                    break;
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => $message
            ]);

        } catch (\Exception $e) {
            DB::rollback();
            return response()->json([
                'success' => false,
                'message' => 'Gagal melakukan bulk action: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Export news/events data
     */
    public function export(Request $request)
    {
        $query = NewsEvent::with(['creator:id,name']);

        // Apply same filters as index
        if ($request->filled('search')) {
            $search = $request->search;
            $query->search($search);
        }

        if ($request->filled('type')) {
            $query->ofType($request->type);
        }

        if ($request->filled('status')) {
            $query->withStatus($request->status);
        }

        if ($request->filled('category')) {
            $query->inCategory($request->category);
        }

        $newsEvents = $query->get(['id', 'title', 'type', 'category', 'status', 'is_featured', 'view_count', 'publish_date', 'created_at']);

        return response()->json([
            'success' => true,
            'data' => $newsEvents,
            'filename' => 'news_events_export_' . now()->format('Y-m-d_H-i-s') . '.json'
        ]);
    }
}
