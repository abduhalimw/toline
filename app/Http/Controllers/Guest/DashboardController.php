<?php

namespace App\Http\Controllers\Guest;

use App\Http\Controllers\Controller;
use App\Models\NewsEvent;
use App\Models\Ptn;
use App\Models\Tryout;
use Inertia\Inertia;

class DashboardController extends Controller
{
    /**
     * Display guest dashboard with promotional content
     */
    public function index()
    {
        // Guest dashboard data - promotional and preview content
        $dashboardData = [
            'welcome_message' => 'Selamat datang di TOONLINE! 🎯',
            'tagline' => 'Platform belajar online terpercaya untuk persiapan UTBK',
            'promotional_banner' => [
                'title' => 'Tingkatkan Peluang Masuk PTN Impian!',
                'description' => 'Bergabunglah dengan ribuan siswa yang telah berhasil masuk PTN favorit',
                'features' => [
                    'Tryout UTBK Berkualitas',
                    'Video Pembelajaran Lengkap',
                    'Analisis Nilai & Rekomendasi PTN',
                    'Latihan Soal Unlimited'
                ]
            ],
            'tryout_preview' => [
                'ui' => [
                    'name' => 'Universitas Indonesia',
                    'pendaftar' => 72000,
                    'daya_tampung' => 1500,
                    'passing_grade' => 85.5
                ],
                'ugm' => [
                    'name' => 'Universitas Gadjah Mada',
                    'pendaftar' => 68000,
                    'daya_tampung' => 1600,
                    'passing_grade' => 82.3
                ],
                'itb' => [
                    'name' => 'Institut Teknologi Bandung',
                    'pendaftar' => 55000,
                    'daya_tampung' => 1200,
                    'passing_grade' => 88.7
                ]
            ],
            'statistics' => [
                'total_students' => 15420,
                'success_rate' => 87.5,
                'available_tryouts' => Tryout::where('status', 'published')->count(),
                'universities_covered' => Ptn::count()
            ],
            'latest_news' => NewsEvent::where('status', 'active')
                ->where('type', 'news')
                ->latest('publish_date')
                ->take(3)
                ->get(['id', 'title', 'excerpt', 'publish_date'])
                ->map(function ($news) {
                    return [
                        'id' => $news->id,
                        'title' => $news->title,
                        'excerpt' => $news->excerpt,
                        'date' => $news->publish_date->format('d M Y')
                    ];
                }),
            'cta_buttons' => [
                'primary' => [
                    'text' => 'Mulai Belajar Gratis',
                    'route' => 'register',
                    'type' => 'primary'
                ],
                'secondary' => [
                    'text' => 'Lihat Tryout',
                    'route' => 'guest.tryouts.index',
                    'type' => 'outline'
                ]
            ],
            'testimonials' => [
                [
                    'name' => 'Sarah Putri',
                    'university' => 'UI - Kedokteran',
                    'message' => 'Berkat TOONLINE, saya berhasil masuk kedokteran UI! Tryoutnya sangat membantu.',
                    'score' => 95.2
                ],
                [
                    'name' => 'Ahmad Rizki',
                    'university' => 'ITB - Teknik Informatika',
                    'message' => 'Video pembelajarannya mudah dipahami dan soal-soalnya update terus.',
                    'score' => 92.8
                ],
                [
                    'name' => 'Maya Sari',
                    'university' => 'UGM - Psikologi',
                    'message' => 'Rekomendasi PTN dari TOONLINE sangat akurat dan membantu.',
                    'score' => 89.5
                ]
            ]
        ];

        return Inertia::render('guest/dashboard', [
            'dashboardData' => $dashboardData
        ]);
    }
}
