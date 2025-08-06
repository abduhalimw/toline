<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Tryout;
use App\Models\TryoutSession;
use App\Models\Video;
use App\Models\NewsEvent;
use App\Models\Classes;
use App\Models\Question;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class DashboardController extends Controller
{
    /**
     * Display admin dashboard with system statistics and management tools
     */
    public function index()
    {
        $user = Auth::user();

        // System statistics
        $systemStats = [
            'active_users_today' => User::whereDate('last_login_at', today())->count(),
            'total_guests' => User::role('guest')->count(),
            'total_premium' => User::role('premium')->count(),
            'active_tryouts' => Tryout::where('status', 'published')->count(),
            'total_users' => User::count(),
            'new_users_this_month' => User::whereMonth('created_at', now()->month)
                ->whereYear('created_at', now()->year)
                ->count(),
            'total_videos' => Video::count(),
            'active_videos' => Video::where('status', 'active')->count(),
            'total_questions' => Question::count(),
            'total_classes' => Classes::count()
        ];

        // Recent activity overview
        $recentActivity = [
            'new_registrations_today' => User::whereDate('created_at', today())->count(),
            'tryouts_taken_today' => TryoutSession::whereDate('created_at', today())->count(),
            'videos_uploaded_this_week' => Video::whereBetween('created_at', [
                now()->startOfWeek(),
                now()->endOfWeek()
            ])->count(),
            'news_published_this_week' => NewsEvent::where('status', 'active')
                ->whereBetween('publish_date', [
                    now()->startOfWeek(),
                    now()->endOfWeek()
                ])->count()
        ];

        // Performance metrics
        $performanceMetrics = $this->getPerformanceMetrics();

        // Sticky notes / tasks
        $stickyNotes = [
            [
                'id' => 1,
                'task' => 'Update Pembahasan TPS Tryout 3',
                'completed' => true,
                'priority' => 'medium',
                'due_date' => '2025-06-20'
            ],
            [
                'id' => 2,
                'task' => 'Siapkan Tryout Minggu Ini',
                'completed' => false,
                'priority' => 'high',
                'due_date' => '2025-06-25'
            ],
            [
                'id' => 3,
                'task' => 'Upload Video Baru – Biologi',
                'completed' => false,
                'priority' => 'medium',
                'due_date' => '2025-06-28'
            ],
            [
                'id' => 4,
                'task' => 'Review Feedback User Premium',
                'completed' => false,
                'priority' => 'low',
                'due_date' => '2025-06-30'
            ],
            [
                'id' => 5,
                'task' => 'Backup Database Mingguan',
                'completed' => true,
                'priority' => 'high',
                'due_date' => '2025-06-21'
            ]
        ];

        // Recent users overview
        $recentUsers = User::with('roles')
            ->latest()
            ->take(5)
            ->get()
            ->map(function ($user) {
                return [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->getRoleName(),
                    'status' => $user->status,
                    'created_at' => $user->created_at->format('d M Y'),
                    'last_login' => $user->last_login_at?->diffForHumans() ?? 'Never'
                ];
            });

        // System alerts
        $systemAlerts = [
            [
                'type' => 'warning',
                'title' => 'Storage Usage',
                'message' => 'Video storage mencapai 78% kapasitas',
                'action_required' => true,
                'severity' => 'medium'
            ],
            [
                'type' => 'info',
                'title' => 'Backup Status',
                'message' => 'Backup otomatis berhasil dijalankan',
                'action_required' => false,
                'severity' => 'low'
            ],
            [
                'type' => 'success',
                'title' => 'System Performance',
                'message' => 'Semua sistem berjalan normal',
                'action_required' => false,
                'severity' => 'low'
            ]
        ];

        $dashboardData = [
            'welcome_message' => "Halo Admin {$user->name}! 👨‍💼",
            'tagline' => 'Kelola sistem TOONLINE dengan efisien',
            'system_stats' => $systemStats,
            'recent_activity' => $recentActivity,
            'performance_metrics' => $performanceMetrics,
            'sticky_notes' => $stickyNotes,
            'recent_users' => $recentUsers,
            'system_alerts' => $systemAlerts,
            'quick_actions' => [
                [
                    'title' => 'Buat Tryout Baru',
                    'description' => 'Tambah tryout untuk siswa',
                    'icon' => 'Plus',
                    'route' => 'admin.tryouts.create',
                    'color' => 'blue'
                ],
                [
                    'title' => 'Kelola Pengguna',
                    'description' => 'Manajemen user & role',
                    'icon' => 'Users',
                    'route' => 'admin.users.index',
                    'color' => 'green'
                ],
                [
                    'title' => 'Upload Video',
                    'description' => 'Tambah konten pembelajaran',
                    'icon' => 'Video',
                    'route' => 'admin.videos.create',
                    'color' => 'purple'
                ],
                [
                    'title' => 'Kelola Berita',
                    'description' => 'Publikasi & update',
                    'icon' => 'Newspaper',
                    'route' => 'admin.news-events.index',
                    'color' => 'red'
                ],
                [
                    'title' => 'Analisis Data',
                    'description' => 'Laporan & statistik',
                    'icon' => 'BarChart3',
                    'route' => '#',
                    'color' => 'indigo'
                ]
            ],
            'recent_actions' => [
                [
                    'action' => 'Video "Integral Parsial" berhasil diupload',
                    'user' => 'Admin System',
                    'time' => '2 jam yang lalu',
                    'type' => 'success'
                ],
                [
                    'action' => 'Tryout "UTBK Simulasi 2025" dipublikasikan',
                    'user' => 'Admin Sarah',
                    'time' => '4 jam yang lalu',
                    'type' => 'info'
                ],
                [
                    'action' => '15 user baru mendaftar hari ini',
                    'user' => 'System',
                    'time' => '6 jam yang lalu',
                    'type' => 'success'
                ]
            ]
        ];

        return Inertia::render('admin/dashboard', [
            'dashboardData' => $dashboardData
        ]);
    }

    /**
     * Get system performance metrics
     */
    private function getPerformanceMetrics()
    {
        // User growth trend (last 7 days)
        $userGrowth = [];
        for ($i = 6; $i >= 0; $i--) {
            $date = now()->subDays($i);
            $userGrowth[] = [
                'date' => $date->format('M d'),
                'users' => User::whereDate('created_at', $date)->count()
            ];
        }

        // Tryout participation trend (last 7 days)
        $tryoutParticipation = [];
        for ($i = 6; $i >= 0; $i--) {
            $date = now()->subDays($i);
            $tryoutParticipation[] = [
                'date' => $date->format('M d'),
                'sessions' => TryoutSession::whereDate('created_at', $date)->count()
            ];
        }

        // Top performing tryouts
        $topTryouts = Tryout::withCount('sessions')
            ->where('status', 'published')
            ->orderBy('sessions_count', 'desc')
            ->take(5)
            ->get()
            ->map(function ($tryout) {
                return [
                    'title' => $tryout->title,
                    'participants' => $tryout->sessions_count,
                    'completion_rate' => $this->calculateCompletionRate($tryout->id)
                ];
            });

        return [
            'user_growth' => $userGrowth,
            'tryout_participation' => $tryoutParticipation,
            'top_tryouts' => $topTryouts,
            'system_uptime' => '99.9%',
            'average_response_time' => '120ms',
            'error_rate' => '0.1%'
        ];
    }

    /**
     * Calculate tryout completion rate
     */
    private function calculateCompletionRate($tryoutId)
    {
        $totalSessions = TryoutSession::where('tryout_id', $tryoutId)->count();
        $completedSessions = TryoutSession::where('tryout_id', $tryoutId)
            ->where('status', 'completed')
            ->count();

        return $totalSessions > 0 ? round(($completedSessions / $totalSessions) * 100, 1) : 0;
    }
}
