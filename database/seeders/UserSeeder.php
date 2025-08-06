<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     * Create sample users for TOAPP testing
     */
    public function run(): void
    {
        // Create Admin User
        $admin = User::create([
            'name' => 'TOAPP Administrator',
            'email' => 'admin@toapp.id',
            'password' => Hash::make('password123'),
            'status' => 'active',
            'email_verified_at' => now(),
            'login_count' => 10,
            'last_login_at' => now()->subDays(1),
        ]);
        $admin->assignRole('admin');

        // Create Premium Users
        $premiumUser1 = User::create([
            'name' => 'Budi Santoso',
            'email' => 'budi.premium@gmail.com',
            'password' => Hash::make('password123'),
            'status' => 'active',
            'premium_until' => now()->addMonths(6),
            'email_verified_at' => now(),
            'login_count' => 25,
            'last_login_at' => now()->subHours(2),
        ]);
        $premiumUser1->assignRole('premium');

        $premiumUser2 = User::create([
            'name' => 'Sari Dewi',
            'email' => 'sari.premium@gmail.com',
            'password' => Hash::make('password123'),
            'status' => 'active',
            'premium_until' => now()->addYear(),
            'email_verified_at' => now(),
            'login_count' => 42,
            'last_login_at' => now()->subHours(6),
        ]);
        $premiumUser2->assignRole('premium');

        // Premium user dengan expired subscription
        $premiumExpired = User::create([
            'name' => 'Ahmad Fadli',
            'email' => 'ahmad.expired@gmail.com',
            'password' => Hash::make('password123'),
            'status' => 'active',
            'premium_until' => now()->subDays(30), // Expired 30 days ago
            'email_verified_at' => now(),
            'login_count' => 15,
            'last_login_at' => now()->subDays(5),
        ]);
        $premiumExpired->assignRole('premium');

        // Create Guest Users
        $guestUser1 = User::create([
            'name' => 'Rina Pratiwi',
            'email' => 'rina.guest@gmail.com',
            'password' => Hash::make('password123'),
            'status' => 'active',
            'email_verified_at' => now(),
            'login_count' => 8,
            'last_login_at' => now()->subDays(3),
        ]);
        $guestUser1->assignRole('guest');

        $guestUser2 = User::create([
            'name' => 'Dedi Kurniawan',
            'email' => 'dedi.guest@gmail.com',
            'password' => Hash::make('password123'),
            'status' => 'active',
            'email_verified_at' => now(),
            'login_count' => 3,
            'last_login_at' => now()->subWeek(),
        ]);
        $guestUser2->assignRole('guest');

        // Create Inactive User
        $inactiveUser = User::create([
            'name' => 'Toni Setiawan',
            'email' => 'toni.inactive@gmail.com',
            'password' => Hash::make('password123'),
            'status' => 'inactive',
            'email_verified_at' => now(),
            'login_count' => 1,
            'last_login_at' => now()->subMonths(2),
        ]);
        $inactiveUser->assignRole('guest');

        // Create Suspended User
        $suspendedUser = User::create([
            'name' => 'Maya Sari',
            'email' => 'maya.suspended@gmail.com',
            'password' => Hash::make('password123'),
            'status' => 'suspended',
            'email_verified_at' => now(),
            'login_count' => 20,
            'last_login_at' => now()->subDays(10),
        ]);
        $suspendedUser->assignRole('guest');

        // Create bulk guest users for testing pagination
        for ($i = 1; $i <= 20; $i++) {
            $user = User::create([
                'name' => "Test User {$i}",
                'email' => "testuser{$i}@gmail.com",
                'password' => Hash::make('password123'),
                'status' => $i % 3 == 0 ? 'inactive' : 'active',
                'email_verified_at' => now(),
                'login_count' => rand(1, 50),
                'last_login_at' => now()->subDays(rand(1, 30)),
            ]);

            // Assign random role (mostly guest, some premium)
            $role = $i % 5 == 0 ? 'premium' : 'guest';
            $user->assignRole($role);

            // Add premium_until for premium users
            if ($role === 'premium') {
                $user->update([
                    'premium_until' => now()->addMonths(rand(1, 12))
                ]);
            }
        }

        $this->command->info('Sample users created successfully!');
        $this->command->info('Admin: admin@toapp.id / password123');
        $this->command->info('Premium: budi.premium@gmail.com / password123');
        $this->command->info('Guest: rina.guest@gmail.com / password123');
    }
}
