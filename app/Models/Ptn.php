<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Builder;

class Ptn extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'name',
        'short_name',
        'location',
        'province',
        'type',
        'website',
        'logo_url',
        'description',
        'accreditation',
        'established_year',
        'student_count',
        'faculty_count',
        'ranking_national',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'established_year' => 'integer',
        'student_count' => 'integer',
        'faculty_count' => 'integer',
        'ranking_national' => 'integer',
    ];

    /**
     * Get available PTN types
     */
    public static function getTypes(): array
    {
        return [
            'PTN' => 'Perguruan Tinggi Negeri',
            'PTS' => 'Perguruan Tinggi Swasta',
        ];
    }

    /**
     * Get available accreditation levels
     */
    public static function getAccreditations(): array
    {
        return [
            'A' => 'A',
            'B' => 'B',
            'C' => 'C',
            'Baik' => 'Baik',
            'Baik Sekali' => 'Baik Sekali',
            'Unggul' => 'Unggul',
        ];
    }

    /**
     * Get available provinces using Indonesia Data Service
     */
    public static function getProvinces(): array
    {
        return \App\Services\IndonesiaDataService::getProvincesArray();
    }

    /**
     * Scope: Filter by type
     */
    public function scopeOfType(Builder $query, string $type): Builder
    {
        return $query->where('type', $type);
    }

    /**
     * Scope: Filter by province
     */
    public function scopeInProvince(Builder $query, string $province): Builder
    {
        return $query->where('province', $province);
    }

    /**
     * Scope: Filter by accreditation
     */
    public function scopeWithAccreditation(Builder $query, string $accreditation): Builder
    {
        return $query->where('accreditation', $accreditation);
    }

    /**
     * Scope: Only active PTNs
     */
    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    /**
     * Scope: Search by name or location
     */
    public function scopeSearch(Builder $query, string $search): Builder
    {
        return $query->where(function ($q) use ($search) {
            $q->where('name', 'LIKE', "%{$search}%")
              ->orWhere('short_name', 'LIKE', "%{$search}%")
              ->orWhere('location', 'LIKE', "%{$search}%")
              ->orWhere('province', 'LIKE', "%{$search}%");
        });
    }

    /**
     * Scope: Order by ranking
     */
    public function scopeByRanking(Builder $query, string $direction = 'asc'): Builder
    {
        return $query->orderBy('ranking_national', $direction);
    }

    /**
     * Accessor: Get type label
     */
    public function getTypeLabelAttribute(): string
    {
        return self::getTypes()[$this->type] ?? $this->type;
    }

    /**
     * Accessor: Get accreditation label
     */
    public function getAccreditationLabelAttribute(): string
    {
        return $this->accreditation ?? 'Belum Terakreditasi';
    }

    /**
     * Accessor: Get status label
     */
    public function getStatusLabelAttribute(): string
    {
        return $this->is_active ? 'Aktif' : 'Tidak Aktif';
    }

    /**
     * Accessor: Get status color for UI
     */
    public function getStatusColorAttribute(): string
    {
        return $this->is_active ? 'green' : 'red';
    }

    /**
     * Accessor: Get accreditation color for UI
     */
    public function getAccreditationColorAttribute(): string
    {
        return match($this->accreditation) {
            'A', 'Unggul' => 'green',
            'B', 'Baik Sekali' => 'blue',
            'C', 'Baik' => 'yellow',
            default => 'gray'
        };
    }

    /**
     * Accessor: Get formatted student count
     */
    public function getFormattedStudentCountAttribute(): string
    {
        if (!$this->student_count) return 'N/A';

        if ($this->student_count >= 1000000) {
            return number_format($this->student_count / 1000000, 1) . 'M';
        } elseif ($this->student_count >= 1000) {
            return number_format($this->student_count / 1000, 1) . 'K';
        }

        return number_format($this->student_count);
    }

    /**
     * Accessor: Get age of the institution
     */
    public function getAgeAttribute(): ?int
    {
        return $this->established_year ? now()->year - $this->established_year : null;
    }

    /**
     * Accessor: Check if PTN is top ranked (top 50)
     */
    public function getIsTopRankedAttribute(): bool
    {
        return $this->ranking_national && $this->ranking_national <= 50;
    }

    /**
     * Mutator: Clean website URL
     */
    public function setWebsiteAttribute(?string $value): void
    {
        if ($value && !str_starts_with($value, 'http')) {
            $value = 'https://' . $value;
        }
        $this->attributes['website'] = $value;
    }

    /**
     * Mutator: Ensure logo URL is valid
     */
    public function setLogoUrlAttribute(?string $value): void
    {
        if ($value && !filter_var($value, FILTER_VALIDATE_URL)) {
            $value = null;
        }
        $this->attributes['logo_url'] = $value;
    }

    /**
     * Boot method for model events
     */
    protected static function boot()
    {
        parent::boot();

        // Auto-generate short_name if not provided
        static::creating(function ($ptn) {
            if (!$ptn->short_name && $ptn->name) {
                $words = explode(' ', $ptn->name);
                $shortName = '';
                foreach ($words as $word) {
                    if (in_array(strtolower($word), ['universitas', 'institut', 'politeknik', 'sekolah', 'tinggi'])) {
                        $shortName .= strtoupper(substr($word, 0, 1));
                    } elseif (strlen($word) > 3) {
                        $shortName .= strtoupper(substr($word, 0, 1));
                    }
                }
                $ptn->short_name = $shortName;
            }
        });
    }
}
