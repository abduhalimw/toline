<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Auth;

class Video extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'title',
        'description',
        'subject',
        'topic',
        'grade_level',
        'video_url',
        'thumbnail_url',
        'duration_seconds',
        'view_count',
        'like_count',
        'status',
        'is_premium',
        'uploaded_by',
        'published_at',
    ];

    protected $casts = [
        'is_premium' => 'boolean',
        'published_at' => 'datetime',
        'view_count' => 'integer',
        'like_count' => 'integer',
        'duration_seconds' => 'integer',
    ];

    protected $dates = [
        'published_at',
        'deleted_at',
    ];

    // Relationships
    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }

    public function progress(): HasMany
    {
        return $this->hasMany(VideoProgress::class);
    }

    public function userProgress($userId = null): ?VideoProgress
    {
        $userId = $userId ?? Auth::user()->id;
        if (!$userId) {
            return null;
        }
        return $this->progress()->where('user_id', $userId)->first();
    }

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    public function scopePublished($query)
    {
        return $query->whereNotNull('published_at')
                    ->where('published_at', '<=', now());
    }

    public function scopePremium($query)
    {
        return $query->where('is_premium', true);
    }

    public function scopeFree($query)
    {
        return $query->where('is_premium', false);
    }

    public function scopeBySubject($query, $subject)
    {
        return $query->where('subject', $subject);
    }

    public function scopeByTopic($query, $topic)
    {
        return $query->where('topic', $topic);
    }

    public function scopeByGradeLevel($query, $gradeLevel)
    {
        return $query->where('grade_level', $gradeLevel);
    }

    public function scopePopular($query)
    {
        return $query->orderBy('view_count', 'desc')
                    ->orderBy('like_count', 'desc');
    }

    public function scopeRecent($query)
    {
        return $query->orderBy('published_at', 'desc');
    }

    // Accessors & Mutators
    public function getFormattedDurationAttribute(): string
    {
        if (!$this->duration_seconds) {
            return 'N/A';
        }

        $minutes = floor($this->duration_seconds / 60);
        $seconds = $this->duration_seconds % 60;

        if ($minutes >= 60) {
            $hours = floor($minutes / 60);
            $minutes = $minutes % 60;
            return sprintf('%d:%02d:%02d', $hours, $minutes, $seconds);
        }

        return sprintf('%d:%02d', $minutes, $seconds);
    }

    public function getStatusColorAttribute(): string
    {
        switch($this->status) {
            case 'active':
                return 'green';
            case 'inactive':
                return 'red';
            case 'draft':
                return 'yellow';
            case 'archived':
                return 'gray';
            default:
                return 'gray';
        }
    }

    public function getStatusLabelAttribute(): string
    {
        switch($this->status) {
            case 'active':
                return 'Aktif';
            case 'inactive':
                return 'Tidak Aktif';
            case 'draft':
                return 'Draft';
            case 'archived':
                return 'Diarsipkan';
            default:
                return 'Unknown';
        }
    }

    public function getIsPublishedAttribute(): bool
    {
        return $this->published_at && $this->published_at <= now();
    }

    // Methods
    public function incrementViewCount(): void
    {
        $this->increment('view_count');
    }

    public function incrementLikeCount(): void
    {
        $this->increment('like_count');
    }

    public function publish(): void
    {
        $this->update([
            'status' => 'active',
            'published_at' => now(),
        ]);
    }

    public function unpublish(): void
    {
        $this->update([
            'status' => 'draft',
            'published_at' => null,
        ]);
    }

    public function archive(): void
    {
        $this->update(['status' => 'archived']);
    }

    public function getYouTubeVideoIdAttribute(): ?string
    {
        if (!$this->video_url) {
            return null;
        }

        // Extract YouTube video ID from various URL formats
        if (preg_match('/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/', $this->video_url, $matches)) {
            return $matches[1];
        }

        return null;
    }

    public function getYouTubeThumbnailUrlAttribute(): ?string
    {
        $videoId = $this->youtube_video_id;

        if ($videoId) {
            return "https://img.youtube.com/vi/{$videoId}/hqdefault.jpg";
        }

        return $this->thumbnail_url;
    }

    // Static methods
    public static function getSubjects(): array
    {
        return [
            'Matematika',
            'Bahasa Indonesia',
            'Bahasa Inggris',
            'Fisika',
            'Kimia',
            'Biologi',
            'Sejarah',
            'Geografi',
            'Ekonomi',
            'Sosiologi',
            'Umum'
        ];
    }

    public static function getGradeLevels(): array
    {
        return [
            'SMA',
            'SMK',
            'Gap Year',
            'Umum'
        ];
    }

    public static function getStatuses(): array
    {
        return [
            'active' => 'Aktif',
            'inactive' => 'Tidak Aktif',
            'draft' => 'Draft',
            'archived' => 'Diarsipkan'
        ];
    }
}
