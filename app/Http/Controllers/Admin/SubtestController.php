<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Tryout;
use App\Models\Subtest;
use App\Models\QuestionBank;
use App\Models\Subject;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Illuminate\Routing\Controllers\Middleware;
use Illuminate\Routing\Controllers\HasMiddleware;

class SubtestController extends Controller implements HasMiddleware
{
    public static function middleware()
    {
        return [
            new Middleware('permission:tryouts-access', only: ['index', 'show']),
            new Middleware('permission:tryouts-create', only: ['create', 'store']),
            new Middleware('permission:tryouts-update', only: ['edit', 'update']),
            new Middleware('permission:tryouts-delete', only: ['destroy']),
        ];
    }

    /**
     * Display subtests for a specific tryout
     */
    public function index(Request $request)
    {
        $subtests = Subtest::query()
            ->withCount('questions')
            ->with(['tryout', 'questionBank.subject'])
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('admin/subtests/index', [
            'subtests' => $subtests,
            'can' => [
                'create' => true,
                'edit' => true,
                'delete' => true,
            ],
        ]);
    }

    /**
     * Show the form for creating a new subtest
     */
    public function create(Request $request, Tryout $tryout = null)
    {
        // Support both route parameter and query parameter
        if (!$tryout && $request->has('tryout_id')) {
            $tryout = Tryout::findOrFail($request->tryout_id);
        }

        if (!$tryout) {
            abort(404, 'Tryout not found');
        }

        $nextOrderNumber = $tryout->subtests()->max('order_number') + 1;

        // Get available question banks
        $questionBanks = QuestionBank::with('subject')
            ->where('status', 'active')
            ->orderBy('name')
            ->get();

        // Get subjects for filtering
        $subjects = Subject::where('status', 'active')
            ->orderBy('name')
            ->get();

        return Inertia::render('admin/subtests/create', [
            'tryout' => [
                'id' => $tryout->id,
                'title' => $tryout->title,
                'description' => $tryout->description,
            ],
            'next_order_number' => $nextOrderNumber,
            'questionBanks' => $questionBanks,
            'subjects' => $subjects,
            'questionSelectionTypes' => [
                ['value' => 'random', 'label' => 'Acak'],
                ['value' => 'sequential', 'label' => 'Berurutan'],
                ['value' => 'difficulty_based', 'label' => 'Berdasarkan Tingkat Kesulitan'],
            ],
        ]);
    }

    /**
     * Store a newly created subtest
     */
    public function store(Request $request)
    {
        try {
            $request->validate([
                'tryout_id' => 'required|exists:tryouts,id',
                'name' => 'required|string|max:255',
                'description' => 'nullable|string',
                'instructions' => 'nullable|string',
                'duration_minutes' => 'required|integer|min:1',
                'passing_score' => 'required|integer|min:0|max:100',
                'order_number' => 'required|integer|min:1',
                'question_bank_id' => 'nullable|exists:question_banks,id',
                'questions_count' => 'nullable|integer|min:1',
                'question_selection_type' => 'nullable|in:random,sequential,difficulty_based',
                'difficulty_distribution' => 'nullable|array',
                'shuffle_questions' => 'boolean',
                'shuffle_options' => 'boolean',
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Data tidak valid',
                'errors' => $e->errors()
            ], 422);
        }

        try {
            $tryout = Tryout::findOrFail($request->tryout_id);

            $subtest = $tryout->subtests()->create([
                'name' => $request->name,
                'description' => $request->description,
                'instructions' => $request->instructions,
                'duration_minutes' => $request->duration_minutes,
                'passing_score' => $request->passing_score,
                'order_number' => $request->order_number,
                'question_bank_id' => $request->question_bank_id,
                'questions_count' => $request->questions_count,
                'question_selection_type' => $request->question_selection_type ?? 'random',
                'difficulty_distribution' => $request->difficulty_distribution,
                'shuffle_questions' => $request->boolean('shuffle_questions', true),
                'shuffle_options' => $request->boolean('shuffle_options', true),
            ]);

            Log::info('Subtest created successfully', [
                'subtest_id' => $subtest->id,
                'tryout_id' => $tryout->id,
                'name' => $subtest->name
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Subtest berhasil dibuat!',
                'data' => [
                    'subtest' => [
                        'id' => $subtest->id,
                        'name' => $subtest->name,
                        'description' => $subtest->description,
                        'duration_minutes' => $subtest->duration_minutes,
                        'passing_score' => $subtest->passing_score,
                        'order_number' => $subtest->order_number,
                    ]
                ],
                'redirect' => route('admin.tryouts.show', $tryout->id)
            ]);

        } catch (\Exception $e) {
            Log::error('Subtest creation failed', [
                'tryout_id' => $request->tryout_id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Gagal membuat subtest: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Display the specified subtest
     */
    public function show(Subtest $subtest)
    {
        // Load tryout and question bank with questions
        $subtest->load(['tryout', 'questionBank.questions' => function($query) {
            $query->withCount('options')->orderBy('order_number');
        }]);

        // Get questions from question bank if available
        $questions = collect();
        if ($subtest->questionBank && $subtest->questionBank->questions) {
            $questions = $subtest->questionBank->questions;
        }

        // Transform questions data
        $transformedQuestions = $questions->map(function ($question) {
            return [
                'id' => $question->id,
                'type' => $question->type,
                'type_name' => $question->type_name,
                'question_text' => $question->question_text,
                'difficulty_level' => $question->difficulty_level,
                'difficulty_name' => $question->difficulty_name,
                'difficulty_color' => $question->difficulty_color,
                'points' => $question->points,
                'time_limit_minutes' => $question->time_limit_minutes,
                'order_number' => $question->order_number,
                'options_count' => $question->options_count,
                'created_at' => $question->created_at,
                'updated_at' => $question->updated_at,
            ];
        });

        return Inertia::render('admin/subtests/show', [
            'subtest' => [
                'id' => $subtest->id,
                'name' => $subtest->name,
                'description' => $subtest->description,
                'instructions' => $subtest->instructions,
                'duration_minutes' => $subtest->duration_minutes,
                'passing_score' => $subtest->passing_score,
                'order_number' => $subtest->order_number,
                'question_bank_id' => $subtest->question_bank_id,
                'questions_count' => $subtest->questions_count,
                'created_at' => $subtest->created_at,
                'updated_at' => $subtest->updated_at,
            ],
            'tryout' => [
                'id' => $subtest->tryout->id,
                'title' => $subtest->tryout->title,
                'description' => $subtest->tryout->description,
            ],
            'questionBank' => $subtest->questionBank ? [
                'id' => $subtest->questionBank->id,
                'name' => $subtest->questionBank->name,
                'description' => $subtest->questionBank->description,
                'total_questions' => $subtest->questionBank->total_questions,
            ] : null,
            'questions' => $transformedQuestions,
            'statistics' => [
                'total_questions' => $transformedQuestions->count(),
                'total_points' => $transformedQuestions->sum('points'),
                'average_points' => $transformedQuestions->count() > 0 ? $transformedQuestions->avg('points') : 0,
                'difficulty_distribution' => $transformedQuestions->groupBy('difficulty_level')->map->count(),
            ],
            'can' => [
                'create_question' => true,
                'edit' => true,
                'delete' => true,
            ],
        ]);
    }

    /**
     * Display questions preview for the specified subtest
     */
    public function showQuestions(Subtest $subtest)
    {
        // Load tryout and question bank with questions and options
        $subtest->load(['tryout', 'questionBank.questions' => function($query) {
            $query->with('options')->orderBy('order_number');
        }]);

        // Get questions from question bank if available
        $questions = collect();
        if ($subtest->questionBank && $subtest->questionBank->questions) {
            $questions = $subtest->questionBank->questions;
        }

        // Transform questions data with full details including options
        $transformedQuestions = $questions->map(function ($question) {
            $options = $question->options->map(function ($option) {
                return [
                    'id' => $option->id,
                    'option_label' => $option->option_label,
                    'option_text' => $option->option_text,
                    'is_correct' => $option->is_correct,
                    'order_number' => $option->order_number,
                ];
            });

            return [
                'id' => $question->id,
                'type' => $question->type,
                'type_name' => $question->type_name,
                'question_text' => $question->question_text,
                'explanation' => $question->explanation,
                'difficulty_level' => $question->difficulty_level,
                'difficulty_name' => $question->difficulty_name,
                'difficulty_color' => $question->difficulty_color,
                'points' => $question->points,
                'time_limit_minutes' => $question->time_limit_minutes,
                'order_number' => $question->order_number,
                'options' => $options,
                'correct_answers' => $options->where('is_correct', true)->pluck('option_label')->toArray(),
                'created_at' => $question->created_at,
                'updated_at' => $question->updated_at,
            ];
        });

        return Inertia::render('admin/subtests/questions-preview', [
            'subtest' => [
                'id' => $subtest->id,
                'name' => $subtest->name,
                'description' => $subtest->description,
                'instructions' => $subtest->instructions,
                'duration_minutes' => $subtest->duration_minutes,
                'passing_score' => $subtest->passing_score,
                'order_number' => $subtest->order_number,
                'question_bank_id' => $subtest->question_bank_id,
                'questions_count' => $subtest->questions_count,
                'created_at' => $subtest->created_at,
                'updated_at' => $subtest->updated_at,
            ],
            'tryout' => [
                'id' => $subtest->tryout->id,
                'title' => $subtest->tryout->title,
                'description' => $subtest->tryout->description,
                'type' => $subtest->tryout->type,
                'type_name' => $subtest->tryout->type_name,
            ],
            'questionBank' => $subtest->questionBank ? [
                'id' => $subtest->questionBank->id,
                'name' => $subtest->questionBank->name,
                'description' => $subtest->questionBank->description,
                'total_questions' => $subtest->questionBank->total_questions,
            ] : null,
            'questions' => $transformedQuestions,
            'statistics' => [
                'total_questions' => $transformedQuestions->count(),
                'total_points' => $transformedQuestions->sum('points'),
                'average_points' => $transformedQuestions->count() > 0 ? round($transformedQuestions->avg('points'), 1) : 0,
                'difficulty_distribution' => [
                    'easy' => $transformedQuestions->where('difficulty_level', 'easy')->count(),
                    'medium' => $transformedQuestions->where('difficulty_level', 'medium')->count(),
                    'hard' => $transformedQuestions->where('difficulty_level', 'hard')->count(),
                ],
                'type_distribution' => [
                    'multiple_choice' => $transformedQuestions->where('type', 'multiple_choice')->count(),
                    'checkbox' => $transformedQuestions->where('type', 'checkbox')->count(),
                    'essay' => $transformedQuestions->where('type', 'essay')->count(),
                    'short_answer' => $transformedQuestions->where('type', 'short_answer')->count(),
                ],
            ],
            'can' => [
                'create_question' => true,
                'edit' => true,
                'delete' => true,
            ],
        ]);
    }

    /**
     * Show the form for editing the specified subtest
     */
    public function edit(Tryout $tryout = null, Subtest $subtest = null)
    {
        // Handle both nested and standalone routes
        if (!$subtest && $tryout) {
            // This shouldn't happen with proper routing, but handle gracefully
            abort(404, 'Subtest not found');
        }

        if (!$subtest) {
            // Standalone route - extract from route parameters
            $subtest = request()->route('subtest');
            if (!$subtest) {
                abort(404, 'Subtest not found');
            }
        }

        // Load tryout if not provided
        if (!$tryout) {
            $tryout = $subtest->tryout;
        }

        // Get available question banks for selection
        $questionBanks = QuestionBank::with('subject')
            ->where('status', 'active')
            ->orderBy('name')
            ->get();

        // Get subjects for filtering
        $subjects = Subject::where('status', 'active')
            ->orderBy('name')
            ->get();

        return Inertia::render('admin/subtests/edit', [
            'tryout' => [
                'id' => $tryout->id,
                'title' => $tryout->title,
                'description' => $tryout->description,
                'type' => $tryout->type,
                'status' => $tryout->status,
            ],
            'subtest' => [
                'id' => $subtest->id,
                'name' => $subtest->name,
                'description' => $subtest->description,
                'instructions' => $subtest->instructions,
                'duration_minutes' => $subtest->duration_minutes,
                'order_number' => $subtest->order_number,
                'passing_score' => $subtest->passing_score,
                'question_bank_id' => $subtest->question_bank_id,
                'questions_count' => $subtest->questions_count,
                'question_selection_type' => $subtest->question_selection_type,
                'difficulty_distribution' => $subtest->difficulty_distribution,
                'shuffle_questions' => $subtest->shuffle_questions,
                'shuffle_options' => $subtest->shuffle_options,
                'created_at' => $subtest->created_at,
                'updated_at' => $subtest->updated_at,
            ],
            'availableQuestionBanks' => $questionBanks,
            'subjects' => $subjects,
            'questionSelectionTypes' => [
                ['value' => 'random', 'label' => 'Acak'],
                ['value' => 'sequential', 'label' => 'Berurutan'],
                ['value' => 'difficulty_based', 'label' => 'Berdasarkan Tingkat Kesulitan'],
            ],
            'can' => [
                'edit' => true,
                'delete' => true,
            ],
        ]);
    }

    /**
     * Update the specified subtest
     */
    public function update(Request $request, Subtest $subtest)
    {
        try {
            $request->validate([
                'name' => 'required|string|max:255',
                'description' => 'nullable|string',
                'instructions' => 'nullable|string',
                'duration_minutes' => 'required|integer|min:1',
                'passing_score' => 'required|integer|min:0|max:100',
                'order_number' => 'required|integer|min:1',
                'question_bank_id' => 'nullable|exists:question_banks,id',
                'questions_count' => 'nullable|integer|min:1',
                'question_selection_type' => 'nullable|in:random,sequential,difficulty_based',
                'difficulty_distribution' => 'nullable|array',
                'shuffle_questions' => 'boolean',
                'shuffle_options' => 'boolean',
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Data tidak valid',
                'errors' => $e->errors()
            ], 422);
        }

        try {
            $subtest->update([
                'name' => $request->name,
                'description' => $request->description,
                'instructions' => $request->instructions,
                'duration_minutes' => $request->duration_minutes,
                'passing_score' => $request->passing_score,
                'order_number' => $request->order_number,
                'question_bank_id' => $request->question_bank_id,
                'questions_count' => $request->questions_count,
                'question_selection_type' => $request->question_selection_type ?? 'random',
                'difficulty_distribution' => $request->difficulty_distribution,
                'shuffle_questions' => $request->boolean('shuffle_questions', true),
                'shuffle_options' => $request->boolean('shuffle_options', true),
            ]);

            Log::info('Subtest updated successfully', [
                'subtest_id' => $subtest->id,
                'tryout_id' => $subtest->tryout_id,
                'question_bank_id' => $request->question_bank_id,
            ]);

            // Reload subtest with fresh data to ensure we have the latest state
            $subtest->refresh();

            // Return JSON response for AJAX requests
            if ($request->expectsJson() || $request->ajax()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Subtest berhasil diperbarui!',
                    'data' => [
                        'subtest' => [
                            'id' => $subtest->id,
                            'name' => $subtest->name,
                            'description' => $subtest->description,
                            'duration_minutes' => $subtest->duration_minutes,
                            'passing_score' => $subtest->passing_score,
                            'order_number' => $subtest->order_number,
                            'question_bank_id' => $subtest->question_bank_id,
                            'questions_count' => $subtest->questions_count,
                            'question_selection_type' => $subtest->question_selection_type,
                            'difficulty_distribution' => $subtest->difficulty_distribution,
                            'shuffle_questions' => $subtest->shuffle_questions,
                            'shuffle_options' => $subtest->shuffle_options,
                        ]
                    ]
                ]);
            }

            return redirect()->route('admin.tryouts.show', $subtest->tryout_id)
                           ->with('success', 'Subtest berhasil diperbarui!');

        } catch (\Exception $e) {
            Log::error('Subtest update failed', [
                'subtest_id' => $subtest->id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            if ($request->expectsJson() || $request->ajax()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Gagal memperbarui subtest: ' . $e->getMessage()
                ], 500);
            }

            return back()
                ->withErrors(['error' => 'Gagal memperbarui subtest: ' . $e->getMessage()])
                ->withInput();
        }
    }

    /**
     * Remove the specified subtest
     */
    public function destroy(Subtest $subtest)
    {
        try {
            $tryoutId = $subtest->tryout_id;
            $subtestName = $subtest->name;

            // Delete all questions in this subtest first
            $subtest->questions()->delete();

            // Then delete the subtest
            $subtest->delete();

            Log::info('Subtest deleted successfully', [
                'subtest_id' => $subtest->id,
                'subtest_name' => $subtestName,
                'tryout_id' => $tryoutId,
            ]);

            // Return JSON response for AJAX requests
            return response()->json([
                'success' => true,
                'message' => 'Subtest berhasil dihapus!',
                'data' => [
                    'deleted_subtest' => [
                        'id' => $subtest->id,
                        'name' => $subtestName,
                    ]
                ]
            ]);

        } catch (\Exception $e) {
            Log::error('Subtest deletion failed', [
                'subtest_id' => $subtest->id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Gagal menghapus subtest: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Handle GET request for deleting a subtest (used by frontend for CSRF safety)
     */
    public function deleteAction(Subtest $subtest)
    {
        return $this->destroy($subtest);
    }
}
