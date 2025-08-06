<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Spatie\Permission\Traits\HasRoles;
use App\Services\PermissionCacheService;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable, HasRoles;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'status',
        'premium_until',
        'last_login_at',
        'login_count',
        'avatar_url',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'premium_until' => 'datetime',
            'last_login_at' => 'datetime',
            'login_count' => 'integer',
        ];
    }

    /**
     * Boot method to handle cache clearing
     */
    protected static function boot()
    {
        parent::boot();

        //add login count
        static::created(function ($user) {
            $user->login_count = 0;
            $user->save();
        });

        // Clear cache ketika user diupdate
        static::updated(function ($user) {
            PermissionCacheService::clearUserPermissionsCache($user->id);
        });

        // Clear cache ketika user didelete
        static::deleted(function ($user) {
            PermissionCacheService::clearUserPermissionsCache($user->id);
        });
    }

    public function tryouts()
    {
        return $this->hasMany(Tryout::class, 'created_by');
    }

    public function tryoutSessions()
    {
        return $this->hasMany(TryoutSession::class);
    }

    public function tryoutResults()
    {
        return $this->hasMany(TryoutResult::class);
    }

    /**
     * Classes created by this user
     */
    public function createdClasses()
    {
        return $this->hasMany(Classes::class, 'created_by');
    }

    /**
     * Classes this user is a member of
     */
    public function classes()
    {
        return $this->belongsToMany(Classes::class, 'class_members', 'user_id', 'class_id')
                    ->withPivot(['joined_at', 'status', 'assigned_by'])
                    ->withTimestamps();
    }

    /**
     * Active classes this user is a member of
     */
    public function activeClasses()
    {
        return $this->belongsToMany(Classes::class, 'class_members', 'user_id', 'class_id')
                    ->wherePivot('status', 'active')
                    ->withPivot(['joined_at', 'status', 'assigned_by'])
                    ->withTimestamps();
    }

    /**
     * Class memberships
     */
    public function classMemberships()
    {
        return $this->hasMany(ClassMember::class, 'user_id');
    }


    /**
     * Override removeRole to clear cache
     */
    public function removeRole($role)
    {
        $result = parent::removeRole($role);
        PermissionCacheService::clearUserPermissionsCache($this->id);
        return $result;
    }

    /**
     * Override syncRoles to clear cache
     */
    public function syncRoles(...$roles)
    {
        $result = parent::syncRoles(...$roles);
        PermissionCacheService::clearUserPermissionsCache($this->id);
        return $result;
    }

    /**
     * check role isSuperAdmin
     */
    public function isAdmin(): bool
    {
        return $this->hasRole('admin');
    }

    public function isPremium(): bool
    {
        return $this->hasRole('premium');
    }

    public function isGuest(): bool
    {
        return $this->hasRole('guest');
    }

    /**
     * Check if premium subscription is active
     */
    public function isPremiumActive(): bool
    {
        if ($this->isAdmin()) {
            return true;
        }

        if (!$this->isPremium()) {
            return false;
        }

        return $this->premium_until && $this->premium_until->isFuture();
    }

    /**
     * Video progress relationship
     */
    public function videoProgress()
    {
        return $this->hasMany(VideoProgress::class);
    }

    /**
     * Get user role name
     */
    public function getRoleName(): string
    {
        return $this->roles->first()?->name ?? 'guest';
    }

    /**
     * Get user status badge color
     */
    public function getStatusColor(): string
    {
        return match($this->status) {
            'active' => 'green',
            'inactive' => 'gray',
            'suspended' => 'red',
            default => 'gray'
        };
    }

    public function scopeIsAdmin($query)
    {
        return $query->whereHas('roles', function ($q) {
            $q->where('name', 'admin');
        });
    }

    public function scopeIsPremium($query)
    {
        return $query->whereHas('roles', function ($q) {
            $q->where('name', 'premium');
        });
    }

    public function scopeIsGuest($query)
    {
        return $query->whereHas('roles', function ($q) {
            $q->where('name', 'guest');
        });
    }

    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    public function scopeInactive($query)
    {
        return $query->where('status', 'inactive');
    }

    public function scopeSuspended($query)
    {
        return $query->where('status', 'suspended');
    }

     /**
     *  get all permissions users
     */
    public function getPermissions()
    {
        return $this->getAllPermissions()->mapWithKeys(function($permission){
            return [
                $permission['name'] => true
            ];
        });
    }
}
