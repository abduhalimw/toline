<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Tryout;
use App\Models\User;
use Carbon\Carbon;

class SampleTryoutSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Get first user as creator
        $user = User::first();
        if (!$user) {
            $this->command->error('No users found. Please create a user first.');
            return;
        }

        // Sample tryouts data
        $tryouts = [
            [
                'title' => 'Tryout UTBK Saintek 2025',
                'description' => 'Tryout UTBK untuk tes Saintek dengan soal-soal terbaru sesuai kurikulum merdeka',
                'instructions' => 'Bacalah petunjuk dengan seksama sebelum memulai tes. Pastikan koneksi internet stabil.',
                'type' => 'utbk',
                'timer_type' => 'overall',
                'period_start' => Carbon::now()->addDays(1),
                'period_end' => Carbon::now()->addDays(7),
                'status' => 'published',
                'duration_minutes' => 195,
                'passing_score' => 60,
                'max_attempts' => 3,
                'shuffle_questions' => true,
                'show_result_immediately' => true,
                'allow_review' => true,
                'created_by' => $user->id,
                'published_at' => Carbon::now(),
            ],
            [
                'title' => 'Tryout SNBT Soshum',
                'description' => 'Seleksi Nasional Berdasarkan Tes untuk jurusan Sosial Humaniora',
                'instructions' => 'Tes ini mengukur kemampuan penalaran dan pemahaman bacaan.',
                'type' => 'snbt',
                'timer_type' => 'per_subtest',
                'period_start' => Carbon::now()->addDays(3),
                'period_end' => Carbon::now()->addDays(10),
                'status' => 'draft',
                'duration_minutes' => 165,
                'passing_score' => 65,
                'max_attempts' => 2,
                'shuffle_questions' => false,
                'show_result_immediately' => false,
                'allow_review' => false,
                'created_by' => $user->id,
            ],
            [
                'title' => 'Tryout CPNS 2025',
                'description' => 'Persiapan tes CPNS dengan soal TWK, TIU, dan TKP',
                'instructions' => 'Tes terdiri dari 3 subtes: TWK, TIU, dan TKP. Waktu total 100 menit.',
                'type' => 'cpns',
                'timer_type' => 'overall',
                'period_start' => Carbon::now()->subDays(2),
                'period_end' => Carbon::now()->addDays(5),
                'status' => 'active',
                'duration_minutes' => 100,
                'passing_score' => 70,
                'max_attempts' => 1,
                'shuffle_questions' => true,
                'show_result_immediately' => false,
                'allow_review' => true,
                'created_by' => $user->id,
                'published_at' => Carbon::now()->subDays(2),
            ],
            [
                'title' => 'TOEFL Practice Test',
                'description' => 'Complete TOEFL practice test with listening, reading, and structure sections',
                'instructions' => 'This is a timed test. Please ensure you have a quiet environment.',
                'type' => 'toefl',
                'timer_type' => 'per_question',
                'period_start' => Carbon::now()->subDays(10),
                'period_end' => Carbon::now()->subDays(3),
                'status' => 'expired',
                'duration_minutes' => 140,
                'passing_score' => 550,
                'max_attempts' => 2,
                'shuffle_questions' => false,
                'show_result_immediately' => true,
                'allow_review' => true,
                'created_by' => $user->id,
                'published_at' => Carbon::now()->subDays(10),
            ],
            [
                'title' => 'IELTS Mock Test',
                'description' => 'Full IELTS academic test simulation with all four skills',
                'instructions' => 'Complete test includes Listening, Reading, Writing, and Speaking sections.',
                'type' => 'ielts',
                'timer_type' => 'per_subtest',
                'period_start' => Carbon::now()->addDays(14),
                'period_end' => Carbon::now()->addDays(21),
                'status' => 'paused',
                'duration_minutes' => 180,
                'passing_score' => 6.5,
                'max_attempts' => 1,
                'shuffle_questions' => false,
                'show_result_immediately' => false,
                'allow_review' => false,
                'created_by' => $user->id,
            ],
        ];

        foreach ($tryouts as $tryoutData) {
            Tryout::create($tryoutData);
        }

        $this->command->info('Sample tryouts created successfully!');
    }
}
