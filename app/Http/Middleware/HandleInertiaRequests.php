<?php

namespace App\Http\Middleware;

use Illuminate\Foundation\Inspiring;
use Illuminate\Http\Request;
use Inertia\Middleware;
use Tighten\Ziggy\Ziggy;
use App\Services\PermissionCacheService;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        [$message, $author] = str(Inspiring::quotes()->random())->explode('-');

        $user = $request->user();
        $permissions = [];
        $isAdmin = false;

        if ($user) {
            // Gunakan service untuk mendapatkan cached permissions
            $cachedData = PermissionCacheService::warmUpUserCache($user);
            $permissions = $cachedData['permissions'];
            $isAdmin = $cachedData['admin'];
        }

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'quote' => ['message' => trim($message), 'author' => trim($author)],
            'auth' => [
                'user' => $user,
                'permissions' => $permissions,
                'admin' => $isAdmin,
            ],
            'ziggy' => fn (): array => [
                ...(new Ziggy)->toArray(),
                'location' => $request->url(),
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }

    /**
     * Clear user permissions cache
     * @deprecated Use PermissionCacheService::clearUserPermissionsCache() instead
     */
    public static function clearUserPermissionsCache($userId)
    {
        PermissionCacheService::clearUserPermissionsCache($userId);
    }

    /**
     * Clear all admin permissions cache
     * @deprecated Use PermissionCacheService::clearAdminPermissionsCache() instead
     */
    public static function clearAdminPermissionsCache()
    {
        PermissionCacheService::clearAdminPermissionsCache();
    }
}
