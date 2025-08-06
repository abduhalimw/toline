<?php

namespace App\Http\Controllers\Guest;

use App\Http\Controllers\Controller;
use App\Models\NewsEvent;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class NewsEventController extends Controller
{
    /**
     * Display a listing of news and events for guest users (public access)
     */
    public function index(Request $request): Response
    {
        $query = NewsEvent::published()
            ->latest();

        // Basic filtering for guest users
        if ($request->filled('search')) {
            $query->search($request->search);
        }

        if ($request->filled('type')) {
            $query->ofType($request->type);
        }

        if ($request->filled('category')) {
            $query->inCategory($request->category);
        }

        // Guest dapat melihat featured content
        if ($request->filled('featured') && $request->boolean('featured')) {
            $query->featured();
        }

        // Basic sorting options for guests
        $sortField = $request->get('sort', 'publish_date');
        $sortOrder = $request->get('order', 'desc');

        $allowedSortFields = ['publish_date', 'title', 'view_count'];
        if (in_array($sortField, $allowedSortFields)) {
            $query->orderBy($sortField, $sortOrder);
        }

        $newsEvents = $query->paginate(9)->withQueryString();

        // Add computed attributes for guest view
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

        // Basic statistics for guest dashboard
        $statistics = [
            'total_items' => NewsEvent::published()->count(),
            'total_news' => NewsEvent::published()->ofType('news')->count(),
            'total_events' => NewsEvent::published()->ofType('event')->count(),
            'total_announcements' => NewsEvent::published()->ofType('announcement')->count(),
            'featured_count' => NewsEvent::published()->featured()->count(),
            'latest_publish_date' => NewsEvent::published()->latest()->value('publish_date'),
        ];

        // Filter options for guest interface
        $filterOptions = [
            'types' => NewsEvent::getTypes(),
            'categories' => NewsEvent::getCategories(),
        ];

        return Inertia::render('guest/news-events/index', [
            'newsEvents' => $newsEvents,
            'statistics' => $statistics,
            'filterOptions' => $filterOptions,
            'filters' => $request->only(['search', 'type', 'category', 'featured', 'sort', 'order']),
        ]);
    }

    /**
     * Display the specified news/event for guest users
     */
    public function show(Request $request, NewsEvent $newsEvent): Response
    {
        // Ensure it's published
        if (!$newsEvent->is_published) {
            abort(404);
        }

        // Increment view count (guests can contribute to view count)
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

        // Get related news/events (limited for guests)
        $relatedItems = NewsEvent::published()
            ->where('id', '!=', $newsEvent->id)
            ->where(function ($query) use ($newsEvent) {
                $query->where('type', $newsEvent->type)
                      ->orWhere('category', $newsEvent->category);
            })
            ->latest()
            ->limit(4) // Limit to 4 for guests vs 6 for premium
            ->get()
            ->map(function ($item) {
                return array_merge($item->toArray(), [
                    'type_color' => $item->type_color,
                    'formatted_publish_date' => $item->formatted_publish_date,
                    'formatted_view_count' => $item->formatted_view_count,
                    'display_excerpt' => $item->display_excerpt,
                ]);
            });

        // Basic stats for guests (no premium analytics)
        $basicStats = [
            'total_published' => NewsEvent::published()->count(),
            'category_total' => NewsEvent::published()
                ->where('category', $newsEvent->category)
                ->count(),
            'type_total' => NewsEvent::published()
                ->where('type', $newsEvent->type)
                ->count(),
        ];

        return Inertia::render('guest/news-events/show', [
            'newsEvent' => $newsEventData,
            'relatedItems' => $relatedItems,
            'basicStats' => $basicStats,
            'upgradePrompt' => [
                'title' => 'Upgrade ke Premium',
                'description' => 'Dapatkan analytics mendalam, konten eksklusif, dan fitur premium lainnya',
                'benefits' => [
                    'Analytics konten premium',
                    'Ranking dan persentil views',
                    'Konten terkait lebih banyak',
                    'Notifikasi konten baru',
                ]
            ]
        ]);
    }
}
