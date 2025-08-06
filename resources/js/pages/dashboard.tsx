import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Users,
    BookOpen,
    Trophy,
    Clock,
    CheckCircle,
    Circle,
    Star,
    TrendingUp,
    Bell,
    GraduationCap,
    ChevronRight
} from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
];

interface DashboardProps extends SharedData {
    role: 'guest' | 'premium' | 'admin';
    dashboardData: any;
}

// Guest Dashboard Component
function GuestDashboard({ data }: { data: any }) {
    return (
        <div className="space-y-6">
            {/* Welcome Banner */}
            <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20">
                <CardHeader className="text-center">
                    <CardTitle className="text-2xl font-bold text-blue-900 dark:text-blue-100">
                        {data.welcome_message}
                    </CardTitle>
                    <CardDescription className="text-lg">
                        Bergabunglah dengan ribuan siswa lainnya untuk persiapan UTBK terbaik
                    </CardDescription>
                </CardHeader>
            </Card>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button asChild size="lg" className="bg-blue-600 hover:bg-blue-700">
                    <Link href="/login">Login Sekarang</Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                    <Link href="/register">Coba Sebagai Guest</Link>
                </Button>
            </div>

            {/* Features Overview */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Star className="h-5 w-5 text-yellow-500" />
                        Fitur Unggulan Bimbel
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid md:grid-cols-2 gap-4">
                        {data.features.map((feature: string, index: number) => (
                            <div key={index} className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-800">
                                <CheckCircle className="h-5 w-5 text-green-500" />
                                <span>{feature}</span>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Info PTN Preview */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <GraduationCap className="h-5 w-5 text-blue-500" />
                        Info PTN Singkat
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid md:grid-cols-2 gap-4">
                        <div className="p-4 border rounded-lg">
                            <h4 className="font-semibold text-blue-600">Universitas Indonesia</h4>
                            <p className="text-sm text-muted-foreground">
                                {data.tryout_preview.ui.pendaftar.toLocaleString()} Pendaftar,
                                Daya Tampung {data.tryout_preview.ui.daya_tampung.toLocaleString()}
                            </p>
                        </div>
                        <div className="p-4 border rounded-lg">
                            <h4 className="font-semibold text-green-600">Universitas Gadjah Mada</h4>
                            <p className="text-sm text-muted-foreground">
                                {data.tryout_preview.ugm.pendaftar.toLocaleString()} Pendaftar,
                                Daya Tampung {data.tryout_preview.ugm.daya_tampung.toLocaleString()}
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* News Preview */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Bell className="h-5 w-5 text-orange-500" />
                        Berita & Kegiatan
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-3">
                        {data.news_preview.map((news: any, index: number) => (
                            <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                                <div>
                                    <h4 className="font-medium">{news.title}</h4>
                                    <p className="text-sm text-muted-foreground">{news.date}</p>
                                </div>
                                <ChevronRight className="h-4 w-4 text-muted-foreground" />
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

// Premium Dashboard Component
function PremiumDashboard({ data }: { data: any }) {
    return (
        <div className="space-y-6">
            {/* Welcome Message */}
            <Card className="bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/20 dark:to-teal-950/20">
                <CardHeader>
                    <CardTitle className="text-xl text-emerald-900 dark:text-emerald-100">
                        {data.welcome_message}
                    </CardTitle>
                    <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="bg-emerald-100 text-emerald-800">
                            Premium Aktif hingga {data.premium_status.active_until}
                        </Badge>
                    </div>
                </CardHeader>
            </Card>

            {/* Activity Summary */}
            <div className="grid md:grid-cols-3 gap-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Nilai Rata-rata</CardTitle>
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">{data.activity_summary.average_score}</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Tryout Diikuti</CardTitle>
                        <BookOpen className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-blue-600">{data.activity_summary.tryouts_taken}</div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Rekomendasi</CardTitle>
                        <Star className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-sm">
                            {data.activity_summary.recommendations.join(', ')}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Available Tryouts */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Trophy className="h-5 w-5 text-yellow-500" />
                        Tryout Tersedia
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-3">
                        {data.available_tryouts.map((tryout: any, index: number) => (
                            <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                                <div>
                                    <h4 className="font-medium">{tryout.name}</h4>
                                    <p className="text-sm text-muted-foreground">{tryout.description}</p>
                                </div>
                                <Button asChild>
                                    <Link href={`/tryouts/${tryout.id}`}>Ikuti Sekarang</Link>
                                </Button>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Notifications */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Bell className="h-5 w-5 text-blue-500" />
                        Notifikasi
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-2">
                        {data.notifications.map((notification: string, index: number) => (
                            <div key={index} className="p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                                <p className="text-sm">{notification}</p>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* News Preview */}
            <Card>
                <CardHeader>
                    <CardTitle>Berita Terbaru</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-3">
                        {data.news_preview.map((news: any, index: number) => (
                            <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                                <div>
                                    <h4 className="font-medium">{news.title}</h4>
                                    <p className="text-sm text-muted-foreground">{news.date}</p>
                                </div>
                                <ChevronRight className="h-4 w-4 text-muted-foreground" />
                            </div>
                        ))}
                        <Button variant="outline" className="w-full">
                            Lihat Semua Berita
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

// Admin Dashboard Component
function AdminDashboard({ data }: { data: any }) {
    return (
        <div className="space-y-6">
            {/* Welcome Message */}
            <Card className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20">
                <CardHeader>
                    <CardTitle className="text-xl text-purple-900 dark:text-purple-100">
                        {data.welcome_message}
                    </CardTitle>
                </CardHeader>
            </Card>

            {/* Statistics Cards */}
            <div className="grid md:grid-cols-4 gap-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Pengguna Aktif Hari Ini</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">
                            {data.stats.active_users_today.toLocaleString()}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Akun Guest</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-blue-600">
                            {data.stats.total_guests.toLocaleString()}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Akun Premium</CardTitle>
                        <Star className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-yellow-600">
                            {data.stats.total_premium.toLocaleString()}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Tryout Aktif</CardTitle>
                        <BookOpen className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-purple-600">
                            {data.stats.active_tryouts}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Sticky Notes */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Clock className="h-5 w-5 text-orange-500" />
                        Sticky Notes
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-3">
                        {data.sticky_notes.map((note: any, index: number) => (
                            <div key={index} className="flex items-center gap-3 p-3 border rounded-lg">
                                {note.completed ? (
                                    <CheckCircle className="h-5 w-5 text-green-500" />
                                ) : (
                                    <Circle className="h-5 w-5 text-gray-400" />
                                )}
                                <span className={note.completed ? 'line-through text-muted-foreground' : ''}>
                                    {note.task}
                                </span>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
                <CardHeader>
                    <CardTitle>Aksi Cepat</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid md:grid-cols-3 gap-4">
                        <Button asChild variant="outline" className="h-20 flex-col">
                            <Link href="/admin/tryouts/create">
                                <BookOpen className="h-6 w-6 mb-2" />
                                Buat Tryout Baru
                            </Link>
                        </Button>
                        <Button asChild variant="outline" className="h-20 flex-col">
                            <Link href="/admin/users">
                                <Users className="h-6 w-6 mb-2" />
                                Kelola Pengguna
                            </Link>
                        </Button>
                        <Button asChild variant="outline" className="h-20 flex-col">
                            <Link href="/admin/questions/create">
                                <Trophy className="h-6 w-6 mb-2" />
                                Tambah Soal
                            </Link>
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

export default function Dashboard() {
    const { role, dashboardData } = usePage<DashboardProps>().props;

    const renderDashboard = () => {
        switch (role) {
            case 'admin':
                return <AdminDashboard data={dashboardData} />;
            case 'premium':
                return <PremiumDashboard data={dashboardData} />;
            case 'guest':
            default:
                return <GuestDashboard data={dashboardData} />;
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="p-6 max-w-7xl mx-auto">
                {renderDashboard()}
            </div>
        </AppLayout>
    );
}
