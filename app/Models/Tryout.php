<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Tryout extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'title',
        'description',
        'instructions',
        'type',
        'timer_type',
        'duration_minutes',
        'period_start',
        'period_end',
        'max_attempts',
        'shuffle_questions',
        'show_result_immediately',
        'allow_review',
        'passing_score',
        'certificate_template',
        'status',
        'created_by',
        'published_at'
    ];

    protected $casts = [
        'period_start' => 'datetime',
        'period_end' => 'datetime',
        'published_at' => 'datetime',
        'shuffle_questions' => 'boolean',
        'show_result_immediately' => 'boolean',
        'allow_review' => 'boolean',
        'passing_score' => 'decimal:2'
    ];

    // Constants
    const TYPE_UTBK = 'utbk';
    const TYPE_SNBT = 'snbt';
    const TYPE_CPNS = 'cpns';
    const TYPE_TOEFL = 'toefl';
    const TYPE_IELTS = 'ielts';
    const TYPE_CUSTOM = 'custom';

    const TIMER_OVERALL = 'overall';
    const TIMER_PER_SUBTEST = 'per_subtest';
    const TIMER_PER_QUESTION = 'per_question';
    const TIMER_NONE = 'none';

    const STATUS_DRAFT = 'draft';
    const STATUS_PUBLISHED = 'published';
    const STATUS_ACTIVE = 'active';
    const STATUS_PAUSED = 'paused';
    const STATUS_EXPIRED = 'expired';
    const STATUS_ARCHIVED = 'archived';

    // Relationships
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function subtests(): HasMany
    {
        return $this->hasMany(Subtest::class)->orderBy('order_number');
    }

    public function sessions(): HasMany
    {
        return $this->hasMany(TryoutSession::class);
    }

    public function results(): HasMany
    {
        return $this->hasMany(TryoutResult::class);
    }

    // Scopes
    public function scopePublished($query)
    {
        return $query->where('status', self::STATUS_PUBLISHED);
    }

    public function scopeActive($query)
    {
        return $query->where('status', self::STATUS_PUBLISHED)
                    ->where('period_start', '<=', now())
                    ->where('period_end', '>=', now());
    }

    public function scopeByType($query, $type)
    {
        return $query->where('type', $type);
    }

    // Accessors & Mutators
    public function getTypeNameAttribute(): string
    {
        return match($this->type) {
            self::TYPE_UTBK => 'UTBK',
            self::TYPE_SNBT => 'SNBT',
            self::TYPE_CPNS => 'CPNS',
            self::TYPE_TOEFL => 'TOEFL',
            self::TYPE_IELTS => 'IELTS',
            self::TYPE_CUSTOM => 'Custom',
            default => 'Unknown'
        };
    }

    public function getStatusColorAttribute(): string
    {
        return match($this->status) {
            self::STATUS_DRAFT => 'secondary',
            self::STATUS_PUBLISHED => 'success',
            self::STATUS_ACTIVE => 'info',
            self::STATUS_PAUSED => 'danger',
            self::STATUS_EXPIRED => 'warning',
            self::STATUS_ARCHIVED => 'warning',
            default => 'secondary'
        };
    }

    public function getStatusNameAttribute(): string
    {
        return match($this->status) {
            self::STATUS_DRAFT => 'Draft',
            self::STATUS_PUBLISHED => 'Published',
            self::STATUS_ACTIVE => 'Active',
            self::STATUS_PAUSED => 'Paused',
            self::STATUS_EXPIRED => 'Expired',
            self::STATUS_ARCHIVED => 'Archived',
            default => 'Unknown'
        };
    }

    public function getTimerTypeNameAttribute(): string
    {
        return match($this->timer_type) {
            self::TIMER_OVERALL => 'Overall Timer',
            self::TIMER_PER_SUBTEST => 'Per Subtest',
            self::TIMER_PER_QUESTION => 'Per Question',
            self::TIMER_NONE => 'No Timer',
            default => 'Unknown'
        };
    }

    // Helper Methods
    public function isActive(): bool
    {
        return $this->status === self::STATUS_PUBLISHED
            && $this->period_start <= now()
            && $this->period_end >= now();
    }

    public function isExpired(): bool
    {
        return $this->period_end < now();
    }

    public function canStart(): bool
    {
        return $this->isActive() && !$this->isExpired();
    }

    public function getTotalQuestions(): int
    {
        return $this->subtests()
            ->withCount('questions')
            ->get()
            ->sum('questions_count');
    }

    public function getTotalParticipants(): int
    {
        return $this->sessions()
            ->where('status', TryoutSession::STATUS_COMPLETED)
            ->distinct('user_id')
            ->count();
    }

    public function publish(): bool
    {
        $this->status = self::STATUS_PUBLISHED;
        $this->published_at = now();
        return $this->save();
    }

    public function archive(): bool
    {
        $this->status = self::STATUS_ARCHIVED;
        return $this->save();
    }

    public function pause(): bool
    {
        $this->status = self::STATUS_PAUSED;
        return $this->save();
    }

    // Static Methods
    public static function getTypes(): array
    {
        return [
            self::TYPE_UTBK => 'UTBK',
            self::TYPE_SNBT => 'SNBT',
            self::TYPE_CPNS => 'CPNS',
            self::TYPE_TOEFL => 'TOEFL',
            self::TYPE_IELTS => 'IELTS',
            self::TYPE_CUSTOM => 'Custom'
        ];
    }

    public static function getTimerTypes(): array
    {
        return [
            self::TIMER_OVERALL => 'Overall Timer',
            self::TIMER_PER_SUBTEST => 'Per Subtest',
            self::TIMER_PER_QUESTION => 'Per Question',
            self::TIMER_NONE => 'No Timer'
        ];
    }

    public static function getStatuses(): array
    {
        return [
            self::STATUS_DRAFT => 'Draft',
            self::STATUS_PUBLISHED => 'Published',
            self::STATUS_ACTIVE => 'Active',
            self::STATUS_PAUSED => 'Paused',
            self::STATUS_EXPIRED => 'Expired',
            self::STATUS_ARCHIVED => 'Archived'
        ];
    }
}
