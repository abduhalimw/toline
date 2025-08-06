<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\NewsEvent;
use App\Models\User;

class NewsEventSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Get admin user
        $adminUser = User::where('email', 'admin@toapp.com')->first();

        if (!$adminUser) {
            // Create admin user if not exists
            $adminUser = User::create([
                'name' => 'Admin TOAPP',
                'email' => 'admin@toapp.com',
                'password' => bcrypt('password'),
                'email_verified_at' => now(),
            ]);
        }

        // Sample news/events data
        $newsEvents = [
            [
                'title' => 'Panduan Lengkap Persiapan SNBT 2025',
                'content' => 'Seleksi Nasional Berdasarkan Tes (SNBT) 2025 akan segera dimulai. Berikut adalah panduan lengkap untuk mempersiapkan diri menghadapi SNBT 2025.

Pertama, pahami struktur tes SNBT yang terdiri dari Tes Potensi Skolastik (TPS), Tes Literasi dalam Bahasa Indonesia dan Bahasa Inggris, serta Tes Penalaran Matematika.

Kedua, buat jadwal belajar yang terstruktur dengan fokus pada materi-materi yang sering keluar dalam SNBT. Gunakan berbagai sumber belajar seperti buku, video pembelajaran, dan latihan soal online.

Ketiga, ikuti tryout secara rutin untuk mengukur kemampuan dan membiasakan diri dengan format soal SNBT. Analisis hasil tryout untuk mengetahui kelemahan dan tingkatkan di area tersebut.

Keempat, jaga kesehatan fisik dan mental selama persiapan. Istirahat yang cukup, olahraga teratur, dan manajemen stres yang baik akan membantu performa optimal saat tes.

Platform TOAPP menyediakan berbagai fitur untuk mendukung persiapan SNBT Anda, mulai dari tryout online, video pembelajaran, hingga analisis hasil yang mendalam.',
                'excerpt' => 'Panduan komprehensif untuk mempersiapkan SNBT 2025 dengan strategi belajar yang efektif dan tips sukses dari ahli.',
                'type' => 'tutorial',
                'category' => 'pendidikan',
                'publish_date' => now()->subDays(5),
                'status' => 'active',
                'is_featured' => true,
                'view_count' => 1250,
                'created_by' => $adminUser->id,
            ],
            [
                'title' => 'Webinar: Strategi Memilih Jurusan yang Tepat',
                'content' => 'TOAPP mengundang seluruh siswa dan orang tua untuk mengikuti webinar eksklusif tentang "Strategi Memilih Jurusan yang Tepat di Era Digital".

📅 Tanggal: 15 Januari 2025
🕐 Waktu: 19.00 - 21.00 WIB
📍 Platform: Zoom Meeting
💰 Gratis untuk member premium TOAPP

Narasumber:
- Prof. Dr. Ahmad Sutanto, M.Ed (Pakar Pendidikan Tinggi)
- Dr. Sarah Wijaya, M.Psi (Psikolog Pendidikan)
- Alumni PTN Top: Sharing pengalaman memilih jurusan

Materi yang akan dibahas:
1. Analisis tren karir masa depan
2. Cara mengidentifikasi minat dan bakat
3. Pertimbangan ekonomi dalam memilih jurusan
4. Tips riset jurusan dan universitas
5. Sesi tanya jawab interaktif

Daftar sekarang melalui aplikasi TOAPP atau website resmi kami. Kuota terbatas!',
                'excerpt' => 'Webinar gratis tentang strategi memilih jurusan yang tepat dengan narasumber ahli. Daftar sekarang, kuota terbatas!',
                'type' => 'event',
                'category' => 'webinar',
                'publish_date' => now()->subDays(10),
                'status' => 'active',
                'is_featured' => true,
                'view_count' => 890,
                'created_by' => $adminUser->id,
            ],
            [
                'title' => 'Update Sistem: Fitur AI Rekomendasi Jurusan',
                'content' => 'TOAPP dengan bangga mengumumkan peluncuran fitur terbaru: AI Rekomendasi Jurusan yang akan membantu siswa menemukan jurusan yang paling sesuai dengan minat, bakat, dan potensi mereka.

Fitur Baru:
✅ Analisis kepribadian berbasis AI
✅ Matching dengan data karir dan gaji
✅ Rekomendasi PTN berdasarkan passing grade
✅ Simulasi peluang diterima
✅ Roadmap persiapan per jurusan

Cara Menggunakan:
1. Login ke akun TOAPP Anda
2. Masuk ke menu "Rekomendasi Jurusan"
3. Lengkapi assessment kepribadian (15 menit)
4. Dapatkan rekomendasi personal Anda
5. Explore detail jurusan dan universitas

Fitur ini tersedia untuk semua member premium TOAPP. Member gratis dapat mencoba 1x assessment gratis.

Tim pengembang TOAPP telah bekerja selama 6 bulan untuk mengembangkan algoritma AI yang akurat berdasarkan data ribuan alumni dan analisis pasar kerja terkini.',
                'excerpt' => 'Fitur AI Rekomendasi Jurusan terbaru dari TOAPP membantu siswa menemukan jurusan yang paling sesuai dengan kepribadian dan potensi mereka.',
                'type' => 'announcement',
                'category' => 'teknologi',
                'publish_date' => now()->subDays(3),
                'status' => 'active',
                'is_featured' => false,
                'view_count' => 2100,
                'created_by' => $adminUser->id,
            ],
            [
                'title' => 'Tips Manajemen Waktu Saat Tryout Online',
                'content' => 'Manajemen waktu yang baik adalah kunci sukses dalam mengerjakan tryout online. Berikut adalah tips praktis untuk mengoptimalkan waktu Anda:

1. PERSIAPAN SEBELUM TRYOUT
- Pastikan koneksi internet stabil
- Siapkan perangkat backup
- Buat lingkungan belajar yang nyaman
- Istirahat cukup sebelum tryout

2. STRATEGI SELAMA TRYOUT
- Baca instruksi dengan teliti
- Alokasikan waktu per bagian
- Kerjakan soal mudah terlebih dahulu
- Tandai soal sulit untuk dikerjakan kemudian
- Selalu cek sisa waktu

3. MENGATASI TECHNICAL ISSUES
- Refresh browser jika loading lambat
- Screenshot sebagai bukti jika ada error
- Hubungi support segera jika ada masalah
- Tetap tenang dan fokus

4. TIPS KHUSUS UNTUK SNBT
- TPS: 100 menit untuk 140 soal (43 detik/soal)
- Literasi: 45 menit untuk 30 soal (90 detik/soal)
- Numerasi: 75 menit untuk 30 soal (2.5 menit/soal)

Platform TOAPP dilengkapi dengan timer otomatis dan sistem auto-save untuk memastikan jawaban Anda tersimpan dengan aman.',
                'excerpt' => 'Tips praktis manajemen waktu saat mengerjakan tryout online untuk hasil optimal. Strategi terbukti dari para alumni PTN top.',
                'type' => 'tutorial',
                'category' => 'tips',
                'publish_date' => now()->subDays(7),
                'status' => 'active',
                'is_featured' => false,
                'view_count' => 675,
                'created_by' => $adminUser->id,
            ],
            [
                'title' => 'Daftar PTN Favorit 2025 dan Passing Grade Terbaru',
                'content' => 'Berikut adalah daftar PTN favorit tahun 2025 beserta passing grade terbaru berdasarkan data SNBT tahun sebelumnya:

UNIVERSITAS INDONESIA (UI)
- Kedokteran: 750-780
- Teknik Informatika: 720-750
- Akuntansi: 690-720
- Psikologi: 680-710

INSTITUT TEKNOLOGI BANDUNG (ITB)
- Teknik Elektro: 740-770
- Teknik Informatika: 750-780
- Arsitektur: 720-750
- Teknik Kimia: 710-740

UNIVERSITAS GADJAH MADA (UGM)
- Kedokteran: 740-770
- Teknik Informatika: 710-740
- Akuntansi: 680-710
- Psikologi: 670-700

UNIVERSITAS AIRLANGGA (UNAIR)
- Kedokteran: 720-750
- Farmasi: 680-710
- Teknik Informatika: 690-720
- Psikologi: 660-690

INSTITUT TEKNOLOGI SEPULUH NOPEMBER (ITS)
- Teknik Informatika: 720-750
- Teknik Elektro: 710-740
- Teknik Kimia: 700-730
- Arsitektur: 690-720

*Passing grade dapat berubah setiap tahun tergantung tingkat kompetisi dan kebijakan universitas.

Gunakan fitur simulasi SNBT di TOAPP untuk mengukur peluang Anda masuk PTN favorit!',
                'excerpt' => 'Daftar lengkap PTN favorit 2025 dengan passing grade terbaru untuk membantu strategi memilih jurusan dan universitas.',
                'type' => 'news',
                'category' => 'pendidikan',
                'publish_date' => now()->subDays(2),
                'status' => 'active',
                'is_featured' => true,
                'view_count' => 3200,
                'created_by' => $adminUser->id,
            ],
            [
                'title' => 'Workshop: Teknik Mengerjakan Soal TPS dengan Cepat',
                'content' => 'TOAPP mengadakan workshop intensif "Teknik Mengerjakan Soal TPS dengan Cepat dan Tepat" yang akan membantu siswa meningkatkan kecepatan dan akurasi dalam mengerjakan Tes Potensi Skolastik.

DETAIL WORKSHOP:
📅 Tanggal: 20-22 Januari 2025 (3 hari)
🕐 Waktu: 09.00 - 12.00 WIB
📍 Tempat: Online via TOAPP Platform
👥 Kapasitas: 100 peserta
💰 Biaya: Gratis untuk member premium, Rp 50.000 untuk member biasa

MATERI YANG AKAN DIBAHAS:
Hari 1: Penalaran Umum
- Teknik analisis pola
- Shortcut logika deduktif
- Tips mengerjakan analogi
- Latihan soal intensif

Hari 2: Pengetahuan dan Pemahaman Umum
- Strategi menghafal cepat
- Teknik eliminasi jawaban
- Pengetahuan umum wajib
- Bank soal terpopuler

Hari 3: Pengetahuan Kuantitatif
- Rumus cepat matematika dasar
- Teknik hitung mental
- Pattern recognition
- Time management

BONUS:
✅ E-book "Master TPS dalam 30 Hari"
✅ Bank soal 1000+ TPS terbaru
✅ Sertifikat keikutsertaan
✅ 1 bulan akses premium gratis

Daftar sekarang melalui aplikasi TOAPP atau hubungi customer service kami.',
                'excerpt' => 'Workshop intensif 3 hari untuk menguasai teknik mengerjakan soal TPS dengan cepat dan tepat. Bonus e-book dan sertifikat!',
                'type' => 'event',
                'category' => 'workshop',
                'publish_date' => now()->addDays(5),
                'status' => 'active',
                'is_featured' => false,
                'view_count' => 245,
                'created_by' => $adminUser->id,
            ],
            [
                'title' => 'Maintenance Sistem Terjadwal',
                'content' => 'Dalam rangka meningkatkan performa dan keamanan sistem, TOAPP akan melakukan maintenance terjadwal pada:

📅 Tanggal: Minggu, 19 Januari 2025
🕐 Waktu: 01.00 - 05.00 WIB (4 jam)
🔧 Jenis: Update sistem dan database optimization

YANG AKAN DILAKUKAN:
- Update keamanan sistem
- Optimasi database untuk performa lebih cepat
- Perbaikan bug minor
- Peningkatan stabilitas platform
- Backup data lengkap

DAMPAK SELAMA MAINTENANCE:
❌ Website dan aplikasi tidak dapat diakses
❌ Tryout online tidak dapat dilakukan
❌ Video streaming tidak tersedia
❌ Login dan registrasi tidak dapat dilakukan

PERSIAPAN YANG PERLU DILAKUKAN:
✅ Selesaikan tryout yang sedang berjalan sebelum jam 01.00 WIB
✅ Download materi yang diperlukan sebelum maintenance
✅ Simpan progress belajar Anda

Tim teknis TOAPP akan bekerja keras untuk memastikan sistem kembali normal tepat waktu. Mohon maaf atas ketidaknyamanan yang mungkin terjadi.

Untuk informasi update, follow social media TOAPP:
- Instagram: @toapp.official
- Twitter: @toappofficial
- Telegram: t.me/toappupdates',
                'excerpt' => 'Maintenance sistem terjadwal 19 Januari 2025, 01.00-05.00 WIB untuk peningkatan performa dan keamanan platform.',
                'type' => 'announcement',
                'category' => 'pengumuman',
                'publish_date' => now()->subDays(1),
                'status' => 'active',
                'is_featured' => false,
                'view_count' => 567,
                'created_by' => $adminUser->id,
            ],
            [
                'title' => 'Draft: Strategi Belajar Efektif untuk SNBT',
                'content' => 'Artikel ini masih dalam tahap penulisan. Akan membahas berbagai strategi belajar yang efektif untuk persiapan SNBT 2025...',
                'excerpt' => 'Draft artikel tentang strategi belajar efektif untuk SNBT.',
                'type' => 'tutorial',
                'category' => 'pendidikan',
                'publish_date' => now()->addDays(3),
                'status' => 'draft',
                'is_featured' => false,
                'view_count' => 0,
                'created_by' => $adminUser->id,
            ],
        ];

        foreach ($newsEvents as $newsEventData) {
            NewsEvent::create($newsEventData);
        }

        $this->command->info('News Events seeded successfully!');
    }
}
