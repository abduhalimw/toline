<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\QuestionBank;
use App\Models\Subject;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Illuminate\Routing\Controllers\Middleware;
use Illuminate\Routing\Controllers\HasMiddleware;

class QuestionBankController extends Controller implements HasMiddleware
{
    public static function middleware()
    {
        return [
            new Middleware('permission:question-banks-access', only: ['index']),
            new Middleware('permission:question-banks-create', only: ['create', 'store']),
            new Middleware('permission:question-banks-update', only: ['edit', 'update', 'show']),
            new Middleware('permission:question-banks-delete', only: ['destroy', 'bulkAction']),
        ];
    }

    /**
     * Display a listing of question banks with filters and search
     */
    public function index(Request $request)
    {
        $query = QuestionBank::with(['subject:id,name,code', 'creator:id,name'])
                    ->withCount(['questions', 'activeQuestions']);

        // Search functionality
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'LIKE', "%{$search}%")
                  ->orWhere('code', 'LIKE', "%{$search}%")
                  ->orWhere('description', 'LIKE', "%{$search}%")
                  ->orWhereHas('subject', function ($subjectQuery) use ($search) {
                      $subjectQuery->where('name', 'LIKE', "%{$search}%");
                  });
            });
        }

        // Subject filter
        if ($request->filled('subject_id')) {
            $query->where('subject_id', $request->subject_id);
        }

        // Status filter
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        // Difficulty level filter
        if ($request->filled('difficulty_level')) {
            $query->where('difficulty_level', $request->difficulty_level);
        }

        // Question type filter
        if ($request->filled('question_type')) {
            $query->where('question_type', $request->question_type);
        }

        // Public filter
        if ($request->filled('is_public')) {
            $query->where('is_public', $request->is_public === 'true');
        }

        // Sorting
        $sortField = $request->get('sort', 'created_at');
        $sortOrder = $request->get('order', 'desc');

        // Validate sort field untuk security
        $allowedSortFields = [
            'name', 'code', 'status', 'difficulty_level', 'question_type',
            'total_questions', 'created_at', 'questions_count', 'active_questions_count'
        ];

        if (in_array($sortField, $allowedSortFields)) {
            $query->orderBy($sortField, $sortOrder);
        } else {
            $query->orderBy('created_at', 'desc');
        }

        // Pagination
        $questionBanks = $query->paginate(10)->withQueryString();

        // Add computed attributes
        $questionBanks->getCollection()->transform(function ($questionBank) {
            return $questionBank;
        });

        // Statistics for dashboard cards
        $statistics = [
            'total_banks' => QuestionBank::count(),
            'active_banks' => QuestionBank::where('status', 'active')->count(),
            'draft_banks' => QuestionBank::where('status', 'draft')->count(),
            'inactive_banks' => QuestionBank::where('status', 'inactive')->count(),
            'total_questions' => QuestionBank::sum('total_questions'),
            'public_banks' => QuestionBank::where('is_public', true)->count(),
        ];

        // Available options for filters
        $subjects = Subject::active()->orderBy('name')->get(['id', 'name', 'code']);
        $statuses = [
            ['value' => 'active', 'label' => 'Aktif'],
            ['value' => 'inactive', 'label' => 'Tidak Aktif'],
            ['value' => 'draft', 'label' => 'Draft'],
        ];
        $difficultyLevels = [
            ['value' => 'easy', 'label' => 'Mudah'],
            ['value' => 'medium', 'label' => 'Sedang'],
            ['value' => 'hard', 'label' => 'Sulit'],
            ['value' => 'mixed', 'label' => 'Campuran'],
        ];
        $questionTypes = [
            ['value' => 'multiple_choice', 'label' => 'Pilihan Ganda'],
            ['value' => 'essay', 'label' => 'Essay'],
            ['value' => 'mixed', 'label' => 'Campuran'],
        ];

        return Inertia::render('admin/question-banks/index', [
            'questionBanks' => $questionBanks,
            'statistics' => $statistics,
            'subjects' => $subjects,
            'statuses' => $statuses,
            'difficultyLevels' => $difficultyLevels,
            'questionTypes' => $questionTypes,
            'filters' => $request->only([
                'search', 'subject_id', 'status', 'difficulty_level',
                'question_type', 'is_public', 'sort', 'order'
            ]),
        ]);
    }

    /**
     * Show the form for creating a new question bank
     */
    public function create()
    {
        $subjects = Subject::active()->orderBy('name')->get(['id', 'name', 'code']);
        $statuses = [
            ['value' => 'active', 'label' => 'Aktif'],
            ['value' => 'inactive', 'label' => 'Tidak Aktif'],
            ['value' => 'draft', 'label' => 'Draft'],
        ];
        $difficultyLevels = [
            ['value' => 'easy', 'label' => 'Mudah'],
            ['value' => 'medium', 'label' => 'Sedang'],
            ['value' => 'hard', 'label' => 'Sulit'],
            ['value' => 'mixed', 'label' => 'Campuran'],
        ];
        $questionTypes = [
            ['value' => 'multiple_choice', 'label' => 'Pilihan Ganda'],
            ['value' => 'essay', 'label' => 'Essay'],
            ['value' => 'mixed', 'label' => 'Campuran'],
        ];

        return Inertia::render('admin/question-banks/create', [
            'subjects' => $subjects,
            'statuses' => $statuses,
            'difficultyLevels' => $difficultyLevels,
            'questionTypes' => $questionTypes,
        ]);
    }

    /**
     * Store a newly created question bank
     */
    public function store(Request $request)
    {
        Log::info('Question bank creation attempt', ['request_data' => $request->all()]);

        try {
            $request->validate([
                'name' => 'required|string|max:255',
                'code' => 'required|string|max:20|unique:question_banks,code',
                'description' => 'nullable|string',
                'subject_id' => 'required|exists:subjects,id',
                'difficulty_level' => 'required|in:easy,medium,hard,mixed',
                'question_type' => 'required|in:multiple_choice,essay,mixed',
                'status' => 'required|in:active,inactive,draft',
                'time_limit' => 'nullable|integer|min:1|max:999',
                'is_public' => 'boolean',
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            Log::error('Validation failed during question bank creation', ['errors' => $e->errors()]);
            return response()->json([
                'success' => false,
                'message' => 'Validasi gagal',
                'errors' => $e->errors()
            ], 422);
        }

        DB::beginTransaction();
        try {
            $questionBank = QuestionBank::create([
                'name' => $request->name,
                'code' => strtoupper($request->code),
                'description' => $request->description,
                'subject_id' => $request->subject_id,
                'difficulty_level' => $request->difficulty_level,
                'question_type' => $request->question_type,
                'status' => $request->status,
                'time_limit' => $request->time_limit,
                'is_public' => $request->boolean('is_public', false),
                'created_by' => Auth::id(),
            ]);

            DB::commit();

            Log::info('Question bank created successfully', [
                'question_bank_id' => $questionBank->id,
                'name' => $questionBank->name
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Bank soal berhasil dibuat!',
                'data' => $questionBank
            ]);
        } catch (\Exception $e) {
            DB::rollback();
            Log::error('Question bank creation failed', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Gagal membuat bank soal: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Display the specified question bank
     */
    public function show(QuestionBank $questionBank)
    {
        $questionBank->load([
            'subject:id,name,code',
            'creator:id,name',
            'questions' => function ($query) {
                $query->with(['options'])->orderBy('order_number');
            }
        ]);

        // Get question statistics
        $questionStats = [
            'total' => $questionBank->questions->count(),
            'active' => $questionBank->questions->where('status', 'active')->count(),
            'by_difficulty' => [
                'easy' => $questionBank->questions->where('difficulty_level', 'easy')->count(),
                'medium' => $questionBank->questions->where('difficulty_level', 'medium')->count(),
                'hard' => $questionBank->questions->where('difficulty_level', 'hard')->count(),
            ],
            'by_type' => [
                'multiple_choice' => $questionBank->questions->where('type', 'multiple_choice')->count(),
                'essay' => $questionBank->questions->where('type', 'essay')->count(),
            ],
        ];

        return Inertia::render('admin/question-banks/show', [
            'questionBank' => $questionBank,
            'questionStats' => $questionStats,
        ]);
    }

    /**
     * Show the form for editing the specified question bank
     */
    public function edit(QuestionBank $questionBank)
    {
        $questionBank->load(['subject:id,name,code', 'creator:id,name']);

        $subjects = Subject::active()->orderBy('name')->get(['id', 'name', 'code']);
        $statuses = [
            ['value' => 'active', 'label' => 'Aktif'],
            ['value' => 'inactive', 'label' => 'Tidak Aktif'],
            ['value' => 'draft', 'label' => 'Draft'],
        ];
        $difficultyLevels = [
            ['value' => 'easy', 'label' => 'Mudah'],
            ['value' => 'medium', 'label' => 'Sedang'],
            ['value' => 'hard', 'label' => 'Sulit'],
            ['value' => 'mixed', 'label' => 'Campuran'],
        ];
        $questionTypes = [
            ['value' => 'multiple_choice', 'label' => 'Pilihan Ganda'],
            ['value' => 'essay', 'label' => 'Essay'],
            ['value' => 'mixed', 'label' => 'Campuran'],
        ];

        return Inertia::render('admin/question-banks/edit', [
            'questionBank' => $questionBank,
            'subjects' => $subjects,
            'statuses' => $statuses,
            'difficultyLevels' => $difficultyLevels,
            'questionTypes' => $questionTypes,
        ]);
    }

    /**
     * Update the specified question bank
     */
    public function update(Request $request, QuestionBank $questionBank)
    {
        Log::info('Question bank update attempt', [
            'question_bank_id' => $questionBank->id,
            'request_data' => $request->all(),
        ]);

        try {
            $request->validate([
                'name' => 'required|string|max:255',
                'code' => ['required', 'string', 'max:20', Rule::unique('question_banks')->ignore($questionBank->id)],
                'description' => 'nullable|string',
                'subject_id' => 'required|exists:subjects,id',
                'difficulty_level' => 'required|in:easy,medium,hard,mixed',
                'question_type' => 'required|in:multiple_choice,essay,mixed',
                'status' => 'required|in:active,inactive,draft',
                'time_limit' => 'nullable|integer|min:1|max:999',
                'is_public' => 'boolean',
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            Log::error('Validation failed during question bank update', [
                'question_bank_id' => $questionBank->id,
                'errors' => $e->errors(),
            ]);
            return response()->json([
                'success' => false,
                'message' => 'Validasi gagal',
                'errors' => $e->errors()
            ], 422);
        }

        DB::beginTransaction();
        try {
            $questionBank->update([
                'name' => $request->name,
                'code' => strtoupper($request->code),
                'description' => $request->description,
                'subject_id' => $request->subject_id,
                'difficulty_level' => $request->difficulty_level,
                'question_type' => $request->question_type,
                'status' => $request->status,
                'time_limit' => $request->time_limit,
                'is_public' => $request->boolean('is_public', false),
            ]);

            DB::commit();

            Log::info('Question bank updated successfully', [
                'question_bank_id' => $questionBank->id,
                'name' => $questionBank->name,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Bank soal berhasil diperbarui!',
                'data' => $questionBank
            ]);
        } catch (\Exception $e) {
            DB::rollback();
            Log::error('Question bank update failed', [
                'question_bank_id' => $questionBank->id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Gagal memperbarui bank soal: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Remove the specified question bank
     */
    public function destroy(QuestionBank $questionBank)
    {
        // Check if question bank can be deleted
        if (!$questionBank->canBeDeleted()) {
            return response()->json([
                'success' => false,
                'message' => 'Bank soal tidak dapat dihapus karena sedang digunakan dalam subtest!'
            ], 422);
        }

        try {
            $questionBank->delete();

            Log::info('Question bank deleted successfully', [
                'question_bank_id' => $questionBank->id,
                'name' => $questionBank->name,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Bank soal berhasil dihapus!'
            ]);
        } catch (\Exception $e) {
            Log::error('Question bank deletion failed', [
                'question_bank_id' => $questionBank->id,
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Gagal menghapus bank soal: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Bulk actions for multiple question banks
     */
    public function bulkAction(Request $request)
    {
        $request->validate([
            'action' => 'required|in:delete,activate,deactivate,draft',
            'question_bank_ids' => 'required|array|min:1',
            'question_bank_ids.*' => 'exists:question_banks,id',
        ]);

        $questionBankIds = $request->question_bank_ids;
        $action = $request->action;

        DB::beginTransaction();
        try {
            switch ($action) {
                case 'delete':
                    // Check if any question bank cannot be deleted
                    $questionBanks = QuestionBank::whereIn('id', $questionBankIds)->get();
                    foreach ($questionBanks as $questionBank) {
                        if (!$questionBank->canBeDeleted()) {
                            return response()->json([
                                'success' => false,
                                'message' => "Bank soal '{$questionBank->name}' tidak dapat dihapus karena sedang digunakan!"
                            ], 422);
                        }
                    }

                    QuestionBank::whereIn('id', $questionBankIds)->delete();
                    $message = 'Bank soal berhasil dihapus!';
                    break;

                case 'activate':
                    QuestionBank::whereIn('id', $questionBankIds)->update(['status' => 'active']);
                    $message = 'Bank soal berhasil diaktifkan!';
                    break;

                case 'deactivate':
                    QuestionBank::whereIn('id', $questionBankIds)->update(['status' => 'inactive']);
                    $message = 'Bank soal berhasil dinonaktifkan!';
                    break;

                case 'draft':
                    QuestionBank::whereIn('id', $questionBankIds)->update(['status' => 'draft']);
                    $message = 'Bank soal berhasil dijadikan draft!';
                    break;
            }

            DB::commit();

            Log::info('Question bank bulk action completed', [
                'action' => $action,
                'question_bank_ids' => $questionBankIds,
            ]);

            return response()->json([
                'success' => true,
                'message' => $message
            ]);
        } catch (\Exception $e) {
            DB::rollback();

            Log::error('Question bank bulk action failed', [
                'action' => $action,
                'question_bank_ids' => $questionBankIds,
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Gagal melakukan bulk action: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Export question banks data
     */
    public function export(Request $request)
    {
        $query = QuestionBank::with(['subject:id,name', 'creator:id,name']);

        // Apply same filters as index
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'LIKE', "%{$search}%")
                  ->orWhere('code', 'LIKE', "%{$search}%")
                  ->orWhere('description', 'LIKE', "%{$search}%");
            });
        }

        if ($request->filled('subject_id')) {
            $query->where('subject_id', $request->subject_id);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('difficulty_level')) {
            $query->where('difficulty_level', $request->difficulty_level);
        }

        if ($request->filled('question_type')) {
            $query->where('question_type', $request->question_type);
        }

        $questionBanks = $query->get()->map(function ($questionBank) {
            return [
                'id' => $questionBank->id,
                'name' => $questionBank->name,
                'code' => $questionBank->code,
                'description' => $questionBank->description,
                'subject' => $questionBank->subject->name,
                'difficulty_level' => $questionBank->difficulty_label,
                'question_type' => $questionBank->question_type_label,
                'status' => $questionBank->status_label,
                'total_questions' => $questionBank->total_questions,
                'time_limit' => $questionBank->time_limit,
                'is_public' => $questionBank->is_public ? 'Ya' : 'Tidak',
                'creator' => $questionBank->creator->name,
                'created_at' => $questionBank->created_at->format('Y-m-d H:i:s'),
            ];
        });

        return response()->json([
            'success' => true,
            'data' => $questionBanks,
            'filename' => 'question_banks_export_' . now()->format('Y-m-d_H-i-s') . '.json'
        ]);
    }
}
