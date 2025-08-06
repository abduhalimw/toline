<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use App\Models\User;

class PermissionCacheService
{
    /**
     * Cache TTL constants
     */
    const USER_PERMISSIONS_TTL = 3600; // 1 hour
    const ADMIN_PERMISSIONS_TTL = 7200; // 2 hours
    const ROLE_PERMISSIONS_TTL = 7200; // 2 hours

    /**
     * Cache key patterns
     */
    const USER_PERMISSIONS_KEY = 'user_permissions_%s';
    const USER_ADMIN_STATUS_KEY = 'user_admin_status_%s';
    const ADMIN_ALL_PERMISSIONS_KEY = 'admin_all_permissions';
    const ROLE_PERMISSIONS_KEY = 'role_permissions_%s';

    /**
     * Get user permissions with caching
     */
    public static function getUserPermissions(User $user): array
    {
        $cacheKey = sprintf(self::USER_PERMISSIONS_KEY, $user->id);

        return Cache::remember($cacheKey, self::USER_PERMISSIONS_TTL, function () use ($user) {
            $userPermissions = $user->getAllPermissions();
            $permissionArray = [];

            foreach ($userPermissions as $permission) {
                $permissionArray[$permission->name] = true;
            }

            return $permissionArray;
        });
    }

    /**
     * Get admin status with caching
     */
    public static function isUserAdmin(User $user): bool
    {
        $cacheKey = sprintf(self::USER_ADMIN_STATUS_KEY, $user->id);

        return Cache::remember($cacheKey, self::USER_PERMISSIONS_TTL, function () use ($user) {
            return $user->hasRole('admin');
        });
    }

    /**
     * Get all admin permissions with caching
     */
    public static function getAdminPermissions(): array
    {
        return Cache::remember(self::ADMIN_ALL_PERMISSIONS_KEY, self::ADMIN_PERMISSIONS_TTL, function () {
            return [
                // Dashboard & Basic
                'dashboard-access' => true,

                // User Management
                'users-access' => true,
                'users-view' => true,
                'users-create' => true,
                'users-update' => true,
                'users-delete' => true,

                // Class Management
                'classes-access' => true,
                'classes-view' => true,
                'classes-create' => true,
                'classes-update' => true,
                'classes-delete' => true,
                'classes-assign-students' => true,
                'classes-performance-view' => true,

                // Tryout System
                'tryouts-access' => true,
                'tryouts-view' => true,
                'tryouts-create' => true,
                'tryouts-update' => true,
                'tryouts-delete' => true,
                'tryouts-publish' => true,
                'tryouts-take' => true,
                'tryouts-review' => true,
                'tryouts-results-view' => true,

                // Question Management
                'questions-access' => true,
                'questions-view' => true,
                'questions-create' => true,
                'questions-update' => true,
                'questions-delete' => true,
                'questions-bulk-import' => true,

                // Answer Analysis
                'answers-analysis-access' => true,
                'answers-analysis-view' => true,
                'answers-analysis-export' => true,
                'answers-analysis-class-comparison' => true,

                // Video Management
                'videos-access' => true,
                'videos-view' => true,
                'videos-create' => true,
                'videos-update' => true,
                'videos-delete' => true,
                'videos-watch' => true,
                'videos-progress-track' => true,

                // PTN Information
                'ptn-info-access' => true,
                'ptn-info-view' => true,
                'ptn-info-create' => true,
                'ptn-info-update' => true,
                'ptn-info-delete' => true,

                // News & Events
                'news-events-access' => true,
                'news-events-view' => true,
                'news-events-create' => true,
                'news-events-update' => true,
                'news-events-delete' => true,
                'news-events-publish' => true,

                // Reports & Analytics
                'reports-access' => true,
                'reports-history-test' => true,
                'reports-score-view' => true,
                'reports-raport-view' => true,
                'reports-export' => true,
                'reports-analytics-view' => true,

                // Recommendations
                'recommendations-access' => true,
                'recommendations-view' => true,
                'recommendations-jurusan-ptn' => true,

                // Premium Features (Admin has access to all)
                'premium-features-access' => true,
                'premium-tryouts-unlimited' => true,
                'premium-videos-full' => true,
                'premium-reports-detailed' => true,
                'premium-recommendations-full' => true,

                // System Administration
                'permissions-access' => true,
                'permissions-create' => true,
                'permissions-update' => true,
                'permissions-delete' => true,
                'roles-access' => true,
                'roles-create' => true,
                'roles-update' => true,
                'roles-delete' => true,
                'system-settings-access' => true,
                'system-monitoring' => true,
                'system-backup' => true,
                'system-maintenance' => true,
            ];
        });
    }

    /**
     * Clear user permissions cache
     */
    public static function clearUserPermissionsCache(int $userId): void
    {
        $cacheKeys = [
            sprintf(self::USER_PERMISSIONS_KEY, $userId),
            sprintf(self::USER_ADMIN_STATUS_KEY, $userId),
        ];

        foreach ($cacheKeys as $key) {
            Cache::forget($key);
        }
    }

    /**
     * Clear all admin permissions cache
     */
    public static function clearAdminPermissionsCache(): void
    {
        Cache::forget(self::ADMIN_ALL_PERMISSIONS_KEY);
    }

    /**
     * Clear role permissions cache
     */
    public static function clearRolePermissionsCache(string $roleName): void
    {
        $cacheKey = sprintf(self::ROLE_PERMISSIONS_KEY, $roleName);
        Cache::forget($cacheKey);
    }

    /**
     * Clear all caches (use sparingly)
     */
    public static function clearAllPermissionCaches(): void
    {
        // Clear admin permissions
        self::clearAdminPermissionsCache();

        // Clear all role permissions
        $roles = ['admin', 'premium', 'guest'];
        foreach ($roles as $role) {
            self::clearRolePermissionsCache($role);
        }

        // Note: User-specific caches are cleared individually when needed
    }

    /**
     * Warm up cache for specific user
     */
    public static function warmUpUserCache(User $user): array
    {
        $permissions = self::getUserPermissions($user);
        $isAdmin = self::isUserAdmin($user);

        if ($isAdmin) {
            $adminPermissions = self::getAdminPermissions();
            $permissions = array_merge($permissions, $adminPermissions);
        }

        return [
            'permissions' => $permissions,
            'admin' => $isAdmin,
        ];
    }
}
