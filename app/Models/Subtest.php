<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Subtest extends Model
{
    use HasFactory;

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'difficulty_distribution' => 'array',
        'shuffle_questions' => 'boolean',
        'shuffle_options' => 'boolean',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    protected $fillable = [
        'tryout_id',
        'name',
        'description',
        'instructions',
        'duration_minutes',
        'order_number',
        'passing_score',
        'question_bank_id',
        'questions_count',
        'question_selection_type',
        'difficulty_distribution',
        'shuffle_questions',
        'shuffle_options'
    ];

    // Relationships
    public function tryout(): BelongsTo
    {
        return $this->belongsTo(Tryout::class);
    }

    public function questionBank(): BelongsTo
    {
        return $this->belongsTo(QuestionBank::class);
    }

    /**
     * Get questions relationship through question bank
     * This is a computed relationship since questions are now stored in question_banks
     */
    public function questions(): HasMany
    {
        if ($this->question_bank_id) {
            // Return questions from the associated question bank
            return $this->hasMany(Question::class, 'question_bank_id', 'question_bank_id');
        }

        // Return empty relationship for consistency
        return $this->hasMany(Question::class, 'id', 'id')->whereRaw('1 = 0');
    }

    /**
     * Get questions attribute for backward compatibility
     */
    public function getQuestionsAttribute()
    {
        return $this->getSelectedQuestions();
    }

    // Helper Methods
    public function getTotalQuestions(): int
    {
        // If using question bank, return configured count or question bank total
        if ($this->question_bank_id) {
            return $this->questions_count ?: ($this->questionBank ? $this->questionBank->total_questions : 0);
        }
        return $this->questions_count ?: 0;
    }

    public function getDurationInHours(): float
    {
        return round($this->duration_minutes / 60, 2);
    }

    /**
     * Get questions from question bank based on selection configuration
     */
    public function getSelectedQuestions()
    {
        if (!$this->question_bank_id) {
            return collect(); // Return empty collection instead of $this->questions
        }

        $query = $this->questionBank->questions()->where('status', 'active');

        switch ($this->question_selection_type) {
            case 'random':
                $query = $query->inRandomOrder();
                break;
            case 'sequential':
                $query = $query->orderBy('order_number');
                break;
            case 'difficulty_based':
                if ($this->difficulty_distribution) {
                    // Apply difficulty-based selection logic here
                    return $this->applyDifficultyDistribution($query);
                }
                break;
        }

        if ($this->questions_count) {
            $query = $query->limit($this->questions_count);
        }

        return $query->get();
    }

    /**
     * Apply difficulty distribution to question selection
     */
    private function applyDifficultyDistribution($query)
    {
        if (!$this->difficulty_distribution) {
            return $query;
        }

        $questions = collect();

        foreach ($this->difficulty_distribution as $difficulty => $count) {
            if ($count > 0) {
                $difficultyQuestions = $this->questionBank->questions()
                    ->where('status', 'active')
                    ->where('difficulty_level', $difficulty)
                    ->inRandomOrder()
                    ->limit($count)
                    ->get();

                $questions = $questions->merge($difficultyQuestions);
            }
        }

        return $questions;
    }

    /**
     * Get question selection type label
     */
    public function getQuestionSelectionTypeLabelAttribute()
    {
        return match($this->question_selection_type) {
            'random' => 'Acak',
            'sequential' => 'Berurutan',
            'difficulty_based' => 'Berdasarkan Tingkat Kesulitan',
            default => 'Unknown',
        };
    }

    /**
     * Check if subtest uses question bank
     */
    public function usesQuestionBank(): bool
    {
        return !is_null($this->question_bank_id);
    }

    /**
     * Get available questions count from question bank
     */
    public function getAvailableQuestionsCount(): int
    {
        if (!$this->question_bank_id) {
            return 0;
        }

        return $this->questionBank->questions()->where('status', 'active')->count();
    }
}
