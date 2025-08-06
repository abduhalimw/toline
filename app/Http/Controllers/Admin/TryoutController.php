<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Tryout;
use App\Models\Subtest;
use App\Models\Question;
use App\Models\QuestionOption;
use App\Models\User;
use App\Models\QuestionBank;
use App\Models\Subject;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rules;
use Inertia\Inertia;
use Carbon\Carbon;
use Illuminate\Routing\Controllers\Middleware;
use Illuminate\Routing\Controllers\HasMiddleware;

class TryoutController extends Controller implements HasMiddleware
{
    public static function middleware()
    {
        return [
            // Temporary disable middleware for debugging
            new Middleware('permission:tryouts-access', only: ['index']),
            new Middleware('permission:tryouts-create', only: ['create', 'store']),
            new Middleware('permission:tryouts-update', only: ['edit', 'update']),
            new Middleware('permission:tryouts-delete', only: ['destroy', 'bulkAction']),
            new Middleware('permission:tryouts-publish', only: ['publish']),
        ];
    }

    /**
     * Display a listing of tryouts with filters and search
     */
    public function index(Request $request)
    {
        $query = Tryout::query()->with(['creator', 'subtests.questionBank', 'sessions']);

        // Search functionality
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('title', 'LIKE', "%{$search}%")
                    ->orWhere('description', 'LIKE', "%{$search}%");
            });
        }

        // Type filter
        if ($request->filled('type')) {
            $query->where('type', $request->type);
        }

        // Status filter
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        // Timer type filter
        if ($request->filled('timer_type')) {
            $query->where('timer_type', $request->timer_type);
        }

        // Creator filter
        if ($request->filled('creator')) {
            $query->where('created_by', $request->creator);
        }

        // Date range filter
        if ($request->filled('date_from')) {
            $query->whereDate('period_start', '>=', $request->date_from);
        }
        if ($request->filled('date_to')) {
            $query->whereDate('period_end', '<=', $request->date_to);
        }

        // Sorting
        $sortField = $request->get('sort', 'created_at');
        $sortOrder = $request->get('order', 'desc');
        $query->orderBy($sortField, $sortOrder);

        // Pagination
        $tryouts = $query->paginate(10)->withQueryString();

        // Transform data for frontend
        $tryouts->getCollection()->transform(function ($tryout) {
            $data = [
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
                'shuffle_questions' => $tryout->shuffle_questions,
                'show_result_immediately' => $tryout->show_result_immediately,
                'allow_review' => $tryout->allow_review,
                'passing_score' => $tryout->passing_score,
                'status' => $tryout->status,
                'status_name' => $tryout->status_name,
                'status_color' => $tryout->status_color,
                'created_at' => $tryout->created_at,
                'updated_at' => $tryout->updated_at,
                'creator' => $tryout->creator ? [
                    'id' => $tryout->creator->id,
                    'name' => $tryout->creator->name,
                    'email' => $tryout->creator->email,
                ] : null,
                'total_subtests' => $tryout->subtests->count(),
                'total_questions' => $tryout->subtests->sum(function ($subtest) {
                    // Calculate total questions based on question bank or questions_count
                    if ($subtest->questionBank) {
                        return $subtest->questions_count ?: $subtest->questionBank->total_questions;
                    }
                    return $subtest->questions_count ?: 0;
                }),
                'total_participants' => $tryout->sessions->count(),
            ];

            return $data;
        });

        // Statistics for dashboard cards
        $statistics = [
            'total' => Tryout::count(),
            'published' => Tryout::where('status', Tryout::STATUS_PUBLISHED)->count(),
            'draft' => Tryout::where('status', Tryout::STATUS_DRAFT)->count(),
            'active' => Tryout::where('status', Tryout::STATUS_ACTIVE)->count(),
            'expired' => Tryout::where('status', Tryout::STATUS_EXPIRED)->count(),
        ];

        // Available options for filters
        $filterOptions = [
            'types' => Tryout::getTypes(),
            'statuses' => Tryout::getStatuses(),
            'timer_types' => Tryout::getTimerTypes(),
            'creators' => User::whereHas('tryouts')
                ->select('id', 'name')
                ->distinct()
                ->get(),
        ];

        return Inertia::render('admin/tryouts/index', [
            'tryouts' => $tryouts,
            'statistics' => $statistics,
            'types' => Tryout::getTypes(),
            'statuses' => Tryout::getStatuses(),
            'timer_types' => Tryout::getTimerTypes(),
            'filters' => $request->only([
                'search', 'type', 'status', 'timer_type', 'creator',
                'date_from', 'date_to', 'sort', 'order'
            ]),
            'can' => [
                'create' => true, // Will be replaced with proper permission check
                'edit' => true,
                'delete' => true,
                'publish' => true,
                'export' => true,
            ],
        ]);
    }

    /**
     * Show the form for creating a new tryout
     */
    public function create()
    {
        $options = [
            'types' => Tryout::getTypes(),
            'timer_types' => Tryout::getTimerTypes(),
            'statuses' => Tryout::getStatuses(),
            'question_types' => Question::getTypes(),
            'difficulty_levels' => Question::getDifficultyLevels(),
        ];

        return Inertia::render('admin/tryouts/create', [
            'types' => Tryout::getTypes(),
            'timer_types' => Tryout::getTimerTypes(),
            'question_types' => Question::getTypes(),
            'difficulty_levels' => Question::getDifficultyLevels(),
        ]);
    }

    /**
     * Store a newly created tryout
     */
    public function store(Request $request)
    {
        Log::info('Tryout creation attempt', ['request_data' => $request->all()]);

        try {
            $request->validate([
                'title' => 'required|string|max:255',
                'description' => 'nullable|string',
                'instructions' => 'nullable|string',
                'type' => 'required|in:' . implode(',', array_keys(Tryout::getTypes())),
                'timer_type' => 'required|in:' . implode(',', array_keys(Tryout::getTimerTypes())),
                'period_start' => 'required|date|after_or_equal:today',
                'period_end' => 'required|date|after:period_start',
                'status' => 'required|in:' . implode(',', array_keys(Tryout::getStatuses())),
                'duration_minutes' => 'required|integer|min:1',
                'passing_score' => 'required|numeric|min:0',
                'max_attempts' => 'required|integer|min:1',
                'shuffle_questions' => 'boolean',
                'show_result_immediately' => 'boolean',
                'allow_review' => 'boolean',
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            Log::error('Validation failed during tryout creation', ['errors' => $e->errors()]);
            return back()->withErrors($e->errors())->withInput();
        }

        try {
            // Create basic tryout only
            $tryout = Tryout::create([
                'title' => $request->title,
                'description' => $request->description,
                'instructions' => $request->instructions,
                'type' => $request->type,
                'timer_type' => $request->timer_type,
                'period_start' => Carbon::parse($request->period_start),
                'period_end' => Carbon::parse($request->period_end),
                'status' => $request->status,
                'duration_minutes' => $request->duration_minutes,
                'passing_score' => $request->passing_score,
                'max_attempts' => $request->max_attempts,
                'shuffle_questions' => $request->boolean('shuffle_questions'),
                'show_result_immediately' => $request->boolean('show_result_immediately'),
                'allow_review' => $request->boolean('allow_review'),
                'created_by' => Auth::id(),
                'published_at' => $request->status === Tryout::STATUS_PUBLISHED ? now() : null,
            ]);

            Log::info('Tryout created successfully', ['tryout_id' => $tryout->id, 'title' => $tryout->title]);

            // Redirect to index page with success message
            return redirect()->route('admin.tryouts.index')
                           ->with('success', 'Tryout berhasil dibuat! Anda dapat mengedit tryout untuk menambahkan subtest.');

        } catch (\Exception $e) {
            Log::error('Tryout creation failed', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return back()
                ->withErrors(['error' => 'Gagal membuat tryout: ' . $e->getMessage()])
                ->withInput();
        }
    }

    /**
     * Display the specified tryout
     */
    public function show(Tryout $tryout)
    {
        // Load relations with proper counts and data
        $tryout->load([
            'creator',
            'subtests' => function($query) {
                $query->with(['questionBank.subject'])
                      ->orderBy('order_number');
            },
            'sessions' => function($query) {
                $query->with('user:id,name,email');
            }
        ]);

        // Get available question banks for creating new subtests
        $availableQuestionBanks = QuestionBank::with(['subject', 'creator'])
            ->where('status', 'active')
            ->where('total_questions', '>', 0)
            ->orderBy('name')
            ->get()
            ->map(function ($questionBank) {
                return [
                    'id' => $questionBank->id,
                    'name' => $questionBank->name,
                    'description' => $questionBank->description,
                    'total_questions' => $questionBank->total_questions,
                    'difficulty_level' => $questionBank->difficulty_level,
                    'difficulty_label' => $questionBank->difficulty_label,
                    'question_type' => $questionBank->question_type,
                    'question_type_label' => $questionBank->question_type_label,
                    'time_limit' => $questionBank->time_limit,
                    'formatted_time_limit' => $questionBank->formatted_time_limit,
                    'subject' => [
                        'id' => $questionBank->subject->id,
                        'name' => $questionBank->subject->name,
                        'color' => $questionBank->subject->color,
                        'code' => $questionBank->subject->code ?? '',
                    ],
                    'creator' => [
                        'id' => $questionBank->creator->id,
                        'name' => $questionBank->creator->name,
                    ],
                    'created_at' => $questionBank->created_at->toISOString(),
                    'updated_at' => $questionBank->updated_at->toISOString(),
                ];
            });

        // Transform subtests data
        $subtests = $tryout->subtests->map(function ($subtest) {
            return [
                'id' => $subtest->id,
                'name' => $subtest->name,
                'description' => $subtest->description,
                'duration_minutes' => $subtest->duration_minutes,
                'order_number' => $subtest->order_number,
                'passing_score' => $subtest->passing_score,
                'question_bank_id' => $subtest->question_bank_id, // Add this field for edit modal
                'questions_count' => $subtest->questions_count ?: ($subtest->questionBank ? $subtest->questionBank->total_questions : 0),
                'total_points' => ($subtest->questions_count ?: ($subtest->questionBank ? $subtest->questionBank->total_questions : 0)) * 1, // Default 1 point per question
                'uses_question_bank' => $subtest->usesQuestionBank(),
                'question_bank' => $subtest->questionBank ? [
                    'id' => $subtest->questionBank->id,
                    'name' => $subtest->questionBank->name,
                    'subject' => [
                        'name' => $subtest->questionBank->subject->name,
                        'color' => $subtest->questionBank->subject->color,
                    ],
                    'difficulty_level' => $subtest->questionBank->difficulty_level,
                ] : null,
            ];
        });

        // Calculate comprehensive statistics
        $totalQuestions = $subtests->sum('questions_count');
        $totalPoints = $subtests->sum('total_points');
        $totalParticipants = $tryout->sessions->count();
        $completedParticipants = $tryout->sessions->where('status', 'completed')->count();

        $statistics = [
            'total_participants' => $totalParticipants,
            'completed_participants' => $completedParticipants,
            'total_subtests' => $subtests->count(),
            'total_questions' => $totalQuestions,
            'total_points' => $totalPoints,
            'average_score' => 0, // Will be calculated when results are available
            'highest_score' => 0,
            'lowest_score' => 0,
            'average_duration' => $subtests->avg('duration_minutes') ?? 0,
            'completion_rate' => $totalParticipants > 0 ? ($completedParticipants / $totalParticipants) * 100 : 0,
            'last_activity' => $tryout->updated_at->toISOString(),
        ];

        // Transform tryout data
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
            'period_start' => $tryout->period_start->toISOString(),
            'period_end' => $tryout->period_end->toISOString(),
            'max_attempts' => $tryout->max_attempts,
            'shuffle_questions' => $tryout->shuffle_questions,
            'show_result_immediately' => $tryout->show_result_immediately,
            'allow_review' => $tryout->allow_review,
            'passing_score' => $tryout->passing_score,
            'status' => $tryout->status,
            'status_color' => $tryout->status_color,
            'created_at' => $tryout->created_at->toISOString(),
            'updated_at' => $tryout->updated_at->toISOString(),
            'creator' => [
                'id' => $tryout->creator->id,
                'name' => $tryout->creator->name,
                'email' => $tryout->creator->email,
                'avatar_url' => $tryout->creator->avatar_url ?? null,
            ],
            'subtests' => $subtests,
        ];

        // Get available subtests (not yet assigned to this tryout) for selection
        $availableSubtests = Subtest::with(['questionBank.subject'])
            ->where('tryout_id', '!=', $tryout->id)
            ->whereHas('questionBank') // Only subtests with question banks
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($subtest) {
                return [
                    'id' => $subtest->id,
                    'name' => $subtest->name,
                    'description' => $subtest->description,
                    'duration_minutes' => $subtest->duration_minutes,
                    'questions_count' => $subtest->questions_count ?: $subtest->getTotalQuestions(),
                    'question_bank' => $subtest->questionBank ? [
                        'id' => $subtest->questionBank->id,
                        'name' => $subtest->questionBank->name,
                        'subject' => [
                            'name' => $subtest->questionBank->subject->name,
                            'color' => $subtest->questionBank->subject->color,
                        ],
                        'difficulty_level' => $subtest->questionBank->difficulty_level,
                        'total_questions' => $subtest->questionBank->total_questions,
                    ] : null,
                    'tryout' => [
                        'id' => $subtest->tryout->id,
                        'title' => $subtest->tryout->title,
                    ],
                ];
            });

        // Get participants from tryout sessions
        $participants = $tryout->sessions()
            ->with('user:id,name,email,avatar_url')
            ->select('user_id', 'status', 'started_at', 'ended_at', 'attempt_number')
            ->orderBy('started_at', 'desc')
            ->paginate(10);

        $participantsData = [
            'data' => $participants->items(),
            'current_page' => $participants->currentPage(),
            'last_page' => $participants->lastPage(),
            'per_page' => $participants->perPage(),
            'total' => $participants->total(),
            'from' => $participants->firstItem(),
            'to' => $participants->lastItem(),
        ];

        return Inertia::render('admin/tryouts/show', [
            'tryout' => $tryoutData,
            'statistics' => $statistics,
            'participants' => $participantsData,
            'availableSubtests' => $availableSubtests,
            'availableQuestionBanks' => $availableQuestionBanks,
            'can' => [
                'edit' => true,
                'delete' => true,
                'publish' => true,
                'export' => true,
                'manage_participants' => true,
                'create_subtest' => true,
                'add_existing_subtest' => true,
            ],
        ]);
    }

    /**
     * Show the form for editing the specified tryout
     */
    public function edit(Tryout $tryout)
    {
        $tryout->load(['subtests.questionBank']);

        $options = [
            'types' => Tryout::getTypes(),
            'timer_types' => Tryout::getTimerTypes(),
            'statuses' => Tryout::getStatuses(),
            'question_types' => Question::getTypes(),
            'difficulty_levels' => Question::getDifficultyLevels(),
        ];

        return Inertia::render('admin/tryouts/edit', [
            'tryout' => $tryout,
            'types' => Tryout::getTypes(),
            'timer_types' => Tryout::getTimerTypes(),
            'question_types' => Question::getTypes(),
            'difficulty_levels' => Question::getDifficultyLevels(),
            'can' => [
                'edit' => true,
                'delete' => true,
            ],
        ]);
    }

    /**
     * Update the specified tryout
     */
    public function update(Request $request, Tryout $tryout)
    {
        Log::info('Tryout update attempt', [
            'tryout_id' => $tryout->id,
            'request_data' => $request->except(['subtests']),
        ]);

        try {
            $request->validate([
                'title' => 'required|string|max:255',
                'description' => 'nullable|string',
                'instructions' => 'nullable|string',
                'type' => 'required|in:' . implode(',', array_keys(Tryout::getTypes())),
                'timer_type' => 'required|in:' . implode(',', array_keys(Tryout::getTimerTypes())),
                'period_start' => 'required|date',
                'period_end' => 'required|date|after:period_start',
                'status' => 'required|in:' . implode(',', array_keys(Tryout::getStatuses())),
                'duration_minutes' => 'required|integer|min:1',
                'passing_score' => 'required|numeric|min:0',
                'max_attempts' => 'required|integer|min:1',
                'shuffle_questions' => 'boolean',
                'show_result_immediately' => 'boolean',
                'allow_review' => 'boolean',
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            Log::error('Validation failed during tryout update', [
                'tryout_id' => $tryout->id,
                'errors' => $e->errors(),
            ]);
            return back()->withErrors($e->errors())->withInput();
        }

        DB::beginTransaction();
        try {
            $updateData = [
                'title' => $request->title,
                'description' => $request->description,
                'instructions' => $request->instructions,
                'type' => $request->type,
                'timer_type' => $request->timer_type,
                'period_start' => Carbon::parse($request->period_start),
                'period_end' => Carbon::parse($request->period_end),
                'status' => $request->status,
                'duration_minutes' => $request->duration_minutes,
                'passing_score' => $request->passing_score,
                'max_attempts' => $request->max_attempts,
                'shuffle_questions' => $request->boolean('shuffle_questions'),
                'show_result_immediately' => $request->boolean('show_result_immediately'),
                'allow_review' => $request->boolean('allow_review'),
            ];

            // Set published_at if status changed to published
            if ($request->status === Tryout::STATUS_PUBLISHED && $tryout->status !== Tryout::STATUS_PUBLISHED) {
                $updateData['published_at'] = now();
            }

            $tryout->update($updateData);

            DB::commit();

            Log::info('Tryout updated successfully', [
                'tryout_id' => $tryout->id,
                'updated_fields' => array_keys($updateData)
            ]);

            // Check if user wants to stay on edit page
            if ($request->has('update_and_stay')) {
                return back()->with('success', 'Tryout berhasil diperbarui!');
            }

            return redirect()->route('admin.tryouts.index')
                ->with('success', 'Tryout berhasil diperbarui!');
        } catch (\Exception $e) {
            DB::rollback();
            Log::error('Tryout update failed', [
                'tryout_id' => $tryout->id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            return back()->withErrors(['error' => 'Gagal memperbarui tryout: ' . $e->getMessage()])->withInput();
        }
    }

    /**
     * Remove the specified tryout
     */
    public function destroy(Tryout $tryout)
    {
        try {
            $tryout->delete();
            return redirect()->route('admin.tryouts.index')
                           ->with('success', 'Tryout berhasil dihapus!');
        } catch (\Exception $e) {
            return back()->withErrors(['error' => 'Gagal menghapus tryout: ' . $e->getMessage()]);
        }
    }

    /**
     * Delete tryout via GET method (for axios compatibility)
     */
    public function deleteAction(Tryout $tryout)
    {
        try {
            $tryout->delete();

            // Return JSON response for axios
            return response()->json([
                'success' => true,
                'message' => 'Tryout berhasil dihapus!'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal menghapus tryout: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Bulk actions for multiple tryouts
     */
    public function bulkAction(Request $request)
    {
        $request->validate([
            'action' => 'required|in:publish,archive,pause,draft,delete',
            'tryout_ids' => 'required|array|min:1',
            'tryout_ids.*' => 'exists:tryouts,id',
        ]);

        $tryoutIds = $request->tryout_ids;
        $action = $request->action;

        DB::beginTransaction();
        try {
            $tryouts = Tryout::whereIn('id', $tryoutIds);

            switch ($action) {
                case 'publish':
                    $tryouts->update([
                        'status' => Tryout::STATUS_PUBLISHED,
                        'published_at' => now()
                    ]);
                    $message = 'Tryouts berhasil dipublish!';
                    break;

                case 'archive':
                    $tryouts->update(['status' => Tryout::STATUS_ARCHIVED]);
                    $message = 'Tryouts berhasil diarsipkan!';
                    break;

                case 'pause':
                    $tryouts->update(['status' => Tryout::STATUS_PAUSED]);
                    $message = 'Tryouts berhasil dijeda!';
                    break;

                case 'draft':
                    $tryouts->update(['status' => Tryout::STATUS_DRAFT]);
                    $message = 'Tryouts berhasil dijadikan draft!';
                    break;

                case 'delete':
                    $tryouts->delete();
                    $message = 'Tryouts berhasil dihapus!';
                    break;
            }

            DB::commit();
            return redirect()->route('admin.tryouts.index')
                ->with('success', $message);
        } catch (\Exception $e) {
            DB::rollback();
            return back()->withErrors(['error' => 'Gagal melakukan bulk action: ' . $e->getMessage()]);
        }
    }

    /**
     * Publish tryout
     */
    public function publish(Tryout $tryout)
    {
        try {
            $tryout->publish();
            return back()->with('success', 'Tryout berhasil dipublish!');
        } catch (\Exception $e) {
            return back()->withErrors(['error' => 'Gagal publish tryout: ' . $e->getMessage()]);
        }
    }

    /**
     * Export tryouts data
     */
    public function export(Request $request)
    {
        $query = Tryout::with(['creator']);

        // Apply same filters as index
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('title', 'LIKE', "%{$search}%")
                    ->orWhere('description', 'LIKE', "%{$search}%");
            });
        }

        if ($request->filled('type')) {
            $query->where('type', $request->type);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        $tryouts = $query->get([
            'id', 'title', 'type', 'status', 'total_duration_minutes',
            'passing_score', 'period_start', 'period_end', 'created_at'
        ]);

        return response()->json([
            'success' => true,
            'data' => $tryouts,
            'filename' => 'tryouts_export_' . now()->format('Y-m-d_H-i-s') . '.json'
        ]);
    }

    /**
     * Add existing subtest to tryout
     */
    public function addExistingSubtest(Request $request, Tryout $tryout)
    {
        try {
            $request->validate([
                'subtest_id' => 'required|exists:subtests,id',
                'order_number' => 'nullable|integer|min:1',
            ]);

            $sourceSubtest = Subtest::with(['questionBank', 'tryout'])->findOrFail($request->subtest_id);

            // Check if subtest already belongs to this tryout
            if ($sourceSubtest->tryout_id === $tryout->id) {
                return response()->json([
                    'success' => false,
                    'message' => 'Subtest sudah ada dalam tryout ini'
                ], 422);
            }

            // Check if subtest has question bank (required for copying)
            if (!$sourceSubtest->questionBank) {
                return response()->json([
                    'success' => false,
                    'message' => 'Subtest harus memiliki bank soal untuk dapat ditambahkan'
                ], 422);
            }

            DB::beginTransaction();

            // Determine order number
            $orderNumber = $request->order_number ?: ($tryout->subtests()->max('order_number') + 1);

            // Create a copy of the subtest for this tryout
            $newSubtest = $tryout->subtests()->create([
                'name' => $sourceSubtest->name,
                'description' => $sourceSubtest->description,
                'duration_minutes' => $sourceSubtest->duration_minutes,
                'order_number' => $orderNumber,
                'passing_score' => $sourceSubtest->passing_score,
                'question_bank_id' => $sourceSubtest->question_bank_id,
                'questions_count' => $sourceSubtest->questions_count,
                'question_selection_type' => $sourceSubtest->question_selection_type,
                'difficulty_distribution' => $sourceSubtest->difficulty_distribution,
                'shuffle_questions' => $sourceSubtest->shuffle_questions,
                'shuffle_options' => $sourceSubtest->shuffle_options,
            ]);

            DB::commit();

            Log::info('Existing subtest added to tryout', [
                'tryout_id' => $tryout->id,
                'source_subtest_id' => $sourceSubtest->id,
                'new_subtest_id' => $newSubtest->id,
                'source_tryout_id' => $sourceSubtest->tryout_id,
            ]);

            return response()->json([
                'success' => true,
                'message' => "Subtest '{$sourceSubtest->name}' berhasil ditambahkan ke tryout!",
                'data' => [
                    'subtest' => [
                        'id' => $newSubtest->id,
                        'name' => $newSubtest->name,
                        'description' => $newSubtest->description,
                        'duration_minutes' => $newSubtest->duration_minutes,
                        'order_number' => $newSubtest->order_number,
                        'questions_count' => $newSubtest->getTotalQuestions(),
                    ]
                ]
            ]);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Data tidak valid',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            DB::rollBack();

            Log::error('Failed to add existing subtest to tryout', [
                'tryout_id' => $tryout->id,
                'subtest_id' => $request->subtest_id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Gagal menambahkan subtest: ' . $e->getMessage()
            ], 500);
        }
    }
}
