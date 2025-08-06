<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;

class PermissionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     * Sesuai dengan dokumentasi TOAPP - Platform Bimbel Online
     */
    public function run(): void
    {
        // Dashboard permissions
        Permission::create(['name' => 'dashboard-access']);

        // User Management permissions
        Permission::create(['name' => 'users-access']);
        Permission::create(['name' => 'users-view']);
        Permission::create(['name' => 'users-create']);
        Permission::create(['name' => 'users-update']);
        Permission::create(['name' => 'users-delete']);
        Permission::create(['name' => 'users-role-change']);
        Permission::create(['name' => 'users-status-change']);

        // Class Management permissions
        Permission::create(['name' => 'classes-access']);
        Permission::create(['name' => 'classes-view']);
        Permission::create(['name' => 'classes-create']);
        Permission::create(['name' => 'classes-update']);
        Permission::create(['name' => 'classes-delete']);
        Permission::create(['name' => 'classes-assign-students']);
        Permission::create(['name' => 'classes-performance-view']);

        // Tryout System permissions
        Permission::create(['name' => 'tryouts-access']);
        Permission::create(['name' => 'tryouts-view']);
        Permission::create(['name' => 'tryouts-create']);
        Permission::create(['name' => 'tryouts-update']);
        Permission::create(['name' => 'tryouts-delete']);
        Permission::create(['name' => 'tryouts-publish']);
        Permission::create(['name' => 'tryouts-take']);
        Permission::create(['name' => 'tryouts-review']);
        Permission::create(['name' => 'tryouts-results-view']);

        // Question Management permissions
        Permission::create(['name' => 'questions-access']);
        Permission::create(['name' => 'questions-view']);
        Permission::create(['name' => 'questions-create']);
        Permission::create(['name' => 'questions-update']);
        Permission::create(['name' => 'questions-delete']);
        Permission::create(['name' => 'questions-bulk-import']);

        // Answer Analysis permissions
        Permission::create(['name' => 'answers-analysis-access']);
        Permission::create(['name' => 'answers-analysis-view']);
        Permission::create(['name' => 'answers-analysis-export']);
        Permission::create(['name' => 'answers-analysis-class-comparison']);

        // Video Management permissions
        Permission::create(['name' => 'videos-access']);
        Permission::create(['name' => 'videos-view']);
        Permission::create(['name' => 'videos-watch']);
        Permission::create(['name' => 'videos-create']);
        Permission::create(['name' => 'videos-update']);
        Permission::create(['name' => 'videos-delete']);
        Permission::create(['name' => 'videos-progress-track']);

        // PTN Information permissions
        Permission::create(['name' => 'ptn-info-access']);
        Permission::create(['name' => 'ptn-info-view']);
        Permission::create(['name' => 'ptn-info-create']);
        Permission::create(['name' => 'ptn-info-update']);
        Permission::create(['name' => 'ptn-info-delete']);

        // News & Events permissions
        Permission::create(['name' => 'news-events-access']);
        Permission::create(['name' => 'news-events-view']);
        Permission::create(['name' => 'news-events-create']);
        Permission::create(['name' => 'news-events-update']);
        Permission::create(['name' => 'news-events-delete']);
        Permission::create(['name' => 'news-events-publish']);

        // Reports & Analytics permissions
        Permission::create(['name' => 'reports-access']);
        Permission::create(['name' => 'reports-history-test']);
        Permission::create(['name' => 'reports-score-view']);
        Permission::create(['name' => 'reports-raport-view']);
        Permission::create(['name' => 'reports-export']);
        Permission::create(['name' => 'reports-analytics-view']);

        // Recommendation System permissions
        Permission::create(['name' => 'recommendations-access']);
        Permission::create(['name' => 'recommendations-view']);
        Permission::create(['name' => 'recommendations-jurusan-ptn']);

        // Premium Features permissions
        Permission::create(['name' => 'premium-features-access']);
        Permission::create(['name' => 'premium-tryouts-unlimited']);
        Permission::create(['name' => 'premium-videos-full']);
        Permission::create(['name' => 'premium-reports-detailed']);
        Permission::create(['name' => 'premium-recommendations-full']);

        // Guest Limitations permissions
        Permission::create(['name' => 'guest-tryouts-limited']);
        Permission::create(['name' => 'guest-videos-preview']);
        Permission::create(['name' => 'guest-reports-basic']);

        // System Administration permissions
        Permission::create(['name' => 'system-settings-access']);
        Permission::create(['name' => 'system-monitoring']);
        Permission::create(['name' => 'system-backup']);
        Permission::create(['name' => 'system-maintenance']);

        // Role Management permissions (Admin only)
        Permission::create(['name' => 'roles-access']);
        Permission::create(['name' => 'roles-create']);
        Permission::create(['name' => 'roles-update']);
        Permission::create(['name' => 'roles-delete']);

        // Permission Management permissions (Admin only)
        Permission::create(['name' => 'permissions-access']);
        Permission::create(['name' => 'permissions-create']);
        Permission::create(['name' => 'permissions-update']);
        Permission::create(['name' => 'permissions-delete']);

        // Subject Management permissions
        Permission::create(['name' => 'subjects-access']);
        Permission::create(['name' => 'subjects-view']);
        Permission::create(['name' => 'subjects-create']);
        Permission::create(['name' => 'subjects-update']);
        Permission::create(['name' => 'subjects-delete']);

        // Subtest Management permissions
        Permission::create(['name' => 'subtests-access']);
        Permission::create(['name' => 'subtests-view']);
        Permission::create(['name' => 'subtests-create']);
        Permission::create(['name' => 'subtests-update']);
        Permission::create(['name' => 'subtests-delete']);
        Permission::create(['name' => 'subtests-add-existing']);

      
    }
}
