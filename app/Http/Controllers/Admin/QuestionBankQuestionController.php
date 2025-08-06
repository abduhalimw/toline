<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Question;
use App\Models\QuestionBank;
use App\Models\QuestionOption;
use App\Models\Subject;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Illuminate\Routing\Controllers\Middleware;
use Illuminate\Routing\Controllers\HasMiddleware;

class QuestionBankQuestionController extends Controller implements HasMiddleware
{
    public static function middleware()
    {
        return [
            new Middleware('permission:question-banks-access', only: ['index', 'show']),
            new Middleware('permission:question-banks-update', only: ['create', 'store', 'edit', 'update']),
            new Middleware('permission:question-banks-delete', only: ['destroy', 'bulkAction']),
        ];
    }

    /**
     * Display questions for a specific question bank
     */
    public function index(Request $request, QuestionBank $questionBank)
    {
        $query = $questionBank->questions()
            ->with(['options' => function($query) {
                $query->orderBy('order_number');
            }])
            ->withCount('options');

        // Search
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('question_text', 'like', "%{$search}%")
                  ->orWhere('explanation', 'like', "%{$search}%");
            });
        }

        // Filter by type
        if ($request->filled('type') && $request->type !== 'all') {
            $query->where('type', $request->type);
        }


        // Filter by status
        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        // Sorting
        $sortField = $request->get('sort', 'order_number');
        $sortDirection = $request->get('direction', 'asc');

        $allowedSortFields = ['order_number', 'type', 'points', 'status', 'created_at'];
        if (in_array($sortField, $allowedSortFields)) {
            $query->orderBy($sortField, $sortDirection);
        } else {
            $query->orderBy('order_number', 'asc');
        }

        $questions = $query->paginate(15)->withQueryString();

        // Transform questions data for better frontend handling
        $questions->getCollection()->transform(function ($question) {
            return array_merge($question->toArray(), [
                'type_name' => $question->type_name,
                'difficulty_name' => $question->difficulty_name,
                'difficulty_color' => $question->difficulty_color,
                'status_name' => $question->status_name,
                'status_color' => $question->status_color,
                'correct_options' => $question->options->where('is_correct', true)->pluck('option_label')->toArray(),
                'total_options' => $question->options->count(),
                'can_delete' => $question->canBeDeleted(),
            ]);
        });

        // Statistics
        $stats = [
            'total' => $questionBank->questions()->count(),
            'active' => $questionBank->questions()->where('status', 'active')->count(),
            'draft' => $questionBank->questions()->where('status', 'draft')->count(),
            'inactive' => $questionBank->questions()->where('status', 'inactive')->count(),
            'by_type' => $questionBank->questions()
                ->select('type', DB::raw('count(*) as count'))
                ->groupBy('type')
                ->pluck('count', 'type')
                ->toArray(),
        ];

        return Inertia::render('admin/question-banks/questions/index', [
            'questionBank' => [
                'id' => $questionBank->id,
                'name' => $questionBank->name,
                'code' => $questionBank->code,
                'description' => $questionBank->description,
                'subject' => $questionBank->subject,
                'question_type' => $questionBank->question_type,
                'question_type_label' => $questionBank->question_type_label,
                'status' => $questionBank->status,
                'status_label' => $questionBank->status_label,
                'status_color' => $questionBank->status_color,
                'total_questions' => $questionBank->total_questions,
                'is_public' => $questionBank->is_public,
            ],
            'questions' => $questions,
            'stats' => $stats,
            'filters' => [
                'search' => $request->search,
                'type' => $request->type,
                'difficulty' => $request->difficulty,
                'status' => $request->status,
                'sort' => $sortField,
                'direction' => $sortDirection,
            ],
            'question_types' => Question::getTypes(),
            'statuses' => Question::getStatuses(),
        ]);
    }

    /**
     * Show the form for creating a new question
     */
    public function create(Request $request, QuestionBank $questionBank)
    {
        $nextOrderNumber = $questionBank->questions()->max('order_number') + 1;

        return Inertia::render('admin/question-banks/questions/create', [
            'questionBank' => [
                'id' => $questionBank->id,
                'name' => $questionBank->name,
                'code' => $questionBank->code,
                'description' => $questionBank->description,
                'subject' => $questionBank->subject,
                'question_type' => $questionBank->question_type,
                'status' => $questionBank->status,
            ],
            'next_order_number' => $nextOrderNumber,
            'question_types' => Question::getTypes(),
            'difficulty_levels' => Question::getDifficultyLevels(),
            'statuses' => Question::getStatuses(),
        ]);
    }

    /**
     * Store a newly created question
     */
    public function store(Request $request, QuestionBank $questionBank)
    {
        try {
            $request->validate([
                'type' => 'required|in:' . implode(',', array_keys(Question::getTypes())),
                'question_text' => 'required|string|max:5000',
                'explanation' => 'nullable|string|max:3000',
                'difficulty_level' => 'required|in:easy,medium,hard',
                'points' => 'required|integer|min:1|max:100',
                'time_limit_minutes' => 'nullable|integer|min:1|max:120',
                'order_number' => 'required|integer|min:1',
                'status' => 'required|in:' . implode(',', array_keys(Question::getStatuses())),
                'options' => 'required_if:type,multiple_choice,checkbox|array|min:2|max:5',
                'options.*.option_text' => 'required_with:options|string|max:1000',
                'options.*.is_correct' => 'required_with:options|boolean',
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Data tidak valid',
                'errors' => $e->errors()
            ], 422);
        }

        try {
            // Validate that at least one option is correct for multiple choice
            if (in_array($request->type, ['multiple_choice', 'checkbox'])) {
                $correctOptions = collect($request->options)->where('is_correct', true);
                if ($correctOptions->isEmpty()) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Minimal satu opsi harus benar',
                        'errors' => ['options' => ['Minimal satu opsi harus benar']]
                    ], 422);
                }

                // For multiple choice, only one option should be correct
                if ($request->type === 'multiple_choice' && $correctOptions->count() > 1) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Untuk pilihan ganda, hanya satu opsi yang boleh benar',
                        'errors' => ['options' => ['Untuk pilihan ganda, hanya satu opsi yang boleh benar']]
                    ], 422);
                }
            }

            DB::beginTransaction();

            // Create question
            $question = $questionBank->questions()->create([
                'type' => $request->type,
                'question_text' => $request->question_text,
                'explanation' => $request->explanation,
                'difficulty_level' => $request->difficulty_level,
                'points' => $request->points,
                'time_limit_minutes' => $request->time_limit_minutes,
                'order_number' => $request->order_number,
                'status' => $request->status,
            ]);

            // Create options for multiple choice and checkbox questions
            if (in_array($request->type, ['multiple_choice', 'checkbox']) && $request->options) {
                foreach ($request->options as $index => $optionData) {
                    $question->options()->create([
                        'option_label' => chr(65 + $index), // A, B, C, D, E
                        'option_text' => $optionData['option_text'],
                        'is_correct' => $optionData['is_correct'],
                        'order_number' => $index + 1,
                    ]);
                }
            }

            DB::commit();

            Log::info('Question created successfully', [
                'question_id' => $question->id,
                'question_bank_id' => $questionBank->id,
                'type' => $question->type,
            ]);

            // Return JSON response for AJAX requests
            if ($request->expectsJson() || $request->ajax()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Pertanyaan berhasil dibuat!',
                    'data' => [
                        'question' => [
                            'id' => $question->id,
                            'type' => $question->type,
                            'question_text' => $question->question_text,
                            'order_number' => $question->order_number,
                        ]
                    ],
                    'redirect' => route('admin.question-banks.questions.index', $questionBank->id)
                ]);
            }

            return redirect()->route('admin.question-banks.questions.index', $questionBank->id)
                           ->with('success', 'Pertanyaan berhasil dibuat!');

        } catch (\Exception $e) {
            DB::rollback();
            Log::error('Question creation failed', [
                'question_bank_id' => $questionBank->id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            if ($request->expectsJson() || $request->ajax()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Gagal membuat pertanyaan: ' . $e->getMessage()
                ], 500);
            }

            return back()
                ->withErrors(['error' => 'Gagal membuat pertanyaan: ' . $e->getMessage()])
                ->withInput();
        }
    }

    /**
     * Display the specified question
     */
    public function show(QuestionBank $questionBank, Question $question)
    {
        // Ensure question belongs to this question bank
        if ($question->question_bank_id !== $questionBank->id) {
            abort(404);
        }

        $question->load(['options' => function($query) {
            $query->orderBy('order_number');
        }]);

        return Inertia::render('admin/question-banks/questions/show', [
            'questionBank' => [
                'id' => $questionBank->id,
                'name' => $questionBank->name,
                'code' => $questionBank->code,
                'subject' => $questionBank->subject,
            ],
            'question' => array_merge($question->toArray(), [
                'type_name' => $question->type_name,
                'difficulty_name' => $question->difficulty_name,
                'difficulty_color' => $question->difficulty_color,
                'status_name' => $question->status_name,
                'status_color' => $question->status_color,
                'can_delete' => $question->canBeDeleted(),
            ]),
            'question_types' => Question::getTypes(),
            'statuses' => Question::getStatuses(),
        ]);
    }

    /**
     * Show the form for editing the specified question
     */
    public function edit(QuestionBank $questionBank, Question $question)
    {
        // Ensure question belongs to this question bank
        if ($question->question_bank_id !== $questionBank->id) {
            abort(404);
        }

        $question->load(['options' => function($query) {
            $query->orderBy('order_number');
        }]);

        return Inertia::render('admin/question-banks/questions/edit', [
            'questionBank' => [
                'id' => $questionBank->id,
                'name' => $questionBank->name,
                'code' => $questionBank->code,
                'description' => $questionBank->description,
                'subject' => $questionBank->subject,
                'question_type' => $questionBank->question_type,
                'status' => $questionBank->status,
            ],
            'question' => $question,
            'question_types' => Question::getTypes(),
            'difficulty_levels' => Question::getDifficultyLevels(),
            'statuses' => Question::getStatuses(),
        ]);
    }

    /**
     * Update the specified question
     */
    public function update(Request $request, QuestionBank $questionBank, Question $question)
    {
        // Ensure question belongs to this question bank
        if ($question->question_bank_id !== $questionBank->id) {
            abort(404);
        }

        try {
            $request->validate([
                'type' => 'required|in:' . implode(',', array_keys(Question::getTypes())),
                'question_text' => 'required|string|max:5000',
                'explanation' => 'nullable|string|max:3000',
                'difficulty_level' => 'required|in:easy,medium,hard',
                'points' => 'required|integer|min:1|max:100',
                'time_limit_minutes' => 'nullable|integer|min:1|max:120',
                'order_number' => 'required|integer|min:1',
                'status' => 'required|in:' . implode(',', array_keys(Question::getStatuses())),
                'options' => 'required_if:type,multiple_choice,checkbox|array|min:2|max:5',
                'options.*.option_text' => 'required_with:options|string|max:1000',
                'options.*.is_correct' => 'required_with:options|boolean',
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            if ($request->expectsJson() || $request->ajax()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Data tidak valid',
                    'errors' => $e->errors()
                ], 422);
            }
            return back()->withErrors($e->errors())->withInput();
        }

        // Validate that at least one option is correct for multiple choice
        if (in_array($request->type, ['multiple_choice', 'checkbox'])) {
            $correctOptions = collect($request->options)->where('is_correct', true);
            if ($correctOptions->isEmpty()) {
                $errorMessage = 'Minimal satu opsi harus benar';
                if ($request->expectsJson() || $request->ajax()) {
                    return response()->json([
                        'success' => false,
                        'message' => $errorMessage,
                        'errors' => ['options' => [$errorMessage]]
                    ], 422);
                }
                return back()->withErrors(['options' => $errorMessage])->withInput();
            }

            // For multiple choice, only one option should be correct
            if ($request->type === 'multiple_choice' && $correctOptions->count() > 1) {
                $errorMessage = 'Untuk pilihan ganda, hanya satu opsi yang boleh benar';
                if ($request->expectsJson() || $request->ajax()) {
                    return response()->json([
                        'success' => false,
                        'message' => $errorMessage,
                        'errors' => ['options' => [$errorMessage]]
                    ], 422);
                }
                return back()->withErrors(['options' => $errorMessage])->withInput();
            }
        }

        DB::beginTransaction();
        try {
            // Update question
            $question->update([
                'type' => $request->type,
                'question_text' => $request->question_text,
                'explanation' => $request->explanation,
                'difficulty_level' => $request->difficulty_level,
                'points' => $request->points,
                'time_limit_minutes' => $request->time_limit_minutes,
                'order_number' => $request->order_number,
                'status' => $request->status,
            ]);

            // Delete existing options and create new ones
            $question->options()->delete();

            if (in_array($request->type, ['multiple_choice', 'checkbox']) && $request->options) {
                foreach ($request->options as $index => $optionData) {
                    $question->options()->create([
                        'option_label' => chr(65 + $index), // A, B, C, D, E
                        'option_text' => $optionData['option_text'],
                        'is_correct' => $optionData['is_correct'],
                        'order_number' => $index + 1,
                    ]);
                }
            }

            DB::commit();

            Log::info('Question updated successfully', [
                'question_id' => $question->id,
                'question_bank_id' => $questionBank->id,
                'type' => $question->type,
            ]);

            // Return JSON response for AJAX requests
            if ($request->expectsJson() || $request->ajax()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Pertanyaan berhasil diperbarui!',
                    'data' => [
                        'question' => [
                            'id' => $question->id,
                            'type' => $question->type,
                            'question_text' => $question->question_text,
                            'order_number' => $question->order_number,
                        ]
                    ],
                    'redirect' => route('admin.question-banks.questions.index', $questionBank->id)
                ]);
            }

            return redirect()->route('admin.question-banks.questions.index', $questionBank->id)
                           ->with('success', 'Pertanyaan berhasil diperbarui!');

        } catch (\Exception $e) {
            DB::rollback();
            Log::error('Question update failed', [
                'question_id' => $question->id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            if ($request->expectsJson() || $request->ajax()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Gagal memperbarui pertanyaan: ' . $e->getMessage()
                ], 500);
            }

            return back()
                ->withErrors(['error' => 'Gagal memperbarui pertanyaan: ' . $e->getMessage()])
                ->withInput();
        }
    }

    /**
     * Remove the specified question
     */
    public function destroy(QuestionBank $questionBank, Question $question)
    {
        // Ensure question belongs to this question bank
        if ($question->question_bank_id !== $questionBank->id) {
            abort(404);
        }

        try {
            if (!$question->canBeDeleted()) {
                if (request()->expectsJson() || request()->ajax()) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Pertanyaan tidak dapat dihapus karena sudah digunakan dalam tryout'
                    ], 422);
                }
                return back()->withErrors(['error' => 'Pertanyaan tidak dapat dihapus karena sudah digunakan dalam tryout']);
            }

            $question->delete();

            Log::info('Question deleted successfully', [
                'question_id' => $question->id,
                'question_bank_id' => $questionBank->id,
            ]);

            // Return JSON response for AJAX requests
            if (request()->expectsJson() || request()->ajax()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Pertanyaan berhasil dihapus!',
                    'redirect' => route('admin.question-banks.questions.index', $questionBank->id)
                ]);
            }

            return redirect()->route('admin.question-banks.questions.index', $questionBank->id)
                           ->with('success', 'Pertanyaan berhasil dihapus!');

        } catch (\Exception $e) {
            Log::error('Question deletion failed', [
                'question_id' => $question->id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            // Return JSON response for AJAX requests
            if (request()->expectsJson() || request()->ajax()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Gagal menghapus pertanyaan: ' . $e->getMessage()
                ], 500);
            }

            return back()->withErrors(['error' => 'Gagal menghapus pertanyaan: ' . $e->getMessage()]);
        }
    }

    /**
     * Bulk actions for multiple questions
     */
    public function bulkAction(Request $request, QuestionBank $questionBank)
    {
        $request->validate([
            'action' => 'required|in:delete,activate,deactivate,draft',
            'question_ids' => 'required|array|min:1',
            'question_ids.*' => 'exists:questions,id',
        ]);

        $questionIds = $request->question_ids;
        $action = $request->action;

        DB::beginTransaction();
        try {
            $questions = Question::whereIn('id', $questionIds)
                ->where('question_bank_id', $questionBank->id);

            switch ($action) {
                case 'delete':
                    $questions->delete();
                    $message = 'Pertanyaan berhasil dihapus!';
                    break;

                case 'activate':
                    $questions->update(['status' => 'active']);
                    $message = 'Pertanyaan berhasil diaktifkan!';
                    break;

                case 'deactivate':
                    $questions->update(['status' => 'inactive']);
                    $message = 'Pertanyaan berhasil dinonaktifkan!';
                    break;

                case 'draft':
                    $questions->update(['status' => 'draft']);
                    $message = 'Pertanyaan berhasil dijadikan draft!';
                    break;
            }

            DB::commit();

            if ($request->expectsJson() || $request->ajax()) {
                return response()->json([
                    'success' => true,
                    'message' => $message
                ]);
            }

            return redirect()->route('admin.question-banks.questions.index', $questionBank->id)
                ->with('success', $message);

        } catch (\Exception $e) {
            DB::rollback();

            if ($request->expectsJson() || $request->ajax()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Gagal melakukan bulk action: ' . $e->getMessage()
                ], 500);
            }

            return back()->withErrors(['error' => 'Gagal melakukan bulk action: ' . $e->getMessage()]);
        }
    }
}