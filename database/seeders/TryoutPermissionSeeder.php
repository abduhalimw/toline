<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class TryoutPermissionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Tryout permissions
        $permissions = [
            // Tryout Management
            'tryouts-access',
            'tryouts-create',
            'tryouts-read',
            'tryouts-update',
            'tryouts-delete',
            'tryouts-export',
            'tryouts-publish',
            'tryouts-manage-participants',

            // Subtest Management
            'subtests-create',
            'subtests-update',
            'subtests-delete',

            // Question Management
            'questions-create',
            'questions-update',
            'questions-delete',

            // Tryout Session
            'tryout-sessions-access',
            'tryout-sessions-start',
            'tryout-sessions-complete',
            'tryout-sessions-review',

            // Results & Reports
            'tryout-results-view',
            'tryout-results-export',
            'tryout-results-analysis',
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate(['name' => $permission]);
        }

        // Assign permissions to roles
        $adminRole = Role::firstOrCreate(['name' => 'admin']);
        $teacherRole = Role::firstOrCreate(['name' => 'teacher']);
        $studentRole = Role::firstOrCreate(['name' => 'student']);

        // Admin gets all permissions
        $adminRole->givePermissionTo($permissions);

        // Teacher gets limited permissions
        $teacherPermissions = [
            'tryouts-access',
            'tryouts-create',
            'tryouts-read',
            'tryouts-update',
            'tryouts-export',
            'tryouts-publish',
            'tryouts-manage-participants',
            'subtests-create',
            'subtests-update',
            'questions-create',
            'questions-update',
            'tryout-sessions-access',
            'tryout-results-view',
            'tryout-results-export',
            'tryout-results-analysis',
        ];

        $teacherRole->givePermissionTo($teacherPermissions);

        // Student gets basic permissions
        $studentPermissions = [
            'tryout-sessions-access',
            'tryout-sessions-start',
            'tryout-sessions-complete',
            'tryout-sessions-review',
            'tryout-results-view',
        ];

        $studentRole->givePermissionTo($studentPermissions);

        $this->command->info('Tryout permissions created and assigned successfully!');
    }
}
