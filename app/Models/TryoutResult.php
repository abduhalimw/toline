<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class TryoutResult extends Model
{
    use HasFactory;

    protected $fillable = [
        'session_id',
        'user_id',
        'tryout_id',
        'raw_score',
        'scaled_score',
        'percentile',
        'total_questions',
        'correct_answers',
        'wrong_answers',
        'unanswered',
        'total_points',
        'earned_points',
        'time_taken_minutes',
        'rank_position',
        'total_participants',
        'grade',
        'passed'
    ];

    protected $casts = [
        'passed' => 'boolean'
    ];

    // Relationships
    public function session(): BelongsTo
    {
        return $this->belongsTo(TryoutSession::class, 'session_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function tryout(): BelongsTo
    {
        return $this->belongsTo(Tryout::class);
    }

    // Helper Methods
    public function getAccuracy(): float
    {
        if ($this->total_questions === 0) {
            return 0;
        }
        return round(($this->correct_answers / $this->total_questions) * 100, 2);
    }

    public function getScorePercentage(): float
    {
        if ($this->total_points === 0) {
            return 0;
        }
        return round(($this->earned_points / $this->total_points) * 100, 2);
    }

    public function isPassed(): bool
    {
        return $this->passed ?? false;
    }

    public function getGradeColor(): string
    {
        switch($this->grade) {
            case 'A':
                return 'green';
            case 'B':
                return 'blue';
            case 'C':
                return 'yellow';
            case 'D':
                return 'orange';
            case 'E':
                return 'red';
            default:
                return 'gray';
        }
    }

    /**
     * Calculate grade based on percentage
     */
    public static function calculateGrade(float $percentage): string
    {
        if ($percentage >= 90) return 'A';
        if ($percentage >= 80) return 'B';
        if ($percentage >= 70) return 'C';
        if ($percentage >= 60) return 'D';
        return 'E';
    }

    /**
     * Calculate scaled score (0-1000)
     */
    public static function calculateScaledScore(int $correctAnswers, int $totalQuestions): float
    {
        if ($totalQuestions === 0) return 0;
        return round(($correctAnswers / $totalQuestions) * 1000, 2);
    }

    /**
     * Get performance level
     */
    public function getPerformanceLevel(): array
    {
        $percentage = $this->getAccuracy();
        
        if ($percentage >= 90) {
            return ['level' => 'Excellent', 'color' => 'emerald'];
        } elseif ($percentage >= 80) {
            return ['level' => 'Very Good', 'color' => 'blue'];
        } elseif ($percentage >= 70) {
            return ['level' => 'Good', 'color' => 'green'];
        } elseif ($percentage >= 60) {
            return ['level' => 'Average', 'color' => 'yellow'];
        } else {
            return ['level' => 'Needs Improvement', 'color' => 'red'];
        }
    }
}
