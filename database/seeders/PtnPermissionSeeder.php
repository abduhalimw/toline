<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class PtnPermissionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Create PTN permissions
        $permissions = [
            'ptns-access' => 'Akses Manajemen PTN',
            'ptns-view' => 'Lihat PTN',
            'ptns-create' => 'Buat PTN Baru',
            'ptns-update' => 'Edit PTN',
            'ptns-delete' => 'Hapus PTN',
        ];

        foreach ($permissions as $name => $description) {
            Permission::create([
                'name' => $name,
                'guard_name' => 'web',
            ]);
        }

        // Assign permissions to admin role
        $adminRole = Role::where('name', 'admin')->first();
        if ($adminRole) {
            $adminRole->givePermissionTo(array_keys($permissions));
        }

        $this->command->info('PTN permissions created and assigned to admin role successfully!');
    }
}
