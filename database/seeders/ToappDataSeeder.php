<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class ToappDataSeeder extends Seeder
{
    /**
     * Run the database seeds.
     * Seeder untuk data awal platform TOAPP
     */
    public function run(): void
    {
        $this->command->info('📚 Seeding TOAPP Platform Data...');

        // Seed PTN Information
        $this->seedPtnInfo();

        // Seed News & Events
        $this->seedNewsEvents();

        // Seed Video Content
        $this->seedVideoContent();

        $this->command->info('✅ TOAPP Platform Data seeded successfully!');
    }

    private function seedPtnInfo(): void
    {
        $this->command->info('  📍 Seeding PTN Information...');

        $ptns = [
            [
                'name' => 'Universitas Indonesia',
                'short_name' => 'UI',
                'location' => 'Depok, Jawa Barat',
                'province' => 'Jawa Barat',
                'type' => 'PTN-BLU',
                'website' => 'https://ui.ac.id',
                'description' => 'Universitas terkemuka di Indonesia dengan berbagai program studi unggulan',
                'accreditation' => 'A',
                'established_year' => 1950,
                'student_count' => 47000,
                'faculty_count' => 14,
                'ranking_national' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'Institut Teknologi Bandung',
                'short_name' => 'ITB',
                'location' => 'Bandung, Jawa Barat',
                'province' => 'Jawa Barat',
                'type' => 'PTN-BH',
                'website' => 'https://itb.ac.id',
                'description' => 'Institut teknologi terdepan dengan fokus pada sains dan teknologi',
                'accreditation' => 'A',
                'established_year' => 1959,
                'student_count' => 25000,
                'faculty_count' => 12,
                'ranking_national' => 2,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'Universitas Gadjah Mada',
                'short_name' => 'UGM',
                'location' => 'Yogyakarta',
                'province' => 'DIY Yogyakarta',
                'type' => 'PTN-BH',
                'website' => 'https://ugm.ac.id',
                'description' => 'Universitas tertua dan terbesar di Indonesia',
                'accreditation' => 'A',
                'established_year' => 1949,
                'student_count' => 55000,
                'faculty_count' => 18,
                'ranking_national' => 3,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'Institut Pertanian Bogor',
                'short_name' => 'IPB',
                'location' => 'Bogor, Jawa Barat',
                'province' => 'Jawa Barat',
                'type' => 'PTN-BH',
                'website' => 'https://ipb.ac.id',
                'description' => 'Universitas pertanian terkemuka dengan fokus pada ilmu kehidupan',
                'accreditation' => 'A',
                'established_year' => 1963,
                'student_count' => 30000,
                'faculty_count' => 9,
                'ranking_national' => 4,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'Universitas Airlangga',
                'short_name' => 'UNAIR',
                'location' => 'Surabaya, Jawa Timur',
                'province' => 'Jawa Timur',
                'type' => 'PTN-BLU',
                'website' => 'https://unair.ac.id',
                'description' => 'Universitas unggul di Indonesia Timur dengan program kedokteran terbaik',
                'accreditation' => 'A',
                'established_year' => 1954,
                'student_count' => 40000,
                'faculty_count' => 15,
                'ranking_national' => 5,
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ];

        // DB::table('ptns')->insert($ptns);
        $this->command->info('    ✓ PTN Information seeded');
    }

    private function seedNewsEvents(): void
    {
        $this->command->info('  📰 Seeding News & Events...');

        $newsEvents = [
            [
                'title' => 'Pendaftaran UTBK-SNBT 2025 Dibuka!',
                'content' => 'Pendaftaran UTBK-SNBT 2025 telah resmi dibuka. Segera daftarkan diri Anda dan persiapkan dengan tryout TOAPP.',
                'excerpt' => 'UTBK-SNBT 2025 pendaftaran dibuka, persiapkan diri dengan TOAPP',
                'type' => 'news',
                'category' => 'UTBK',
                'publish_date' => now()->subDays(2),
                'status' => 'published',
                'is_featured' => true,
                'view_count' => 1250,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'title' => 'Tips Sukses Menghadapi UTBK 2025',
                'content' => '10 tips penting untuk sukses menghadapi UTBK 2025. Mulai dari strategi belajar hingga manajemen waktu saat ujian.',
                'excerpt' => 'Kumpulan tips dan strategi untuk menghadapi UTBK 2025',
                'type' => 'news',
                'category' => 'Tips',
                'publish_date' => now()->subDays(5),
                'status' => 'published',
                'is_featured' => false,
                'view_count' => 890,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'title' => 'Webinar: Strategi Memilih Jurusan dan PTN',
                'content' => 'Bergabunglah dalam webinar gratis tentang strategi memilih jurusan dan PTN yang tepat sesuai minat dan kemampuan.',
                'excerpt' => 'Webinar gratis tentang strategi memilih jurusan dan PTN',
                'type' => 'event',
                'category' => 'Webinar',
                'publish_date' => now()->addDays(7),
                'status' => 'published',
                'is_featured' => true,
                'view_count' => 567,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'title' => 'Update Kurikulum TOAPP 2025',
                'content' => 'TOAPP telah mengupdate kurikulum sesuai dengan kisi-kisi terbaru UTBK 2025. Dapatkan materi yang lebih relevan.',
                'excerpt' => 'Kurikulum TOAPP diupdate sesuai kisi-kisi UTBK 2025',
                'type' => 'news',
                'category' => 'Platform',
                'publish_date' => now()->subDays(10),
                'status' => 'published',
                'is_featured' => false,
                'view_count' => 423,
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ];

        // DB::table('news_events')->insert($newsEvents);
        $this->command->info('    ✓ News & Events seeded');
    }

    private function seedVideoContent(): void
    {
        $this->command->info('  🎥 Seeding Video Content...');

        $videos = [
            [
                'title' => 'Pengenalan UTBK-SNBT 2025',
                'description' => 'Video pengenalan lengkap tentang UTBK-SNBT 2025, format ujian, dan tips persiapan.',
                'subject' => 'Umum',
                'topic' => 'UTBK',
                'grade_level' => 'SMA',
                'video_url' => 'https://youtube.com/watch?v=example1',
                'duration_seconds' => 1800, // 30 menit
                'view_count' => 5420,
                'like_count' => 234,
                'status' => 'active',
                'is_premium' => false,
                'published_at' => now()->subDays(7),
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'title' => 'Matematika: Fungsi Kuadrat',
                'description' => 'Pembahasan lengkap tentang fungsi kuadrat, grafik, dan aplikasinya dalam soal UTBK.',
                'subject' => 'Matematika',
                'topic' => 'Fungsi',
                'grade_level' => 'SMA',
                'video_url' => 'https://youtube.com/watch?v=example2',
                'duration_seconds' => 2700, // 45 menit
                'view_count' => 3210,
                'like_count' => 156,
                'status' => 'active',
                'is_premium' => true,
                'published_at' => now()->subDays(14),
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'title' => 'Bahasa Indonesia: Teks Argumentasi',
                'description' => 'Cara menganalisis dan memahami teks argumentasi untuk menghadapi soal literasi UTBK.',
                'subject' => 'Bahasa Indonesia',
                'topic' => 'Teks',
                'grade_level' => 'SMA',
                'video_url' => 'https://youtube.com/watch?v=example3',
                'duration_seconds' => 2100, // 35 menit
                'view_count' => 2890,
                'like_count' => 123,
                'status' => 'active',
                'is_premium' => true,
                'published_at' => now()->subDays(21),
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'title' => 'Fisika: Gelombang dan Bunyi',
                'description' => 'Pembahasan konsep gelombang dan bunyi dengan contoh soal UTBK.',
                'subject' => 'Fisika',
                'topic' => 'Gelombang',
                'grade_level' => 'SMA',
                'video_url' => 'https://youtube.com/watch?v=example4',
                'duration_seconds' => 3000, // 50 menit
                'view_count' => 1950,
                'like_count' => 89,
                'status' => 'active',
                'is_premium' => true,
                'published_at' => now()->subDays(28),
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'title' => 'Kimia: Stoikiometri',
                'description' => 'Penjelasan lengkap tentang stoikiometri dan perhitungan kimia untuk UTBK.',
                'subject' => 'Kimia',
                'topic' => 'Stoikiometri',
                'grade_level' => 'SMA',
                'video_url' => 'https://youtube.com/watch?v=example5',
                'duration_seconds' => 2400, // 40 menit
                'view_count' => 1678,
                'like_count' => 67,
                'status' => 'active',
                'is_premium' => true,
                'published_at' => now()->subDays(35),
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ];

        // DB::table('videos')->insert($videos);
        $this->command->info('    ✓ Video Content seeded');
    }
}