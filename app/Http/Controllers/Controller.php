<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Tryout;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

abstract class Controller
{
    /**
     * Get dashboard data based on user role
     */
    protected function getDashboardData()
    {
        $user = Auth::user();

        if (!$user) {
            // Guest user data
            return [
                'role' => 'guest',
                'data' => [
                    'welcome_message' => 'Selamat datang di TOAPP, belajar efektif untuk masa depan cerah!',
                    'tryout_preview' => [
                        'ui' => ['pendaftar' => 72000, 'daya_tampung' => 1500],
                        'ugm' => ['pendaftar' => 68000, 'daya_tampung' => 1600],
                    ],
                    'news_preview' => [
                        ['title' => 'Tryout Nasional akan dimulai 1 Juni!', 'date' => '2025-05-25'],
                        ['title' => 'Webinar SNBT minggu depan, daftar sekarang', 'date' => '2025-05-20'],
                    ],
                    'features' => [
                        'Tryout UTBK',
                        'Latihan Soal',
                        'Video Belajar',
                        'Analisis Nilai & Rekomendasi PTN'
                    ]
                ]
            ];
        }

        if ($user->hasRole('admin')) {
            return [
                'role' => 'admin',
                'data' => [
                    'welcome_message' => "Halo Admin {$user->name}, selamat datang di panel kontrol sistem",
                    'stats' => [
                        'active_users_today' => User::whereDate('last_login_at', today())->count(),
                        'total_guests' => User::role('guest')->count(),
                        'total_premium' => User::role('premium')->count(),
                        'active_tryouts' => Tryout::where('status', 'published')->count(),
                    ],
                    'sticky_notes' => [
                        ['task' => 'Update Pembahasan TPS Tryout 3', 'completed' => true],
                        ['task' => 'Siapkan Tryout Minggu Ini', 'completed' => false],
                        ['task' => 'Upload Video Baru – Biologi', 'completed' => false],
                    ]
                ]
            ];
        }

        // Premium user
        if ($user->hasRole('premium')) {
            return [
                'role' => 'premium',
                'data' => [
                    'welcome_message' => "Selamat Datang, {$user->name}! Tetap semangat belajar untuk masa depan",
                    'premium_status' => [
                        'active_until' => '30 Sep 2025',
                        'status' => 'active'
                    ],
                    'available_tryouts' => Tryout::where('status', 'published')
                        ->latest()
                        ->take(3)
                        ->get(['id', 'title', 'description']),
                    'activity_summary' => [
                        'average_score' => 77.3,
                        'tryouts_taken' => 12,
                        'recommendations' => ['Teknik Informatika', 'Statistika']
                    ],
                    'notifications' => [
                        'Ada Tryout Baru minggu ini! Jangan lewatkan.'
                    ],
                    'news_preview' => [
                        ['title' => 'ITB & UI – minat tinggi siswa premium', 'date' => '2025-05-25'],
                        ['title' => 'Tips sukses SNBT 2025', 'date' => '2025-05-20'],
                    ]
                ]
            ];
        }

        // Default guest user if no role assigned
        return [
            'role' => 'guest',
            'data' => [
                'welcome_message' => "Hai Guest! Yuk, mulai uji kemampuanmu di tryout kami.",
                'guest_features' => [
                    'Coba 1x Tryout',
                    'Akses Video & Latihan Soal terbatas',
                    'Tidak ada laporan nilai lengkap'
                ],
                'tryout_preview' => [
                    'unpad' => 'Universitas Padjadjaran - Program unggulan',
                    'unair' => 'Universitas Airlangga - Fakultas kedokteran terbaik',
                    'undip' => 'Universitas Diponegoro - Teknik terdepan'
                ],
                'news_preview' => [
                    ['title' => 'Artikel terbaru tentang SNBT', 'date' => '2025-05-25']
                ]
            ]
        ];
    }
}
