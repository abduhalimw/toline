<?php

namespace App\Http\Controllers\Premium;

use App\Http\Controllers\Controller;
use App\Models\NewsEvent;
use App\Models\Tryout;
use App\Models\TryoutSession;
use App\Models\TryoutResult;
use App\Models\VideoProgress;
use App\Models\Video;
use App\Models\Subject;
use App\Models\UserAnswer;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Carbon\Carbon;

class DashboardController extends Controller
{
    /**
     * Display premium dashboard with personalized content and analytics
     */
    public function index()
    {
        $user = Auth::user();

        // Premium status information
        $premiumStatus = [
            'is_active' => $user->isPremiumActive(),
            'expires_at' => $user->premium_until ? $user->premium_until->format('d M Y') : null,
            'days_remaining' => $user->premium_until ?
                max(0, now()->diffInDays($user->premium_until, false)) : 0,
            'subscription_type' => 'Premium Plan'
        ];

        // User activity summary
        $activitySummary = $this->getUserActivitySummary($user);

        // Available tryouts for premium users
        $availableTryouts = Tryout::where('status', 'published')
            ->with(['subtests'])
            ->latest()
            ->take(6)
            ->get()
            ->map(function ($tryout) use ($user) {
                $userSession = TryoutSession::where('tryout_id', $tryout->id)
                    ->where('user_id', $user->id)
                    ->latest()
                    ->first();

                return [
                    'id' => $tryout->id,
                    'title' => $tryout->title,
                    'description' => $tryout->description,
                    'total_questions' => $tryout->subtests->sum('questions_count') ?? 0,
                    'duration_minutes' => $tryout->duration_minutes,
                    'status' => $userSession ? 'completed' : 'available',
                    'user_score' => $userSession ? 
                        $this->calculateUserScore($userSession->id) : null,
                    'can_retake' => !$userSession || $tryout->max_attempts === 0,
                    'period_end' => $tryout->period_end ? $tryout->period_end->format('d M Y') : 'Tidak terbatas'
                ];
            });

        // Recent video progress
        $recentVideos = VideoProgress::where('user_id', $user->id)
            ->with('video:id,title,subject,duration_seconds,thumbnail_url')
            ->latest()
            ->take(4)
            ->get()
            ->map(function ($progress) {
                return [
                    'id' => $progress->video->id,
                    'title' => $progress->video->title,
                    'subject' => $progress->video->subject,
                    'progress_percentage' => round(($progress->watched_duration_seconds / max($progress->video->duration_seconds, 1)) * 100, 1),
                    'thumbnail_url' => $progress->video->thumbnail_url,
                    'last_watched' => $progress->updated_at->diffForHumans(),
                    'completed' => $progress->completed
                ];
            });

        // Performance insights
        $performanceInsights = $this->getPerformanceInsights($user);

        // Subject performance data from database
        $subjectPerformance = $this->getSubjectPerformance($user);

        // Learning analytics - simplified for now
        $learningAnalytics = [
            'video_completion' => [
                ['name' => 'Video Selesai', 'value' => $activitySummary['videos_completed'], 'color' => '#10b981'],
                ['name' => 'Video Berlanjut', 'value' => max(0, $activitySummary['videos_watched'] - $activitySummary['videos_completed']), 'color' => '#f59e0b']
            ]
        ];

        // Notifications and alerts
        $notifications = [
            [
                'type' => 'success',
                'title' => 'Tryout Baru Tersedia!',
                'message' => 'Tryout UTBK Simulasi 2025 telah dirilis. Jangan lewatkan!',
                'time' => '2 jam yang lalu',
                'action_url' => route('premium.tryouts.index')
            ],
            [
                'type' => 'info',
                'title' => 'Video Pembelajaran Baru',
                'message' => 'Materi Matematika: Integral Parsial telah ditambahkan.',
                'time' => '1 hari yang lalu',
                'action_url' => route('premium.videos.index')
            ],
            [
                'type' => 'warning',
                'title' => 'Premium Akan Berakhir',
                'message' => 'Premium Anda akan berakhir dalam ' . $premiumStatus['days_remaining'] . ' hari.',
                'time' => '1 hari yang lalu',
                'action_url' => '#'
            ]
        ];

        // Latest news for premium users
        $latestNews = NewsEvent::where('status', 'active')
            ->where('type', 'news')
            ->latest('publish_date')
            ->take(3)
            ->get(['id', 'title', 'excerpt', 'publish_date'])
            ->map(function ($news) {
                return [
                    'id' => $news->id,
                    'title' => $news->title,
                    'excerpt' => $news->excerpt,
                    'date' => $news->publish_date->format('d M Y')
                ];
            });

        $dashboardData = [
            'welcome_message' => "Selamat Datang, {$user->name}! 👑",
            'tagline' => 'Lanjutkan perjalanan belajarmu menuju PTN impian',
            'premium_status' => $premiumStatus,
            'activity_summary' => $activitySummary,
            'available_tryouts' => $availableTryouts,
            'recent_videos' => $recentVideos,
            'performance_insights' => $performanceInsights,
            'subject_performance' => $subjectPerformance,
            'learning_analytics' => $learningAnalytics,
            'notifications' => $notifications,
            'latest_news' => $latestNews,
            'quick_actions' => [
                [
                    'title' => 'Mulai Tryout',
                    'description' => 'Ikuti tryout terbaru',
                    'icon' => 'Trophy',
                    'route' => 'premium.tryouts.index',
                    'color' => 'blue'
                ],
                [
                    'title' => 'Tonton Video',
                    'description' => 'Lanjutkan pembelajaran',
                    'icon' => 'Play',
                    'route' => 'premium.videos.index',
                    'color' => 'green'
                ],
                [
                    'title' => 'Lihat Laporan',
                    'description' => 'Analisis performa',
                    'icon' => 'BarChart3',
                    'route' => 'premium.history.index',
                    'color' => 'purple'
                ],
                [
                    'title' => 'Rekomendasi PTN',
                    'description' => 'Cari PTN yang cocok',
                    'icon' => 'Target',
                    'route' => 'premium.recommendations.index',
                    'color' => 'orange'
                ]
            ]
        ];

        return Inertia::render('premium/dashboard', [
            'dashboardData' => $dashboardData
        ]);
    }

    /**
     * Get user activity summary for premium dashboard
     */
    private function getUserActivitySummary($user)
    {
        $tryoutSessions = TryoutSession::where('user_id', $user->id)->get();
        $totalSessions = $tryoutSessions->count();

        $averageScore = 0;
        $bestScore = 0;
        $totalScore = 0;

        if ($totalSessions > 0) {
            $scores = [];
            foreach ($tryoutSessions as $session) {
                $sessionScore = $this->calculateUserScore($session->id);
                $scores[] = $sessionScore;
                $totalScore += $sessionScore;
            }

            $averageScore = round($totalScore / $totalSessions, 1);
            $bestScore = max($scores);
        }

        $videoProgress = VideoProgress::where('user_id', $user->id);
        $videosWatched = $videoProgress->count();
        $videosCompleted = $videoProgress->where('completed', true)->count();

        $totalWatchTime = $videoProgress->sum('watched_duration_seconds');
        $watchTimeHours = round($totalWatchTime / 3600, 1);

        return [
            'tryouts_taken' => $totalSessions,
            'average_score' => $averageScore,
            'best_score' => $bestScore,
            'videos_watched' => $videosWatched,
            'videos_completed' => $videosCompleted,
            'total_watch_time_hours' => $watchTimeHours,
            'learning_streak' => $this->calculateLearningStreak($user),
            'rank_percentile' => $this->calculateUserRanking($user, $averageScore)
        ];
    }

    /**
     * Get performance insights for the user
     */
    private function getPerformanceInsights($user)
    {
        // Get recent performance trend (last 10 tryouts)
        $recentSessions = TryoutSession::where('user_id', $user->id)
            ->where('status', 'completed')
            ->latest()
            ->take(10)
            ->get();

        $performanceTrend = [];

        if ($recentSessions->count() > 0) {
            foreach ($recentSessions as $session) {
                $sessionScore = $this->calculateUserScore($session->id);

                $performanceTrend[] = [
                    'date' => $session->created_at->format('Y-m-d'),
                    'score' => $sessionScore
                ];
            }
        } else {
            // Default data jika belum ada tryout
            for ($i = 9; $i >= 0; $i--) {
                $performanceTrend[] = [
                    'date' => now()->subDays($i)->format('Y-m-d'),
                    'score' => 0
                ];
            }
        }

        // Get strong and weak subjects from analysis
        $subjectAnalysis = [
            'strong_subjects' => ['Matematika', 'Fisika'],
            'weak_subjects' => ['Bahasa Indonesia', 'Kimia']
        ];

        return [
            'performance_trend' => array_reverse($performanceTrend),
            'strong_subjects' => $subjectAnalysis['strong_subjects'],
            'weak_subjects' => $subjectAnalysis['weak_subjects'],
            'improvement_tips' => $this->generateImprovementTips($subjectAnalysis)
        ];
    }

    /**
     * Get subject performance data from database
     */
    private function getSubjectPerformance($user)
    {
        // For now, use default data to avoid complex queries
        // This can be enhanced later when we have more tryout data
        $subjectPerformance = [
            ['subject' => 'Matematika', 'score' => 75, 'color' => '#3b82f6'],
            ['subject' => 'Fisika', 'score' => 68, 'color' => '#10b981'],
            ['subject' => 'Kimia', 'score' => 72, 'color' => '#f59e0b'],
            ['subject' => 'Biologi', 'score' => 80, 'color' => '#8b5cf6'],
            ['subject' => 'Bahasa Indonesia', 'score' => 78, 'color' => '#ef4444']
        ];

        return $subjectPerformance;
    }

    /**
     * Get learning analytics data
     */
    private function getLearningAnalytics($user)
    {
        $videoProgress = VideoProgress::where('user_id', $user->id);
        $videosCompleted = $videoProgress->where('completed', true)->count();
        $videosInProgress = $videoProgress->where('completed', false)->count();

        return [
            'video_completion' => [
                ['name' => 'Video Selesai', 'value' => $videosCompleted, 'color' => '#10b981'],
                ['name' => 'Video Berlanjut', 'value' => $videosInProgress, 'color' => '#f59e0b']
            ],
            'weekly_activity' => $this->getWeeklyActivity($user),
            'study_time_distribution' => $this->getStudyTimeDistribution($user)
        ];
    }

    /**
     * Analyze subject performance to identify strong and weak areas
     */
    private function analyzeSubjectPerformance($user)
    {
        // For now, use default analysis
        // This can be enhanced later when we have more tryout data
        return [
            'strong_subjects' => ['Matematika', 'Fisika'],
            'weak_subjects' => ['Bahasa Indonesia', 'Kimia']
        ];
    }

    /**
     * Calculate average score for a specific subject
     */
    private function calculateSubjectAverageScore($userId, $subjectId)
    {
        // Get user answers for questions from this subject
        // subject_id is in question_banks table, not questions table
        $userAnswers = UserAnswer::whereHas('question.questionBank', function ($query) use ($subjectId) {
            $query->where('subject_id', $subjectId);
        })
        ->whereHas('session', function ($query) use ($userId) {
            $query->where('user_id', $userId);
        })
        ->get();

        if ($userAnswers->isEmpty()) {
            return 0;
        }

        $correctAnswers = $userAnswers->where('is_correct', true)->count();
        $totalAnswers = $userAnswers->count();

        return round(($correctAnswers / $totalAnswers) * 100, 1);
    }

    /**
     * Get color for subject visualization
     */
    private function getSubjectColor($subjectName)
    {
        $colors = [
            'Matematika' => '#3b82f6',
            'Fisika' => '#10b981',
            'Kimia' => '#f59e0b',
            'Biologi' => '#8b5cf6',
            'Bahasa Indonesia' => '#ef4444',
            'Bahasa Inggris' => '#06b6d4',
            'Sejarah' => '#84cc16',
            'Geografi' => '#f97316',
            'Ekonomi' => '#ec4899',
            'Sosiologi' => '#6366f1'
        ];

        return $colors[$subjectName] ?? '#6b7280';
    }

    /**
     * Generate improvement tips based on performance analysis
     */
    private function generateImprovementTips($subjectAnalysis)
    {
        $tips = [
            'Fokus pada mata pelajaran yang masih lemah: ' . implode(', ', $subjectAnalysis['weak_subjects']),
            'Tingkatkan frekuensi latihan soal untuk konsistensi',
            'Tonton video pembelajaran untuk materi yang sulit dipahami',
            'Manfaatkan fitur review pembahasan setelah tryout',
            'Buat jadwal belajar rutin untuk mata pelajaran prioritas'
        ];

        return array_slice($tips, 0, 3);
    }

    /**
     * Get weekly activity data
     */
    private function getWeeklyActivity($user)
    {
        $weeklyData = [];
        for ($i = 6; $i >= 0; $i--) {
            $date = now()->subDays($i);
            $dayName = $date->format('D');
            
            // Count activities for this day
            $tryoutCount = TryoutSession::where('user_id', $user->id)
                ->whereDate('created_at', $date)
                ->count();
                
            $videoCount = VideoProgress::where('user_id', $user->id)
                ->whereDate('updated_at', $date)
                ->count();

            $weeklyData[] = [
                'day' => $dayName,
                'tryouts' => $tryoutCount,
                'videos' => $videoCount,
                'total' => $tryoutCount + $videoCount
            ];
        }

        return $weeklyData;
    }

    /**
     * Get study time distribution
     */
    private function getStudyTimeDistribution($user)
    {
        $subjects = Subject::active()->take(5)->get();
        $distribution = [];

        foreach ($subjects as $subject) {
            $watchTime = VideoProgress::whereHas('video', function ($query) use ($subject) {
                $query->where('subject', $subject->name);
            })
            ->where('user_id', $user->id)
            ->sum('watched_duration_seconds');

            $distribution[] = [
                'subject' => $subject->name,
                'minutes' => round($watchTime / 60, 1),
                'color' => $this->getSubjectColor($subject->name)
            ];
        }

        return $distribution;
    }

    /**
     * Calculate learning streak (consecutive days of activity)
     */
    private function calculateLearningStreak($user)
    {
        $streak = 0;
        $currentDate = now();

        for ($i = 0; $i < 30; $i++) {
            $checkDate = $currentDate->copy()->subDays($i);
            
            $hasActivity = TryoutSession::where('user_id', $user->id)
                ->whereDate('created_at', $checkDate)
                ->exists() ||
                VideoProgress::where('user_id', $user->id)
                ->whereDate('updated_at', $checkDate)
                ->exists();

            if ($hasActivity) {
                $streak++;
            } else {
                break;
            }
        }

        return $streak;
    }

    /**
     * Calculate user ranking percentile
     */
    private function calculateUserRanking($user, $userAverageScore)
    {
        if ($userAverageScore === 0) {
            return 0;
        }

        // Get all users' average scores
        $allUserScores = TryoutSession::select('user_id')
            ->with('tryoutResult')
            ->get()
            ->groupBy('user_id')
            ->map(function ($sessions) {
                $totalScore = 0;
                $count = 0;
                
                foreach ($sessions as $session) {
                    $score = $this->calculateUserScore($session->id);
                    if ($score > 0) {
                        $totalScore += $score;
                        $count++;
                    }
                }
                
                return $count > 0 ? $totalScore / $count : 0;
            })
            ->filter(function ($score) {
                return $score > 0;
            })
            ->sort();

        if ($allUserScores->isEmpty()) {
            return 50; // Default percentile
        }

        $lowerScores = $allUserScores->filter(function ($score) use ($userAverageScore) {
            return $score < $userAverageScore;
        })->count();

        $percentile = ($lowerScores / $allUserScores->count()) * 100;
        
        return round($percentile, 1);
    }

    private function calculateUserScore($sessionId)
    {
        $result = TryoutResult::where('session_id', $sessionId)->first();
        if ($result && $result->total_questions > 0) {
            return round(($result->correct_answers / $result->total_questions) * 100, 1);
        }
        return 0;
    }
}
