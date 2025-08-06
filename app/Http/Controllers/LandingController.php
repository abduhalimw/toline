<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;

class LandingController extends Controller
{
    /**
     * Display the landing page for unregistered users
     * Sesuai dengan dokumentasi TOAPP untuk dashboard "Belum Login"
     */
    public function index()
    {
        $landingData = [
            'welcomeMessage' => 'Selamat datang di TOAPP',
            'tagline' => 'Platform bimbel online terdepan untuk persiapan UTBK. Belajar efektif untuk masa depan cerah!',

            'promotionalBanner' => [
                'title' => 'Gabung Sekarang!',
                'description' => 'Dapatkan akses ke ribuan soal tryout, video pembelajaran berkualitas, dan analisis mendalam untuk persiapan UTBK terbaik.'
            ],

            'featureOverview' => [
                [
                    'title' => 'Tryout UTBK',
                    'description' => 'Simulasi ujian dengan sistem timer yang akurat dan soal berkualitas sesuai standar UTBK terbaru.',
                    'icon' => 'Trophy',
                    'isLocked' => false
                ],
                [
                    'title' => 'Latihan Soal',
                    'description' => 'Ribuan soal latihan dari berbagai mata pelajaran dengan pembahasan detail dan tips penyelesaian.',
                    'icon' => 'BookOpen',
                    'isLocked' => false
                ],
                [
                    'title' => 'Video Belajar',
                    'description' => 'Video pembelajaran HD dari tutor terbaik dengan materi lengkap dan mudah dipahami.',
                    'icon' => 'Video',
                    'isLocked' => true
                ],
                [
                    'title' => 'Analisis Nilai & Rekomendasi PTN',
                    'description' => 'Analisis mendalam hasil tryout dengan rekomendasi jurusan dan PTN yang sesuai kemampuanmu.',
                    'icon' => 'BarChart3',
                    'isLocked' => true
                ],
                [
                    'title' => 'Bimbingan Personal',
                    'description' => 'Konsultasi langsung dengan mentor berpengalaman untuk strategi belajar yang tepat.',
                    'icon' => 'Users',
                    'isLocked' => true
                ],
                [
                    'title' => 'Target Pencapaian',
                    'description' => 'Sistem tracking progress dan target skor untuk membantu mencapai PTN impianmu.',
                    'icon' => 'Target',
                    'isLocked' => true
                ]
            ],

            'ctaButtons' => [
                'login' => 'Masuk',
                'tryAsGuest' => 'Coba Gratis'
            ],

            'limitedPtnInfo' => [
                [
                    'id' => '1',
                    'name' => 'Universitas Indonesia',
                    'location' => 'Depok, Jawa Barat',
                    'applicants' => 72000,
                    'capacity' => 1500
                ],
                [
                    'id' => '2',
                    'name' => 'Universitas Gadjah Mada',
                    'location' => 'Yogyakarta',
                    'applicants' => 68000,
                    'capacity' => 1600
                ],
                [
                    'id' => '3',
                    'name' => 'Institut Teknologi Bandung',
                    'location' => 'Bandung, Jawa Barat',
                    'applicants' => 65000,
                    'capacity' => 1200
                ]
            ],

            'latestNews' => [
                [
                    'id' => '1',
                    'title' => 'Tryout Nasional akan dimulai 1 Juni!',
                    'excerpt' => 'Jangan lewatkan kesempatan emas untuk mengikuti tryout nasional terbesar tahun ini. Pendaftaran terbuka untuk semua siswa.',
                    'publishDate' => '2025-05-15T00:00:00Z',
                    'type' => 'event'
                ],
                [
                    'id' => '2',
                    'title' => 'Webinar SNBT minggu depan, daftar sekarang',
                    'excerpt' => 'Webinar gratis membahas strategi menghadapi SNBT 2025 bersama praktisi pendidikan terbaik Indonesia.',
                    'publishDate' => '2025-05-10T00:00:00Z',
                    'type' => 'event'
                ],
                [
                    'id' => '3',
                    'title' => 'Tips Jitu Menghadapi UTBK 2025',
                    'excerpt' => 'Simak tips dan trik dari alumni yang berhasil masuk PTN favorit untuk mengoptimalkan persiapan UTBK mu.',
                    'publishDate' => '2025-05-08T00:00:00Z',
                    'type' => 'news'
                ],
                [
                    'id' => '4',
                    'title' => 'Update Kurikulum Merdeka untuk SNBT',
                    'excerpt' => 'Perubahan penting dalam format SNBT 2025 yang perlu diketahui semua calon mahasiswa.',
                    'publishDate' => '2025-05-05T00:00:00Z',
                    'type' => 'news'
                ]
            ]
        ];

        return Inertia::render('welcome', [
            'data' => $landingData
        ]);
    }
}
