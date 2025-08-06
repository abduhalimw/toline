<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\QuestionBank;
use App\Models\Question;
use App\Models\QuestionOption;

class SampleQuestionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Get question banks to populate with sample questions
        $questionBanks = [
            'MAT_DASAR' => [
                'name' => 'Bank Soal Matematika Dasar',
                'questions' => [
                    [
                        'type' => 'multiple_choice',
                        'question_text' => 'Jika 2x + 3 = 11, maka nilai x adalah...',
                        'explanation' => '2x + 3 = 11, maka 2x = 11 - 3 = 8, sehingga x = 8/2 = 4',
                        'points' => 2,
                        'time_limit_minutes' => 2,
                        'options' => [
                            ['option_label' => 'A', 'option_text' => '2', 'is_correct' => false],
                            ['option_label' => 'B', 'option_text' => '3', 'is_correct' => false],
                            ['option_label' => 'C', 'option_text' => '4', 'is_correct' => true],
                            ['option_label' => 'D', 'option_text' => '5', 'is_correct' => false],
                        ]
                    ],
                    [
                        'type' => 'multiple_choice',
                        'question_text' => 'Dalam sebuah barisan aritmatika, suku pertama adalah 3 dan beda adalah 4. Suku ke-5 adalah...',
                        'explanation' => 'Rumus suku ke-n barisan aritmatika: Un = a + (n-1)b. U5 = 3 + (5-1)4 = 3 + 16 = 19',
                        'points' => 3,
                        'time_limit_minutes' => 4,
                        'options' => [
                            ['option_label' => 'A', 'option_text' => '15', 'is_correct' => false],
                            ['option_label' => 'B', 'option_text' => '17', 'is_correct' => false],
                            ['option_label' => 'C', 'option_text' => '19', 'is_correct' => true],
                            ['option_label' => 'D', 'option_text' => '21', 'is_correct' => false],
                        ]
                    ],
                    [
                        'type' => 'checkbox',
                        'question_text' => 'Manakah dari berikut ini yang termasuk bilangan prima? (Pilih semua yang benar)',
                        'explanation' => 'Bilangan prima adalah bilangan yang hanya habis dibagi 1 dan dirinya sendiri. 2, 3, 5, dan 7 adalah bilangan prima.',
                        'points' => 4,
                        'time_limit_minutes' => 3,
                        'options' => [
                            ['option_label' => 'A', 'option_text' => '2', 'is_correct' => true],
                            ['option_label' => 'B', 'option_text' => '3', 'is_correct' => true],
                            ['option_label' => 'C', 'option_text' => '4', 'is_correct' => false],
                            ['option_label' => 'D', 'option_text' => '5', 'is_correct' => true],
                            ['option_label' => 'E', 'option_text' => '6', 'is_correct' => false],
                        ]
                    ],
                ]
            ],
            'MAT_LANJUT' => [
                'name' => 'Bank Soal Matematika Lanjutan',
                'questions' => [
                    [
                        'type' => 'multiple_choice',
                        'question_text' => 'Jika log 2 = 0,301 dan log 3 = 0,477, maka log 6 = ...',
                        'explanation' => 'log 6 = log (2 × 3) = log 2 + log 3 = 0,301 + 0,477 = 0,778',
                        'points' => 5,
                        'time_limit_minutes' => 5,
                        'options' => [
                            ['option_label' => 'A', 'option_text' => '0,176', 'is_correct' => false],
                            ['option_label' => 'B', 'option_text' => '0,778', 'is_correct' => true],
                            ['option_label' => 'C', 'option_text' => '1,143', 'is_correct' => false],
                            ['option_label' => 'D', 'option_text' => '1,806', 'is_correct' => false],
                        ]
                    ],
                    [
                        'type' => 'multiple_choice',
                        'question_text' => 'Turunan dari fungsi f(x) = 3x² + 2x - 5 adalah...',
                        'explanation' => 'f\'(x) = d/dx(3x²) + d/dx(2x) - d/dx(5) = 6x + 2 - 0 = 6x + 2',
                        'points' => 4,
                        'time_limit_minutes' => 3,
                        'options' => [
                            ['option_label' => 'A', 'option_text' => '6x + 2', 'is_correct' => true],
                            ['option_label' => 'B', 'option_text' => '3x + 2', 'is_correct' => false],
                            ['option_label' => 'C', 'option_text' => '6x - 5', 'is_correct' => false],
                            ['option_label' => 'D', 'option_text' => '6x² + 2x', 'is_correct' => false],
                        ]
                    ],
                ]
            ],
            'BIND_LITERASI' => [
                'name' => 'Bank Soal Literasi Bahasa Indonesia',
                'questions' => [
                    [
                        'type' => 'multiple_choice',
                        'question_text' => 'Manakah dari berikut ini yang merupakan sinonim dari kata "rajin"?',
                        'explanation' => 'Rajin memiliki arti giat dalam bekerja atau belajar. Sinonimnya adalah tekun.',
                        'points' => 2,
                        'time_limit_minutes' => 1,
                        'options' => [
                            ['option_label' => 'A', 'option_text' => 'Malas', 'is_correct' => false],
                            ['option_label' => 'B', 'option_text' => 'Tekun', 'is_correct' => true],
                            ['option_label' => 'C', 'option_text' => 'Cepat', 'is_correct' => false],
                            ['option_label' => 'D', 'option_text' => 'Lambat', 'is_correct' => false],
                        ]
                    ],
                    [
                        'type' => 'checkbox',
                        'question_text' => 'Manakah dari berikut ini yang termasuk jenis-jenis kalimat berdasarkan fungsinya? (Pilih semua yang benar)',
                        'explanation' => 'Berdasarkan fungsinya, kalimat dibagi menjadi: kalimat berita (deklaratif), kalimat tanya (interogatif), kalimat perintah (imperatif), dan kalimat seru (ekslamatif).',
                        'points' => 3,
                        'time_limit_minutes' => 2,
                        'options' => [
                            ['option_label' => 'A', 'option_text' => 'Kalimat berita', 'is_correct' => true],
                            ['option_label' => 'B', 'option_text' => 'Kalimat tanya', 'is_correct' => true],
                            ['option_label' => 'C', 'option_text' => 'Kalimat perintah', 'is_correct' => true],
                            ['option_label' => 'D', 'option_text' => 'Kalimat majemuk', 'is_correct' => false],
                            ['option_label' => 'E', 'option_text' => 'Kalimat seru', 'is_correct' => true],
                        ]
                    ],
                ]
            ],
            'FIS_MEKANIKA' => [
                'name' => 'Bank Soal Fisika Mekanika',
                'questions' => [
                    [
                        'type' => 'multiple_choice',
                        'question_text' => 'Sebuah benda bergerak dengan kecepatan awal 10 m/s dan percepatan 2 m/s². Kecepatan benda setelah 5 detik adalah...',
                        'explanation' => 'Menggunakan rumus v = v₀ + at, dimana v₀ = 10 m/s, a = 2 m/s², t = 5 s. Maka v = 10 + (2)(5) = 10 + 10 = 20 m/s',
                        'points' => 3,
                        'time_limit_minutes' => 3,
                        'options' => [
                            ['option_label' => 'A', 'option_text' => '15 m/s', 'is_correct' => false],
                            ['option_label' => 'B', 'option_text' => '20 m/s', 'is_correct' => true],
                            ['option_label' => 'C', 'option_text' => '25 m/s', 'is_correct' => false],
                            ['option_label' => 'D', 'option_text' => '30 m/s', 'is_correct' => false],
                        ]
                    ],
                    [
                        'type' => 'multiple_choice',
                        'question_text' => 'Gaya gravitasi antara dua benda akan menjadi 4 kali lipat jika...',
                        'explanation' => 'Berdasarkan hukum gravitasi Newton F = G(m₁m₂)/r², gaya berbanding terbalik dengan kuadrat jarak. Jika jarak menjadi setengah, gaya menjadi 4 kali lipat.',
                        'points' => 4,
                        'time_limit_minutes' => 4,
                        'options' => [
                            ['option_label' => 'A', 'option_text' => 'Jarak diperbesar 2 kali', 'is_correct' => false],
                            ['option_label' => 'B', 'option_text' => 'Jarak diperkecil 2 kali', 'is_correct' => true],
                            ['option_label' => 'C', 'option_text' => 'Massa diperbesar 2 kali', 'is_correct' => false],
                            ['option_label' => 'D', 'option_text' => 'Massa diperkecil 2 kali', 'is_correct' => false],
                        ]
                    ],
                ]
            ],
        ];

        foreach ($questionBanks as $bankCode => $bankData) {
            // Find the question bank by code
            $questionBank = QuestionBank::where('code', $bankCode)->first();

            if (!$questionBank) {
                $this->command->warn("Question Bank dengan code '{$bankCode}' tidak ditemukan. Jalankan QuestionBankSeeder terlebih dahulu.");
                continue;
            }

            // Check if questions already exist for this bank
            if ($questionBank->questions()->count() > 0) {
                $this->command->info("Question Bank '{$bankData['name']}' sudah memiliki soal, melewati...");
                continue;
            }

            $orderNumber = 1;
            foreach ($bankData['questions'] as $questionData) {
                $options = $questionData['options'];
                unset($questionData['options']);

                // Create the question
                $question = Question::create([
                    'question_bank_id' => $questionBank->id,
                    'order_number' => $orderNumber,
                    'status' => 'active',
                    ...$questionData
                ]);

                // Create options
                foreach ($options as $index => $option) {
                    QuestionOption::create([
                        'question_id' => $question->id,
                        'option_label' => $option['option_label'],
                        'option_text' => $option['option_text'],
                        'is_correct' => $option['is_correct'],
                        'order_number' => $index + 1,
                    ]);
                }

                $orderNumber++;
            }

            $this->command->info("Berhasil membuat " . count($bankData['questions']) . " soal untuk '{$bankData['name']}'");
        }

        $this->command->info('Sample questions berhasil dibuat untuk semua question banks!');
    }
}
