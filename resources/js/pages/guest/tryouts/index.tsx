import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Clock,
    FileText,
    Lock,
    Trophy,
    Users,
    CheckCircle,
    AlertCircle,
    Star,
    Zap
} from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Tryout',
        href: '/tryouts',
    },
];

interface TryoutData {
    id: number;
    title: string;
    description: string;
    type: string;
    type_name: string;
    timer_type: string;
    timer_type_name: string;
    duration_minutes: number;
    period_start: string;
    period_end: string;
    max_attempts: number;
    passing_score: number;
    total_questions: number;
    total_subtests: number;
    is_accessible: boolean;
    is_locked: boolean;
    has_attempted: boolean;
    can_start: boolean;
    status_label: string;
    lock_message?: string;
}

interface StatsData {
    total_tryouts: number;
    available_for_guest: number;
    attempted_count: number;
    remaining_free: number;
}

interface MessageData {
    title: string;
    description: string;
    upgrade_cta: string;
}

interface GuestLimitations {
    message: string;
    restrictions: string[];
    premium_benefits: string[];
    upgrade_cta: string;
}

interface PageProps {
    tryouts: TryoutData[];
    stats: StatsData;
    message: MessageData;
    guest_limitations: GuestLimitations;
    [key: string]: any; // Index signature untuk TypeScript
}

export default function GuestTryoutsIndex() {
    const { tryouts, stats, message, guest_limitations } = usePage<PageProps>().props;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Tryout - Guest" />

            <div className="p-6 max-w-7xl mx-auto space-y-6">
                {/* Header Banner */}
                <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20">
                    <CardHeader className="text-center">
                        <CardTitle className="text-2xl font-bold text-blue-900 dark:text-blue-100 flex items-center justify-center gap-2">
                            <Trophy className="h-6 w-6" />
                            {message.title}
                        </CardTitle>
                        <CardDescription className="text-lg text-blue-700 dark:text-blue-200">
                            {message.description}
                        </CardDescription>
                        <div className="mt-4">
                            <Badge variant="secondary" className="bg-blue-100 text-blue-800 px-4 py-2">
                                <Zap className="h-4 w-4 mr-2" />
                                Mode Guest - Akses Terbatas
                            </Badge>
                        </div>
                    </CardHeader>
                </Card>

                {/* Stats Overview */}
                <div className="grid md:grid-cols-4 gap-4">
                    <Card>
                        <CardContent className="pt-6">
                            <div className="text-center">
                                <div className="text-2xl font-bold text-blue-600">{stats.total_tryouts}</div>
                                <div className="text-sm text-muted-foreground">Total Tryout</div>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="text-center">
                                <div className="text-2xl font-bold text-green-600">{stats.available_for_guest}</div>
                                <div className="text-sm text-muted-foreground">Tersedia Gratis</div>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="text-center">
                                <div className="text-2xl font-bold text-orange-600">{stats.attempted_count}</div>
                                <div className="text-sm text-muted-foreground">Sudah Dikerjakan</div>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="pt-6">
                            <div className="text-center">
                                <div className="text-2xl font-bold text-purple-600">{stats.remaining_free}</div>
                                <div className="text-sm text-muted-foreground">Sisa Gratis</div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Features Info */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Star className="h-5 w-5 text-yellow-500" />
                            Apa yang Bisa Anda Lakukan?
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid md:grid-cols-2 gap-4">
                            {guest_limitations.restrictions.map((restriction, index) => (
                                <div key={index} className="flex items-center gap-3 p-3 rounded-lg bg-red-50 dark:bg-red-950/20">
                                    <AlertCircle className="h-5 w-5 text-red-500" />
                                    <span>{restriction}</span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Tryouts Grid */}
                <div className="grid gap-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-semibold">Daftar Tryout Tersedia</h2>
                        <Badge variant="outline">
                            {tryouts.length} Tryout
                        </Badge>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {tryouts.map((tryout, index) => (
                            <Card key={tryout.id} className={`relative ${tryout.is_locked ? 'opacity-60' : ''}`}>
                                {tryout.is_locked && (
                                    <div className="absolute inset-0 bg-gray-900/20 rounded-lg flex items-center justify-center z-10">
                                        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg text-center shadow-lg">
                                            <Lock className="h-8 w-8 mx-auto mb-2 text-gray-500" />
                                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                                {tryout.lock_message}
                                            </p>
                                        </div>
                                    </div>
                                )}

                                <CardHeader>
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <CardTitle className="text-lg">{tryout.title}</CardTitle>
                                            <CardDescription className="mt-2">
                                                {tryout.description}
                                            </CardDescription>
                                        </div>
                                        <div className="ml-2 space-y-1">
                                            {tryout.is_accessible && (
                                                <Badge className="bg-green-100 text-green-800 block">
                                                    GRATIS
                                                </Badge>
                                            )}
                                            <Badge variant="outline" className="block text-xs">
                                                {tryout.status_label}
                                            </Badge>
                                        </div>
                                    </div>
                                </CardHeader>

                                <CardContent className="space-y-4">
                                    {/* Tryout Info */}
                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div className="flex items-center gap-2">
                                            <Clock className="h-4 w-4 text-muted-foreground" />
                                            <span>{tryout.duration_minutes} menit</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <FileText className="h-4 w-4 text-muted-foreground" />
                                            <span>{tryout.total_questions} soal</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Trophy className="h-4 w-4 text-muted-foreground" />
                                            <span>{tryout.type_name}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Users className="h-4 w-4 text-muted-foreground" />
                                            <span>{tryout.timer_type_name}</span>
                                        </div>
                                    </div>

                                    {/* Period Info */}
                                    <div className="text-xs text-muted-foreground">
                                        Periode: {new Date(tryout.period_start).toLocaleDateString('id-ID')} - {new Date(tryout.period_end).toLocaleDateString('id-ID')}
                                    </div>

                                    {/* Status Indicator */}
                                    {tryout.has_attempted && (
                                        <div className="p-2 bg-orange-50 dark:bg-orange-950/20 rounded-lg text-center">
                                            <p className="text-sm text-orange-800 dark:text-orange-200 font-medium">
                                                ✓ Sudah Dikerjakan
                                            </p>
                                        </div>
                                    )}

                                    {/* Action Button */}
                                    <div className="pt-2">
                                        {tryout.is_locked ? (
                                            <Button disabled className="w-full">
                                                <Lock className="h-4 w-4 mr-2" />
                                                Terkunci
                                            </Button>
                                        ) : tryout.has_attempted ? (
                                            <Button disabled className="w-full">
                                                Sudah Dikerjakan
                                            </Button>
                                        ) : tryout.can_start ? (
                                            <Button asChild className="w-full">
                                                <Link href={`/guest/tryouts/${tryout.id}`}>
                                                    Mulai Tryout
                                                </Link>
                                            </Button>
                                        ) : (
                                            <Button disabled className="w-full">
                                                Tidak Dapat Dimulai
                                            </Button>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>

                {/* Premium Benefits */}
                <Card className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20">
                    <CardHeader className="text-center">
                        <CardTitle className="text-xl text-purple-900 dark:text-purple-100">
                            {message.upgrade_cta}
                        </CardTitle>
                        <CardDescription className="text-purple-700 dark:text-purple-200">
                            Dapatkan akses unlimited ke semua tryout dengan fitur lengkap
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid md:grid-cols-2 gap-4 mb-6">
                            {guest_limitations.premium_benefits.map((benefit, index) => (
                                <div key={index} className="flex items-center gap-3 p-3 rounded-lg bg-white dark:bg-gray-800">
                                    <CheckCircle className="h-5 w-5 text-green-500" />
                                    <span className="text-sm">{benefit}</span>
                                </div>
                            ))}
                        </div>
                        <div className="text-center">
                            <Button size="lg" className="bg-purple-600 hover:bg-purple-700">
                                Upgrade ke Premium Sekarang
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
