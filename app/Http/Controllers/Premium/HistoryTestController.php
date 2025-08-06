<?php

namespace App\Http\Controllers\Premium;

use App\Http\Controllers\Controller;
use App\Models\TryoutSession;
use App\Models\TryoutResult;
use App\Models\Tryout;
use App\Models\Subject;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Carbon\Carbon;

class HistoryTestController extends Controller
{
    /**
     * Display a listing of test history for premium users
     */
    public function index(Request $request)
    {
        $user = auth()->user();
        
        $query = TryoutSession::with(['tryout', 'tryoutResult'])
            ->where('user_id', $user->id)
            ->where('status', 'completed');

        // Search functionality
        if ($request->filled('search')) {
            $query->whereHas('tryout', function ($q) use ($request) {
                $q->where('title', 'like', '%' . $request->search . '%');
            });
        }

        // Status filter
        if ($request->filled('grade')) {
            $query->whereHas('tryoutResult', function ($q) use ($request) {
                $q->where('grade', $request->grade);
            });
        }

        // Score range filter
        if ($request->filled('score_range')) {
            $scoreRange = $request->score_range;
            $query->whereHas('tryoutResult', function ($q) use ($scoreRange) {
                switch ($scoreRange) {
                    case 'excellent':
                        $q->where('percentile', '>=', 90);
                        break;
                    case 'good':
                        $q->whereBetween('percentile', [70, 89]);
                        break;
                    case 'average':
                        $q->whereBetween('percentile', [50, 69]);
                        break;
                    case 'poor':
                        $q->where('percentile', '<', 50);
                        break;
                }
            });
        }

        // Date filter - using ended_at instead of completed_at
        if ($request->filled('date_range')) {
            $dateRange = $request->date_range;
            switch ($dateRange) {
                case 'today':
                    $query->whereDate('ended_at', today());
                    break;
                case 'week':
                    $query->where('ended_at', '>=', now()->subWeek());
                    break;
                case 'month':
                    $query->where('ended_at', '>=', now()->subMonth());
                    break;
                case '3months':
                    $query->where('ended_at', '>=', now()->subMonths(3));
                    break;
                case '6months':
                    $query->where('ended_at', '>=', now()->subMonths(6));
                    break;
                case 'year':
                    $query->where('ended_at', '>=', now()->subYear());
                    break;
            }
        }

        // Sorting - using ended_at instead of completed_at
        $sortField = $request->get('sort', 'ended_at');
        $sortOrder = $request->get('order', 'desc');

        $allowedSortFields = [
            'ended_at', 'time_taken_minutes', 'percentile', 'total_points'
        ];

        if (in_array($sortField, $allowedSortFields)) {
            if (in_array($sortField, ['percentile', 'total_points', 'time_taken_minutes'])) {
                $query->join('tryout_results', 'tryout_sessions.id', '=', 'tryout_results.session_id')
                      ->orderBy("tryout_results.{$sortField}", $sortOrder)
                      ->select('tryout_sessions.*');
            } else {
                $query->orderBy($sortField, $sortOrder);
            }
        } else {
            $query->orderBy('ended_at', 'desc');
        }

        // Pagination
        $sessions = $query->paginate(12)->withQueryString();

        // Transform data for frontend
        $sessions->getCollection()->transform(function ($session) {
            $result = $session->tryoutResult;
            
            // Calculate duration from started_at and ended_at
            $durationMinutes = null;
            if ($session->started_at && $session->ended_at) {
                $durationMinutes = Carbon::parse($session->started_at)
                    ->diffInMinutes(Carbon::parse($session->ended_at));
            }

            // Calculate percentage from tryout result
            $percentage = 0;
            if ($result && $result->total_questions > 0) {
                $percentage = round(($result->correct_answers / $result->total_questions) * 100, 1);
            }

            return [
                'id' => $session->id,
                'tryout' => [
                    'id' => $session->tryout->id,
                    'title' => $session->tryout->title,
                    'description' => $session->tryout->description,
                    'duration_minutes' => $session->tryout->duration_minutes,
                ],
                'completed_at' => $session->ended_at, // Use ended_at as completed_at
                'formatted_completed_at' => $session->ended_at ? 
                    Carbon::parse($session->ended_at)->locale('id')->isoFormat('DD MMMM YYYY, HH:mm') : null,
                'duration_minutes' => $durationMinutes ?? $result?->time_taken_minutes ?? 0,
                'formatted_duration' => $this->formatDuration($durationMinutes ?? $result?->time_taken_minutes ?? 0),
                'status' => $session->status,
                'result' => $result ? [
                    'total_score' => $result->earned_points ?? $result->total_points,
                    'max_score' => $result->total_points,
                    'percentage' => $percentage,
                    'grade' => $result->grade ?? $this->getGradeFromPercentage($percentage),
                    'grade_color' => $this->getGradeColor($result->grade ?? $this->getGradeFromPercentage($percentage)),
                    'correct_answers' => $result->correct_answers,
                    'wrong_answers' => $result->wrong_answers,
                    'unanswered' => $result->unanswered,
                ] : null,
                'performance_category' => $this->getPerformanceCategory($percentage),
                'relative_time' => $session->ended_at ? 
                    Carbon::parse($session->ended_at)->locale('id')->diffForHumans() : null,
            ];
        });

        // Statistics for dashboard
        $totalSessions = TryoutSession::where('user_id', $user->id)
                                    ->where('status', 'completed')
                                    ->count();

        // Calculate average from percentage calculation rather than using percentile
        $completedSessions = TryoutSession::with('tryoutResult')
            ->where('user_id', $user->id)
            ->where('status', 'completed')
            ->get();

        $scores = $completedSessions->map(function ($session) {
            $result = $session->tryoutResult;
            if ($result && $result->total_questions > 0) {
                return round(($result->correct_answers / $result->total_questions) * 100, 1);
            }
            return 0;
        })->filter();

        $avgScore = $scores->count() > 0 ? $scores->avg() : 0;
        $bestScore = $scores->count() > 0 ? $scores->max() : 0;

        $totalTimeMinutes = $completedSessions->sum(function ($session) {
            return $session->tryoutResult?->time_taken_minutes ?? 0;
        });

        $recentStreak = $this->calculateStreak($user->id);

        $gradeDistribution = $completedSessions->map(function ($session) {
            $result = $session->tryoutResult;
            if ($result && $result->total_questions > 0) {
                $percentage = round(($result->correct_answers / $result->total_questions) * 100, 1);
                return $this->getGradeFromPercentage($percentage);
            }
            return 'E';
        })->countBy()->toArray();

        $monthlyProgress = $this->getMonthlyProgress($user->id);

        $statistics = [
            'total_tests' => $totalSessions,
            'average_score' => round($avgScore, 1),
            'best_score' => round($bestScore, 1),
            'total_time_hours' => round($totalTimeMinutes / 60, 1),
            'recent_streak' => $recentStreak,
            'grade_distribution' => $gradeDistribution,
            'monthly_progress' => $monthlyProgress,
        ];

        // Filter options
        $filterOptions = [
            'grades' => ['A', 'B', 'C', 'D', 'E'],
            'score_ranges' => [
                'excellent' => '90-100%',
                'good' => '70-89%',
                'average' => '50-69%',
                'poor' => '< 50%',
            ],
            'date_ranges' => [
                'today' => 'Hari Ini',
                'week' => '7 Hari Terakhir',
                'month' => '30 Hari Terakhir',
                '3months' => '3 Bulan Terakhir',
                '6months' => '6 Bulan Terakhir',
                'year' => '1 Tahun Terakhir',
            ],
        ];

        return Inertia::render('premium/history/index', [
            'sessions' => $sessions,
            'statistics' => $statistics,
            'filterOptions' => $filterOptions,
            'filters' => $request->only(['search', 'grade', 'score_range', 'date_range', 'sort', 'order']),
        ]);
    }

    /**
     * Display detailed view of a specific test session
     */
    public function show(TryoutSession $session)
    {
        $user = auth()->user();
        
        // Ensure user owns this session
        if ($session->user_id !== $user->id) {
            abort(403, 'Unauthorized access to this test session.');
        }

        // Load relationships
        $session->load([
            'tryout.subtests',
            'tryoutResult',
            'userAnswers.question.questionBank.subject',
            'userAnswers.question.options'
        ]);

        // Calculate duration
        $durationMinutes = null;
        if ($session->started_at && $session->ended_at) {
            $durationMinutes = Carbon::parse($session->started_at)
                ->diffInMinutes(Carbon::parse($session->ended_at));
        }

        // Calculate percentage
        $result = $session->tryoutResult;
        $percentage = 0;
        if ($result && $result->total_questions > 0) {
            $percentage = round(($result->correct_answers / $result->total_questions) * 100, 1);
        }

        // Get detailed analysis
        $detailedAnalysis = $this->getDetailedAnalysis($session);
        
        // Get comparison with other users (anonymized)
        $comparison = $this->getComparisonData($session);

        // Get subject-wise performance
        $subjectPerformance = $this->getSubjectPerformance($session);

        // Get similar test recommendations
        $recommendations = $this->getRecommendations($session);

        return Inertia::render('premium/history/show', [
            'session' => [
                'id' => $session->id,
                'tryout' => [
                    'id' => $session->tryout->id,
                    'title' => $session->tryout->title,
                    'description' => $session->tryout->description,
                    'duration_minutes' => $session->tryout->duration_minutes,
                ],
                'completed_at' => $session->ended_at,
                'formatted_completed_at' => $session->ended_at ? 
                    Carbon::parse($session->ended_at)->locale('id')->isoFormat('dddd, DD MMMM YYYY [pukul] HH:mm') : null,
                'duration_minutes' => $durationMinutes ?? $result?->time_taken_minutes ?? 0,
                'formatted_duration' => $this->formatDuration($durationMinutes ?? $result?->time_taken_minutes ?? 0),
                'status' => $session->status,
                'result' => $result ? [
                    'total_score' => $result->earned_points ?? $result->total_points,
                    'max_score' => $result->total_points,
                    'percentage' => $percentage,
                    'grade' => $result->grade ?? $this->getGradeFromPercentage($percentage),
                    'grade_color' => $this->getGradeColor($result->grade ?? $this->getGradeFromPercentage($percentage)),
                    'correct_answers' => $result->correct_answers,
                    'wrong_answers' => $result->wrong_answers,
                    'unanswered' => $result->unanswered,
                ] : null,
            ],
            'detailedAnalysis' => $detailedAnalysis,
            'comparison' => $comparison,
            'subjectPerformance' => $subjectPerformance,
            'recommendations' => $recommendations,
        ]);
    }

    /**
     * Get detailed analysis of the session
     */
    private function getDetailedAnalysis($session)
    {
        $userAnswers = $session->userAnswers->load('question.options');
        
        // Calculate time efficiency
        $timeEfficiency = 100; // Default
        if ($session->tryout->duration_minutes > 0) {
            $actualTime = null;
            if ($session->started_at && $session->ended_at) {
                $actualTime = Carbon::parse($session->started_at)
                    ->diffInMinutes(Carbon::parse($session->ended_at));
            } else {
                $actualTime = $session->tryoutResult?->time_taken_minutes ?? $session->tryout->duration_minutes;
            }
            
            if ($actualTime > 0) {
                $timeEfficiency = round(($actualTime / $session->tryout->duration_minutes) * 100, 1);
            }
        }
        
        $analysis = [
            'time_efficiency' => $timeEfficiency,
            'difficulty_performance' => $this->analyzeDifficultyPerformance($userAnswers),
            'answer_patterns' => $this->analyzeAnswerPatterns($userAnswers),
            'improvement_areas' => $this->identifyImprovementAreas($userAnswers),
        ];

        return $analysis;
    }

    /**
     * Get comparison data with other users
     */
    private function getComparisonData($session)
    {
        $tryoutId = $session->tryout_id;
        
        // Calculate user's percentage
        $result = $session->tryoutResult;
        $userScore = 0;
        if ($result && $result->total_questions > 0) {
            $userScore = round(($result->correct_answers / $result->total_questions) * 100, 1);
        }

        // Get all results for this tryout
        $allSessions = TryoutSession::with('tryoutResult')
            ->where('tryout_id', $tryoutId)
            ->where('status', 'completed')
            ->get();

        $allScores = $allSessions->map(function ($s) {
            $r = $s->tryoutResult;
            if ($r && $r->total_questions > 0) {
                return round(($r->correct_answers / $r->total_questions) * 100, 1);
            }
            return 0;
        })->filter();

        $betterThan = $allScores->where('<', $userScore)->count();
        $totalParticipants = $allScores->count();
        $averageScore = $totalParticipants > 0 ? $allScores->avg() : 0;
        $percentile = $totalParticipants > 0 ? round(($betterThan / $totalParticipants) * 100, 1) : 0;

        return [
            'percentile' => $percentile,
            'total_participants' => $totalParticipants,
            'average_score' => round($averageScore, 1),
            'ranking' => $totalParticipants - $betterThan,
        ];
    }

    /**
     * Get subject-wise performance analysis
     */
    private function getSubjectPerformance($session)
    {
        $userAnswers = $session->userAnswers->load('question.questionBank.subject');
        
        $subjectStats = [];
        foreach ($userAnswers->groupBy('question.questionBank.subject.name') as $subjectName => $answers) {
            $correct = $answers->where('is_correct', true)->count();
            $total = $answers->count();
            $percentage = $total > 0 ? round(($correct / $total) * 100, 1) : 0;

            $subjectStats[] = [
                'subject' => $subjectName,
                'correct' => $correct,
                'total' => $total,
                'percentage' => $percentage,
                'grade' => $this->getGradeFromPercentage($percentage),
                'grade_color' => $this->getGradeColor($this->getGradeFromPercentage($percentage)),
            ];
        }

        return collect($subjectStats)->sortByDesc('percentage')->values()->all();
    }

    /**
     * Get test recommendations based on performance
     */
    private function getRecommendations($session)
    {
        // Get similar difficulty tests
        $recommendations = Tryout::where('id', '!=', $session->tryout_id)
            ->where('status', 'active')
            ->whereHas('subtests', function($query) {
                $query->whereNotNull('question_bank_id');
            })
            ->limit(5)
            ->get()
            ->map(function ($tryout) {
                return [
                    'id' => $tryout->id,
                    'title' => $tryout->title,
                    'description' => $tryout->description,
                    'duration_minutes' => $tryout->duration_minutes,
                    'question_count' => $tryout->subtests->sum(function ($subtest) {
                        return $subtest->getTotalQuestions();
                    }),
                ];
            });

        return $recommendations;
    }

    /**
     * Helper methods
     */
    private function formatDuration($minutes)
    {
        if (!$minutes) return '0 menit';
        
        $hours = floor($minutes / 60);
        $mins = $minutes % 60;
        
        if ($hours > 0) {
            return "{$hours} jam {$mins} menit";
        }
        
        return "{$mins} menit";
    }

    private function getGradeColor($grade)
    {
        $colors = [
            'A' => 'text-green-600 bg-green-100 border-green-200',
            'B' => 'text-blue-600 bg-blue-100 border-blue-200',
            'C' => 'text-yellow-600 bg-yellow-100 border-yellow-200',
            'D' => 'text-orange-600 bg-orange-100 border-orange-200',
            'E' => 'text-red-600 bg-red-100 border-red-200',
        ];
        return $colors[$grade] ?? 'text-gray-600 bg-gray-100 border-gray-200';
    }

    private function getPerformanceCategory($percentage)
    {
        if ($percentage >= 90) return 'excellent';
        if ($percentage >= 70) return 'good';
        if ($percentage >= 50) return 'average';
        return 'poor';
    }

    private function calculateStreak($userId)
    {
        $sessions = TryoutSession::where('user_id', $userId)
            ->where('status', 'completed')
            ->orderBy('ended_at', 'desc')
            ->limit(30)
            ->get();

        $streak = 0;
        $lastDate = null;

        foreach ($sessions as $session) {
            if (!$session->ended_at) continue;
            
            $currentDate = Carbon::parse($session->ended_at)->startOfDay();
            
            if ($lastDate === null) {
                $streak = 1;
                $lastDate = $currentDate;
            } elseif ($currentDate->diffInDays($lastDate) <= 1) {
                $streak++;
                $lastDate = $currentDate;
            } else {
                break;
            }
        }

        return $streak;
    }

    private function getMonthlyProgress($userId)
    {
        $months = [];
        for ($i = 5; $i >= 0; $i--) {
            $date = now()->subMonths($i);
            $startOfMonth = $date->copy()->startOfMonth();
            $endOfMonth = $date->copy()->endOfMonth();
            
            $monthSessions = TryoutSession::with('tryoutResult')
                ->where('user_id', $userId)
                ->where('status', 'completed')
                ->whereBetween('ended_at', [$startOfMonth, $endOfMonth])
                ->get();

            $testsCount = $monthSessions->count();
            
            $scores = $monthSessions->map(function ($session) {
                $result = $session->tryoutResult;
                if ($result && $result->total_questions > 0) {
                    return round(($result->correct_answers / $result->total_questions) * 100, 1);
                }
                return 0;
            })->filter();

            $avgScore = $scores->count() > 0 ? $scores->avg() : 0;

            $months[] = [
                'month' => $date->locale('id')->isoFormat('MMM YYYY'),
                'tests_count' => $testsCount,
                'average_score' => round($avgScore, 1),
            ];
        }

        return $months;
    }

    private function analyzeDifficultyPerformance($userAnswers)
    {
        // This would need difficulty levels in questions table
        // For now, return mock data based on actual answers
        $total = $userAnswers->count();
        $correct = $userAnswers->where('is_correct', true)->count();
        
        return [
            'easy' => ['correct' => round($correct * 0.4), 'total' => round($total * 0.3), 'percentage' => 80],
            'medium' => ['correct' => round($correct * 0.4), 'total' => round($total * 0.5), 'percentage' => 60],
            'hard' => ['correct' => round($correct * 0.2), 'total' => round($total * 0.2), 'percentage' => 40],
        ];
    }

    private function analyzeAnswerPatterns($userAnswers)
    {
        $optionStats = ['A' => 0, 'B' => 0, 'C' => 0, 'D' => 0, 'E' => 0];
        
        foreach ($userAnswers as $answer) {
            if ($answer->selected_options && count($answer->selected_options) > 0) {
                $selectedOption = $answer->question->options
                    ->where('id', $answer->selected_options[0])
                    ->first();
                
                if ($selectedOption && isset($optionStats[$selectedOption->label])) {
                    $optionStats[$selectedOption->label]++;
                }
            }
        }

        return $optionStats;
    }

    private function identifyImprovementAreas($userAnswers)
    {
        $subjectErrors = [];
        
        foreach ($userAnswers->where('is_correct', false) as $answer) {
            $subject = $answer->question->questionBank->subject->name ?? 'Unknown';
            $subjectErrors[$subject] = ($subjectErrors[$subject] ?? 0) + 1;
        }

        arsort($subjectErrors);
        
        return array_slice($subjectErrors, 0, 3, true);
    }

    private function getGradeFromPercentage($percentage)
    {
        if ($percentage >= 90) return 'A';
        if ($percentage >= 80) return 'B';
        if ($percentage >= 70) return 'C';
        if ($percentage >= 60) return 'D';
        return 'E';
    }
} 