<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Builder;

class NewsEvent extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'title',
        'content',
        'excerpt',
        'type',
        'category',
        'thumbnail_url',
        'external_link',
        'publish_date',
        'status',
        'is_featured',
        'view_count',
        'created_by',
    ];

    protected $casts = [
        'publish_date' => 'datetime',
        'is_featured' => 'boolean',
        'view_count' => 'integer',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
        'deleted_at' => 'datetime',
    ];

    /**
     * Get available types
     */
    public static function getTypes(): array
    {
        return [
            'news' => 'Berita',
            'event' => 'Event',
            'announcement' => 'Pengumuman',
            'tutorial' => 'Tutorial',
        ];
    }

    /**
     * Get available statuses
     */
    public static function getStatuses(): array
    {
        return [
            'draft' => 'Draft',
            'active' => 'Aktif',
            'inactive' => 'Tidak Aktif',
            'archived' => 'Diarsipkan',
        ];
    }

    /**
     * Get available categories
     */
    public static function getCategories(): array
    {
        return [
            'umum' => 'Umum',
            'pendidikan' => 'Pendidikan',
            'teknologi' => 'Teknologi',
            'tips' => 'Tips & Trik',
            'pengumuman' => 'Pengumuman',
            'event' => 'Event',
            'webinar' => 'Webinar',
            'workshop' => 'Workshop',
        ];
    }

    /**
     * Relationship: Created by user
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * Scope: Filter by type
     */
    public function scopeOfType(Builder $query, string $type): Builder
    {
        return $query->where('type', $type);
    }

    /**
     * Scope: Filter by status
     */
    public function scopeWithStatus(Builder $query, string $status): Builder
    {
        return $query->where('status', $status);
    }

    /**
     * Scope: Filter by category
     */
    public function scopeInCategory(Builder $query, string $category): Builder
    {
        return $query->where('category', $category);
    }

    /**
     * Scope: Only active items
     */
    public function scopeActive(Builder $query): Builder
    {
        return $query->where('status', 'active');
    }

    /**
     * Scope: Only published items
     */
    public function scopePublished(Builder $query): Builder
    {
        return $query->where('status', 'active')
                     ->where('publish_date', '<=', now());
    }

    /**
     * Scope: Only featured items
     */
    public function scopeFeatured(Builder $query): Builder
    {
        return $query->where('is_featured', true);
    }

    /**
     * Scope: Search by title or content
     */
    public function scopeSearch(Builder $query, string $search): Builder
    {
        return $query->where(function ($q) use ($search) {
            $q->where('title', 'LIKE', "%{$search}%")
              ->orWhere('content', 'LIKE', "%{$search}%")
              ->orWhere('excerpt', 'LIKE', "%{$search}%")
              ->orWhere('category', 'LIKE', "%{$search}%");
        });
    }

    /**
     * Scope: Order by latest
     */
    public function scopeLatest(Builder $query): Builder
    {
        return $query->orderBy('publish_date', 'desc');
    }

    /**
     * Accessor: Get type label
     */
    public function getTypeLabelAttribute(): string
    {
        return self::getTypes()[$this->type] ?? $this->type;
    }

    /**
     * Accessor: Get status label
     */
    public function getStatusLabelAttribute(): string
    {
        return self::getStatuses()[$this->status] ?? $this->status;
    }

    /**
     * Accessor: Get status color for UI
     */
    public function getStatusColorAttribute(): string
    {
        return match($this->status) {
            'active' => 'green',
            'draft' => 'blue',
            'inactive' => 'red',
            'archived' => 'gray',
            default => 'gray'
        };
    }

    /**
     * Accessor: Get type color for UI
     */
    public function getTypeColorAttribute(): string
    {
        return match($this->type) {
            'news' => 'blue',
            'event' => 'green',
            'announcement' => 'yellow',
            'tutorial' => 'purple',
            default => 'gray'
        };
    }

    /**
     * Accessor: Get category label
     */
    public function getCategoryLabelAttribute(): string
    {
        return self::getCategories()[$this->category] ?? $this->category;
    }

    /**
     * Accessor: Check if published
     */
    public function getIsPublishedAttribute(): bool
    {
        return $this->status === 'active' && $this->publish_date <= now();
    }

    /**
     * Accessor: Get formatted publish date
     */
    public function getFormattedPublishDateAttribute(): string
    {
        return $this->publish_date->format('d M Y, H:i');
    }

    /**
     * Accessor: Get formatted view count
     */
    public function getFormattedViewCountAttribute(): string
    {
        if ($this->view_count >= 1000000) {
            return number_format($this->view_count / 1000000, 1) . 'M';
        } elseif ($this->view_count >= 1000) {
            return number_format($this->view_count / 1000, 1) . 'K';
        }

        return number_format($this->view_count);
    }

    /**
     * Accessor: Get excerpt or truncated content
     */
    public function getDisplayExcerptAttribute(): string
    {
        if ($this->excerpt) {
            return $this->excerpt;
        }

        return \Illuminate\Support\Str::limit(strip_tags($this->content), 200);
    }

    /**
     * Accessor: Get reading time estimate
     */
    public function getReadingTimeAttribute(): int
    {
        $words = str_word_count(strip_tags($this->content));
        return max(1, ceil($words / 200)); // Assuming 200 words per minute
    }

    /**
     * Mutator: Auto-generate excerpt if not provided
     */
    public function setContentAttribute(string $value): void
    {
        $this->attributes['content'] = $value;

        // Auto-generate excerpt if not provided
        if (empty($this->excerpt)) {
            $this->attributes['excerpt'] = \Illuminate\Support\Str::limit(strip_tags($value), 200);
        }
    }

    /**
     * Mutator: Ensure publish_date is set
     */
    public function setStatusAttribute(string $value): void
    {
        $this->attributes['status'] = $value;

        // Set publish_date if status is active and no publish_date is set
        if ($value === 'active' && !$this->publish_date) {
            $this->attributes['publish_date'] = now();
        }
    }

    /**
     * Increment view count
     */
    public function incrementViewCount(): void
    {
        $this->increment('view_count');
    }

    /**
     * Boot method for model events
     */
    protected static function boot()
    {
        parent::boot();

        // Set created_by to current user when creating
        static::creating(function ($newsEvent) {
            if (!$newsEvent->created_by && auth()->check()) {
                $newsEvent->created_by = auth()->id();
            }

            // Set publish_date if status is active and no publish_date is set
            if ($newsEvent->status === 'active' && !$newsEvent->publish_date) {
                $newsEvent->publish_date = now();
            }
        });
    }
}
