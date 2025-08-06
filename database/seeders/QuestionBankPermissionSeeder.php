<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class QuestionBankPermissionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Define question bank permissions
        $permissions = [
            'question-banks-access' => 'Akses halaman manajemen bank soal',
            'question-banks-view' => 'Melihat detail bank soal',
            'question-banks-create' => 'Membuat bank soal baru',
            'question-banks-update' => 'Mengubah data bank soal',
            'question-banks-delete' => 'Menghapus bank soal',
        ];

        // Create permissions
        foreach ($permissions as $permission => $description) {
            Permission::updateOrCreate(
                ['name' => $permission],
                ['guard_name' => 'web']
            );
        }

        // Assign permissions to admin role
        $adminRole = Role::where('name', 'admin')->first();
        if ($adminRole) {
            $adminRole->givePermissionTo(array_keys($permissions));
        }

        $this->command->info('Question Bank permissions created successfully!');
    }
}
