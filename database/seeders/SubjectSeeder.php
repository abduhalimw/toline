<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Subject;
use App\Models\User;

class SubjectSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Get admin user to assign as creator
        $adminUser = User::where('email', 'admin@toonline.com')->first();
        if (!$adminUser) {
            $adminUser = User::first(); // Fallback to first user
        }

        $subjects = [
            // UTBK Subjects
            [
                'name' => 'Matematika',
                'code' => 'MAT',
                'description' => 'Mata pelajaran Matematika untuk UTBK dan SNBT',
                'status' => 'active',
                'created_by' => $adminUser->id,
            ],
            [
                'name' => 'Bahasa Indonesia',
                'code' => 'BIN',
                'description' => 'Mata pelajaran Bahasa Indonesia untuk UTBK dan SNBT',
                'status' => 'active',
                'created_by' => $adminUser->id,
            ],
            [
                'name' => 'Bahasa Inggris',
                'code' => 'ENG',
                'description' => 'Mata pelajaran Bahasa Inggris untuk UTBK dan SNBT',
                'status' => 'active',
                'created_by' => $adminUser->id,
            ],

            // Saintek Subjects
            [
                'name' => 'Fisika',
                'code' => 'FIS',
                'description' => 'Mata pelajaran Fisika untuk jurusan Saintek',
                'status' => 'active',
                'created_by' => $adminUser->id,
            ],
            [
                'name' => 'Kimia',
                'code' => 'KIM',
                'description' => 'Mata pelajaran Kimia untuk jurusan Saintek',
                'status' => 'active',
                'created_by' => $adminUser->id,
            ],
            [
                'name' => 'Biologi',
                'code' => 'BIO',
                'description' => 'Mata pelajaran Biologi untuk jurusan Saintek',
                'status' => 'active',
                'created_by' => $adminUser->id,
            ],

            // Soshum Subjects
            [
                'name' => 'Sejarah',
                'code' => 'SEJ',
                'description' => 'Mata pelajaran Sejarah untuk jurusan Soshum',
                'status' => 'active',
                'created_by' => $adminUser->id,
            ],
            [
                'name' => 'Geografi',
                'code' => 'GEO',
                'description' => 'Mata pelajaran Geografi untuk jurusan Soshum',
                'status' => 'active',
                'created_by' => $adminUser->id,
            ],
            [
                'name' => 'Sosiologi',
                'code' => 'SOS',
                'description' => 'Mata pelajaran Sosiologi untuk jurusan Soshum',
                'status' => 'active',
                'created_by' => $adminUser->id,
            ],
            [
                'name' => 'Ekonomi',
                'code' => 'EKO',
                'description' => 'Mata pelajaran Ekonomi untuk jurusan Soshum',
                'status' => 'active',
                'created_by' => $adminUser->id,
            ],

            // SNBT Specific
            [
                'name' => 'Penalaran Matematika',
                'code' => 'PM',
                'description' => 'Penalaran Matematika khusus untuk SNBT',
                'status' => 'active',
                'created_by' => $adminUser->id,
            ],
            [
                'name' => 'Literasi Bahasa Indonesia',
                'code' => 'LBI',
                'description' => 'Literasi Bahasa Indonesia khusus untuk SNBT',
                'status' => 'active',
                'created_by' => $adminUser->id,
            ],
            [
                'name' => 'Literasi Bahasa Inggris',
                'code' => 'LBE',
                'description' => 'Literasi Bahasa Inggris khusus untuk SNBT',
                'status' => 'active',
                'created_by' => $adminUser->id,
            ],

            // Custom/Additional Subjects
            [
                'name' => 'Penalaran Umum',
                'code' => 'PU',
                'description' => 'Mata pelajaran Penalaran Umum untuk berbagai tes',
                'status' => 'active',
                'created_by' => $adminUser->id,
            ],
            [
                'name' => 'Pengetahuan Kuantitatif',
                'code' => 'PK',
                'description' => 'Mata pelajaran Pengetahuan Kuantitatif untuk berbagai tes',
                'status' => 'active',
                'created_by' => $adminUser->id,
            ],
        ];

        foreach ($subjects as $subjectData) {
            Subject::updateOrCreate(
                ['code' => $subjectData['code']],
                $subjectData
            );
        }

        $this->command->info('✅ Subjects seeded successfully!');
    }
}
