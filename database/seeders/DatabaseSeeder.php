<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Laravolt\Indonesia\Seeds\CitiesSeeder;
use Laravolt\Indonesia\Seeds\VillagesSeeder;
use Laravolt\Indonesia\Seeds\DistrictsSeeder;
use Laravolt\Indonesia\Seeds\ProvincesSeeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     * Sesuai dengan dokumentasi TOAPP - Platform Bimbel Online
     */
    public function run(): void
    {
        $this->command->info('🚀 Starting TOAPP Database Seeding...');

        // Jalankan seeder dalam urutan yang benar
        $this->call([
            // 1. Core Permissions & Roles
            PermissionSeeder::class,
            RoleSeeder::class,

            // 2. Users
            UserSeeder::class,

            // 3. Subjects & Question Banks
            SubjectSeeder::class,
            SubjectPermissionSeeder::class,
            QuestionBankSeeder::class,
            QuestionBankPermissionSeeder::class,

            // 4. Tryouts & Questions
            TryoutSeeder::class,
            TryoutPermissionSeeder::class,
            SampleTryoutSeeder::class,
            SampleQuestionSeeder::class,

            // 5. Videos
            VideoSeeder::class,

            // 6. PTNs
            PtnSeeder::class,
            PtnPermissionSeeder::class,

            // 7. News & Events
            NewsEventSeeder::class,

            // 8. Classes
            ClassSeeder::class,

            // 9. Additional Data
            ToappDataSeeder::class,
            ProvincesSeeder::class,
            CitiesSeeder::class,
            DistrictsSeeder::class,
            VillagesSeeder::class,
        ]);

        $this->command->info('✅ TOAPP Database seeding completed successfully!');
        $this->command->info('');
        $this->command->info('📋 Default Accounts Created:');
        $this->command->info('   🔧 Admin: admin@toapp.id / password123');
        $this->command->info('   💎 Premium Demo: premium@toapp.id / password123');
        $this->command->info('   👤 Guest Demo: guest@toapp.id / password123');
        $this->command->info('');
        $this->command->info('🎯 Ready to use TOAPP Platform!');
    }
}
