<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;

class RoleSeeder extends Seeder
{
    /**
     * Run the database seeds.
     * Create roles for TOAPP system
     */
    public function run(): void
    {
        // Create roles dengan firstOrCreate untuk avoid duplicate
        $adminRole = Role::firstOrCreate(['name' => 'admin']);
        $premiumRole = Role::firstOrCreate(['name' => 'premium']);
        $guestRole = Role::firstOrCreate(['name' => 'guest']);

        // Admin gets all permissions
        if (Permission::count() > 0) {
            $adminRole->syncPermissions(Permission::all());
        }

        // Premium role permissions
        $premiumPermissions = [
            'dashboard-access',
            'tryouts-access',
            'tryouts-view',
            'tryouts-take',
            'tryouts-review',
            'tryouts-results-view',
            'questions-access',
            'questions-view',
            'reports-access',
            'reports-history-test',
            'reports-score-view',
            'reports-raport-view',
            'reports-export',
            'videos-access',
            'videos-view',
            'videos-watch',
            'videos-progress-track',
            'ptn-info-access',
            'ptn-info-view',
            'news-events-access',
            'news-events-view',
            'recommendations-access',
            'recommendations-view',
            'recommendations-jurusan-ptn',
            'premium-features-access',
            'premium-tryouts-unlimited',
            'premium-videos-full',
            'premium-reports-detailed',
            'premium-recommendations-full',
        ];

        $validPremiumPermissions = [];
        foreach ($premiumPermissions as $permission) {
            if (Permission::where('name', $permission)->exists()) {
                $validPremiumPermissions[] = $permission;
            }
        }
        $premiumRole->syncPermissions($validPremiumPermissions);

        // Guest role permissions (limited access)
        $guestPermissions = [
            'dashboard-access',
            'guest-tryouts-limited',
            'guest-videos-preview',
            'guest-reports-basic',
            'ptn-info-access',
            'ptn-info-view',
            'news-events-access',
            'news-events-view',
            'videos-access',
            'videos-view',
            'questions-access',
            'questions-view',
            'reports-access',
            'reports-history-test',
            'reports-score-view',
        ];

        $validGuestPermissions = [];
        foreach ($guestPermissions as $permission) {
            if (Permission::where('name', $permission)->exists()) {
                $validGuestPermissions[] = $permission;
            }
        }
        $guestRole->syncPermissions($validGuestPermissions);

        $this->command->info('Roles seeded successfully!');
        $this->command->info('Admin role: ' . $adminRole->permissions->count() . ' permissions');
        $this->command->info('Premium role: ' . $premiumRole->permissions->count() . ' permissions');
        $this->command->info('Guest role: ' . $guestRole->permissions->count() . ' permissions');
    }
}
