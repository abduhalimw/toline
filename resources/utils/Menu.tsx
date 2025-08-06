import { usePage } from '@inertiajs/react';
import {
  LayoutDashboard,
  Building,
    Newspaper,
  Trophy,
    History,
    BarChart3,
    FileText,
    Target,
    Video,
    BookOpen,
    Users,
    Shield,
    ShieldCheck,
    BarChart4,
    IceCream,
    BookAIcon,
    Brain,
} from 'lucide-react';
import { type PageProps } from '../js/types';

export default function Menu() {
    // define use page
    const { url, props: { auth } } = usePage<PageProps>();

    // Check user roles
    const isAdmin = auth?.user?.roles && Array.isArray(auth.user.roles) ?
        auth.user.roles.some((role: any) => role.name === 'admin') : false;
    const isPremium = auth?.user?.roles && Array.isArray(auth.user.roles) ?
        auth.user.roles.some((role: any) => role.name === 'premium') : false;
    const isGuest = auth?.user && !isAdmin && !isPremium;

    // Menu untuk Guest (authenticated user tanpa role premium/admin)
    const guestMenuNavigation = [
        {
            title: 'Overview',
            permissions: true,
            details: [
                {
                    title: 'Dashboard',
                    href: '/dashboard',
                    active: url.startsWith('/dashboard'),
                    icon: LayoutDashboard,
                    permissions: true,
                },
            ]
        },
        {
            title: 'Informasi & Konten',
            permissions: true,
            details: [
                {
                    title: 'Info PTN',
                    href: '/guest/ptns',
                    active: url.startsWith('/guest/ptns'),
                    icon: Building,
                    permissions: true,
                },
                {
                    title: 'Berita & Kegiatan',
                    href: '/guest/news-events',
                    active: url.startsWith('/guest/news-events'),
                    icon: Newspaper,
                    permissions: true,
                },
            ]
        },
        {
            title: 'Sistem Tryout (Terbatas)',
            permissions: true,
            details: [
                {
                    title: 'Tryout',
                    href: '/guest/tryouts',
                    active: url.startsWith('/guest/tryouts'),
                    icon: Trophy,
                    permissions: true,
                },
            ]
        },
        {
            title: 'Pembelajaran (Preview)',
            permissions: true,
            details: [
                {
                    title: 'Video',
                    href: '/guest/videos',
                    active: url.startsWith('/guest/videos'),
                    icon: Video,
                    permissions: true,
                },
            ]
        },
    ];

    // Menu untuk Premium
    const premiumMenuNavigation = [
        {
            title: 'Overview',
            permissions: true,
            details: [
                {
                    title: 'Dashboard',
                    href: '/dashboard',
                    active: url.startsWith('/dashboard'),
                    icon: LayoutDashboard,
                    permissions: true,
                },
            ]
        },
        {
            title: 'Informasi & Konten',
            permissions: true,
            details: [
                {
                    title: 'Info PTN',
                    href: '/premium/ptns',
                    active: url.startsWith('/premium/ptns'),
                    icon: Building,
                    permissions: true,
                },
                {
                    title: 'Berita & Kegiatan',
                    href: '/premium/news-events',
                    active: url.startsWith('/premium/news-events'),
                    icon: Newspaper,
                    permissions: true,
                },
            ]
        },
        {
            title: 'Sistem Tryout',
            permissions: true,
            details: [
                {
                    title: 'Tryout',
                    href: '/premium/tryouts',
                    active: url.startsWith('/premium/tryouts'),
                    icon: Trophy,
                    permissions: true,
                },
                {
                    title: 'History Test',
                    href: '/premium/history-test',
                    active: url.startsWith('/premium/history-test'),
                    icon: History,
                    permissions: true,
                },
                // {
                //     title: 'Laporan Nilai',
                //     href: '/score-reports',
                //     active: url.startsWith('/score-reports'),
                //     icon: BarChart3,
                //     permissions: true,
                // },
                // {
                //     title: 'Raport',
                //     href: '/raport',
                //     active: url.startsWith('/raport'),
                //     icon: FileText,
                //     permissions: true,
                // },
            ]
        },
        {
            title: 'AI Recommendation',
            permissions: true,
            details: [
                {
                    title: 'Rekomendasi PTN',
                    href: '/premium/recommendations',
                    active: url.startsWith('/premium/recommendations'),
                    icon: Brain,
                    permissions: true,
                },
            ]
        },
        {
            title: 'Pembelajaran',
            permissions: true,
            details: [
                {
                    title: 'Video',
                    href: '/premium/videos',
                    active: url.startsWith('/premium/videos'),
                    icon: Video,
                    permissions: true,
                },
            ]
        },
    ];

    // Menu untuk Admin
    const adminMenuNavigation = [
        {
            title: 'Overview',
            permissions: true,
            details: [
                {
                    title: 'Dashboard',
                    href: '/dashboard',
                    active: url.startsWith('/dashboard'),
                    icon: LayoutDashboard,
                    permissions: true,
                },
            ]
        },
        {
            title: 'Sistem Tryout',
            permissions: true,
            details: [
                {
                    title: 'History Test',
                    href: '/history-test',
                    active: url.startsWith('/history-test'),
                    icon: History,
                    permissions: true,
                },
                {
                    title: 'Laporan Nilai',
                    href: '/score-reports',
                    active: url.startsWith('/score-reports'),
                    icon: BarChart3,
                    permissions: true,
                },
                {
                    title: 'Raport',
                    href: '/raport',
                    active: url.startsWith('/raport'),
                    icon: FileText,
                    permissions: true,
                },
            ]
        },
        {
            title: 'Manajemen Admin',
            permissions: true,
            details: [
                {
                    title: 'Manajemen Pengguna',
                    href: '/admin/users',
                    active: url.startsWith('/admin/users'),
                    icon: Users,
                    permissions: true,
                },
                {
                    title: 'Manajemen Kelas',
                    href: '/admin/classes',
                    active: url.startsWith('/admin/classes'),
                    icon: IceCream,
                    permissions: true,
                },
                {
                    title: 'Manajemen Mata Pelajaran',
                    href: '/admin/subjects',
                    active: url.startsWith('/admin/subjects'),
                    icon: BookOpen,
                    permissions: true,
                },
                {
                    title: 'Manajemen Bank Soal',
                    href: '/admin/question-banks',
                    active: url.startsWith('/admin/question-banks'),
                    icon: BookAIcon,
                    permissions: true,
                },
                {
                    title: 'Manajemen Tryout',
                    href: '/admin/tryouts',
                    active: url.startsWith('/admin/tryouts'),
                    icon: Trophy,
                    permissions: true,
                },
                {
                    title: 'Analisis Jawaban',
                    href: '/admin/answer-analysis',
                    active: url.startsWith('/admin/answer-analysis'),
                    icon: BarChart4,
                    permissions: true,
                },
                {
                    title: 'Rekomendasi Jurusan & PTN',
                    href: '/admin/recommendations',
                    active: url.startsWith('/admin/recommendations'),
                    icon: Target,
                    permissions: true,
                },
                {
                    title: 'Manajemen Video',
                    href: '/admin/videos',
                    active: url.startsWith('/admin/videos'),
                    icon: Video,
                    permissions: true,
                },
                {
                    title: 'Manajemen PTNS',
                    href: '/admin/ptns',
                    active: url.startsWith('/admin/ptns'),
                    icon: Building,
                    permissions: true,
                },
                {
                    title: 'News & Events',
                    href: '/admin/news-events',
                    active: url.startsWith('/admin/news-events'),
                    icon: Newspaper,
                    permissions: true,
                },
            ]
        },
        {
            title: 'Sistem & Keamanan',
            permissions: true,
            details: [
                {
                    title: 'Hak Akses',
                    href: '/admin/permissions',
                    active: url.startsWith('/admin/permissions'),
                    icon: Shield,
                    permissions: true,
                },
                {
                    title: 'Akses Group',
                    href: '/admin/roles',
                    active: url.startsWith('/admin/roles'),
                    icon: ShieldCheck,
                    permissions: true,
                }
            ]
        },
    ];

    // Return menu berdasarkan role
    if (isAdmin) {
        return adminMenuNavigation;
    } else if (isPremium) {
        return premiumMenuNavigation;
    } else if (isGuest) {
        return guestMenuNavigation;
    }

    // Default menu untuk user yang belum login (tidak akan muncul karena menu hanya untuk authenticated)
    return [];
}
