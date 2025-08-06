<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class QuestionBank extends Model
{
    use HasFactory, SoftDeletes;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'name',
        'code',
        'description',
        'subject_id',
        'difficulty_level',
        'question_type',
        'status',
        'total_questions',
        'time_limit',
        'is_public',
        'created_by',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'is_public' => 'boolean',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
        'deleted_at' => 'datetime',
    ];

    /**
     * Get the subject that owns this question bank
     */
    public function subject()
    {
        return $this->belongsTo(Subject::class);
    }

    /**
     * Get the user who created this question bank
     */
    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * Get all questions in this bank
     */
    public function questions()
    {
        return $this->hasMany(Question::class);
    }

    /**
     * Get subtests that use this question bank
     */
    public function subtests()
    {
        return $this->hasMany(Subtest::class);
    }

    /**
     * Get active questions in this bank
     */
    public function activeQuestions()
    {
        return $this->hasMany(Question::class)->where('status', 'active');
    }

    /**
     * Get questions by difficulty level
     */
    public function questionsByDifficulty($difficulty)
    {
        return $this->hasMany(Question::class)->where('difficulty_level', $difficulty);
    }

    /**
     * Scope for active question banks
     */
    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    /**
     * Scope for inactive question banks
     */
    public function scopeInactive($query)
    {
        return $query->where('status', 'inactive');
    }

    /**
     * Scope for draft question banks
     */
    public function scopeDraft($query)
    {
        return $query->where('status', 'draft');
    }

    /**
     * Scope for public question banks
     */
    public function scopePublic($query)
    {
        return $query->where('is_public', true);
    }

    /**
     * Scope for specific subject
     */
    public function scopeBySubject($query, $subjectId)
    {
        return $query->where('subject_id', $subjectId);
    }

    /**
     * Scope for specific difficulty level
     */
    public function scopeByDifficulty($query, $difficulty)
    {
        return $query->where('difficulty_level', $difficulty);
    }

    /**
     * Scope for specific question type
     */
    public function scopeByQuestionType($query, $type)
    {
        return $query->where('question_type', $type);
    }

    /**
     * Get status color for UI
     */
    public function getStatusColorAttribute()
    {
        return match($this->status) {
            'active' => 'green',
            'inactive' => 'red',
            'draft' => 'yellow',
            default => 'gray',
        };
    }

    /**
     * Get difficulty level label
     */
    public function getDifficultyLabelAttribute()
    {
        return match($this->difficulty_level) {
            'easy' => 'Mudah',
            'medium' => 'Sedang',
            'hard' => 'Sulit',
            'mixed' => 'Campuran',
            default => 'Unknown',
        };
    }

    /**
     * Get question type label
     */
    public function getQuestionTypeLabelAttribute()
    {
        return match($this->question_type) {
            'multiple_choice' => 'Pilihan Ganda',
            'essay' => 'Essay',
            'mixed' => 'Campuran',
            default => 'Unknown',
        };
    }

    /**
     * Get status label
     */
    public function getStatusLabelAttribute()
    {
        return match($this->status) {
            'active' => 'Aktif',
            'inactive' => 'Tidak Aktif',
            'draft' => 'Draft',
            default => 'Unknown',
        };
    }

    /**
     * Update total questions count
     */
    public function updateQuestionsCount()
    {
        $this->update([
            'total_questions' => $this->questions()->count()
        ]);
    }

    /**
     * Get questions statistics
     */
    public function getQuestionsStatsAttribute()
    {
        $questions = $this->questions();

        return [
            'total' => $questions->count(),
            'active' => $questions->where('status', 'active')->count(),
            'easy' => $questions->where('difficulty_level', 'easy')->count(),
            'medium' => $questions->where('difficulty_level', 'medium')->count(),
            'hard' => $questions->where('difficulty_level', 'hard')->count(),
            'multiple_choice' => $questions->where('type', 'multiple_choice')->count(),
            'essay' => $questions->where('type', 'essay')->count(),
        ];
    }

    /**
     * Check if question bank can be deleted
     */
    public function canBeDeleted()
    {
        // Check if used in any subtests
        return $this->subtests()->count() === 0;
    }

    /**
     * Generate unique code based on subject and name
     */
    public static function generateCode($subjectCode, $name)
    {
        $baseCode = strtoupper($subjectCode . '_' . substr(preg_replace('/[^A-Za-z0-9]/', '', $name), 0, 8));
        $code = $baseCode;
        $counter = 1;

        while (static::where('code', $code)->exists()) {
            $code = $baseCode . '_' . $counter;
            $counter++;
        }

        return $code;
    }

    /**
     * Get available difficulty levels
     */
    public static function getDifficultyLevels()
    {
        return [
            'easy' => 'Mudah',
            'medium' => 'Sedang',
            'hard' => 'Sulit',
            'mixed' => 'Campuran',
        ];
    }

    /**
     * Get available question types
     */
    public static function getQuestionTypes()
    {
        return [
            'multiple_choice' => 'Pilihan Ganda',
            'essay' => 'Essay',
            'mixed' => 'Campuran',
        ];
    }

    /**
     * Get available statuses
     */
    public static function getStatuses()
    {
        return [
            'active' => 'Aktif',
            'inactive' => 'Tidak Aktif',
            'draft' => 'Draft',
        ];
    }

    /**
     * Check if question bank is usable (active and has questions)
     */
    public function isUsable()
    {
        return $this->status === 'active' && $this->total_questions > 0;
    }

    /**
     * Get formatted time limit
     */
    public function getFormattedTimeLimitAttribute()
    {
        if (!$this->time_limit) {
            return 'Tidak dibatasi';
        }

        if ($this->time_limit < 60) {
            return $this->time_limit . ' menit';
        }

        $hours = floor($this->time_limit / 60);
        $minutes = $this->time_limit % 60;

        if ($minutes === 0) {
            return $hours . ' jam';
        }

        return $hours . ' jam ' . $minutes . ' menit';
    }
}
