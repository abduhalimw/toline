<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Video;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class VideoSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Get admin user for uploaded_by
        $adminUser = User::whereHas('roles', function ($query) {
            $query->where('name', 'admin');
        })->first();

        if (!$adminUser) {
            $this->command->warn('Admin user not found. Creating videos without uploader.');
        }

        $videos = [
            // Matematika Videos
            [
                'title' => 'Pengenalan Fungsi Kuadrat',
                'description' => 'Video pembelajaran tentang konsep dasar fungsi kuadrat, cara membuat grafik, dan aplikasinya dalam kehidupan sehari-hari. Materi cocok untuk siswa SMA kelas 10.',
                'subject' => 'Matematika',
                'topic' => 'Fungsi Kuadrat',
                'grade_level' => 'SMA',
                'video_url' => 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
                'thumbnail_url' => 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
                'duration_seconds' => 1800, // 30 minutes
                'view_count' => 1250,
                'like_count' => 89,
                'status' => 'active',
                'is_premium' => false,
                'uploaded_by' => $adminUser?->id,
                'published_at' => now()->subDays(15),
            ],
            [
                'title' => 'Integral Tak Tentu - Teknik Substitusi',
                'description' => 'Pembelajaran mendalam tentang teknik substitusi dalam integral tak tentu. Dilengkapi dengan contoh soal dan pembahasan step-by-step.',
                'subject' => 'Matematika',
                'topic' => 'Integral',
                'grade_level' => 'SMA',
                'video_url' => 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
                'thumbnail_url' => 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
                'duration_seconds' => 2400, // 40 minutes
                'view_count' => 892,
                'like_count' => 67,
                'status' => 'active',
                'is_premium' => true,
                'uploaded_by' => $adminUser?->id,
                'published_at' => now()->subDays(10),
            ],
            [
                'title' => 'Statistika Dasar - Mean, Median, Modus',
                'description' => 'Penjelasan konsep statistika dasar meliputi ukuran pemusatan data: mean, median, dan modus. Dengan contoh kasus nyata.',
                'subject' => 'Matematika',
                'topic' => 'Statistika',
                'grade_level' => 'SMP',
                'video_url' => 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
                'thumbnail_url' => 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
                'duration_seconds' => 1500, // 25 minutes
                'view_count' => 2100,
                'like_count' => 145,
                'status' => 'active',
                'is_premium' => false,
                'uploaded_by' => $adminUser?->id,
                'published_at' => now()->subDays(20),
            ],

            // Fisika Videos
            [
                'title' => 'Hukum Newton dan Aplikasinya',
                'description' => 'Pembahasan lengkap tentang tiga hukum Newton dengan demonstrasi eksperimen sederhana dan aplikasi dalam kehidupan sehari-hari.',
                'subject' => 'Fisika',
                'topic' => 'Dinamika',
                'grade_level' => 'SMA',
                'video_url' => 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
                'thumbnail_url' => 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
                'duration_seconds' => 2100, // 35 minutes
                'view_count' => 1580,
                'like_count' => 112,
                'status' => 'active',
                'is_premium' => false,
                'uploaded_by' => $adminUser?->id,
                'published_at' => now()->subDays(12),
            ],
            [
                'title' => 'Gelombang Elektromagnetik - Teori dan Aplikasi',
                'description' => 'Video premium tentang gelombang elektromagnetik, spektrum EM, dan aplikasinya dalam teknologi modern seperti WiFi, radar, dan MRI.',
                'subject' => 'Fisika',
                'topic' => 'Gelombang',
                'grade_level' => 'SMA',
                'video_url' => 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
                'thumbnail_url' => 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
                'duration_seconds' => 2700, // 45 minutes
                'view_count' => 756,
                'like_count' => 89,
                'status' => 'active',
                'is_premium' => true,
                'uploaded_by' => $adminUser?->id,
                'published_at' => now()->subDays(8),
            ],

            // Kimia Videos
            [
                'title' => 'Ikatan Kimia - Ionik, Kovalen, dan Logam',
                'description' => 'Penjelasan komprehensif tentang tiga jenis ikatan kimia utama dengan animasi molekular dan contoh senyawa.',
                'subject' => 'Kimia',
                'topic' => 'Ikatan Kimia',
                'grade_level' => 'SMA',
                'video_url' => 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
                'thumbnail_url' => 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
                'duration_seconds' => 1950, // 32.5 minutes
                'view_count' => 1340,
                'like_count' => 98,
                'status' => 'active',
                'is_premium' => false,
                'uploaded_by' => $adminUser?->id,
                'published_at' => now()->subDays(18),
            ],
            [
                'title' => 'Reaksi Redoks dan Elektrokimia',
                'description' => 'Pembelajaran mendalam tentang reaksi reduksi-oksidasi dan aplikasinya dalam elektrokimia. Termasuk perhitungan potensial sel.',
                'subject' => 'Kimia',
                'topic' => 'Elektrokimia',
                'grade_level' => 'SMA',
                'video_url' => 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
                'thumbnail_url' => 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
                'duration_seconds' => 2250, // 37.5 minutes
                'view_count' => 623,
                'like_count' => 54,
                'status' => 'active',
                'is_premium' => true,
                'uploaded_by' => $adminUser?->id,
                'published_at' => now()->subDays(6),
            ],

            // Biologi Videos
            [
                'title' => 'Sistem Peredaran Darah Manusia',
                'description' => 'Anatomi dan fisiologi sistem peredaran darah manusia dengan animasi 3D organ jantung dan pembuluh darah.',
                'subject' => 'Biologi',
                'topic' => 'Anatomi',
                'grade_level' => 'SMA',
                'video_url' => 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
                'thumbnail_url' => 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
                'duration_seconds' => 1680, // 28 minutes
                'view_count' => 1890,
                'like_count' => 134,
                'status' => 'active',
                'is_premium' => false,
                'uploaded_by' => $adminUser?->id,
                'published_at' => now()->subDays(14),
            ],
            [
                'title' => 'Genetika Molekuler - DNA dan RNA',
                'description' => 'Pembahasan detail tentang struktur dan fungsi DNA dan RNA, proses replikasi, transkripsi, dan translasi.',
                'subject' => 'Biologi',
                'topic' => 'Genetika',
                'grade_level' => 'SMA',
                'video_url' => 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
                'thumbnail_url' => 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
                'duration_seconds' => 2580, // 43 minutes
                'view_count' => 987,
                'like_count' => 78,
                'status' => 'active',
                'is_premium' => true,
                'uploaded_by' => $adminUser?->id,
                'published_at' => now()->subDays(4),
            ],

            // Bahasa Indonesia Videos
            [
                'title' => 'Teks Argumentasi - Struktur dan Ciri-ciri',
                'description' => 'Pembelajaran tentang teks argumentasi meliputi struktur, ciri-ciri bahasa, dan cara menyusun argumentasi yang efektif.',
                'subject' => 'Bahasa Indonesia',
                'topic' => 'Teks Argumentasi',
                'grade_level' => 'SMA',
                'video_url' => 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
                'thumbnail_url' => 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
                'duration_seconds' => 1350, // 22.5 minutes
                'view_count' => 1456,
                'like_count' => 102,
                'status' => 'active',
                'is_premium' => false,
                'uploaded_by' => $adminUser?->id,
                'published_at' => now()->subDays(16),
            ],
            [
                'title' => 'Puisi Modern Indonesia - Analisis dan Apresiasi',
                'description' => 'Apresiasi puisi modern Indonesia dengan analisis unsur intrinsik dan ekstrinsik, serta teknik penulisan puisi.',
                'subject' => 'Bahasa Indonesia',
                'topic' => 'Sastra',
                'grade_level' => 'SMA',
                'video_url' => 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
                'thumbnail_url' => 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
                'duration_seconds' => 1800, // 30 minutes
                'view_count' => 834,
                'like_count' => 67,
                'status' => 'active',
                'is_premium' => true,
                'uploaded_by' => $adminUser?->id,
                'published_at' => now()->subDays(7),
            ],

            // Draft Videos
            [
                'title' => 'Trigonometri Lanjutan - Coming Soon',
                'description' => 'Video pembelajaran tentang trigonometri lanjutan sedang dalam tahap produksi. Coming soon!',
                'subject' => 'Matematika',
                'topic' => 'Trigonometri',
                'grade_level' => 'SMA',
                'video_url' => 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
                'thumbnail_url' => 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
                'duration_seconds' => 2100,
                'view_count' => 0,
                'like_count' => 0,
                'status' => 'draft',
                'is_premium' => true,
                'uploaded_by' => $adminUser?->id,
                'published_at' => null,
            ],
            [
                'title' => 'Sejarah Indonesia Modern',
                'description' => 'Sejarah Indonesia dari masa kemerdekaan hingga era reformasi. Video sedang dalam proses editing.',
                'subject' => 'Sejarah',
                'topic' => 'Sejarah Indonesia',
                'grade_level' => 'SMA',
                'video_url' => 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
                'thumbnail_url' => 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
                'duration_seconds' => 3600, // 60 minutes
                'view_count' => 0,
                'like_count' => 0,
                'status' => 'draft',
                'is_premium' => false,
                'uploaded_by' => $adminUser?->id,
                'published_at' => null,
            ],

            // Inactive Video
            [
                'title' => 'Video Lama - Perlu Update',
                'description' => 'Video lama yang perlu diupdate karena ada perubahan kurikulum. Sementara tidak aktif.',
                'subject' => 'Fisika',
                'topic' => 'Mekanika Klasik',
                'grade_level' => 'SMA',
                'video_url' => 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
                'thumbnail_url' => 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
                'duration_seconds' => 1500,
                'view_count' => 456,
                'like_count' => 23,
                'status' => 'inactive',
                'is_premium' => false,
                'uploaded_by' => $adminUser?->id,
                'published_at' => now()->subDays(45),
            ],
        ];

        foreach ($videos as $videoData) {
            Video::create($videoData);
        }

        $this->command->info('Video seeder completed successfully!');
        $this->command->info('Created ' . count($videos) . ' sample videos.');
    }
}
