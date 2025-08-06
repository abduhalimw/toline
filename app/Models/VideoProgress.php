<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class VideoProgress extends Model
{
    use HasFactory;

    protected $table = 'video_progress';

    protected $fillable = [
        'user_id',
        'video_id',
        'watched_duration_seconds',
        'completed',
        'completion_percentage',
        'last_watched_at',
    ];

    protected $casts = [
        'completed' => 'boolean',
        'completion_percentage' => 'decimal:2',
        'watched_duration_seconds' => 'integer',
        'last_watched_at' => 'datetime',
    ];

    // Relationships
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function video(): BelongsTo
    {
        return $this->belongsTo(Video::class);
    }

    // Methods
    public function updateProgress(int $watchedSeconds): void
    {
        $this->watched_duration_seconds = max($this->watched_duration_seconds, $watchedSeconds);

        if ($this->video && $this->video->duration_seconds) {
            $this->completion_percentage = min(100, ($this->watched_duration_seconds / $this->video->duration_seconds) * 100);
            $this->completed = $this->completion_percentage >= 80; // Consider 80% as completed
        }

        $this->last_watched_at = now();
        $this->save();
    }

    public function getFormattedWatchedDurationAttribute(): string
    {
        $minutes = floor($this->watched_duration_seconds / 60);
        $seconds = $this->watched_duration_seconds % 60;

        if ($minutes >= 60) {
            $hours = floor($minutes / 60);
            $minutes = $minutes % 60;
            return sprintf('%d:%02d:%02d', $hours, $minutes, $seconds);
        }

        return sprintf('%d:%02d', $minutes, $seconds);
    }
}
