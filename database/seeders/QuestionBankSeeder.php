<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\QuestionBank;
use App\Models\Subject;
use App\Models\User;

class QuestionBankSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Get admin user
        $adminUser = User::where('email', 'admin@toapp.id')->first();
        if (!$adminUser) {
            $this->command->error('Admin user not found! Please run UserSeeder first.');
            return;
        }

        // Get subjects
        $subjects = Subject::all();
        if ($subjects->isEmpty()) {
            $this->command->error('No subjects found! Please run SubjectSeeder first.');
            return;
        }

        $questionBanks = [
            // Matematika Banks
            [
                'name' => 'Bank Soal Matematika Dasar',
                'code' => 'MAT_DASAR',
                'description' => 'Kumpulan soal matematika dasar untuk persiapan UTBK',
                'subject_name' => 'Matematika',
                'difficulty_level' => 'easy',
                'question_type' => 'multiple_choice',
                'status' => 'active',
                'time_limit' => 90,
                'is_public' => true,
            ],
            [
                'name' => 'Bank Soal Matematika Lanjutan',
                'code' => 'MAT_LANJUT',
                'description' => 'Kumpulan soal matematika tingkat lanjutan untuk UTBK',
                'subject_name' => 'Matematika',
                'difficulty_level' => 'hard',
                'question_type' => 'multiple_choice',
                'status' => 'active',
                'time_limit' => 120,
                'is_public' => true,
            ],

            // Fisika Banks
            [
                'name' => 'Bank Soal Fisika Mekanika',
                'code' => 'FIS_MEKANIKA',
                'description' => 'Soal-soal fisika mekanika untuk persiapan UTBK Saintek',
                'subject_name' => 'Fisika',
                'difficulty_level' => 'medium',
                'question_type' => 'multiple_choice',
                'status' => 'active',
                'time_limit' => 100,
                'is_public' => true,
            ],
            [
                'name' => 'Bank Soal Fisika Termodinamika',
                'code' => 'FIS_TERMO',
                'description' => 'Soal-soal fisika termodinamika dan kalor',
                'subject_name' => 'Fisika',
                'difficulty_level' => 'medium',
                'question_type' => 'multiple_choice',
                'status' => 'draft',
                'time_limit' => 90,
                'is_public' => false,
            ],

            // Kimia Banks
            [
                'name' => 'Bank Soal Kimia Organik',
                'code' => 'KIM_ORGANIK',
                'description' => 'Kumpulan soal kimia organik untuk UTBK',
                'subject_name' => 'Kimia',
                'difficulty_level' => 'hard',
                'question_type' => 'multiple_choice',
                'status' => 'active',
                'time_limit' => 110,
                'is_public' => true,
            ],

            // Biologi Banks
            [
                'name' => 'Bank Soal Biologi Sel',
                'code' => 'BIO_SEL',
                'description' => 'Soal-soal biologi tentang struktur dan fungsi sel',
                'subject_name' => 'Biologi',
                'difficulty_level' => 'medium',
                'question_type' => 'multiple_choice',
                'status' => 'active',
                'time_limit' => 90,
                'is_public' => true,
            ],

            // Bahasa Indonesia Banks
            [
                'name' => 'Bank Soal Literasi Bahasa Indonesia',
                'code' => 'BIND_LITERASI',
                'description' => 'Soal literasi bahasa Indonesia untuk SNBT',
                'subject_name' => 'Bahasa Indonesia',
                'difficulty_level' => 'medium',
                'question_type' => 'multiple_choice',
                'status' => 'active',
                'time_limit' => 80,
                'is_public' => true,
            ],

            // Bahasa Inggris Banks
            [
                'name' => 'Bank Soal Reading Comprehension',
                'code' => 'BING_READING',
                'description' => 'Soal reading comprehension bahasa Inggris',
                'subject_name' => 'Bahasa Inggris',
                'difficulty_level' => 'medium',
                'question_type' => 'multiple_choice',
                'status' => 'active',
                'time_limit' => 90,
                'is_public' => true,
            ],

            // Sejarah Banks
            [
                'name' => 'Bank Soal Sejarah Indonesia',
                'code' => 'SEJ_INDONESIA',
                'description' => 'Soal sejarah Indonesia untuk UTBK Soshum',
                'subject_name' => 'Sejarah',
                'difficulty_level' => 'medium',
                'question_type' => 'multiple_choice',
                'status' => 'active',
                'time_limit' => 85,
                'is_public' => true,
            ],

            // Penalaran Matematika Banks
            [
                'name' => 'Bank Soal Penalaran Matematika',
                'code' => 'PENAL_MAT',
                'description' => 'Soal penalaran matematika untuk SNBT',
                'subject_name' => 'Penalaran Matematika',
                'difficulty_level' => 'mixed',
                'question_type' => 'multiple_choice',
                'status' => 'active',
                'time_limit' => 100,
                'is_public' => true,
            ],

            // Mixed Banks
            [
                'name' => 'Bank Soal Campuran UTBK 2024',
                'code' => 'MIXED_UTBK24',
                'description' => 'Campuran soal berbagai mata pelajaran UTBK 2024',
                'subject_name' => 'Matematika', // Default subject
                'difficulty_level' => 'mixed',
                'question_type' => 'mixed',
                'status' => 'draft',
                'time_limit' => 150,
                'is_public' => false,
            ],
        ];

        foreach ($questionBanks as $bankData) {
            // Find subject by name
            $subject = $subjects->where('name', $bankData['subject_name'])->first();
            if (!$subject) {
                $this->command->warn("Subject '{$bankData['subject_name']}' not found, skipping bank '{$bankData['name']}'");
                continue;
            }

            QuestionBank::updateOrCreate(
                ['code' => $bankData['code']], // Check by code
                [
                    'name' => $bankData['name'],
                    'description' => $bankData['description'],
                    'subject_id' => $subject->id,
                    'difficulty_level' => $bankData['difficulty_level'],
                    'question_type' => $bankData['question_type'],
                    'status' => $bankData['status'],
                    'total_questions' => 0, // Will be updated when questions are added
                    'time_limit' => $bankData['time_limit'],
                    'is_public' => $bankData['is_public'],
                    'created_by' => $adminUser->id,
                ]
            );
        }

        $this->command->info('Question Bank sample data created successfully!');
    }
}
