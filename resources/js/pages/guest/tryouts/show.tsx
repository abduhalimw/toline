import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import {
    Clock,
    FileText,
    Trophy,
    Users,
    CheckCircle,
    AlertCircle,
    Star,
    Zap,
    Play,
    Calendar,
    Target,
    Timer
} from 'lucide-react';
import { useState } from 'react';

interface SubtestData {
    id: number;
    name: string;
    description: string;
    subject_name: string;
    duration_minutes: number;
    questions_count: number;
    total_points: number;
    order: number;
}

interface SessionData {
    id: number;
    started_at: string;
    finished_at: string | null;
    status: string;
    duration_minutes: number;
}

interface TryoutData {
    id: number;
    title: string;
    description: string;
    instructions: string;
    type: string;
    type_name: string;
    timer_type: string;
    timer_type_name: string;
    duration_minutes: number;
    period_start: string;
    period_end: string;
    max_attempts: number;
    passing_score: number;
    shuffle_questions: boolean;
    show_result_immediately: boolean;
    allow_review: boolean;
    status: string;
    subtests: SubtestData[];
    total_questions: number;
    total_points: number;
    estimated_duration: number;
    has_attempted: boolean;
    can_start: boolean;
}

interface GuestLimitations {
    message: string;
    restrictions: string[];
    premium_benefits: string[];
    upgrade_cta: string;
}

interface PageProps {
    tryout: TryoutData;
    session: SessionData | null;
    can_start: boolean;
    guest_limitations: GuestLimitations;
    [key: string]: any; // Index signature untuk TypeScript
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Tryout',
        href: '/guest/tryouts',
    },
    {
        title: 'Detail Tryout',
        href: '#',
    },
];

export default function GuestTryoutShow() {
    const { tryout, session, can_start, guest_limitations } = usePage<PageProps>().props;
    const [isStarting, setIsStarting] = useState(false);

    const handleStartTryout = async () => {
        setIsStarting(true);

        try {
            const response = await fetch(`/guest/tryouts/${tryout.id}/start`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
            });

            const data = await response.json();

            if (data.success) {
                router.visit(data.redirect_url);
            } else {
                alert(data.error || 'Terjadi kesalahan');
            }
        } catch (error) {
            console.error('Error starting tryout:', error);
            alert('Terjadi kesalahan saat memulai tryout');
        } finally {
            setIsStarting(false);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`${tryout.title} - Guest Tryout`} />

            <div className="p-6 max-w-7xl mx-auto space-y-6">
                {/* Header */}
                <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20">
                    <CardHeader>
                        <div className="flex items-start justify-between">
                            <div>
                                <CardTitle className="text-2xl font-bold text-blue-900 dark:text-blue-100">
                                    {tryout.title}
                                </CardTitle>
                                <CardDescription className="text-lg text-blue-700 dark:text-blue-200 mt-2">
                                    {tryout.description}
                                </CardDescription>
                            </div>
                            <Badge className="bg-green-100 text-green-800">
                                <Zap className="h-4 w-4 mr-1" />
                                GRATIS
                            </Badge>
                        </div>
                    </CardHeader>
                </Card>

                {/* Guest Limitations Message */}
                <Card className="border-yellow-200 bg-yellow-50 dark:bg-yellow-950/20">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-3 mb-4">
                            <AlertCircle className="h-5 w-5 text-yellow-600" />
                            <p className="text-yellow-800 dark:text-yellow-200 font-medium">{guest_limitations.message}</p>
                        </div>
                        <div className="grid md:grid-cols-2 gap-3">
                            {guest_limitations.restrictions.map((restriction, index) => (
                                <div key={index} className="flex items-center gap-2 text-sm text-yellow-700 dark:text-yellow-300">
                                    <span>•</span>
                                    <span>{restriction}</span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Session Status */}
                {session && (
                    <Card className="border-orange-200 bg-orange-50 dark:bg-orange-950/20">
                        <CardContent className="pt-6">
                            <div className="flex items-center gap-3">
                                <CheckCircle className="h-5 w-5 text-orange-600" />
                                <div>
                                    <p className="text-orange-800 dark:text-orange-200 font-medium">
                                        Anda sudah mengerjakan tryout ini
                                    </p>
                                    <p className="text-sm text-orange-700 dark:text-orange-300">
                                        Status: {session.status === 'completed' ? 'Selesai' : 'Dalam Progress'} •
                                        Dimulai: {new Date(session.started_at).toLocaleString('id-ID')}
                                        {session.finished_at && ` • Selesai: ${new Date(session.finished_at).toLocaleString('id-ID')}`}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}

                <div className="grid lg:grid-cols-3 gap-6">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Tryout Info */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Trophy className="h-5 w-5 text-yellow-500" />
                                    Informasi Tryout
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="grid md:grid-cols-2 gap-4">
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-3">
                                            <Clock className="h-5 w-5 text-muted-foreground" />
                                            <div>
                                                <p className="font-medium">Durasi</p>
                                                <p className="text-sm text-muted-foreground">{tryout.duration_minutes} menit</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <FileText className="h-5 w-5 text-muted-foreground" />
                                            <div>
                                                <p className="font-medium">Total Soal</p>
                                                <p className="text-sm text-muted-foreground">{tryout.total_questions} soal</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <Target className="h-5 w-5 text-muted-foreground" />
                                            <div>
                                                <p className="font-medium">Nilai Passing</p>
                                                <p className="text-sm text-muted-foreground">{tryout.passing_score} poin</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-3">
                                            <Trophy className="h-5 w-5 text-muted-foreground" />
                                            <div>
                                                <p className="font-medium">Tipe</p>
                                                <p className="text-sm text-muted-foreground">{tryout.type_name}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <Timer className="h-5 w-5 text-muted-foreground" />
                                            <div>
                                                <p className="font-medium">Tipe Waktu</p>
                                                <p className="text-sm text-muted-foreground">{tryout.timer_type_name}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <Calendar className="h-5 w-5 text-muted-foreground" />
                                            <div>
                                                <p className="font-medium">Periode</p>
                                                <p className="text-sm text-muted-foreground">
                                                    {new Date(tryout.period_start).toLocaleDateString('id-ID')} - {new Date(tryout.period_end).toLocaleDateString('id-ID')}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Subtests */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <FileText className="h-5 w-5 text-blue-500" />
                                    Daftar Subtes ({tryout.subtests.length})
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {tryout.subtests.map((subtest, index) => (
                                        <div key={subtest.id} className="p-4 border rounded-lg">
                                            <div className="flex items-center justify-between mb-2">
                                                <h4 className="font-medium">{subtest.name}</h4>
                                                <Badge variant="outline">Subtes {subtest.order}</Badge>
                                            </div>
                                            {subtest.description && (
                                                <p className="text-sm text-muted-foreground mb-3">{subtest.description}</p>
                                            )}
                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-muted-foreground">
                                                <div>
                                                    <span className="font-medium">{subtest.questions_count}</span> soal
                                                </div>
                                                <div>
                                                    <span className="font-medium">{subtest.duration_minutes}</span> menit
                                                </div>
                                                <div>
                                                    <span className="font-medium">{subtest.total_points}</span> poin
                                                </div>
                                                <div>
                                                    <span className="font-medium">{subtest.subject_name}</span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Instructions */}
                        {tryout.instructions && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Petunjuk Pengerjaan</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="prose prose-sm dark:prose-invert max-w-none">
                                        <div dangerouslySetInnerHTML={{ __html: tryout.instructions }} />
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Quick Stats */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Ringkasan</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="text-center p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                                    <div className="text-2xl font-bold text-blue-600">{tryout.total_questions}</div>
                                    <div className="text-sm text-muted-foreground">Total Soal</div>
                                </div>
                                <div className="text-center p-4 bg-green-50 dark:bg-green-950/20 rounded-lg">
                                    <div className="text-2xl font-bold text-green-600">{tryout.estimated_duration}</div>
                                    <div className="text-sm text-muted-foreground">Estimasi Menit</div>
                                </div>
                                <div className="text-center p-4 bg-purple-50 dark:bg-purple-950/20 rounded-lg">
                                    <div className="text-2xl font-bold text-purple-600">{tryout.total_points}</div>
                                    <div className="text-sm text-muted-foreground">Total Poin</div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Guest Limitations */}
                        <Card className="border-yellow-200 bg-yellow-50 dark:bg-yellow-950/20">
                            <CardHeader>
                                <CardTitle className="text-lg text-yellow-800 dark:text-yellow-200">
                                    Mode Guest
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {guest_limitations.restrictions.map((restriction, index) => (
                                    <div key={index} className="flex items-center gap-2 text-sm">
                                        <AlertCircle className="h-4 w-4 text-red-500" />
                                        <span>{restriction}</span>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>

                        {/* Action Buttons */}
                        <Card>
                            <CardContent className="pt-6">
                                {can_start ? (
                                    <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                            <Button className="w-full" size="lg">
                                                <Play className="h-4 w-4 mr-2" />
                                                Mulai Tryout
                                            </Button>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent>
                                            <AlertDialogHeader>
                                                <AlertDialogTitle>Konfirmasi Mulai Tryout</AlertDialogTitle>
                                                <AlertDialogDescription asChild>
                                                    <div className="space-y-4">
                                                        <p>Anda akan memulai tryout <strong>{tryout.title}</strong></p>

                                                        <div className="bg-blue-50 dark:bg-blue-950/20 p-4 rounded-lg">
                                                            <h4 className="font-medium mb-2">Detail Tryout:</h4>
                                                            <ul className="text-sm space-y-1">
                                                                <li>• Durasi: {tryout.duration_minutes} menit</li>
                                                                <li>• Total Soal: {tryout.total_questions} soal</li>
                                                                <li>• Tipe Waktu: {tryout.timer_type_name}</li>
                                                                <li>• Nilai Passing: {tryout.passing_score} poin</li>
                                                            </ul>
                                                        </div>

                                                        <div className="bg-yellow-50 dark:bg-yellow-950/20 p-4 rounded-lg">
                                                            <h4 className="font-medium mb-2 text-yellow-800 dark:text-yellow-200">Aturan Guest:</h4>
                                                            <ul className="text-sm space-y-1 text-yellow-700 dark:text-yellow-300">
                                                                {guest_limitations.restrictions.map((restriction, index) => (
                                                                    <li key={index}>• {restriction}</li>
                                                                ))}
                                                            </ul>
                                                        </div>

                                                        <p className="text-sm text-muted-foreground">
                                                            Pastikan koneksi internet stabil dan siapkan waktu yang cukup.
                                                        </p>
                                                    </div>
                                                </AlertDialogDescription>
                                            </AlertDialogHeader>
                                            <AlertDialogFooter>
                                                <Button variant="outline">
                                                    Batal
                                                </Button>
                                                <Button
                                                    onClick={handleStartTryout}
                                                    disabled={isStarting}
                                                >
                                                    {isStarting ? 'Memulai...' : 'Mulai Tryout'}
                                                </Button>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>
                                ) : (
                                    <Button disabled className="w-full" size="lg">
                                        {tryout.has_attempted ? 'Sudah Dikerjakan' : 'Tidak Dapat Dimulai'}
                                    </Button>
                                )}

                                <Button asChild variant="outline" className="w-full mt-3">
                                    <Link href="/guest/tryouts">
                                        Kembali ke Daftar
                                    </Link>
                                </Button>

                                {/* View Result Button if already attempted */}
                                {session && session.status === 'completed' && (
                                    <Button asChild className="w-full mt-3" variant="secondary">
                                        <Link href={`/guest/tryouts/${tryout.id}/result/${session.id}`}>
                                            Lihat Hasil
                                        </Link>
                                    </Button>
                                )}
                            </CardContent>
                        </Card>

                        {/* Upgrade CTA */}
                        <Card className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20">
                            <CardHeader>
                                <CardTitle className="text-lg text-purple-900 dark:text-purple-100">
                                    Upgrade Premium
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3 text-sm">
                                    {guest_limitations.premium_benefits.slice(0, 3).map((benefit, index) => (
                                        <div key={index} className="flex items-center gap-2">
                                            <Star className="h-4 w-4 text-yellow-500" />
                                            <span>{benefit}</span>
                                        </div>
                                    ))}
                                </div>
                                <Button className="w-full mt-4 bg-purple-600 hover:bg-purple-700">
                                    Upgrade Sekarang
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
