<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Classes;
use App\Models\User;

class ClassSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Get first admin user
        $admin = User::whereHas('roles', function ($query) {
            $query->where('name', 'admin');
        })->first();

        if (!$admin) {
            $this->command->warn('No admin user found. Skipping class seeding.');
            return;
        }

        // Create sample classes
        $classes = [
            [
                'name' => 'Kelas 12 IPA 1',
                'code' => 'CLS-12IPA1',
                'description' => 'Kelas persiapan UTBK untuk siswa IPA tingkat 12. Fokus pada mata pelajaran Matematika, Fisika, Kimia, dan Biologi.',
                'max_students' => 30,
                'status' => 'active',
                'created_by' => $admin->id,
            ],
            [
                'name' => 'Kelas 12 IPS 1',
                'code' => 'CLS-12IPS1',
                'description' => 'Kelas persiapan UTBK untuk siswa IPS tingkat 12. Fokus pada mata pelajaran Ekonomi, Geografi, Sosiologi, dan Sejarah.',
                'max_students' => 25,
                'status' => 'active',
                'created_by' => $admin->id,
            ],
            [
                'name' => 'Intensif UTBK 2025',
                'code' => 'CLS-UTBK25',
                'description' => 'Program intensif persiapan UTBK 2025. Mencakup semua mata pelajaran dengan drill soal dan pembahasan lengkap.',
                'max_students' => 50,
                'status' => 'active',
                'created_by' => $admin->id,
            ],
            [
                'name' => 'Kelas Alumni',
                'code' => 'CLS-ALUMNI',
                'description' => 'Kelas khusus untuk alumni yang ingin mengulang UTBK atau melanjutkan belajar.',
                'max_students' => 20,
                'status' => 'inactive',
                'created_by' => $admin->id,
            ],
            [
                'name' => 'Try Out Berkala',
                'code' => 'CLS-TRYOUT',
                'description' => 'Kelas khusus untuk mengikuti try out berkala dan pembahasan soal-soal UTBK terbaru.',
                'max_students' => 100,
                'status' => 'active',
                'created_by' => $admin->id,
            ],
        ];

        foreach ($classes as $classData) {
            Classes::create($classData);
        }

        $this->command->info('Sample classes created successfully!');
    }
}
