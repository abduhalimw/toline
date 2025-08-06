<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Services\PermissionCacheService;

class ClearPermissionCache extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'permission:cache-clear {--user= : Clear cache for specific user ID} {--all : Clear all permission caches}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Clear permission caches';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        if ($this->option('all')) {
            // Clear all permission caches
            PermissionCacheService::clearAllPermissionCaches();
            $this->info('All permission caches cleared successfully!');
            return;
        }

        if ($userId = $this->option('user')) {
            // Clear cache for specific user
            PermissionCacheService::clearUserPermissionsCache((int) $userId);
            $this->info("Permission cache cleared for user ID: {$userId}");
            return;
        }

        // Default: Clear admin permissions cache
        PermissionCacheService::clearAdminPermissionsCache();
        $this->info('Admin permission cache cleared successfully!');
    }
}
