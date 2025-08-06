<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Classes extends Model
{
    use HasFactory, HasUuids, SoftDeletes;

    protected $fillable = [
        'name',
        'code',
        'description',
        'max_students',
        'current_students',
        'status',
        'created_by',
    ];

    protected $casts = [
        'max_students' => 'integer',
        'current_students' => 'integer',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
        'deleted_at' => 'datetime',
    ];

    /**
     * Boot the model
     */
    protected static function boot()
    {
        parent::boot();

        // Auto-generate code if not provided
        static::creating(function ($class) {
            if (empty($class->code)) {
                $class->code = static::generateUniqueCode();
            }
        });
    }

    /**
     * Generate unique class code
     */
    public static function generateUniqueCode(): string
    {
        do {
            $code = 'CLS-' . strtoupper(substr(md5(uniqid()), 0, 6));
        } while (static::where('code', $code)->exists());

        return $code;
    }

    /**
     * Get the creator of the class
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * Get all class members
     */
    public function members(): HasMany
    {
        return $this->hasMany(ClassMember::class, 'class_id');
    }

    /**
     * Get active class members
     */
    public function activeMembers(): HasMany
    {
        return $this->hasMany(ClassMember::class, 'class_id')->where('status', 'active');
    }

    /**
     * Get users in this class
     */
    public function users()
    {
        return $this->belongsToMany(User::class, 'class_members', 'class_id', 'user_id')
                    ->withPivot(['joined_at', 'status', 'assigned_by'])
                    ->withTimestamps();
    }

    /**
     * Get active users in this class
     */
    public function activeUsers()
    {
        return $this->belongsToMany(User::class, 'class_members', 'class_id', 'user_id')
                    ->wherePivot('status', 'active')
                    ->withPivot(['joined_at', 'status', 'assigned_by'])
                    ->withTimestamps();
    }

    /**
     * Check if class is full
     */
    public function isFull(): bool
    {
        return $this->current_students >= $this->max_students;
    }

    /**
     * Get available slots
     */
    public function getAvailableSlotsAttribute(): int
    {
        return max(0, $this->max_students - $this->current_students);
    }

    /**
     * Get occupancy percentage
     */
    public function getOccupancyPercentageAttribute(): float
    {
        if ($this->max_students == 0) return 0;
        return round(($this->current_students / $this->max_students) * 100, 1);
    }

    /**
     * Get status label
     */
    public function getStatusLabelAttribute(): string
    {
        return match($this->status) {
            'active' => 'Aktif',
            'inactive' => 'Tidak Aktif',
            'archived' => 'Diarsipkan',
            default => 'Unknown',
        };
    }

    /**
     * Get status color
     */
    public function getStatusColorAttribute(): string
    {
        return match($this->status) {
            'active' => 'success',
            'inactive' => 'destructive',
            'archived' => 'secondary',
            default => 'secondary',
        };
    }

    /**
     * Available statuses
     */
    public static function getStatuses(): array
    {
        return [
            'active' => 'Aktif',
            'inactive' => 'Tidak Aktif',
            'archived' => 'Diarsipkan',
        ];
    }

    /**
     * Update current students count
     */
    public function updateStudentCount(): void
    {
        $this->current_students = $this->activeMembers()->count();
        $this->save();
    }

    /**
     * Scope for active classes
     */
    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    /**
     * Scope for search
     */
    public function scopeSearch($query, $search)
    {
        return $query->where(function ($q) use ($search) {
            $q->where('name', 'LIKE', "%{$search}%")
              ->orWhere('code', 'LIKE', "%{$search}%")
              ->orWhere('description', 'LIKE', "%{$search}%");
        });
    }
}
