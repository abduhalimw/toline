<?php

namespace App\Http\Controllers\Premium;

use App\Http\Controllers\Controller;
use App\Models\Tryout;
use App\Models\TryoutSession;
use App\Models\TryoutResult;
use App\Models\UserAnswer;
use App\Models\Question;
use App\Models\Subtest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Database\UniqueConstraintViolationException;
use Inertia\Inertia;

class TryoutController extends Controller
{
    /**
     * Display tryouts for premium users (full access)
     */
    public function index()
    {
        $user = Auth::user();

        // Get all published tryouts with user sessions
        $allTryouts = Tryout::where('status', Tryout::STATUS_PUBLISHED)
            ->with(['subtests', 'sessions' => function ($query) use ($user) {
                $query->where('user_id', $user->id)
                      ->with('userAnswers')
                      ->orderBy('created_at', 'desc');
            }])
            ->orderBy('created_at', 'desc')
            ->get();

        // Separate attempted and not attempted tryouts
        $attemptedTryouts = collect();
        $notAttemptedTryouts = collect();

        foreach ($allTryouts as $tryout) {
            $userSessions = $tryout->sessions;
            $hasAttempted = $userSessions->isNotEmpty();

            $tryoutData = [
                    'id' => $tryout->id,
                    'title' => $tryout->title,
                    'description' => $tryout->description,
                    'type' => $tryout->type,
                    'type_name' => $tryout->type_name,
                    'timer_type' => $tryout->timer_type,
                    'timer_type_name' => $tryout->timer_type_name,
                    'duration_minutes' => $tryout->duration_minutes,
                    'period_start' => $tryout->period_start,
                    'period_end' => $tryout->period_end,
                'max_attempts' => $tryout->max_attempts,
                'passing_score' => $tryout->passing_score,
                    'total_questions' => $tryout->subtests->sum(function ($subtest) {
                        return $subtest->questions_count ?? 0;
                    }),
                    'total_subtests' => $tryout->subtests->count(),
                'is_active' => $tryout->period_start <= now() && $tryout->period_end >= now(),
                    'has_attempted' => $hasAttempted,
                'attempts_count' => $userSessions->count(),
                'attempts_left' => $tryout->max_attempts > 0 ?
                    max(0, $tryout->max_attempts - $userSessions->count()) : 'unlimited',
            ];

            if ($hasAttempted) {
                // Add session data for attempted tryouts
                $latestSession = $userSessions->first();
                $bestSession = $userSessions->sortByDesc(function ($session) {
                    return $session->userAnswers->sum('points_earned');
                })->first();

                $tryoutData['latest_session'] = [
                    'id' => $latestSession->id,
                    'started_at' => $latestSession->started_at,
                    'finished_at' => $latestSession->finished_at,
                    'status' => $latestSession->status,
                    'total_score' => $latestSession->userAnswers->sum('points_earned'),
                    'correct_answers' => $latestSession->userAnswers->where('is_correct', true)->count(),
                    'total_questions' => $latestSession->userAnswers->count(),
                ];

                $tryoutData['best_session'] = [
                    'id' => $bestSession->id,
                    'total_score' => $bestSession->userAnswers->sum('points_earned'),
                    'correct_answers' => $bestSession->userAnswers->where('is_correct', true)->count(),
                    'percentage' => $bestSession->userAnswers->count() > 0 ?
                        round(($bestSession->userAnswers->where('is_correct', true)->count() / $bestSession->userAnswers->count()) * 100, 1) : 0,
                ];

                $tryoutData['all_sessions'] = $userSessions->map(function ($session) {
                    return [
                        'id' => $session->id,
                        'started_at' => $session->started_at,
                        'finished_at' => $session->finished_at,
                        'status' => $session->status,
                        'total_score' => $session->userAnswers->sum('points_earned'),
                        'correct_answers' => $session->userAnswers->where('is_correct', true)->count(),
                        'total_questions' => $session->userAnswers->count(),
                        'percentage' => $session->userAnswers->count() > 0 ?
                            round(($session->userAnswers->where('is_correct', true)->count() / $session->userAnswers->count()) * 100, 1) : 0,
                ];
            });

                $attemptedTryouts->push($tryoutData);
            } else {
                $notAttemptedTryouts->push($tryoutData);
            }
        }

        // Enhanced user statistics
        $allSessions = TryoutSession::where('user_id', $user->id)
            ->with('userAnswers')
            ->get();

        $userStats = [
            'total_tryouts_available' => $allTryouts->count(),
            'total_attempted' => $attemptedTryouts->count(),
            'not_attempted' => $notAttemptedTryouts->count(),
            'total_sessions' => $allSessions->count(),
            'completed_sessions' => $allSessions->where('status', 'completed')->count(),
            'average_score' => $allSessions->where('status', 'completed')->avg(function ($session) {
                return $session->userAnswers->sum('points_earned');
            }) ?? 0,
            'best_score' => $allSessions->where('status', 'completed')->max(function ($session) {
                return $session->userAnswers->sum('points_earned');
            }) ?? 0,
            'average_percentage' => $allSessions->where('status', 'completed')->avg(function ($session) {
                return $session->userAnswers->count() > 0 ?
                    ($session->userAnswers->where('is_correct', true)->count() / $session->userAnswers->count()) * 100 : 0;
            }) ?? 0,
            'total_study_time' => $allSessions->where('status', 'completed')->sum('duration_minutes'),
            'this_week_sessions' => $allSessions->where('created_at', '>=', now()->startOfWeek())->count(),
            'this_month_sessions' => $allSessions->where('created_at', '>=', now()->startOfMonth())->count(),
        ];

        // Performance trend for last 30 days
        $performanceTrend = [];
        for ($i = 29; $i >= 0; $i--) {
            $date = now()->subDays($i);
            $daySessions = $allSessions->where('created_at', '>=', $date->startOfDay())
                                     ->where('created_at', '<=', $date->endOfDay())
                                     ->where('status', 'completed');

            $avgScore = $daySessions->avg(function ($session) {
                return $session->userAnswers->count() > 0 ?
                    ($session->userAnswers->where('is_correct', true)->count() / $session->userAnswers->count()) * 100 : 0;
            }) ?? 0;

            $performanceTrend[] = [
                'date' => $date->format('Y-m-d'),
                'score' => round($avgScore, 1),
                'sessions' => $daySessions->count(),
            ];
        }

        return Inertia::render('premium/tryouts/index', [
            'attempted_tryouts' => $attemptedTryouts->values(),
            'not_attempted_tryouts' => $notAttemptedTryouts->values(),
            'user_stats' => $userStats,
            'performance_trend' => $performanceTrend,
            'premium_features' => [
                'unlimited_attempts' => true,
                'detailed_analytics' => true,
                'question_review' => true,
                'performance_tracking' => true,
                'download_reports' => true,
                'compare_attempts' => true,
            ]
        ]);
    }

    /**
     * Show tryout details for premium users
     */
    public function show(Tryout $tryout)
    {
        $user = Auth::user();

        // Cek session yang sudah ada
        $userSessions = TryoutSession::where('tryout_id', $tryout->id)
            ->where('user_id', $user->id)
            ->with(['userAnswers.question.options', 'userAnswers.question.questionBank'])
            ->orderBy('created_at', 'desc')
            ->get();

        // Load tryout dengan relasi yang benar: subtests -> questionBank -> subject
        $tryout->load(['subtests.questionBank.subject', 'subtests.questionBank.questions.options']);

        // Calculate detailed statistics
        $totalAttempts = $userSessions->count();
        $completedAttempts = $userSessions->where('status', 'completed')->count();
        $hasAttempted = $totalAttempts > 0;

        // Best and latest session analysis
        $bestSession = null;
        $latestSession = null;
        $averageScore = 0;
        $improvementRate = 0;

        if ($hasAttempted) {
            $completedSessions = $userSessions->where('status', 'completed');

            if ($completedSessions->isNotEmpty()) {
                $bestSession = $completedSessions->sortByDesc(function ($session) {
                    return $session->userAnswers->where('is_correct', true)->count();
                })->first();

                $latestSession = $completedSessions->first();

                $averageScore = $completedSessions->avg(function ($session) {
                    $correct = $session->userAnswers->where('is_correct', true)->count();
                    $total = $session->userAnswers->count();
                    return $total > 0 ? ($correct / $total) * 100 : 0;
                });

                // Calculate improvement rate (last 3 attempts vs first 3)
                if ($completedSessions->count() >= 3) {
                    $recent = $completedSessions->take(3);
                    $early = $completedSessions->slice(-3);

                    $recentAvg = $recent->avg(function ($session) {
                        $correct = $session->userAnswers->where('is_correct', true)->count();
                        $total = $session->userAnswers->count();
                        return $total > 0 ? ($correct / $total) * 100 : 0;
                    });

                    $earlyAvg = $early->avg(function ($session) {
                        $correct = $session->userAnswers->where('is_correct', true)->count();
                        $total = $session->userAnswers->count();
                        return $total > 0 ? ($correct / $total) * 100 : 0;
                    });

                    $improvementRate = $recentAvg - $earlyAvg;
                }
            }
        }

        // Detailed subtest analysis
        $subtestDetails = $tryout->subtests->map(function ($subtest) use ($userSessions) {
            // Get questions count from question bank
            $questionsCount = $subtest->questionBank ? $subtest->questionBank->questions->count() : 0;
            $totalPoints = $subtest->questionBank ? $subtest->questionBank->questions->sum('points') : 0;

            // Get difficulty distribution from question bank
            $difficultyDistribution = [];
            if ($subtest->questionBank && $subtest->questionBank->questions->isNotEmpty()) {
                $difficultyDistribution = $subtest->questionBank->questions
                    ->groupBy('difficulty')
                    ->map(function ($questions, $difficulty) {
                        return [
                            'level' => $difficulty,
                            'count' => $questions->count(),
                            'points' => $questions->sum('points')
                        ];
                    })->values()->toArray();
            }

            $subtestData = [
                'id' => $subtest->id,
                'name' => $subtest->name,
                'subject_name' => $subtest->questionBank && $subtest->questionBank->subject ?
                    $subtest->questionBank->subject->name : 'Unknown',
                'duration_minutes' => $subtest->duration_minutes,
                'questions_count' => $questionsCount,
                'total_points' => $totalPoints,
                'difficulty_distribution' => $difficultyDistribution,
            ];

            // Add user performance for this subtest if attempted
            if ($userSessions->isNotEmpty()) {
                $subtestResults = collect();
                foreach ($userSessions->where('status', 'completed') as $session) {
                    $sessionSubtestResults = $session->userAnswers->filter(function ($result) use ($subtest) {
                        return $result->question &&
                               $result->question->questionBank &&
                               $result->question->questionBank->id === $subtest->question_bank_id;
                    });

                    if ($sessionSubtestResults->isNotEmpty()) {
                        $subtestResults->push([
                            'session_id' => $session->id,
                            'correct' => $sessionSubtestResults->where('is_correct', true)->count(),
                            'total' => $sessionSubtestResults->count(),
                            'percentage' => $sessionSubtestResults->count() > 0 ?
                                round(($sessionSubtestResults->where('is_correct', true)->count() / $sessionSubtestResults->count()) * 100, 1) : 0
                        ]);
                    }
                }

                $subtestData['user_performance'] = [
                    'attempts' => $subtestResults->count(),
                    'best_percentage' => $subtestResults->max('percentage') ?? 0,
                    'average_percentage' => $subtestResults->avg('percentage') ?? 0,
                    'latest_percentage' => $subtestResults->first()['percentage'] ?? 0,
                    'improvement_trend' => $subtestResults->count() >= 2 ?
                        ($subtestResults->first()['percentage'] - $subtestResults->last()['percentage']) : 0
                ];
            } else {
                $subtestData['user_performance'] = null;
            }

            return $subtestData;
        });

        $tryoutData = [
            'id' => $tryout->id,
            'title' => $tryout->title,
            'description' => $tryout->description,
            'instructions' => $tryout->instructions,
            'type' => $tryout->type,
            'type_name' => $tryout->type_name,
            'timer_type' => $tryout->timer_type,
            'timer_type_name' => $tryout->timer_type_name,
            'duration_minutes' => $tryout->duration_minutes,
            'period_start' => $tryout->period_start,
            'period_end' => $tryout->period_end,
            'max_attempts' => $tryout->max_attempts,
            'passing_score' => $tryout->passing_score,
            'shuffle_questions' => $tryout->shuffle_questions,
            'show_result_immediately' => $tryout->show_result_immediately,
            'allow_review' => $tryout->allow_review,
            'status' => $tryout->status,
            'created_at' => $tryout->created_at,
            'updated_at' => $tryout->updated_at,
            'subtests' => $subtestDetails,
            'total_questions' => $subtestDetails->sum('questions_count'),
            'total_points' => $subtestDetails->sum('total_points'),
            'estimated_duration' => $tryout->subtests->sum('duration_minutes'),
        ];

        // Enhanced session history with detailed analysis
        $sessionHistory = $userSessions->map(function ($session) use ($tryout) {
            $totalQuestions = $session->userAnswers->count();
            $correctAnswers = $session->userAnswers->where('is_correct', true)->count();
            $wrongAnswers = $session->userAnswers->where('is_correct', false)->where('answer_text', '!=', null)->count();
            $unanswered = $session->userAnswers->whereNull('answer_text')->count();
            $totalScore = $session->userAnswers->sum('points_earned');

            // Subtest breakdown for this session - group by question bank ID
            $subtestBreakdown = $session->userAnswers->groupBy(function ($result) {
                return $result->question && $result->question->questionBank ? $result->question->questionBank->id : 'unknown';
            })->map(function ($results, $questionBankId) {
                $correct = $results->where('is_correct', true)->count();
                $total = $results->count();
                return [
                    'question_bank_id' => $questionBankId,
                    'correct' => $correct,
                    'total' => $total,
                    'percentage' => $total > 0 ? round(($correct / $total) * 100, 1) : 0,
                    'score' => $results->sum('points_earned')
                ];
            })->values();

            return [
                'id' => $session->id,
                'started_at' => $session->started_at,
                'finished_at' => $session->finished_at,
                'duration_minutes' => $session->duration_minutes,
                'status' => $session->status,
                'total_questions' => $totalQuestions,
                'correct_answers' => $correctAnswers,
                'wrong_answers' => $wrongAnswers,
                'unanswered' => $unanswered,
                'total_score' => $totalScore,
                'percentage' => $totalQuestions > 0 ? round(($correctAnswers / $totalQuestions) * 100, 2) : 0,
                'accuracy_rate' => ($totalQuestions - $unanswered) > 0 ? round(($correctAnswers / ($totalQuestions - $unanswered)) * 100, 2) : 0,
                'subtest_breakdown' => $subtestBreakdown,
                'is_passed' => $totalScore >= $tryout->passing_score,
                'efficiency_score' => $session->duration_minutes > 0 ?
                    round($correctAnswers / ($session->duration_minutes / 60), 2) : 0 // correct answers per hour
            ];
        });

        // Overall performance analysis
        $performanceAnalysis = [
            'total_attempts' => $totalAttempts,
            'completed_attempts' => $completedAttempts,
            'success_rate' => $totalAttempts > 0 ? round(($completedAttempts / $totalAttempts) * 100, 1) : 0,
            'average_score' => round($averageScore, 1),
            'improvement_rate' => round($improvementRate, 1),
            'best_performance' => $bestSession ? [
                'id' => $bestSession->id,
                'percentage' => $bestSession->userAnswers->count() > 0 ?
                    round(($bestSession->userAnswers->where('is_correct', true)->count() / $bestSession->userAnswers->count()) * 100, 1) : 0,
                'score' => $bestSession->userAnswers->sum('points_earned'),
                'date' => $bestSession->created_at
            ] : null,
            'latest_performance' => $latestSession ? [
                'id' => $latestSession->id,
                'percentage' => $latestSession->userAnswers->count() > 0 ?
                    round(($latestSession->userAnswers->where('is_correct', true)->count() / $latestSession->userAnswers->count()) * 100, 1) : 0,
                'score' => $latestSession->userAnswers->sum('points_earned'),
                'date' => $latestSession->created_at
            ] : null,
            'consistency_score' => $completedAttempts >= 3 ? $this->calculateConsistencyScore($userSessions->where('status', 'completed')) : null
        ];

        // Check availability
        $canStart = $tryout->period_start <= now() &&
                   $tryout->period_end >= now() &&
                   ($tryout->max_attempts === 0 || $userSessions->count() < $tryout->max_attempts);

        $attemptsLeft = $tryout->max_attempts > 0 ?
            max(0, $tryout->max_attempts - $userSessions->count()) : 'unlimited';

        return Inertia::render('premium/tryouts/show', [
            'tryout' => $tryoutData,
            'session_history' => $sessionHistory,
            'performance_analysis' => $performanceAnalysis,
            'can_start' => $canStart,
            'attempts_left' => $attemptsLeft,
            'has_attempted' => $hasAttempted,
            'premium_features' => [
                'unlimited_attempts' => true,
                'detailed_analytics' => true,
                'question_review' => $tryout->allow_review,
                'performance_tracking' => true,
                'download_reports' => true,
                'subtest_analysis' => true,
                'improvement_tracking' => true,
            ]
        ]);
    }

    /**
     * Calculate consistency score based on performance variance
     */
    private function calculateConsistencyScore($sessions)
    {
        if ($sessions->count() < 3) return null;

        $percentages = $sessions->map(function ($session) {
            $correct = $session->userAnswers->where('is_correct', true)->count();
            $total = $session->userAnswers->count();
            return $total > 0 ? ($correct / $total) * 100 : 0;
        });

        $mean = $percentages->avg();
        $variance = $percentages->map(function ($score) use ($mean) {
            return pow($score - $mean, 2);
        })->avg();

        $standardDeviation = sqrt($variance);

        // Convert to consistency score (lower std dev = higher consistency)
        // Scale: 0-100 where 100 = perfect consistency
        return max(0, round(100 - ($standardDeviation * 2), 1));
    }

    /**
     * Start tryout for premium users
     */
    public function start(Request $request, Tryout $tryout)
    {
        $user = Auth::user();

        // Validasi periode tryout
        if ($tryout->period_start > now() || $tryout->period_end < now()) {
            // Handle Inertia request
            if (request()->header('X-Inertia')) {
                return back()->withErrors(['error' => 'Tryout tidak dalam periode aktif']);
            }

            // Handle AJAX request
            return response()->json([
                'error' => 'Tryout tidak dalam periode aktif'
            ], 403);
        }

        // Cek maksimal attempts
        $existingSessions = TryoutSession::where('tryout_id', $tryout->id)
            ->where('user_id', $user->id)
            ->count();

        if ($tryout->max_attempts > 0 && $existingSessions >= $tryout->max_attempts) {
            // Handle Inertia request
            if (request()->header('X-Inertia')) {
                return back()->withErrors(['error' => 'Anda telah mencapai batas maksimal percobaan']);
            }

            // Handle AJAX request
            return response()->json([
                'error' => 'Anda telah mencapai batas maksimal percobaan'
            ], 403);
        }

        // Cek apakah ada session yang sedang berjalan
        $activeSession = TryoutSession::where('tryout_id', $tryout->id)
            ->where('user_id', $user->id)
            ->where('status', 'in_progress')
            ->first();

        if ($activeSession) {
            // Handle Inertia request
            if (request()->header('X-Inertia')) {
                return redirect()->route('premium.tryouts.work', [$tryout, $activeSession])
                    ->with('success', 'Melanjutkan session yang sedang berjalan');
            }

            // Handle AJAX request
            return response()->json([
                'success' => true,
                'session_id' => $activeSession->id,
                'redirect_url' => route('premium.tryouts.work', [$tryout, $activeSession]),
                'message' => 'Melanjutkan session yang sedang berjalan'
            ]);
        }

        // Hitung attempt number berikutnya (null-safe)
        $maxAttemptNumber = TryoutSession::where('tryout_id', $tryout->id)
            ->where('user_id', $user->id)
            ->max('attempt_number');
        $nextAttemptNumber = ($maxAttemptNumber ?? 0) + 1;

        try {
            // Buat session baru
            $session = TryoutSession::create([
                'tryout_id' => $tryout->id,
                'user_id' => $user->id,
                'started_at' => now(),
                'status' => 'in_progress',
                'attempt_number' => $nextAttemptNumber,
                'ip_address' => $request->ip(),
                'user_agent' => $request->userAgent(),
            ]);
        } catch (UniqueConstraintViolationException $e) {
            // Jika masih ada constraint violation, coba cari session yang ada
            $existingSession = TryoutSession::where('tryout_id', $tryout->id)
                ->where('user_id', $user->id)
                ->where('attempt_number', $nextAttemptNumber)
                ->first();

            if ($existingSession && $existingSession->status === 'in_progress') {
                // Handle Inertia request
                if (request()->header('X-Inertia')) {
                    return redirect()->route('premium.tryouts.work', [$tryout, $existingSession])
                        ->with('success', 'Melanjutkan session yang sedang berjalan');
                }

                // Handle AJAX request
                return response()->json([
                    'success' => true,
                    'session_id' => $existingSession->id,
                    'redirect_url' => route('premium.tryouts.work', [$tryout, $existingSession]),
                    'message' => 'Melanjutkan session yang sedang berjalan'
                ]);
            }

            return response()->json([
                'error' => 'Terjadi kesalahan saat memulai tryout. Silakan coba lagi.'
            ], 500);
        }

        // Handle Inertia request
        if (request()->header('X-Inertia')) {
            return redirect()->route('premium.tryouts.work', [$tryout, $session])
                ->with('success', 'Tryout berhasil dimulai!');
        }

        // Handle AJAX request
        return response()->json([
            'success' => true,
            'session_id' => $session->id,
            'redirect_url' => route('premium.tryouts.work', [$tryout, $session])
        ]);
    }

    /**
     * Work on tryout (premium version with full features)
     */
    public function work(Tryout $tryout, TryoutSession $session)
    {
        $user = Auth::user();

        // Validasi session
        if ($session->user_id !== $user->id) {
            abort(403, 'Unauthorized access');
        }

        if ($session->status === 'completed') {
            return redirect()->route('premium.tryouts.result', [$tryout, $session]);
        }

        // Check if time has expired and handle auto-progression
        $this->checkAndHandleTimeExpiration($session, $tryout);

        // Load tryout dengan subtests dan questions dari question bank
        $tryout->load(['subtests.questionBank.questions.options']);

        // Load existing user answers for this session
        $existingAnswers = UserAnswer::where('session_id', $session->id)
            ->with('question')
            ->get()
            ->keyBy('question_id');

        // Prepare subtests dengan questions dan existing answers
        $subtests = $tryout->subtests->map(function ($subtest, $index) use ($tryout, $existingAnswers, $session) {
            // Get questions from question bank
            $questions = $subtest->questionBank ? $subtest->questionBank->questions->where('status', 'active') : collect();

            if ($tryout->shuffle_questions && $session->question_order === null) {
                $questions = $questions->shuffle();
                // Store question order in session for consistency
                $session->update(['question_order' => $questions->pluck('id')->toArray()]);
                        } elseif ($session->question_order) {
                // Use stored order - ensure it's an array
                $questionOrder = $session->question_order;

                // Handle legacy data that might be stored as JSON string
                if (is_string($questionOrder)) {
                    $questionOrder = json_decode($questionOrder, true) ?: [];
                }

                // Ensure it's an array and not empty
                if (is_array($questionOrder) && !empty($questionOrder)) {
                    try {
                        $questions = $questions->sortBy(function ($question) use ($questionOrder) {
                            $index = array_search($question->id, $questionOrder);
                            return $index !== false ? $index : 999; // Put unmatched items at end
                        });
                    } catch (\Exception $e) {
                        // Fallback: if sorting fails, just use original order
                        Log::warning("Failed to sort questions by stored order", [
                            'session_id' => $session->id,
                            'question_order' => $questionOrder,
                            'error' => $e->getMessage()
                        ]);
                    }
                }
            }

            return [
                'id' => $subtest->id,
                'name' => $subtest->name,
                'description' => $subtest->description,
                'instructions' => $subtest->instructions,
                'duration_minutes' => $subtest->duration_minutes,
                'order' => $index + 1,
                'total_questions' => $questions->count(),
                'questions' => $questions->map(function ($question, $qIndex) use ($tryout, $existingAnswers) {
                    $options = $question->options;

                    // Shuffle options jika diperlukan
                    if ($tryout->shuffle_questions) {
                        $options = $options->shuffle();
                    }

                    $existingAnswer = $existingAnswers->get($question->id);

                    return [
                        'id' => $question->id,
                        'number' => $qIndex + 1,
                        'type' => $question->type,
                        'question_text' => $question->question_text,
                        'question_image_url' => $question->question_image_url,
                        'points' => $question->points,
                        'time_limit_minutes' => $question->time_limit_minutes,
                        'difficulty' => $question->difficulty,
                        'options' => $options->values()->map(function ($option, $optionIndex) {
                            // Always assign consistent A, B, C, D labels regardless of shuffle
                            $labels = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
                            return [
                                'id' => $option->id,
                                'option_text' => $option->option_text,
                                'option_value' => $option->option_value,
                                'option_label' => $labels[$optionIndex] ?? chr(65 + $optionIndex), // A, B, C, D...
                                'original_label' => $option->option_label, // Keep original for backend validation
                            ];
                        }),
                        'user_answer' => $existingAnswer ? $existingAnswer->answer_text : null,
                        'is_answered' => $existingAnswer !== null && $existingAnswer->hasAnswer(),
                        'is_marked' => $existingAnswer ? $existingAnswer->is_marked_for_review : false,
                        'time_spent' => $existingAnswer ? $existingAnswer->time_spent_seconds : 0,
                        'answered_at' => $existingAnswer ? $existingAnswer->answered_at : null,
                    ];
                }),
            ];
        });

        // Calculate session statistics
        $totalQuestions = $subtests->sum('total_questions');
        $answeredCount = $existingAnswers->count();
        $markedCount = $existingAnswers->where('is_marked_for_review', true)->count();

        // Initialize current subtest if not set
        $currentSubtest = null;
        if (!$session->current_subtest_id && $tryout->subtests->isNotEmpty()) {
            $currentSubtest = $tryout->subtests->first();
            $session->startSubtestTimer($currentSubtest->id);
        } else {
            $currentSubtest = $tryout->subtests->where('id', $session->current_subtest_id)->first();
        }

        // Get current subtest remaining time (per subtest, not total)
        $currentSubtestRemainingTime = $currentSubtest ? $session->getRemainingSubtestTime($currentSubtest) : 0;

        $tryoutData = [
            'id' => $tryout->id,
            'title' => $tryout->title,
            'description' => $tryout->description,
            'instructions' => $tryout->instructions,
            'timer_type' => $tryout->timer_type,
            'duration_minutes' => $tryout->duration_minutes,
            'session_id' => $session->id,
            'started_at' => $session->started_at,
            'shuffle_questions' => $tryout->shuffle_questions,
            'allow_back_navigation' => true, // Premium feature
            'show_question_numbers' => true, // Premium feature
            'subtests' => $subtests,
            'total_questions' => $totalQuestions,
            'total_subtests' => $subtests->count(),
        ];

        $sessionData = [
            'id' => $session->id,
            'started_at' => $session->started_at,
            'status' => $session->status,
            'remaining_time' => $currentSubtestRemainingTime, // Per subtest remaining time
            'answered_count' => $answeredCount,
            'unanswered_count' => $totalQuestions - $answeredCount,
            'marked_count' => $markedCount,
            'progress_percentage' => $totalQuestions > 0 ? round(($answeredCount / $totalQuestions) * 100, 2) : 0,
            'current_subtest_id' => $session->current_subtest_id,
            'current_question_id' => $session->current_question_id,
        ];

        return Inertia::render('premium/tryouts/work', [
            'tryout' => $tryoutData,
            'session' => $sessionData,
            'premium_features' => [
                'auto_save' => true,
                'navigation_freedom' => true,
                'question_marking' => true,
                'time_tracking' => true,
                'question_review' => true,
                'subtest_navigation' => true,
            ]
        ]);
    }

    /**
     * Save answer for a question
     */
    public function saveAnswer(Request $request, Tryout $tryout, TryoutSession $session)
    {
        $user = Auth::user();

        // Validasi session
        if ($session->user_id !== $user->id || $session->status !== 'in_progress') {
            return response()->json(['error' => 'Invalid session'], 403);
        }

        $request->validate([
            'question_id' => 'required|exists:questions,id',
            'answer' => 'nullable|string',
            'selected_options' => 'nullable|array',
            'selected_options.*' => 'integer|exists:question_options,id',
            'is_marked' => 'boolean',
            'time_spent' => 'integer|min:0',
        ]);

        // Get question dengan options
        $question = Question::with('options')->findOrFail($request->question_id);

        // Calculate if answer is correct
        $isCorrect = false;
        $score = 0;

        if ($request->selected_options && count($request->selected_options) > 0) {
            if ($question->type === 'multiple_choice') {
                // For multiple choice, validate using selected option IDs
                $selectedOptionId = $request->selected_options[0]; // First (and only) selected option
                $correctOption = $question->options->where('is_correct', true)->first();
                $isCorrect = $correctOption && $correctOption->id == $selectedOptionId;
            } elseif ($question->type === 'checkbox') {
                // For checkbox, validate using selected option IDs
                $selectedOptionIds = collect($request->selected_options)->sort()->values()->toArray();
                $correctOptionIds = $question->options->where('is_correct', true)->pluck('id')->sort()->values()->toArray();
                
                // Check if selected option IDs match exactly with correct option IDs
                $isCorrect = $selectedOptionIds === $correctOptionIds;
            }

            if ($isCorrect && $question->type !== 'essay') {
                $score = $question->points;
            }
        } elseif ($request->answer && $question->type === 'essay') {
            // For essay questions, always mark as answered (manual grading required)
            $isCorrect = true; // Will be graded manually later
            $score = 0; // No auto-scoring for essays
        }

        // Find existing answer first to preserve data
        $existingAnswer = UserAnswer::where('session_id', $session->id)
            ->where('question_id', $question->id)
            ->first();

        if ($existingAnswer) {
            // Update existing answer, preserve fields that are not being updated
            $updateData = [
                'user_id' => $user->id,
                'answer_text' => $request->answer,
                'is_correct' => $isCorrect,
                'points_earned' => $score,
                'is_marked_for_review' => $request->is_marked ?? $existingAnswer->is_marked_for_review,
                'time_spent_seconds' => $request->time_spent ?? 0,
                'answered_at' => now(),
            ];

            // Only update selected_options if it's provided in the request
            if ($request->has('selected_options')) {
                $updateData['selected_options'] = $request->selected_options;
            }

            $existingAnswer->update($updateData);
            $result = $existingAnswer;
        } else {
            // Create new answer
            $result = UserAnswer::create([
                'session_id' => $session->id,
                'question_id' => $question->id,
                'user_id' => $user->id,
                'answer_text' => $request->answer,
                'selected_options' => $request->selected_options,
                'is_correct' => $isCorrect,
                'points_earned' => $score,
                'is_marked_for_review' => $request->is_marked ?? false,
                'time_spent_seconds' => $request->time_spent ?? 0,
                'answered_at' => now(),
            ]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Jawaban berhasil disimpan',
            'result' => [
                'id' => $result->id,
                'is_correct' => $result->is_correct,
                'points_earned' => $result->points_earned,
                'is_marked_for_review' => $result->is_marked_for_review,
            ]
        ]);
    }

    /**
     * Mark question for review
     */
    public function markQuestion(Request $request, Tryout $tryout, TryoutSession $session)
    {
        $user = Auth::user();

        if ($session->user_id !== $user->id || $session->status !== 'in_progress') {
            return response()->json(['error' => 'Invalid session'], 403);
        }

        $request->validate([
            'question_id' => 'required|exists:questions,id',
            'is_marked' => 'required|boolean',
        ]);

        // Find existing answer first
        $existingAnswer = UserAnswer::where('session_id', $session->id)
            ->where('question_id', $request->question_id)
            ->first();

        if ($existingAnswer) {
            // Update only the is_marked_for_review field, preserve other data
            $existingAnswer->update([
                'is_marked_for_review' => $request->is_marked,
            ]);
            $result = $existingAnswer;
        } else {
            // Create new record if doesn't exist
            $result = UserAnswer::create([
                'session_id' => $session->id,
                'question_id' => $request->question_id,
                'user_id' => $user->id,
                'is_marked_for_review' => $request->is_marked,
                'answer_text' => null,
                'selected_options' => null,
                'is_correct' => false,
                'points_earned' => 0,
                'time_spent_seconds' => 0,
                'answered_at' => null,
            ]);
        }

        return response()->json([
            'success' => true,
            'message' => $request->is_marked ? 'Soal ditandai untuk review' : 'Tanda review dihapus',
            'is_marked' => $result->is_marked_for_review,
        ]);
    }

    /**
     * Get session progress
     */
    public function getProgress(Tryout $tryout, TryoutSession $session)
    {
        $user = Auth::user();

        if ($session->user_id !== $user->id) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        // Load questions count
        $tryout->load(['subtests.questionBank.questions']);
        $totalQuestions = $tryout->subtests->sum(function ($subtest) {
            return $subtest->questionBank ? $subtest->questionBank->questions->where('status', 'active')->count() : 0;
        });

        $answers = UserAnswer::where('session_id', $session->id)->get();
        $answeredCount = $answers->whereNotNull('answer_text')->count();
        $markedCount = $answers->where('is_marked_for_review', true)->count();

        return response()->json([
            'total_questions' => $totalQuestions,
            'answered_count' => $answeredCount,
            'unanswered_count' => $totalQuestions - $answeredCount,
            'marked_count' => $markedCount,
            'progress_percentage' => $totalQuestions > 0 ? round(($answeredCount / $totalQuestions) * 100, 2) : 0,
            'remaining_time' => $this->calculateRemainingTime($session, $tryout),
        ]);
    }

    /**
     * Submit tryout (complete the session)
     */
    public function submit(Request $request, Tryout $tryout, TryoutSession $session)
    {
        $user = Auth::user();

        if ($session->user_id !== $user->id || $session->status !== 'in_progress') {
            return response()->json(['error' => 'Invalid session'], 403);
        }

        // Calculate final results
        $results = UserAnswer::where('session_id', $session->id)->get();
        $totalQuestions = $results->count();
        $correctAnswers = $results->where('is_correct', true)->count();
        $wrongAnswers = $results->where('is_correct', false)->whereNotNull('answer_text')->count();
        $unanswered = $results->whereNull('answer_text')->count();
        $totalScore = $results->sum('points_earned');
        $maxScore = $results->sum('question.points');
        $durationMinutes = now()->diffInMinutes($session->started_at);
        
        // Calculate percentage and additional metrics
        $percentage = $totalQuestions > 0 ? round(($correctAnswers / $totalQuestions) * 100, 2) : 0;
        $scaledScore = TryoutResult::calculateScaledScore($correctAnswers, $totalQuestions);
        $grade = TryoutResult::calculateGrade($percentage);
        $passed = $totalScore >= $tryout->passing_score;

        // Calculate ranking among all participants for this tryout
        $allCompletedSessions = TryoutSession::where('tryout_id', $tryout->id)
            ->where('status', 'completed')
            ->with('userAnswers')
            ->get()
            ->map(function ($s) {
                return [
                    'user_id' => $s->user_id,
                    'session_id' => $s->id,
                    'total_score' => $s->userAnswers->sum('points_earned'),
                ];
            })
            ->sortByDesc('total_score')
            ->values();

        $totalParticipants = $allCompletedSessions->count() + 1; // +1 for current session
        $userRank = $allCompletedSessions->search(function ($item) use ($totalScore) {
            return $totalScore > $item['total_score'];
        });
        
        if ($userRank === false) {
            $userRank = $totalParticipants; // Last position
        } else {
            $userRank += 1; // Convert to 1-based ranking
        }

        $percentile = $totalParticipants > 1 ? 
            round((($totalParticipants - $userRank) / ($totalParticipants - 1)) * 100, 1) : 100;

        // Update session
        $session->update([
            'status' => 'completed',
            'finished_at' => now(),
            'duration_minutes' => $durationMinutes,
        ]);

        // Create or update TryoutResult
        $tryoutResult = TryoutResult::updateOrCreate(
            ['session_id' => $session->id],
            [
                'user_id' => $user->id,
                'tryout_id' => $tryout->id,
                'raw_score' => $correctAnswers,
                'scaled_score' => $scaledScore,
                'percentile' => $percentile,
                'total_questions' => $totalQuestions,
                'correct_answers' => $correctAnswers,
                'wrong_answers' => $wrongAnswers,
                'unanswered' => $unanswered,
                'total_points' => $maxScore,
                'earned_points' => $totalScore,
                'time_taken_minutes' => $durationMinutes,
                'rank_position' => $userRank,
                'total_participants' => $totalParticipants,
                'grade' => $grade,
                'passed' => $passed,
            ]
        );

        return response()->json([
            'success' => true,
            'message' => 'Tryout berhasil diselesaikan',
            'session_id' => $session->id,
            'total_score' => $totalScore,
            'correct_answers' => $correctAnswers,
            'total_questions' => $totalQuestions,
            'percentage' => $percentage,
            'grade' => $grade,
            'passed' => $passed,
            'redirect_url' => route('premium.tryouts.result', [$tryout, $session]),
        ]);
    }

    /**
     * Calculate remaining time for session
     */
    private function calculateRemainingTime(TryoutSession $session, Tryout $tryout)
    {
        $startTime = $session->started_at;
        $now = now();

        if ($tryout->timer_type === 'global' && $tryout->duration_minutes) {
            // Global timer - total time for entire tryout
            $endTime = $startTime->copy()->addMinutes($tryout->duration_minutes);

            if ($now >= $endTime) {
                return 0; // Time's up
            }

            return (int) floor($now->diffInSeconds($endTime));
        }
        elseif ($tryout->timer_type === 'per_subtest') {
            // Per subtest timer - calculate total time from all subtests
            $totalDuration = $tryout->subtests->sum('duration_minutes');

            if ($totalDuration > 0) {
                $endTime = $startTime->copy()->addMinutes($totalDuration);

                if ($now >= $endTime) {
                    return 0; // Time's up
                }

                return (int) floor($now->diffInSeconds($endTime));
            }
        }

        // Fallback: if no valid timer configuration, return a default time (2 hours)
        $defaultDuration = 120; // 2 hours
        $endTime = $startTime->copy()->addMinutes($defaultDuration);

        if ($now >= $endTime) {
            return 0;
        }

        return (int) floor($now->diffInSeconds($endTime));
    }

    /**
     * Show result for premium users (full features)
     */
    public function result(Tryout $tryout, TryoutSession $session)
    {
        $user = Auth::user();

        if ($session->user_id !== $user->id) {
            abort(403, 'Unauthorized access');
        }

        // Get TryoutResult - this is the main source of truth now
        $tryoutResult = TryoutResult::where('session_id', $session->id)->first();
        
        if (!$tryoutResult) {
            // Fallback: calculate results if TryoutResult doesn't exist
            // This can happen for old sessions before this update
            return $this->resultFallback($tryout, $session);
        }

        // Load session and tryout data
        $session->load('userAnswers.question.options');
        $tryout->load('subtests.questionBank.subject');

        // FIX: Override TryoutResult dengan real-time calculation untuk mengatasi shuffle bug
        $realtimeResults = $this->recalculateSessionResults($session);
        
        // Prepare results data from real-time calculation (bukan TryoutResult yang mungkin salah)
        $results = [
            'total_questions' => $realtimeResults['total_questions'],
            'correct_answers' => $realtimeResults['correct_answers'],
            'wrong_answers' => $realtimeResults['wrong_answers'],
            'unanswered' => $realtimeResults['unanswered'],
            'total_score' => $realtimeResults['total_score'],
            'max_score' => $realtimeResults['max_score'],
            'percentage' => $realtimeResults['percentage'],
            'passed' => $realtimeResults['total_score'] >= $tryout->passing_score,
            'grade' => TryoutResult::calculateGrade($realtimeResults['percentage']),
            'scaled_score' => TryoutResult::calculateScaledScore($realtimeResults['correct_answers'], $realtimeResults['total_questions']),
        ];

        // Detailed subtest analysis - FIX: Recalculate dengan data real-time  
        $subtestAnalysis = $tryout->subtests->map(function ($subtest) use ($session) {
            $subtestResults = $session->userAnswers->filter(function ($result) use ($subtest) {
                return $result->question &&
                       $result->question->questionBank &&
                       $result->question->questionBank->id === $subtest->question_bank_id;
            });

            $subtestCorrect = $subtestResults->filter(function ($userAnswer) {
                return $this->isAnswerCorrectRealtime($userAnswer);
            })->count();
            
            $subtestTotal = $subtestResults->count();
            
            $subtestScore = $subtestResults->sum(function ($userAnswer) {
                return $this->calculatePointsRealtime($userAnswer);
            });

            return [
                'id' => $subtest->id,
                'name' => $subtest->name,
                'total_questions' => $subtestTotal,
                'correct_answers' => $subtestCorrect,
                'score' => $subtestScore,
                'percentage' => $subtestTotal > 0 ? round(($subtestCorrect / $subtestTotal) * 100, 2) : 0,
            ];
        });

        // Ranking data - override dengan real-time calculation
        $allCompletedSessions = TryoutSession::where('tryout_id', $session->tryout_id)
            ->where('status', 'completed')
            ->with(['userAnswers.question.options'])
            ->get()
            ->map(function ($s) {
                $sessionResults = $this->recalculateSessionResults($s);
                return [
                    'user_id' => $s->user_id,
                    'session_id' => $s->id,
                    'total_score' => $sessionResults['total_score'],
                ];
            })
            ->sortByDesc('total_score')
            ->values();

        $totalParticipants = $allCompletedSessions->count() + 1;
        $userRank = $allCompletedSessions->search(function ($item) use ($realtimeResults) {
            return $realtimeResults['total_score'] > $item['total_score'];
        });
        
        if ($userRank === false) {
            $userRank = $totalParticipants;
        } else {
            $userRank += 1;
        }

        $percentile = $totalParticipants > 1 ? 
            round((($totalParticipants - $userRank) / ($totalParticipants - 1)) * 100, 1) : 100;

        $ranking = [
            'user_rank' => $userRank,
            'total_participants' => $totalParticipants,
            'percentile' => $percentile,
        ];

        return Inertia::render('premium/tryouts/result', [
            'tryout' => [
                'id' => $tryout->id,
                'title' => $tryout->title,
                'type_name' => $tryout->type_name,
                'passing_score' => $tryout->passing_score,
                'allow_review' => $tryout->allow_review,
            ],
            'session' => [
                'id' => $session->id,
                'started_at' => $session->started_at,
                'finished_at' => $session->finished_at,
                'duration_minutes' => $tryoutResult->time_taken_minutes,
            ],
            'results' => $results,
            'subtest_analysis' => $subtestAnalysis,
            'ranking' => $ranking,
            'tryout_result' => $tryoutResult, // Pass the full model for additional data (tapi yang digunakan adalah real-time results)
            'premium_features' => [
                'detailed_analysis' => true,
                'question_review' => $tryout->allow_review,
                'performance_comparison' => true,
                'download_report' => true,
            ]
        ]);
    }

    /**
     * Fallback method for old sessions without TryoutResult
     */
    private function resultFallback(Tryout $tryout, TryoutSession $session)
    {
        // Load session dengan results dan detailed information
        $session->load([
            'userAnswers.question.options',
            'tryout.subtests'
        ]);

        // FIX: Gunakan helper function untuk mendapatkan hasil yang akurat
        $realtimeResults = $this->recalculateSessionResults($session);

        // Analisis per subtest - FIX: Menggunakan real-time calculation
        $subtestAnalysis = $session->tryout->subtests->map(function ($subtest) use ($session) {
            $subtestResults = $session->userAnswers->filter(function ($result) use ($subtest) {
                return $result->question &&
                       $result->question->questionBank &&
                       $result->question->questionBank->id === $subtest->question_bank_id;
            });

            $subtestCorrect = $subtestResults->filter(function ($userAnswer) {
                return $this->isAnswerCorrectRealtime($userAnswer);
            })->count();
            
            $subtestTotal = $subtestResults->count();
            
            $subtestScore = $subtestResults->sum(function ($userAnswer) {
                return $this->calculatePointsRealtime($userAnswer);
            });

            return [
                'id' => $subtest->id,
                'name' => $subtest->name,
                'total_questions' => $subtestTotal,
                'correct_answers' => $subtestCorrect,
                'score' => $subtestScore,
                'percentage' => $subtestTotal > 0 ? round(($subtestCorrect / $subtestTotal) * 100, 2) : 0,
            ];
        });

        // Ranking (basic calculation) - FIX: Menggunakan corrected scores
        $allSessions = TryoutSession::where('tryout_id', $tryout->id)
            ->where('status', 'completed')
            ->with(['userAnswers.question.options'])
            ->get()
            ->map(function ($s) {
                $sessionResults = $this->recalculateSessionResults($s);
                return [
                    'user_id' => $s->user_id,
                    'total_score' => $sessionResults['total_score'],
                ];
            })
            ->sortByDesc('total_score')
            ->values();

        $userRank = $allSessions->search(function ($item) use ($session) {
            return $item['user_id'] === $session->user_id;
        }) + 1;

        return Inertia::render('premium/tryouts/result', [
            'tryout' => [
                'id' => $tryout->id,
                'title' => $tryout->title,
                'type_name' => $tryout->type_name,
                'passing_score' => $tryout->passing_score,
                'allow_review' => $tryout->allow_review,
            ],
            'session' => [
                'id' => $session->id,
                'started_at' => $session->started_at,
                'finished_at' => $session->finished_at,
                'duration_minutes' => $session->duration_minutes,
            ],
            'results' => [
                'total_questions' => $realtimeResults['total_questions'],
                'correct_answers' => $realtimeResults['correct_answers'],
                'wrong_answers' => $realtimeResults['wrong_answers'],
                'unanswered' => $realtimeResults['unanswered'],
                'total_score' => $realtimeResults['total_score'],
                'max_score' => $realtimeResults['max_score'],
                'percentage' => $realtimeResults['percentage'],
                'passed' => $realtimeResults['total_score'] >= $tryout->passing_score,
            ],
            'subtest_analysis' => $subtestAnalysis,
            'ranking' => [
                'user_rank' => $userRank,
                'total_participants' => $allSessions->count(),
                'percentile' => $allSessions->count() > 0 ?
                    round((($allSessions->count() - $userRank + 1) / $allSessions->count()) * 100, 1) : 0,
            ],
            'premium_features' => [
                'detailed_analysis' => true,
                'question_review' => $tryout->allow_review,
                'performance_comparison' => true,
                'download_report' => true,
            ]
        ]);
    }

    /**
     * Review questions and answers (premium only)
     */
    public function review(Tryout $tryout, TryoutSession $session)
    {
        $user = Auth::user();

        if ($session->user_id !== $user->id) {
            abort(403, 'Unauthorized access');
        }

        if (!$tryout->allow_review) {
            return redirect()->route('premium.tryouts.result', [$tryout, $session])
                ->with('error', 'Review tidak diizinkan untuk tryout ini');
        }

        // Load detailed session data
        $session->load([
            'userAnswers.question.options',

            'tryout.subtests.questions'
        ]);

        $reviewData = $session->tryout->subtests->map(function ($subtest) use ($session) {
            return [
                'id' => $subtest->id,
                'name' => $subtest->name,
                'questions' => $subtest->questions->map(function ($question) use ($session) {
                    $result = $session->userAnswers->firstWhere('question_id', $question->id);

                    return [
                        'id' => $question->id,
                        'question_text' => $question->question_text,
                        'type' => $question->type,
                        'points' => $question->points,
                        'difficulty' => $question->difficulty,
                        'explanation' => $question->explanation,
                        'options' => $question->options->map(function ($option) {
                            return [
                                'id' => $option->id,
                                'option_text' => $option->option_text,
                                'option_value' => $option->option_value,
                                'is_correct' => $option->is_correct,
                            ];
                        }),
                        'user_answer' => $result ? $result->answer_text : null,
                        'is_correct' => $result ? $result->is_correct : false,
                        'score_earned' => $result ? $result->points_earned : 0,
                        'time_spent' => $result ? $result->time_spent_seconds : 0,
                    ];
                }),
            ];
        });

        return Inertia::render('premium/tryouts/review', [
            'tryout' => [
                'id' => $tryout->id,
                'title' => $tryout->title,
                'type_name' => $tryout->type_name,
            ],
            'session' => [
                'id' => $session->id,
                'started_at' => $session->started_at,
                'finished_at' => $session->finished_at,
            ],
            'review_data' => $reviewData,
        ]);
    }

    /**
     * Download PDF report (premium only)
     */
    public function downloadReport(Tryout $tryout, TryoutSession $session)
    {
        $user = Auth::user();

        if ($session->user_id !== $user->id) {
            abort(403, 'Unauthorized access');
        }

        // Load session dengan results dan detailed information
        $session->load([
            'userAnswers.question.options',
            'tryout.subtests'
        ]);

        // FIX: Gunakan real-time calculation seperti di result function
        $realtimeResults = $this->recalculateSessionResults($session);

        // FIX: Analisis per subtest menggunakan real-time calculation
        $subtestAnalysis = $session->tryout->subtests->map(function ($subtest) use ($session) {
            $subtestResults = $session->userAnswers->filter(function ($result) use ($subtest) {
                return $result->question &&
                       $result->question->questionBank &&
                       $result->question->questionBank->id === $subtest->question_bank_id;
            });

            // FIX: Gunakan helper function untuk akurasi calculation
            $subtestCorrect = $subtestResults->filter(function ($userAnswer) {
                return $this->isAnswerCorrectRealtime($userAnswer);
            })->count();
            
            $subtestTotal = $subtestResults->count();
            
            $subtestScore = $subtestResults->sum(function ($userAnswer) {
                return $this->calculatePointsRealtime($userAnswer);
            });

            return [
                'name' => $subtest->name,
                'total_questions' => $subtestTotal,
                'correct_answers' => $subtestCorrect,
                'score' => $subtestScore,
                'percentage' => $subtestTotal > 0 ? round(($subtestCorrect / $subtestTotal) * 100, 2) : 0,
            ];
        });

        // FIX: Ranking calculation menggunakan real-time results
        $allSessions = TryoutSession::where('tryout_id', $tryout->id)
            ->where('status', 'completed')
            ->with(['userAnswers.question.options'])
            ->get()
            ->map(function ($s) {
                $sessionResults = $this->recalculateSessionResults($s);
                return [
                    'user_id' => $s->user_id,
                    'total_score' => $sessionResults['total_score'],
                ];
            })
            ->sortByDesc('total_score')
            ->values();

        $userRank = $allSessions->search(function ($item) use ($user) {
            return $item['user_id'] === $user->id;
        }) + 1;

        $reportData = [
            'user' => [
                'name' => $user->name,
                'email' => $user->email,
            ],
            'tryout' => [
                'title' => $tryout->title,
                'type_name' => $tryout->type_name,
                'passing_score' => $tryout->passing_score,
            ],
            'session' => [
                'started_at' => $session->started_at,
                'finished_at' => $session->finished_at,
                'duration_minutes' => $session->duration_minutes,
            ],
            'results' => [
                'total_questions' => $realtimeResults['total_questions'],
                'correct_answers' => $realtimeResults['correct_answers'],
                'wrong_answers' => $realtimeResults['wrong_answers'],
                'unanswered' => $realtimeResults['unanswered'],
                'total_score' => $realtimeResults['total_score'],
                'max_score' => $realtimeResults['max_score'],
                'percentage' => $realtimeResults['percentage'],
                'passed' => $realtimeResults['total_score'] >= $tryout->passing_score,
                'grade' => \App\Models\TryoutResult::calculateGrade($realtimeResults['percentage']),
            ],
            'subtest_analysis' => $subtestAnalysis,
            'ranking' => [
                'user_rank' => $userRank,
                'total_participants' => $allSessions->count(),
                'percentile' => $allSessions->count() > 0 ?
                    round((($allSessions->count() - $userRank + 1) / $allSessions->count()) * 100, 1) : 0,
            ],
            'generated_at' => now()->format('d F Y H:i:s'),
        ];

        // FIX: Return blade view untuk print/download (temporary solution)
        return view('pdf.tryout-report', compact('reportData'))
            ->with('print_mode', true);
    }

    /**
     * Check and handle time expiration for questions and subtests
     */
    private function checkAndHandleTimeExpiration(TryoutSession $session, Tryout $tryout)
    {
        // Get current question and subtest
        $currentQuestion = $session->current_question_id ? Question::find($session->current_question_id) : null;
        $currentSubtest = $session->current_subtest_id ? Subtest::find($session->current_subtest_id) : null;

        // Check question time expiration
        if ($currentQuestion && $session->isQuestionTimeExpired($currentQuestion)) {
            $this->handleQuestionTimeExpired($session, $currentQuestion, $tryout);
        }

        // Check subtest time expiration
        if ($currentSubtest && $session->isSubtestTimeExpired($currentSubtest)) {
            $this->handleSubtestTimeExpired($session, $currentSubtest, $tryout);
        }
    }

    /**
     * Handle question time expiration
     */
    private function handleQuestionTimeExpired(TryoutSession $session, Question $question, Tryout $tryout)
    {
        // Find existing answer first to preserve data
        $existingAnswer = UserAnswer::where('session_id', $session->id)
            ->where('question_id', $question->id)
            ->first();

        if ($existingAnswer) {
            // Only update time-related fields, preserve existing answer data
            $existingAnswer->update([
                'time_spent_seconds' => $question->time_limit_minutes * 60,
                'answered_at' => $existingAnswer->answered_at ?? now(), // Keep original if exists
            ]);
        } else {
            // Create new empty answer only if no existing answer
            UserAnswer::create([
                'session_id' => $session->id,
                'question_id' => $question->id,
                'user_id' => $session->user_id,
                'answer_text' => null,
                'selected_options' => null,
                'is_correct' => false,
                'points_earned' => 0,
                'time_spent_seconds' => $question->time_limit_minutes * 60,
                'answered_at' => now(),
                'is_marked_for_review' => false,
            ]);
        }

        // Finish question timer
        $session->finishQuestion();

        // Move to next question or handle end of subtest
        $this->moveToNextQuestion($session, $tryout);
    }

    /**
     * Handle subtest time expiration
     */
    private function handleSubtestTimeExpired(TryoutSession $session, Subtest $subtest, Tryout $tryout)
    {
        // Get all questions in current subtest
        $questions = $subtest->getSelectedQuestions();
        $existingAnswers = UserAnswer::where('session_id', $session->id)
            ->whereIn('question_id', $questions->pluck('id'))
            ->pluck('question_id')
            ->toArray();

        // Only create empty answers for questions that don't have any answer yet
        // DO NOT overwrite existing answers with correct data
        foreach ($questions as $question) {
            if (!in_array($question->id, $existingAnswers)) {
                UserAnswer::create([
                    'session_id' => $session->id,
                    'question_id' => $question->id,
                    'user_id' => $session->user_id,
                    'answer_text' => null,
                    'selected_options' => null,
                    'is_correct' => false,
                    'points_earned' => 0,
                    'time_spent_seconds' => 0,
                    'answered_at' => now(),
                    'is_marked_for_review' => false,
                ]);
            }
        }

        // Finish subtest timer
        $session->finishSubtest();

        // Move to next subtest or finish tryout
        $this->moveToNextSubtest($session, $tryout);
    }

    /**
     * Move to next question within current subtest
     */
    private function moveToNextQuestion(TryoutSession $session, Tryout $tryout)
    {
        $currentSubtest = Subtest::find($session->current_subtest_id);
        if (!$currentSubtest) return;

        $questions = $currentSubtest->getSelectedQuestions();
        $currentQuestionIndex = $questions->search(function ($q) use ($session) {
            return $q->id == $session->current_question_id;
        });

        if ($currentQuestionIndex !== false && $currentQuestionIndex < $questions->count() - 1) {
            // Move to next question
            $nextQuestion = $questions[$currentQuestionIndex + 1];
            $session->startQuestionTimer($nextQuestion->id);
        } else {
            // End of subtest, move to next subtest
            $this->moveToNextSubtest($session, $tryout);
        }
    }

    /**
     * Move to next subtest or finish tryout
     */
    private function moveToNextSubtest(TryoutSession $session, Tryout $tryout)
    {
        $subtests = $tryout->subtests()->orderBy('order_number')->get();
        $currentSubtestIndex = $subtests->search(function ($s) use ($session) {
            return $s->id == $session->current_subtest_id;
        });

        if ($currentSubtestIndex !== false && $currentSubtestIndex < $subtests->count() - 1) {
            // Move to next subtest
            $nextSubtest = $subtests[$currentSubtestIndex + 1];
            $session->finishSubtest();
            $session->startSubtestTimer($nextSubtest->id);

            // Start first question of next subtest
            $firstQuestion = $nextSubtest->getSelectedQuestions()->first();
            if ($firstQuestion) {
                $session->startQuestionTimer($firstQuestion->id);
            }
        } else {
            // Last subtest completed, finish tryout
            $this->finishTryout($session);
        }
    }

    /**
     * Finish the entire tryout
     */
    private function finishTryout(TryoutSession $session)
    {
        $session->finishSubtest();
        $session->update([
            'status' => 'completed',
            'ended_at' => now(),
        ]);

        // Calculate final results
        $this->calculateTryoutResults($session);
    }

    /**
     * Helper function to recalculate user answer correctness with real-time option data
     * FIX: Untuk mengatasi masalah shuffle options di seluruh aplikasi
     */
    private function isAnswerCorrectRealtime(UserAnswer $userAnswer): bool
    {
        if (!$userAnswer->selected_options || !is_array($userAnswer->selected_options) || count($userAnswer->selected_options) === 0) {
            return false;
        }

        $question = $userAnswer->question;
        if (!$question) {
            return false;
        }

        if ($question->type === 'multiple_choice') {
            $selectedOptionId = $userAnswer->selected_options[0];
            $selectedOption = $question->options->where('id', $selectedOptionId)->first();
            return $selectedOption && $selectedOption->is_correct;
        } elseif ($question->type === 'checkbox') {
            $selectedOptionIds = collect($userAnswer->selected_options)->sort()->values()->toArray();
            $correctOptionIds = $question->options->where('is_correct', true)->pluck('id')->sort()->values()->toArray();
            return $selectedOptionIds === $correctOptionIds;
        } elseif ($question->type === 'essay') {
            return $userAnswer->is_correct; // Keep original for essays
        }

        return false;
    }

    /**
     * Helper function to recalculate points earned with real-time data
     * FIX: Untuk menghitung points berdasarkan jawaban yang benar secara real-time
     */
    private function calculatePointsRealtime(UserAnswer $userAnswer): int
    {
        $isCorrect = $this->isAnswerCorrectRealtime($userAnswer);
        return $isCorrect ? $userAnswer->question->points : 0;
    }

    /**
     * Helper function to recalculate all results for a session with real-time data
     * FIX: Untuk mendapatkan hasil yang akurat terlepas dari shuffle options
     */
    private function recalculateSessionResults(TryoutSession $session): array
    {
        $session->load(['userAnswers.question.options']);
        $userAnswers = $session->userAnswers;
        
        $totalQuestions = $userAnswers->count();
        $correctAnswers = $userAnswers->filter(function ($userAnswer) {
            return $this->isAnswerCorrectRealtime($userAnswer);
        })->count();
        
        $wrongAnswers = $userAnswers->whereNotNull('answer_text')->count() - $correctAnswers;
        $unanswered = $userAnswers->whereNull('answer_text')->count();
        
        $totalScore = $userAnswers->sum(function ($userAnswer) {
            return $this->calculatePointsRealtime($userAnswer);
        });
        
        $maxScore = $userAnswers->sum('question.points');
        
        return [
            'total_questions' => $totalQuestions,
            'correct_answers' => $correctAnswers,
            'wrong_answers' => $wrongAnswers,
            'unanswered' => $unanswered,
            'total_score' => $totalScore,
            'max_score' => $maxScore,
            'percentage' => $totalQuestions > 0 ? round(($correctAnswers / $totalQuestions) * 100, 2) : 0,
        ];
    }

    /**
     * Calculate tryout results with corrected answer validation
     */
    private function calculateTryoutResults(TryoutSession $session)
    {
        // FIX: Gunakan helper function untuk mendapatkan hasil yang akurat
        $realtimeResults = $this->recalculateSessionResults($session);
        
        $totalQuestions = $realtimeResults['total_questions'];
        $correctAnswers = $realtimeResults['correct_answers'];
        $wrongAnswers = $realtimeResults['wrong_answers'];
        $unanswered = $realtimeResults['unanswered'];
        $totalScore = $realtimeResults['total_score'];
        $maxScore = $realtimeResults['max_score'];
        
        $durationMinutes = $session->getDuration();
        
        // Calculate percentage and additional metrics
        $percentage = $realtimeResults['percentage'];
        $scaledScore = TryoutResult::calculateScaledScore($correctAnswers, $totalQuestions);
        $grade = TryoutResult::calculateGrade($percentage);
        $passed = $totalScore >= ($session->tryout->passing_score ?? 0);

        // FIX: Calculate ranking dengan corrected scores untuk akurasi
        $allCompletedSessions = TryoutSession::where('tryout_id', $session->tryout_id)
            ->where('status', 'completed')
            ->with(['userAnswers.question.options'])
            ->get()
            ->map(function ($s) {
                // Recalculate score untuk setiap session
                $realtimeResults = $this->recalculateSessionResults($s);
                return [
                    'user_id' => $s->user_id,
                    'session_id' => $s->id,
                    'total_score' => $realtimeResults['total_score'],
                ];
            })
            ->sortByDesc('total_score')
            ->values();

        $totalParticipants = $allCompletedSessions->count() + 1; // +1 for current session
        $userRank = $allCompletedSessions->search(function ($item) use ($totalScore) {
            return $totalScore > $item['total_score'];
        });
        
        if ($userRank === false) {
            $userRank = $totalParticipants; // Last position
        } else {
            $userRank += 1; // Convert to 1-based ranking
        }

        $percentile = $totalParticipants > 1 ? 
            round((($totalParticipants - $userRank) / ($totalParticipants - 1)) * 100, 1) : 100;

        TryoutResult::updateOrCreate(
            ['session_id' => $session->id],
            [
                'user_id' => $session->user_id,
                'tryout_id' => $session->tryout_id,
                'raw_score' => $correctAnswers,
                'scaled_score' => $scaledScore,
                'percentile' => $percentile,
                'total_questions' => $totalQuestions,
                'correct_answers' => $correctAnswers,
                'wrong_answers' => $wrongAnswers,
                'unanswered' => $unanswered,
                'total_points' => $maxScore,
                'earned_points' => $totalScore,
                'time_taken_minutes' => $durationMinutes,
                'rank_position' => $userRank,
                'total_participants' => $totalParticipants,
                'grade' => $grade,
                'passed' => $passed,
            ]
        );
    }

    /**
     * API endpoint to update timers and check expiration (optimized)
     */
    public function updateTimers(Request $request, Tryout $tryout, TryoutSession $session)
    {
        $user = Auth::user();

        if ($session->user_id !== $user->id || $session->status !== 'in_progress') {
            return response()->json(['error' => 'Invalid session'], 403);
        }

        $request->validate([
            'current_remaining_time' => 'nullable|integer|min:0',
            'current_question_time' => 'nullable|integer|min:0',
            'client_timestamp' => 'nullable|integer'
        ]);

        // Get client-reported times for comparison
        $clientRemainingTime = $request->current_remaining_time;
        $clientQuestionTime = $request->current_question_time;
        $clientTimestamp = $request->client_timestamp;

        // Update server timers (but less frequently to reduce load)
        $questionTimeSpent = $session->updateQuestionTimer();
        $subtestTimeSpent = $session->updateSubtestTimer();

        // Get current question and subtest
        $currentQuestion = $session->current_question_id ? Question::find($session->current_question_id) : null;
        $currentSubtest = $session->current_subtest_id ? Subtest::find($session->current_subtest_id) : null;

        // Calculate server-side remaining times
        $serverQuestionRemainingTime = $currentQuestion ? $session->getRemainingQuestionTime($currentQuestion) : null;
        $serverSubtestRemainingTime = $currentSubtest ? $session->getRemainingSubtestTime($currentSubtest) : 0;

        // Check for time expiration based on server time
        $questionExpired = $currentQuestion && $session->isQuestionTimeExpired($currentQuestion);
        $subtestExpired = $currentSubtest && $session->isSubtestTimeExpired($currentSubtest);

        // Also check client time for immediate expiration detection
        if (!$questionExpired && $clientQuestionTime !== null && $clientQuestionTime <= 0) {
            $questionExpired = true;
        }
        if (!$subtestExpired && $clientRemainingTime !== null && $clientRemainingTime <= 0) {
            $subtestExpired = true;
        }

        if ($questionExpired || $subtestExpired) {
            $this->checkAndHandleTimeExpiration($session, $tryout);

            return response()->json([
                'time_expired' => true,
                'type' => $subtestExpired ? 'subtest' : 'question',
                'redirect_url' => $session->status === 'completed'
                    ? route('premium.tryouts.result', [$tryout, $session])
                    : null
            ]);
        }

        // Prepare response - only send server time if significantly different from client
        $response = [
            'time_expired' => false,
            'server_timestamp' => now()->timestamp * 1000, // milliseconds
        ];

        // Only send server times if there's a significant difference (>5 seconds)
        if ($clientRemainingTime !== null) {
            $timeDiff = abs($serverSubtestRemainingTime - $clientRemainingTime);
            if ($timeDiff > 5) {
                $response['subtest_time_remaining'] = $serverSubtestRemainingTime;
            }
        } else {
            $response['subtest_time_remaining'] = $serverSubtestRemainingTime;
        }

        if ($serverQuestionRemainingTime !== null) {
            if ($clientQuestionTime !== null) {
                $questionDiff = abs($serverQuestionRemainingTime - $clientQuestionTime);
                if ($questionDiff > 5) {
                    $response['question_time_remaining'] = $serverQuestionRemainingTime;
                }
            } else {
                $response['question_time_remaining'] = $serverQuestionRemainingTime;
            }
        }

        // Add debug info for development (remove in production)
        if (config('app.debug')) {
            $response['debug'] = [
                'server_subtest_time' => $serverSubtestRemainingTime,
                'client_subtest_time' => $clientRemainingTime,
                'server_question_time' => $serverQuestionRemainingTime,
                'client_question_time' => $clientQuestionTime,
                'subtest_time_spent' => $subtestTimeSpent,
                'question_time_spent' => $questionTimeSpent,
            ];
        }

        return response()->json($response);
    }

    /**
     * Preview all questions and user answers (premium only)
     */
    public function preview(Tryout $tryout, TryoutSession $session)
    {
        $user = Auth::user();

        if ($session->user_id !== $user->id) {
            abort(403, 'Unauthorized access');
        }

        if ($session->status !== 'completed') {
            return redirect()->route('premium.tryouts.work', [$tryout, $session])
                ->with('error', 'Preview hanya tersedia untuk tryout yang sudah selesai');
        }

        // Load session dengan user answers dan detailed information
        $session->load([
            'userAnswers.question.options',
            'userAnswers.question.questionBank.subject'
        ]);

        // Load tryout dengan subtests
        $tryout->load(['subtests.questionBank.subject']);

        // Get TryoutResult untuk informasi tambahan
        $tryoutResult = TryoutResult::where('session_id', $session->id)->first();

        // Organize questions by subtest
        $subtestData = $tryout->subtests->map(function ($subtest) use ($session) {
            // Get all questions from this subtest that were answered
            $subtestAnswers = $session->userAnswers->filter(function ($answer) use ($subtest) {
                return $answer->question && 
                       $answer->question->questionBank && 
                       $answer->question->questionBank->id === $subtest->question_bank_id;
            })->sortBy(function ($answer) {
                // Sort by question number/order
                return $answer->question->id;
            });

            $questions = $subtestAnswers->map(function ($userAnswer) {
                $question = $userAnswer->question;
                
                // Get all options untuk question ini
                $options = $question->options->map(function ($option) use ($userAnswer) {
                    $isSelected = false;
                    $isCorrect = $option->is_correct;
                    
                    // FIX: Check if this option was selected by user berdasarkan ID yang tersimpan
                    // Ini penting karena shuffle options tidak mempengaruhi ID yang tersimpan
                    if ($userAnswer->selected_options && is_array($userAnswer->selected_options)) {
                        $isSelected = in_array($option->id, $userAnswer->selected_options);
                    }

                    return [
                        'id' => $option->id,
                        'option_text' => $option->option_text,
                        'option_value' => $option->option_value,
                        'option_label' => $option->option_label,
                        'is_correct' => $isCorrect,
                        'is_selected' => $isSelected,
                        'status' => $isSelected ? ($isCorrect ? 'correct_selected' : 'wrong_selected') : 
                                   ($isCorrect ? 'correct_not_selected' : 'not_selected')
                    ];
                });

                // Determine correct options untuk display
                $correctOptions = $question->options->where('is_correct', true)->pluck('option_label')->toArray();
                $selectedOptions = [];
                
                // FIX: Ambil selected options berdasarkan ID yang tersimpan di database
                // Ini penting karena shuffle options bisa membuat label tidak match dengan ID
                if ($userAnswer->selected_options && is_array($userAnswer->selected_options)) {
                    $selectedOptionLabels = $question->options->whereIn('id', $userAnswer->selected_options)->pluck('option_label')->toArray();
                    $selectedOptions = $selectedOptionLabels;
                }

                // FIX: Recalculate is_correct berdasarkan data real-time
                // Karena shuffle bisa membuat stored result tidak akurat
                $isAnswerCorrect = false;
                if ($userAnswer->selected_options && is_array($userAnswer->selected_options) && count($userAnswer->selected_options) > 0) {
                    if ($question->type === 'multiple_choice') {
                        // For multiple choice, check if selected option is correct
                        $selectedOptionId = $userAnswer->selected_options[0];
                        $selectedOption = $question->options->where('id', $selectedOptionId)->first();
                        $isAnswerCorrect = $selectedOption && $selectedOption->is_correct;
                    } elseif ($question->type === 'checkbox') {
                        // For checkbox, check if all selected options are correct and no correct option is missed
                        $selectedOptionIds = collect($userAnswer->selected_options)->sort()->values()->toArray();
                        $correctOptionIds = $question->options->where('is_correct', true)->pluck('id')->sort()->values()->toArray();
                        $isAnswerCorrect = $selectedOptionIds === $correctOptionIds;
                    }
                }

                return [
                    'id' => $question->id,
                    'type' => $question->type,
                    'question_text' => $question->question_text,
                    'question_image_url' => $question->question_image_url,
                    'points' => $question->points,
                    'difficulty' => $question->difficulty,
                    'explanation' => $question->explanation,
                    'options' => $options,
                    'correct_options' => $correctOptions,
                    'selected_options' => $selectedOptions,
                    'user_answer_text' => $userAnswer->answer_text,
                    'is_correct' => $isAnswerCorrect, // FIX: Gunakan hasil kalkulasi real-time
                    'points_earned' => $isAnswerCorrect ? $question->points : 0, // FIX: Recalculate points
                    'time_spent_seconds' => $userAnswer->time_spent_seconds,
                    'is_marked_for_review' => $userAnswer->is_marked_for_review,
                    'answered_at' => $userAnswer->answered_at,
                ];
            });

            // Calculate subtest statistics - FIX: Menggunakan data yang sudah diperbaiki
            $totalQuestions = $questions->count();
            $correctAnswers = $questions->where('is_correct', true)->count();
            $wrongAnswers = $questions->where('is_correct', false)->filter(function($q) {
                return $q['selected_options'] && count($q['selected_options']) > 0;
            })->count();
            $unanswered = $questions->filter(function($q) {
                return !$q['selected_options'] || count($q['selected_options']) == 0;
            })->count();
            $totalScore = $questions->sum('points_earned'); // Sudah menggunakan points_earned yang diperbaiki
            $totalPossibleScore = $questions->sum('points');

            return [
                'id' => $subtest->id,
                'name' => $subtest->name,
                'description' => $subtest->description,
                'subject_name' => $subtest->questionBank && $subtest->questionBank->subject ? 
                    $subtest->questionBank->subject->name : 'Unknown Subject',
                'duration_minutes' => $subtest->duration_minutes,
                'questions' => $questions->values(),
                'statistics' => [
                    'total_questions' => $totalQuestions,
                    'correct_answers' => $correctAnswers,
                    'wrong_answers' => $wrongAnswers,
                    'unanswered' => $unanswered,
                    'total_score' => $totalScore,
                    'total_possible_score' => $totalPossibleScore,
                    'percentage' => $totalQuestions > 0 ? round(($correctAnswers / $totalQuestions) * 100, 2) : 0,
                    'accuracy' => ($totalQuestions - $unanswered) > 0 ? 
                        round(($correctAnswers / ($totalQuestions - $unanswered)) * 100, 2) : 0,
                ]
            ];
        })->filter(function ($subtest) {
            // Only include subtests that have questions
            return $subtest['questions']->isNotEmpty();
        });

        // FIX: Overall session statistics - gunakan real-time calculation seperti di result function
        $realtimeResults = $this->recalculateSessionResults($session);
        
        $overallStats = [
            'total_questions' => $realtimeResults['total_questions'],
            'correct_answers' => $realtimeResults['correct_answers'],
            'wrong_answers' => $realtimeResults['wrong_answers'],
            'unanswered' => $realtimeResults['unanswered'],
            'marked_for_review' => $session->userAnswers->where('is_marked_for_review', true)->count(),
            'total_score' => $realtimeResults['total_score'],
            'max_score' => $realtimeResults['max_score'],
            'percentage' => $realtimeResults['percentage'],
            'accuracy' => ($realtimeResults['total_questions'] - $realtimeResults['unanswered']) > 0 ? 
                round(($realtimeResults['correct_answers'] / ($realtimeResults['total_questions'] - $realtimeResults['unanswered'])) * 100, 2) : 0,
            'time_efficiency' => $session->duration_minutes > 0 ? 
                round($realtimeResults['correct_answers'] / ($session->duration_minutes / 60), 2) : 0, // correct answers per hour
        ];

        return Inertia::render('premium/tryouts/preview', [
            'tryout' => [
                'id' => $tryout->id,
                'title' => $tryout->title,
                'description' => $tryout->description,
                'type_name' => $tryout->type_name,
                'timer_type_name' => $tryout->timer_type_name,
                'duration_minutes' => $tryout->duration_minutes,
                'passing_score' => $tryout->passing_score,
            ],
            'session' => [
                'id' => $session->id,
                'started_at' => $session->started_at,
                'finished_at' => $session->finished_at,
                'duration_minutes' => $session->duration_minutes,
                'status' => $session->status,
                'attempt_number' => $session->attempt_number,
            ],
            'subtests' => $subtestData->values(),
            'overall_stats' => $overallStats,
            'tryout_result' => $tryoutResult ? [
                'grade' => $tryoutResult->grade,
                'scaled_score' => $tryoutResult->scaled_score,
                'percentile' => $tryoutResult->percentile,
                'rank_position' => $tryoutResult->rank_position,
                'total_participants' => $tryoutResult->total_participants,
                'passed' => $tryoutResult->passed,
            ] : null,
            'premium_features' => [
                'detailed_preview' => true,
                'question_analysis' => true,
                'time_tracking' => true,
                'answer_explanation' => true,
                'performance_insights' => true,
            ]
        ]);
    }
}
