<?php

namespace App\Http\Controllers\Guest;

use App\Http\Controllers\Controller;
use App\Models\Tryout;
use App\Models\TryoutSession;
use App\Models\TryoutResult;
use App\Models\UserAnswer;
use App\Models\Question;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class TryoutController extends Controller
{
    /**
     * Display tryouts for guest users (limited access)
     */
    public function index()
    {
        $user = Auth::user();

        // Guest hanya bisa melihat tryout yang dipublikasikan dan aktif
        $allTryouts = Tryout::where('status', Tryout::STATUS_PUBLISHED)
            ->where('period_start', '<=', now())
            ->where('period_end', '>=', now())
            ->with(['subtests'])
            ->orderBy('created_at', 'asc')
            ->get();

        // Check which tryouts have been attempted by this guest
        $attemptedTryoutIds = [];
        if ($user) {
            $attemptedTryoutIds = TryoutSession::where('user_id', $user->id)
                ->pluck('tryout_id')
                ->toArray();
        }

        $tryouts = $allTryouts->map(function ($tryout, $index) use ($attemptedTryoutIds) {
            // Guest hanya bisa akses tryout pertama gratis
            $isFirstTryout = $index === 0;
            $hasAttempted = in_array($tryout->id, $attemptedTryoutIds);

            return [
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
                'is_accessible' => $isFirstTryout,
                'is_locked' => !$isFirstTryout,
                'has_attempted' => $hasAttempted,
                'can_start' => $isFirstTryout && !$hasAttempted,
                'status_label' => $hasAttempted ? 'Sudah Dikerjakan' :
                    ($isFirstTryout ? 'Tersedia Gratis' : 'Premium Only'),
                'lock_message' => !$isFirstTryout ? 'Upgrade ke Premium untuk akses penuh' : null,
            ];
        });

        // Statistics for guest
        $stats = [
            'total_tryouts' => $allTryouts->count(),
            'available_for_guest' => 1, // Only first tryout
            'attempted_count' => count($attemptedTryoutIds),
            'remaining_free' => max(0, 1 - count($attemptedTryoutIds)),
        ];

        $message = [
            'title' => 'Mode Guest - Akses Terbatas',
            'description' => 'Anda hanya dapat mengakses 1 tryout gratis. Upgrade ke Premium untuk akses penuh.',
            'upgrade_cta' => 'Upgrade ke Premium untuk akses penuh'
        ];

        return Inertia::render('guest/tryouts/index', [
            'tryouts' => $tryouts->values(),
            'stats' => $stats,
            'message' => $message,
            'guest_limitations' => [
                'message' => 'Mode Guest - Akses Terbatas',
                'restrictions' => [
                    'Hanya 1 tryout gratis',
                    'Tidak dapat mengulang',
                    'Hasil nilai basic saja',
                    'Tidak ada pembahasan detail',
                    'Tidak ada analisis performa'
                ],
                'premium_benefits' => [
                    'Akses unlimited semua tryout',
                    'Dapat mengulang berkali-kali',
                    'Pembahasan lengkap setiap soal',
                    'Analisis performa detail',
                    'Ranking dan perbandingan',
                    'Download laporan PDF'
                ],
                'upgrade_cta' => 'Upgrade ke Premium untuk akses penuh'
            ]
        ]);
    }

    /**
     * Show tryout details for guest
     */
    public function show(Tryout $tryout)
    {
        $user = Auth::user();

        // Cek apakah guest sudah pernah mengerjakan tryout ini
        $hasAttempted = false;
        $existingSession = null;
        if ($user) {
            $existingSession = TryoutSession::where('tryout_id', $tryout->id)
                ->where('user_id', $user->id)
                ->first();
            $hasAttempted = $existingSession !== null;
        }

        // Guest hanya bisa lihat tryout pertama yang tersedia
        $availableTryouts = Tryout::where('status', Tryout::STATUS_PUBLISHED)
            ->where('period_start', '<=', now())
            ->where('period_end', '>=', now())
            ->orderBy('created_at', 'asc')
            ->get();

        $isFirstTryout = $availableTryouts->first()?->id === $tryout->id;

        if (!$isFirstTryout) {
            return redirect()->route('guest.tryouts.index')
                ->with('error', 'Tryout ini memerlukan akun Premium');
        }

        // Load tryout dengan subtests dan question bank
        $tryout->load(['subtests.questionBank.subject', 'subtests.questionBank.questions']);

        // Detailed subtest information
        $subtestDetails = $tryout->subtests->map(function ($subtest, $index) {
            $questionsCount = $subtest->questionBank ? $subtest->questionBank->questions->where('status', 'active')->count() : 0;
            $totalPoints = $subtest->questionBank ? $subtest->questionBank->questions->sum('points') : 0;

            return [
                'id' => $subtest->id,
                'name' => $subtest->name,
                'description' => $subtest->description,
                'subject_name' => $subtest->questionBank && $subtest->questionBank->subject ?
                    $subtest->questionBank->subject->name : 'Unknown',
                'duration_minutes' => $subtest->duration_minutes,
                'questions_count' => $questionsCount,
                'total_points' => $totalPoints,
                'order' => $index + 1,
            ];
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
            'subtests' => $subtestDetails,
            'total_questions' => $subtestDetails->sum('questions_count'),
            'total_points' => $subtestDetails->sum('total_points'),
            'estimated_duration' => $tryout->subtests->sum('duration_minutes'),
            'has_attempted' => $hasAttempted,
            'can_start' => !$hasAttempted && $isFirstTryout,
        ];

        // Session information if exists
        $sessionData = null;
        if ($existingSession) {
            $sessionData = [
                'id' => $existingSession->id,
                'started_at' => $existingSession->started_at,
                'finished_at' => $existingSession->finished_at,
                'status' => $existingSession->status,
                'duration_minutes' => $existingSession->duration_minutes,
            ];
        }

        return Inertia::render('guest/tryouts/show', [
            'tryout' => $tryoutData,
            'session' => $sessionData,
            'can_start' => !$hasAttempted && $isFirstTryout,
            'guest_limitations' => [
                'message' => 'Mode Guest - Fitur Terbatas',
                'restrictions' => [
                    'Hanya dapat mengerjakan 1 kali',
                    'Tidak ada pembahasan soal',
                    'Hasil basic tanpa analisis',
                    'Tidak ada ranking/perbandingan'
                ],
                'premium_benefits' => [
                    'Dapat mengulang sesuai batas',
                    'Pembahasan lengkap setiap soal',
                    'Analisis performa detail',
                    'Ranking dan percentile',
                    'Download laporan PDF'
                ],
                'upgrade_cta' => 'Upgrade ke Premium untuk fitur lengkap'
            ]
        ]);
    }

    /**
     * Start tryout for guest
     */
    public function start(Request $request, Tryout $tryout)
    {
        $user = Auth::user();

        if (!$user) {
            return response()->json([
                'error' => 'Silakan login terlebih dahulu'
            ], 401);
        }

        // Validasi periode tryout
        if ($tryout->period_start > now() || $tryout->period_end < now()) {
            return response()->json([
                'error' => 'Tryout tidak dalam periode aktif'
            ], 403);
        }

        // Cek apakah ini tryout pertama (guest hanya boleh 1)
        $availableTryouts = Tryout::where('status', Tryout::STATUS_PUBLISHED)
            ->where('period_start', '<=', now())
            ->where('period_end', '>=', now())
            ->orderBy('created_at', 'asc')
            ->get();

        $isFirstTryout = $availableTryouts->first()?->id === $tryout->id;

        if (!$isFirstTryout) {
            return response()->json([
                'error' => 'Tryout ini memerlukan akun Premium'
            ], 403);
        }

        // Cek apakah sudah pernah mengerjakan (guest hanya 1x)
        $existingSession = TryoutSession::where('tryout_id', $tryout->id)
            ->where('user_id', $user->id)
            ->first();

        if ($existingSession) {
            if ($existingSession->status === 'in_progress') {
                // Lanjutkan session yang ada
                return response()->json([
                    'success' => true,
                    'session_id' => $existingSession->id,
                    'redirect_url' => route('guest.tryouts.work', [$tryout, $existingSession]),
                    'message' => 'Melanjutkan tryout yang sedang berjalan'
                ]);
            } else {
                return response()->json([
                    'error' => 'Anda sudah mengerjakan tryout ini. Guest hanya dapat mengerjakan 1x.'
                ], 403);
            }
        }

        // Buat session baru
        $session = TryoutSession::create([
            'tryout_id' => $tryout->id,
            'user_id' => $user->id,
            'started_at' => now(),
            'status' => 'in_progress',
            'attempt_number' => 1,
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        return response()->json([
            'success' => true,
            'session_id' => $session->id,
            'redirect_url' => route('guest.tryouts.work', [$tryout, $session])
        ]);
    }

    /**
     * Work on tryout (guest version with limitations)
     */
    public function work(Tryout $tryout, TryoutSession $session)
    {
        $user = Auth::user();

        // Validasi session
        if ($session->user_id !== $user->id) {
            abort(403, 'Unauthorized access');
        }

        if ($session->status === 'completed') {
            return redirect()->route('guest.tryouts.result', [$tryout, $session]);
        }

        // Load tryout dengan subtests dan questions dari question bank
        $tryout->load(['subtests.questionBank.questions.options']);

        // Load existing user answers for this session
        $existingAnswers = UserAnswer::where('session_id', $session->id)
            ->with('question')
            ->get()
            ->keyBy('question_id');

        // Prepare subtests dengan questions dan existing answers
        $subtests = $tryout->subtests->map(function ($subtest, $index) use ($existingAnswers, $session, $tryout) {
            // Get questions from question bank
            $questions = $subtest->questionBank ? $subtest->questionBank->questions->where('status', 'active') : collect();

            // Handle question shuffling for guest (simplified)
            if ($tryout->shuffle_questions && $session->question_order === null) {
                $questions = $questions->shuffle();
                // Store question order in session for consistency
                $session->update(['question_order' => $questions->pluck('id')->toArray()]);
            } elseif ($session->question_order) {
                // Use stored order
                $questionOrder = is_array($session->question_order) ? $session->question_order : json_decode($session->question_order, true);
                if (is_array($questionOrder) && !empty($questionOrder)) {
                    $questions = $questions->sortBy(function ($question) use ($questionOrder) {
                        $index = array_search($question->id, $questionOrder);
                        return $index !== false ? $index : 999;
                    });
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
                'questions' => $questions->map(function ($question, $qIndex) use ($existingAnswers) {
                    $options = $question->options;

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
                            $labels = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
                            return [
                                'id' => $option->id,
                                'option_text' => $option->option_text,
                                'option_value' => $option->option_value,
                                'option_label' => $labels[$optionIndex] ?? chr(65 + $optionIndex),
                            ];
                        }),
                        'user_answer' => $existingAnswer ? $existingAnswer->answer_text : null,
                        'selected_options' => $existingAnswer ? $existingAnswer->selected_options : null,
                        'is_answered' => $existingAnswer !== null && $existingAnswer->hasAnswer(),
                        'time_spent' => $existingAnswer ? $existingAnswer->time_spent_seconds : 0,
                        'answered_at' => $existingAnswer ? $existingAnswer->answered_at : null,
                    ];
                }),
            ];
        });

        // Calculate session statistics
        $totalQuestions = $subtests->sum('total_questions');
        $answeredCount = $existingAnswers->count();

        // Determine current subtest and question based on progress
        $currentSubtestIndex = 0;
        $currentQuestionIndex = 0;
        $questionsAnswered = 0;

        foreach ($subtests as $index => $subtest) {
            $subtestAnsweredCount = $existingAnswers->filter(function ($answer) use ($subtest) {
                return $subtest['questions']->contains('id', $answer->question_id);
            })->count();

            if ($subtestAnsweredCount < $subtest['total_questions']) {
                $currentSubtestIndex = $index;
                $currentQuestionIndex = $subtestAnsweredCount;
                break;
            }
            $questionsAnswered += $subtestAnsweredCount;
        }

        // Get current subtest for timer calculation
        $currentSubtest = $subtests[$currentSubtestIndex] ?? $subtests->first();
        $currentSubtestDuration = $currentSubtest['duration_minutes'] ?? 60;

        // Calculate subtest timer (simplified for guest - use session start time)
        $startedAt = $session->started_at;
        $subtestElapsedSeconds = now()->diffInSeconds($startedAt);
        $subtestTotalSeconds = $currentSubtestDuration * 60;
        $subtestRemainingSeconds = max(0, $subtestTotalSeconds - $subtestElapsedSeconds);

        $tryoutData = [
            'id' => $tryout->id,
            'title' => $tryout->title,
            'description' => $tryout->description,
            'instructions' => $tryout->instructions,
            'timer_type' => $tryout->timer_type,
            'duration_minutes' => $tryout->duration_minutes,
            'session_id' => $session->id,
            'started_at' => $startedAt->toISOString(),
            'shuffle_questions' => $tryout->shuffle_questions,
            'subtests' => $subtests,
            'total_questions' => $totalQuestions,
            'total_subtests' => $subtests->count(),
            // Current position
            'current_subtest_index' => $currentSubtestIndex,
            'current_question_index' => $currentQuestionIndex,
            // Subtest timer information
            'current_subtest_duration' => $currentSubtestDuration,
            'subtest_elapsed_seconds' => $subtestElapsedSeconds,
            'subtest_remaining_seconds' => $subtestRemainingSeconds,
            'subtest_is_time_up' => $subtestRemainingSeconds <= 0,
        ];

        $sessionData = [
            'id' => $session->id,
            'started_at' => $startedAt->toISOString(),
            'status' => $session->status,
            'answered_count' => $answeredCount,
            'unanswered_count' => $totalQuestions - $answeredCount,
            'progress_percentage' => $totalQuestions > 0 ? round(($answeredCount / $totalQuestions) * 100, 2) : 0,
            // Current subtest info
            'current_subtest_id' => $currentSubtest['id'] ?? null,
            'current_subtest_name' => $currentSubtest['name'] ?? 'Unknown',
            'current_subtest_index' => $currentSubtestIndex,
        ];

        return Inertia::render('guest/tryouts/work', [
            'tryout' => $tryoutData,
            'session' => $sessionData,
            'guest_limitations' => [
                'message' => 'Mode Guest - Fitur Terbatas',
                'restrictions' => [
                    'Tidak ada navigasi bebas antar soal',
                    'Tidak ada fitur marking soal',
                    'Auto-save terbatas',
                    'Tidak ada review setelah selesai'
                ],
                'premium_benefits' => [
                    'Navigasi bebas antar soal',
                    'Marking soal untuk review',
                    'Auto-save lengkap',
                    'Review soal dengan pembahasan'
                ]
            ]
        ]);
    }

    /**
     * Save answer for a question (guest version)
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
            'time_spent' => 'integer|min:0',
        ]);

        // Get question dengan options
        $question = Question::with('options')->findOrFail($request->question_id);

        // Calculate if answer is correct
        $isCorrect = false;
        $score = 0;

        if ($request->selected_options && count($request->selected_options) > 0) {
            if ($question->type === 'multiple_choice') {
                $selectedOptionId = $request->selected_options[0];
                $correctOption = $question->options->where('is_correct', true)->first();
                $isCorrect = $correctOption && $correctOption->id == $selectedOptionId;
            } elseif ($question->type === 'checkbox') {
                $selectedOptionIds = collect($request->selected_options)->sort()->values()->toArray();
                $correctOptionIds = $question->options->where('is_correct', true)->pluck('id')->sort()->values()->toArray();
                $isCorrect = $selectedOptionIds === $correctOptionIds;
            }

            if ($isCorrect && $question->type !== 'essay') {
                $score = $question->points;
            }
        } elseif ($request->answer && $question->type === 'essay') {
            $isCorrect = true; // Will be graded manually later
            $score = 0; // No auto-scoring for essays
        }

        // Find existing answer or create new
        $result = UserAnswer::updateOrCreate(
            [
                'session_id' => $session->id,
                'question_id' => $question->id,
            ],
            [
                'user_id' => $user->id,
                'answer_text' => $request->answer,
                'selected_options' => $request->selected_options,
                'is_correct' => $isCorrect,
                'points_earned' => $score,
                'time_spent_seconds' => $request->time_spent ?? 0,
                'answered_at' => now(),
            ]
        );

        return response()->json([
            'success' => true,
            'message' => 'Jawaban berhasil disimpan',
            'result' => [
                'id' => $result->id,
                'is_correct' => $result->is_correct,
                'points_earned' => $result->points_earned,
            ]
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
        $durationMinutes = now()->diffInMinutes($session->started_at);

        // Calculate percentage
        $percentage = $totalQuestions > 0 ? round(($correctAnswers / $totalQuestions) * 100, 2) : 0;
        $passed = $totalScore >= $tryout->passing_score;

        // Update session
        $session->update([
            'status' => 'completed',
            'finished_at' => now(),
            'duration_minutes' => $durationMinutes,
        ]);

        // Create basic TryoutResult for guest (without ranking)
        TryoutResult::updateOrCreate(
            ['session_id' => $session->id],
            [
                'user_id' => $user->id,
                'tryout_id' => $tryout->id,
                'raw_score' => $correctAnswers,
                'total_questions' => $totalQuestions,
                'correct_answers' => $correctAnswers,
                'wrong_answers' => $wrongAnswers,
                'unanswered' => $unanswered,
                'earned_points' => $totalScore,
                'time_taken_minutes' => $durationMinutes,
                'passed' => $passed,
                // Guest tidak mendapat ranking dan percentile
                'rank_position' => null,
                'total_participants' => null,
                'percentile' => null,
                'scaled_score' => null,
                'grade' => null,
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
            'passed' => $passed,
            'redirect_url' => route('guest.tryouts.result', [$tryout, $session]),
        ]);
    }

    /**
     * Show result for guest (limited features)
     */
    public function result(Tryout $tryout, TryoutSession $session)
    {
        $user = Auth::user();

        if ($session->user_id !== $user->id) {
            abort(403, 'Unauthorized access');
        }

        // Get TryoutResult
        $tryoutResult = TryoutResult::where('session_id', $session->id)->first();

        if (!$tryoutResult) {
            // Fallback calculation if TryoutResult doesn't exist
            $results = UserAnswer::where('session_id', $session->id)->get();
            $totalQuestions = $results->count();
            $correctAnswers = $results->where('is_correct', true)->count();
            $wrongAnswers = $results->where('is_correct', false)->whereNotNull('answer_text')->count();
            $unanswered = $results->whereNull('answer_text')->count();
            $totalScore = $results->sum('points_earned');
            $percentage = $totalQuestions > 0 ? round(($correctAnswers / $totalQuestions) * 100, 2) : 0;
        } else {
            $totalQuestions = $tryoutResult->total_questions;
            $correctAnswers = $tryoutResult->correct_answers;
            $wrongAnswers = $tryoutResult->wrong_answers;
            $unanswered = $tryoutResult->unanswered;
            $totalScore = $tryoutResult->earned_points;
            $percentage = $totalQuestions > 0 ? round(($correctAnswers / $totalQuestions) * 100, 2) : 0;
        }

        // Load session data
        $session->load('userAnswers.question.questionBank.subject');

        // Basic subtest analysis for guest (limited)
        $subtestAnalysis = $tryout->subtests->map(function ($subtest) use ($session) {
            $subtestResults = $session->userAnswers->filter(function ($result) use ($subtest) {
                return $result->question &&
                       $result->question->questionBank &&
                       $result->question->questionBank->id === $subtest->question_bank_id;
            });

            $subtestCorrect = $subtestResults->where('is_correct', true)->count();
            $subtestTotal = $subtestResults->count();

            return [
                'id' => $subtest->id,
                'name' => $subtest->name,
                'total_questions' => $subtestTotal,
                'correct_answers' => $subtestCorrect,
                'percentage' => $subtestTotal > 0 ? round(($subtestCorrect / $subtestTotal) * 100, 2) : 0,
            ];
        });

        return Inertia::render('guest/tryouts/result', [
            'tryout' => [
                'id' => $tryout->id,
                'title' => $tryout->title,
                'type_name' => $tryout->type_name,
                'passing_score' => $tryout->passing_score,
            ],
            'session' => [
                'id' => $session->id,
                'started_at' => $session->started_at,
                'finished_at' => $session->finished_at,
                'duration_minutes' => $session->duration_minutes,
            ],
            'results' => [
                'total_questions' => $totalQuestions,
                'correct_answers' => $correctAnswers,
                'wrong_answers' => $wrongAnswers,
                'unanswered' => $unanswered,
                'total_score' => $totalScore,
                'percentage' => $percentage,
                'passed' => $totalScore >= $tryout->passing_score,
            ],
            'subtest_analysis' => $subtestAnalysis,
            'guest_limitations' => [
                'message' => 'Hasil Guest - Akses Terbatas',
                'restrictions' => [
                    'Tidak ada ranking/percentile',
                    'Tidak ada pembahasan soal',
                    'Analisis basic saja',
                    'Tidak dapat mengulang'
                ],
                'premium_benefits' => [
                    'Ranking dan percentile lengkap',
                    'Pembahasan detail setiap soal',
                    'Analisis performa mendalam',
                    'Dapat mengulang berkali-kali',
                    'Download laporan PDF',
                    'Perbandingan dengan peserta lain'
                ],
                'upgrade_cta' => 'Upgrade ke Premium untuk analisis lengkap'
            ]
        ]);
    }
}
