<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class UserAnswer extends Model
{
    use HasFactory;

    protected $fillable = [
        'session_id',
        'question_id',
        'user_id',
        'answer_text',
        'selected_options',
        'is_marked_for_review',
        'time_spent_seconds',
        'is_correct',
        'points_earned',
        'answered_at'
    ];

    protected $casts = [
        'selected_options' => 'array',
        'is_marked_for_review' => 'boolean',
        'is_correct' => 'boolean',
        'answered_at' => 'datetime'
    ];

    // Relationships
    public function session(): BelongsTo
    {
        return $this->belongsTo(TryoutSession::class, 'session_id');
    }

    public function question(): BelongsTo
    {
        return $this->belongsTo(Question::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    // Helper Methods
    public function hasAnswer(): bool
    {
        return !empty($this->answer_text) || !empty($this->selected_options);
    }

    public function getTimeSpentInMinutes(): float
    {
        return round($this->time_spent_seconds / 60, 2);
    }
}
