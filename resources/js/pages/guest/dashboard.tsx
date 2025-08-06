import { Head, Link } from '@inertiajs/react';
import {
    Trophy,
    Play,
    Target,
    BookOpen,
    Users,
    TrendingUp,
    Star,
    ArrowRight,
    CheckCircle,
    Calendar,
    Award,
    Zap
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface GuestDashboardProps {
    dashboardData: {
        welcome_message: string;
        tagline: string;
        promotional_banner: {
            title: string;
            description: string;
            features: string[];
        };
        tryout_preview: {
            ui: { name: string; pendaftar: number; daya_tampung: number; passing_grade: number };
            ugm: { name: string; pendaftar: number; daya_tampung: number; passing_grade: number };
            itb: { name: string; pendaftar: number; daya_tampung: number; passing_grade: number };
        };
        statistics: {
            total_students: number;
            success_rate: number;
            available_tryouts: number;
            universities_covered: number;
        };
        latest_news: Array<{
            id: number;
            title: string;
            excerpt: string;
            date: string;
        }>;
        cta_buttons: {
            primary: { text: string; route: string; type: string };
            secondary: { text: string; route: string; type: string };
        };
        testimonials: Array<{
            name: string;
            university: string;
            message: string;
            score: number;
        }>;
    };
}

export default function GuestDashboard({ dashboardData }: GuestDashboardProps) {
    const formatNumber = (num: number) => {
        return new Intl.NumberFormat('id-ID').format(num);
    };

    return (
        <AppLayout>
            <Head title="Dashboard - TOONLINE" />

            <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-blue-900">
                {/* Hero Section */}
                <div className="relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-indigo-600/10 dark:from-blue-400/5 dark:to-indigo-400/5"></div>
                    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                        <div className="text-center">
                            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 dark:text-white mb-4">
                                {dashboardData.welcome_message}
                            </h1>
                            <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-2xl mx-auto">
                                {dashboardData.tagline}
                            </p>

                            {/* CTA Buttons */}
                            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
                                <Button asChild size="lg" className="text-lg px-8 py-6">
                                    <Link href={route(dashboardData.cta_buttons.primary.route)}>
                                        <Zap className="mr-2 h-5 w-5" />
                                        {dashboardData.cta_buttons.primary.text}
                                    </Link>
                                </Button>
                                <Button asChild variant="outline" size="lg" className="text-lg px-8 py-6">
                                    <Link href={route(dashboardData.cta_buttons.secondary.route)}>
                                        <Trophy className="mr-2 h-5 w-5" />
                                        {dashboardData.cta_buttons.secondary.text}
                                    </Link>
                                </Button>
                            </div>

                            {/* Statistics Cards */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
                                <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
                                    <CardContent className="p-6 text-center">
                                        <Users className="h-8 w-8 mx-auto mb-2 text-blue-600 dark:text-blue-400" />
                                        <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                            {formatNumber(dashboardData.statistics.total_students)}
                                        </div>
                                        <div className="text-sm text-gray-600 dark:text-gray-400">Siswa Aktif</div>
                                    </CardContent>
                                </Card>

                                <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
                                    <CardContent className="p-6 text-center">
                                        <TrendingUp className="h-8 w-8 mx-auto mb-2 text-green-600 dark:text-green-400" />
                                        <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                            {dashboardData.statistics.success_rate}%
                                        </div>
                                        <div className="text-sm text-gray-600 dark:text-gray-400">Tingkat Keberhasilan</div>
                                    </CardContent>
                                </Card>

                                <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
                                    <CardContent className="p-6 text-center">
                                        <Trophy className="h-8 w-8 mx-auto mb-2 text-yellow-600 dark:text-yellow-400" />
                                        <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                            {dashboardData.statistics.available_tryouts}
                                        </div>
                                        <div className="text-sm text-gray-600 dark:text-gray-400">Tryout Tersedia</div>
                                    </CardContent>
                                </Card>

                                <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
                                    <CardContent className="p-6 text-center">
                                        <Target className="h-8 w-8 mx-auto mb-2 text-purple-600 dark:text-purple-400" />
                                        <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                            {dashboardData.statistics.universities_covered}
                                        </div>
                                        <div className="text-sm text-gray-600 dark:text-gray-400">PTN Tercakup</div>
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Features Section */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                    <Card className="mb-12 bg-gradient-to-r from-blue-600 to-indigo-600 border-0 text-white">
                        <CardContent className="p-8">
                            <div className="grid md:grid-cols-2 gap-8 items-center">
                                <div>
                                    <h2 className="text-3xl font-bold mb-4">
                                        {dashboardData.promotional_banner.title}
                                    </h2>
                                    <p className="text-blue-100 mb-6">
                                        {dashboardData.promotional_banner.description}
                                    </p>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {dashboardData.promotional_banner.features.map((feature, index) => (
                                            <div key={index} className="flex items-center">
                                                <CheckCircle className="h-5 w-5 mr-2 text-green-300" />
                                                <span className="text-sm">{feature}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div className="text-center">
                                    <Award className="h-32 w-32 mx-auto mb-4 text-blue-200" />
                                    <Button asChild variant="secondary" size="lg">
                                        <Link href={route('register')}>
                                            Mulai Sekarang
                                            <ArrowRight className="ml-2 h-4 w-4" />
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* University Preview */}
                    <div className="mb-16">
                        <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-8">
                            PTN Favorit & Tingkat Persaingan
                        </h2>
                        <div className="grid md:grid-cols-3 gap-6">
                            {Object.entries(dashboardData.tryout_preview).map(([key, university]) => (
                                <Card key={key} className="hover:shadow-lg transition-shadow">
                                    <CardHeader>
                                        <CardTitle className="flex items-center justify-between">
                                            <span className="text-lg">{university.name}</span>
                                            <Badge variant="secondary">
                                                PG: {university.passing_grade}
                                            </Badge>
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-3">
                                            <div className="flex justify-between">
                                                <span className="text-gray-600 dark:text-gray-400">Pendaftar:</span>
                                                <span className="font-semibold">{formatNumber(university.pendaftar)}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600 dark:text-gray-400">Daya Tampung:</span>
                                                <span className="font-semibold">{formatNumber(university.daya_tampung)}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600 dark:text-gray-400">Persaingan:</span>
                                                <span className="font-semibold text-red-600">
                                                    1:{Math.round(university.pendaftar / university.daya_tampung)}
                                                </span>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>

                    {/* Testimonials */}
                    <div className="mb-16">
                        <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-8">
                            Testimoni Siswa Berprestasi
                        </h2>
                        <div className="grid md:grid-cols-3 gap-6">
                            {dashboardData.testimonials.map((testimonial, index) => (
                                <Card key={index} className="hover:shadow-lg transition-shadow">
                                    <CardContent className="p-6">
                                        <div className="flex items-center mb-4">
                                            <div className="flex-1">
                                                <h4 className="font-semibold text-gray-900 dark:text-white">
                                                    {testimonial.name}
                                                </h4>
                                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                                    {testimonial.university}
                                                </p>
                                            </div>
                                            <Badge variant="outline" className="ml-2">
                                                Score: {testimonial.score}
                                            </Badge>
                                        </div>
                                        <div className="flex mb-3">
                                            {[...Array(5)].map((_, i) => (
                                                <Star key={i} className="h-4 w-4 text-yellow-400 fill-current" />
                                            ))}
                                        </div>
                                        <p className="text-gray-700 dark:text-gray-300 text-sm italic">
                                            "{testimonial.message}"
                                        </p>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>

                    {/* Latest News */}
                    <div>
                        <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-8">
                            Berita & Update Terbaru
                        </h2>
                        <div className="grid md:grid-cols-3 gap-6">
                            {dashboardData.latest_news.map((news) => (
                                <Card key={news.id} className="hover:shadow-lg transition-shadow">
                                    <CardContent className="p-6">
                                        <div className="flex items-center mb-3">
                                            <Calendar className="h-4 w-4 text-gray-500 mr-2" />
                                            <span className="text-sm text-gray-500">{news.date}</span>
                                        </div>
                                        <h3 className="font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2">
                                            {news.title}
                                        </h3>
                                        <p className="text-gray-600 dark:text-gray-400 text-sm line-clamp-3 mb-4">
                                            {news.excerpt}
                                        </p>
                                        <Button variant="ghost" size="sm" className="p-0 h-auto">
                                            Baca Selengkapnya
                                            <ArrowRight className="ml-1 h-3 w-3" />
                                        </Button>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Final CTA Section */}
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 py-16">
                    <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
                        <h2 className="text-3xl font-bold text-white mb-4">
                            Siap Meraih PTN Impianmu?
                        </h2>
                        <p className="text-xl text-blue-100 mb-8">
                            Bergabung dengan ribuan siswa yang telah merasakan manfaat TOONLINE
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Button asChild size="lg" variant="secondary" className="text-lg px-8 py-6">
                                <Link href={route('register')}>
                                    Daftar Gratis Sekarang
                                </Link>
                            </Button>
                            <Button asChild size="lg" variant="outline" className="text-lg px-8 py-6 border-white text-white hover:bg-white hover:text-blue-600">
                                <Link href={route('guest.tryouts.index')}>
                                    Coba Tryout Gratis
                                </Link>
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
