<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Tryout;
use App\Models\Subtest;

class TryoutSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Get admin user
        $admin = User::where('email', 'admin@toapp.id')->first();
        if (!$admin) {
            $this->command->error('Admin user not found! Please run UserSeeder first.');
            return;
        }

        // Create a sample tryout
        $tryout = Tryout::create([
            'title' => 'UTBK SNBT 2025 - Simulasi 1',
            'description' => 'Simulasi UTBK SNBT 2025 dengan materi terkini dan format sesuai standar resmi.',
            'instructions' => 'Bacalah setiap soal dengan teliti. Pilih jawaban yang paling tepat. Waktu pengerjaan terbatas.',
            'type' => 'utbk',
            'timer_type' => 'per_subtest',
            'period_start' => now(),
            'period_end' => now()->addDays(30),
            'max_attempts' => 3,
            'shuffle_questions' => true,
            'show_result_immediately' => true,
            'allow_review' => true,
            'passing_score' => 60.00,
            'status' => 'published',
            'created_by' => $admin->id,
            'published_at' => now(),
        ]);

        // Create subtests
        $subtests = [
            [
                'name' => 'Tes Potensi Skolastik (TPS)',
                'description' => 'Mengukur kemampuan penalaran umum, kuantitatif, dan pengetahuan umum.',
                'instructions' => 'Kerjakan soal TPS dengan teliti. Perhatikan waktu yang tersedia.',
                'duration_minutes' => 90,
                'order_number' => 1,
                'passing_score' => 60,
                'status' => 'active',
                'shuffle_questions' => true,
                'shuffle_options' => true,
            ],
            [
                'name' => 'Literasi dalam Bahasa Indonesia',
                'description' => 'Mengukur kemampuan memahami, menggunakan, mengevaluasi, merefleksikan berbagai jenis teks.',
                'instructions' => 'Bacalah teks dengan seksama sebelum menjawab pertanyaan.',
                'duration_minutes' => 45,
                'order_number' => 2,
                'passing_score' => 65,
                'status' => 'active',
                'shuffle_questions' => true,
                'shuffle_options' => true,
            ],
            [
                'name' => 'Literasi dalam Bahasa Inggris',
                'description' => 'Mengukur kemampuan memahami, menggunakan, mengevaluasi, merefleksikan berbagai jenis teks dalam bahasa Inggris.',
                'instructions' => 'Read the text carefully before answering the questions.',
                'duration_minutes' => 45,
                'order_number' => 3,
                'passing_score' => 65,
                'status' => 'active',
                'shuffle_questions' => true,
                'shuffle_options' => true,
            ],
            [
                'name' => 'Penalaran Matematika',
                'description' => 'Mengukur kemampuan berpikir menggunakan konsep, prosedur, fakta, dan alat matematika.',
                'instructions' => 'Gunakan logika matematika dan rumus yang tepat untuk menyelesaikan soal.',
                'duration_minutes' => 60,
                'order_number' => 4,
                'passing_score' => 70,
                'status' => 'active',
                'shuffle_questions' => true,
                'shuffle_options' => true,
            ],
        ];

        foreach ($subtests as $subtestData) {
            Subtest::create([
                'tryout_id' => $tryout->id,
                ...$subtestData
            ]);
        }

        $this->command->info('Sample tryout with subtests created successfully!');
    }
}
