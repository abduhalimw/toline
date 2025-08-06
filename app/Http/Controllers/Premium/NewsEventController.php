<?php

namespace App\Http\Controllers\Premium;

use App\Http\Controllers\Controller;
use App\Models\NewsEvent;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class NewsEventController extends Controller
{
    /**
     * Display a listing of news and events for premium users
     */
    public function index(Request $request): Response
    {
        $query = NewsEvent::with('creator:id,name')
            ->published()
            ->latest();

        // Advanced filtering for premium users
        if ($request->filled('search')) {
            $query->search($request->search);
        }

        if ($request->filled('type')) {
            $query->ofType($request->type);
        }

        if ($request->filled('category')) {
            $query->inCategory($request->category);
        }

        if ($request->filled('featured')) {
            $query->featured();
        }

        // Sorting options
        $sortField = $request->get('sort', 'publish_date');
        $sortOrder = $request->get('order', 'desc');
        
        $allowedSortFields = ['publish_date', 'title', 'view_count', 'created_at'];
        if (in_array($sortField, $allowedSortFields)) {
            $query->orderBy($sortField, $sortOrder);
        }

        $newsEvents = $query->paginate(12)->withQueryString();

        // Add additional data
        $newsEvents->getCollection()->transform(function ($item) {
            return array_merge($item->toArray(), [
                'type_color' => $item->type_color,
                'status_color' => $item->status_color,
                'formatted_publish_date' => $item->formatted_publish_date,
                'formatted_view_count' => $item->formatted_view_count,
                'display_excerpt' => $item->display_excerpt,
                'reading_time' => $item->reading_time,
            ]);
        });

        // Get statistics for premium dashboard
        $statistics = [
            'total_items' => NewsEvent::published()->count(),
            'total_news' => NewsEvent::published()->ofType('news')->count(),
            'total_events' => NewsEvent::published()->ofType('event')->count(),
            'total_announcements' => NewsEvent::published()->ofType('announcement')->count(),
            'total_tutorials' => NewsEvent::published()->ofType('tutorial')->count(),
            'featured_count' => NewsEvent::published()->featured()->count(),
            'total_views' => NewsEvent::published()->sum('view_count'),
            'latest_publish_date' => NewsEvent::published()->latest()->value('publish_date'),
        ];

        // Filter options for premium interface
        $filterOptions = [
            'types' => NewsEvent::getTypes(),
            'categories' => NewsEvent::getCategories(),
            'statuses' => NewsEvent::getStatuses(),
        ];

        return Inertia::render('premium/news-events/index', [
            'newsEvents' => $newsEvents,
            'statistics' => $statistics,
            'filterOptions' => $filterOptions,
            'filters' => $request->only(['search', 'type', 'category', 'featured', 'sort', 'order']),
        ]);
    }

    /**
     * Display the specified news/event with premium analytics
     */
    public function show(Request $request, NewsEvent $newsEvent): Response
    {
        // Ensure it's published
        if (!$newsEvent->is_published) {
            abort(404);
        }

        // Increment view count
        $newsEvent->incrementViewCount();

        // Load creator relationship
        $newsEvent->load('creator:id,name');

        // Add computed attributes
        $newsEventData = array_merge($newsEvent->toArray(), [
            'type_color' => $newsEvent->type_color,
            'status_color' => $newsEvent->status_color,
            'formatted_publish_date' => $newsEvent->formatted_publish_date,
            'formatted_view_count' => $newsEvent->formatted_view_count,
            'display_excerpt' => $newsEvent->display_excerpt,
            'reading_time' => $newsEvent->reading_time,
        ]);

        // Get related news/events (premium feature)
        $relatedItems = NewsEvent::published()
            ->where('id', '!=', $newsEvent->id)
            ->where(function ($query) use ($newsEvent) {
                $query->where('type', $newsEvent->type)
                      ->orWhere('category', $newsEvent->category);
            })
            ->latest()
            ->limit(6)
            ->get()
            ->map(function ($item) {
                return array_merge($item->toArray(), [
                    'type_color' => $item->type_color,
                    'formatted_publish_date' => $item->formatted_publish_date,
                    'formatted_view_count' => $item->formatted_view_count,
                    'display_excerpt' => $item->display_excerpt,
                ]);
            });

        // Premium analytics data
        $analytics = [
            'view_rank' => NewsEvent::published()
                ->where('view_count', '>', $newsEvent->view_count)
                ->count() + 1,
            'total_published' => NewsEvent::published()->count(),
            'category_rank' => NewsEvent::published()
                ->where('category', $newsEvent->category)
                ->where('view_count', '>', $newsEvent->view_count)
                ->count() + 1,
            'category_total' => NewsEvent::published()
                ->where('category', $newsEvent->category)
                ->count(),
            'type_rank' => NewsEvent::published()
                ->where('type', $newsEvent->type)
                ->where('view_count', '>', $newsEvent->view_count)
                ->count() + 1,
            'type_total' => NewsEvent::published()
                ->where('type', $newsEvent->type)
                ->count(),
            'view_percentile' => $this->calculateViewPercentile($newsEvent),
        ];

        return Inertia::render('premium/news-events/show', [
            'newsEvent' => $newsEventData,
            'relatedItems' => $relatedItems,
            'analytics' => $analytics,
        ]);
    }

    /**
     * Calculate view percentile for premium analytics
     */
    private function calculateViewPercentile(NewsEvent $newsEvent): float
    {
        $totalPublished = NewsEvent::published()->count();
        
        if ($totalPublished <= 1) {
            return 100;
        }

        $lowerCount = NewsEvent::published()
            ->where('view_count', '<', $newsEvent->view_count)
            ->count();

        return round(($lowerCount / ($totalPublished - 1)) * 100, 1);
    }
} 