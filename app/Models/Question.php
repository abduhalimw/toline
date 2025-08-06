<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Question extends Model
{
    use HasFactory;

    protected $fillable = [
        'question_bank_id',
        'type',
        'question_text',
        'question_image_url',
        'explanation',
        'explanation_video_url',
        'points',
        'time_limit_minutes',
        'order_number',
        'difficulty_level',
        'status'
    ];

    protected $casts = [
        'points' => 'integer',
        'time_limit_minutes' => 'integer',
        'order_number' => 'integer',
    ];

    // Constants
    const TYPE_MULTIPLE_CHOICE = 'multiple_choice';
    const TYPE_ESSAY = 'essay';
    const TYPE_CHECKBOX = 'checkbox';
    const TYPE_SHORT_ANSWER = 'short_answer';

    const DIFFICULTY_EASY = 'easy';
    const DIFFICULTY_MEDIUM = 'medium';
    const DIFFICULTY_HARD = 'hard';

    const STATUS_ACTIVE = 'active';
    const STATUS_INACTIVE = 'inactive';
    const STATUS_DRAFT = 'draft';

    // Relationships
    public function questionBank(): BelongsTo
    {
        return $this->belongsTo(QuestionBank::class);
    }

    public function options(): HasMany
    {
        return $this->hasMany(QuestionOption::class)->orderBy('order_number');
    }

    public function userAnswers(): HasMany
    {
        return $this->hasMany(UserAnswer::class);
    }

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('status', self::STATUS_ACTIVE);
    }

    public function scopeByType($query, $type)
    {
        return $query->where('type', $type);
    }

    // Accessors
    public function getTypeNameAttribute(): string
    {
        return match($this->type) {
            self::TYPE_MULTIPLE_CHOICE => 'Pilihan Ganda',
            self::TYPE_ESSAY => 'Essay',
            self::TYPE_CHECKBOX => 'Checkbox',
            self::TYPE_SHORT_ANSWER => 'Jawaban Singkat',
            default => 'Unknown'
        };
    }

    public function getDifficultyNameAttribute(): string
    {
        return match($this->difficulty_level) {
            self::DIFFICULTY_EASY => 'Mudah',
            self::DIFFICULTY_MEDIUM => 'Sedang',
            self::DIFFICULTY_HARD => 'Sulit',
            default => 'Unknown'
        };
    }

    public function getDifficultyColorAttribute(): string
    {
        return match($this->difficulty_level) {
            self::DIFFICULTY_EASY => 'green',
            self::DIFFICULTY_MEDIUM => 'yellow',
            self::DIFFICULTY_HARD => 'red',
            default => 'gray'
        };
    }

    public function getStatusNameAttribute(): string
    {
        return match($this->status) {
            self::STATUS_ACTIVE => 'Aktif',
            self::STATUS_INACTIVE => 'Tidak Aktif',
            self::STATUS_DRAFT => 'Draft',
            default => 'Unknown'
        };
    }

    public function getStatusColorAttribute(): string
    {
        return match($this->status) {
            self::STATUS_ACTIVE => 'green',
            self::STATUS_INACTIVE => 'red',
            self::STATUS_DRAFT => 'yellow',
            default => 'gray'
        };
    }

    // Helper Methods
    public function hasOptions(): bool
    {
        return in_array($this->type, [self::TYPE_MULTIPLE_CHOICE, self::TYPE_CHECKBOX]);
    }

    public function getCorrectOptions(): array
    {
        if (!$this->hasOptions()) {
            return [];
        }

        return $this->options()
            ->where('is_correct', true)
            ->pluck('option_label')
            ->toArray();
    }

    public function getTimeLimitInMinutes(): float
    {
        return $this->time_limit_minutes ? (float) $this->time_limit_minutes : 0;
    }

    public function canBeDeleted(): bool
    {
        // Check if question is used in any tryout sessions
        return !$this->userAnswers()->exists();
    }

    public function isActive(): bool
    {
        return $this->status === self::STATUS_ACTIVE;
    }

    // Static Methods
    public static function getTypes(): array
    {
        return [
            self::TYPE_MULTIPLE_CHOICE => 'Pilihan Ganda',
            self::TYPE_ESSAY => 'Essay',
            self::TYPE_CHECKBOX => 'Checkbox',
            self::TYPE_SHORT_ANSWER => 'Jawaban Singkat'
        ];
    }

    public static function getDifficultyLevels(): array
    {
        return [
            self::DIFFICULTY_EASY => 'Mudah',
            self::DIFFICULTY_MEDIUM => 'Sedang',
            self::DIFFICULTY_HARD => 'Sulit'
        ];
    }

    public static function getStatuses(): array
    {
        return [
            self::STATUS_ACTIVE => 'Aktif',
            self::STATUS_INACTIVE => 'Tidak Aktif',
            self::STATUS_DRAFT => 'Draft'
        ];
    }

    // Boot method
    protected static function boot()
    {
        parent::boot();

        // Auto-assign order number when creating
        static::creating(function ($question) {
            if (!$question->order_number) {
                $maxOrder = static::where('question_bank_id', $question->question_bank_id)
                    ->max('order_number');
                $question->order_number = ($maxOrder ?? 0) + 1;
            }
        });

        // Update question bank total_questions count
        static::created(function ($question) {
            $question->questionBank->increment('total_questions');
        });

        static::deleted(function ($question) {
            $question->questionBank->decrement('total_questions');
        });
    }
}
