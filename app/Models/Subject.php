<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Subject extends Model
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
        'status',
        'created_by',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
        'deleted_at' => 'datetime',
    ];

    /**
     * Get the user who created this subject
     */
    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * Get all question banks for this subject
     */
    public function questionBanks()
    {
        return $this->hasMany(QuestionBank::class);
    }

    /**
     * Get active question banks for this subject
     */
    public function activeQuestionBanks()
    {
        return $this->hasMany(QuestionBank::class)->where('status', 'active');
    }

    /**
     * Scope for active subjects
     */
    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    /**
     * Scope for inactive subjects
     */
    public function scopeInactive($query)
    {
        return $query->where('status', 'inactive');
    }

    /**
     * Get questions count through question banks
     */
    public function getQuestionsCountAttribute()
    {
        return $this->questionBanks()->withCount('questions')->get()->sum('questions_count');
    }

    /**
     * Get active question banks count
     */
    public function getActiveQuestionBanksCountAttribute()
    {
        return $this->questionBanks()->where('status', 'active')->count();
    }
}
