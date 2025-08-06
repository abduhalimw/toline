<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class TryoutSession extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'tryout_id',
        'started_at',
        'ended_at',
        'current_subtest_id',
        'current_question_id',
        'time_remaining_seconds',
        'status',
        'attempt_number',
        'ip_address',
        'user_agent',
        'question_order',
        'finished_at',
        'duration_minutes',
        'current_question_started_at',
        'current_question_time_spent',
        'current_subtest_started_at',
        'current_subtest_time_spent',
        'question_time_tracking',
        'subtest_time_tracking'
    ];

    protected $casts = [
        'started_at' => 'datetime',
        'ended_at' => 'datetime',
        'finished_at' => 'datetime',
        'current_question_started_at' => 'datetime',
        'current_subtest_started_at' => 'datetime',
        'question_order' => 'array',
        'question_time_tracking' => 'array',
        'subtest_time_tracking' => 'array'
    ];

    // Constants
    const STATUS_IN_PROGRESS = 'in_progress';
    const STATUS_COMPLETED = 'completed';
    const STATUS_EXPIRED = 'expired';
    const STATUS_ABANDONED = 'abandoned';
    const STATUS_PAUSED = 'paused';

    // Relationships
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function tryout(): BelongsTo
    {
        return $this->belongsTo(Tryout::class);
    }

    public function currentSubtest(): BelongsTo
    {
        return $this->belongsTo(Subtest::class, 'current_subtest_id');
    }

    public function currentQuestion(): BelongsTo
    {
        return $this->belongsTo(Question::class, 'current_question_id');
    }

    public function userAnswers(): HasMany
    {
        return $this->hasMany(UserAnswer::class, 'session_id');
    }

    public function result(): HasMany
    {
        return $this->hasMany(TryoutResult::class, 'session_id');
    }

    public function tryoutResult(): HasOne
    {
        return $this->hasOne(TryoutResult::class, 'session_id');
    }

    // Helper Methods
    public function isActive(): bool
    {
        return $this->status === self::STATUS_IN_PROGRESS;
    }

    public function isCompleted(): bool
    {
        return $this->status === self::STATUS_COMPLETED;
    }

    public function getDuration(): int
    {
        if (!$this->ended_at) {
            return now()->diffInMinutes($this->started_at);
        }
        return $this->ended_at->diffInMinutes($this->started_at);
    }

    public function complete(): bool
    {
        $this->status = self::STATUS_COMPLETED;
        $this->ended_at = now();
        return $this->save();
    }

    public function expire(): bool
    {
        $this->status = self::STATUS_EXPIRED;
        $this->ended_at = now();
        return $this->save();
    }

    // Time Tracking Methods
    public function startQuestionTimer(int $questionId): void
    {
        $this->update([
            'current_question_id' => $questionId,
            'current_question_started_at' => now(),
            'current_question_time_spent' => 0
        ]);
    }

    public function updateQuestionTimer(): int
    {
        if (!$this->current_question_started_at) {
            return 0;
        }

        $timeSpent = now()->diffInSeconds($this->current_question_started_at);
        $this->update(['current_question_time_spent' => $timeSpent]);

        return $timeSpent;
    }

    public function finishQuestion(): void
    {
        if ($this->current_question_id && $this->current_question_started_at) {
            $timeSpent = now()->diffInSeconds($this->current_question_started_at);

            // Update tracking for this specific question
            $questionTracking = $this->question_time_tracking ?: [];
            $questionTracking[$this->current_question_id] = $timeSpent;

            $this->update([
                'question_time_tracking' => $questionTracking,
                'current_question_time_spent' => $timeSpent
            ]);
        }
    }

    public function startSubtestTimer(int $subtestId): void
    {
        $this->update([
            'current_subtest_id' => $subtestId,
            'current_subtest_started_at' => now(),
            'current_subtest_time_spent' => 0
        ]);
    }

    public function updateSubtestTimer(): int
    {
        if (!$this->current_subtest_started_at) {
            return 0;
        }

        $timeSpent = now()->diffInSeconds($this->current_subtest_started_at);
        $this->update(['current_subtest_time_spent' => $timeSpent]);

        return $timeSpent;
    }

    public function finishSubtest(): void
    {
        if ($this->current_subtest_id && $this->current_subtest_started_at) {
            $timeSpent = now()->diffInSeconds($this->current_subtest_started_at);

            // Update tracking for this specific subtest
            $subtestTracking = $this->subtest_time_tracking ?: [];
            $subtestTracking[$this->current_subtest_id] = $timeSpent;

            $this->update([
                'subtest_time_tracking' => $subtestTracking,
                'current_subtest_time_spent' => $timeSpent
            ]);
        }
    }

    public function getQuestionTimeSpent(int $questionId): int
    {
        $tracking = $this->question_time_tracking ?: [];
        return $tracking[$questionId] ?? 0;
    }

    public function getSubtestTimeSpent(int $subtestId): int
    {
        $tracking = $this->subtest_time_tracking ?: [];
        return $tracking[$subtestId] ?? 0;
    }

    public function getRemainingQuestionTime(Question $question): ?int
    {
        if (!$question->time_limit_minutes) {
            return null;
        }

        $timeLimitSeconds = $question->time_limit_minutes * 60;
        $timeSpent = $this->current_question_id == $question->id
            ? $this->updateQuestionTimer()
            : $this->getQuestionTimeSpent($question->id);

        return max(0, $timeLimitSeconds - $timeSpent);
    }

    public function getRemainingSubtestTime(Subtest $subtest): int
    {
        $timeLimitSeconds = $subtest->duration_minutes * 60;
        $timeSpent = $this->current_subtest_id == $subtest->id
            ? $this->updateSubtestTimer()
            : $this->getSubtestTimeSpent($subtest->id);

        return max(0, $timeLimitSeconds - $timeSpent);
    }

    public function isQuestionTimeExpired(Question $question): bool
    {
        if (!$question->time_limit_minutes) {
            return false;
        }

        return $this->getRemainingQuestionTime($question) <= 0;
    }

    public function isSubtestTimeExpired(Subtest $subtest): bool
    {
        return $this->getRemainingSubtestTime($subtest) <= 0;
    }

    // Static Methods
    public static function getStatuses(): array
    {
        return [
            self::STATUS_IN_PROGRESS => 'In Progress',
            self::STATUS_COMPLETED => 'Completed',
            self::STATUS_EXPIRED => 'Expired',
            self::STATUS_ABANDONED => 'Abandoned',
            self::STATUS_PAUSED => 'Paused'
        ];
    }
}
