import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { AlertCircle, ArrowLeft, BarChart3, CheckCircle, Clock, Crown, Download, Lock, Share2, Star, Target, Trophy, XCircle } from 'lucide-react';

interface TryoutData {
    id: number;
    title: string;
    type_name: string;
    passing_score: number;
}

interface SessionData {
    id: number;
    started_at: string;
    finished_at: string;
    duration_minutes: number;
}

interface ResultData {
    total_questions: number;
    correct_answers: number;
    wrong_answers: number;
    unanswered: number;
    total_score: number;
    percentage: number;
    passed: boolean;
}

interface SubtestAnalysis {
    id: number;
    name: string;
    total_questions: number;
    correct_answers: number;
    percentage: number;
}

interface GuestLimitations {
    message: string;
    restrictions: string[];
    premium_benefits: string[];
    upgrade_cta: string;
}

interface PageProps {
    tryout: TryoutData;
    session: SessionData;
    results: ResultData;
    subtest_analysis: SubtestAnalysis[];
    guest_limitations: GuestLimitations;
    [key: string]: any;
}

export default function GuestTryoutResult() {
    const { tryout, session, results, subtest_analysis, guest_limitations } = usePage<PageProps>().props;

    // Calculate additional metrics
    const accuracy =
        results.total_questions > 0 ? Math.round((results.correct_answers / (results.total_questions - results.unanswered)) * 100) || 0 : 0;

    const completionRate =
        results.total_questions > 0 ? Math.round(((results.total_questions - results.unanswered) / results.total_questions) * 100) : 0;

    // Get result status
    const getResultStatus = () => {
        if (results.passed) {
            return {
                icon: CheckCircle,
                color: 'text-green-600',
                bgColor: 'bg-green-50 dark:bg-green-950/20',
                borderColor: 'border-green-200',
                label: 'LULUS',
                message: 'Selamat! Anda telah mencapai nilai kelulusan.',
            };
        } else {
            return {
                icon: XCircle,
                color: 'text-red-600',
                bgColor: 'bg-red-50 dark:bg-red-950/20',
                borderColor: 'border-red-200',
                label: 'BELUM LULUS',
                message: 'Anda belum mencapai nilai kelulusan yang diperlukan.',
            };
        }
    };

    const resultStatus = getResultStatus();

    // Get performance level
    const getPerformanceLevel = () => {
        if (results.percentage >= 90) return { label: 'Excellent', color: 'text-green-600', bgColor: 'bg-green-100' };
        if (results.percentage >= 80) return { label: 'Good', color: 'text-blue-600', bgColor: 'bg-blue-100' };
        if (results.percentage >= 70) return { label: 'Fair', color: 'text-yellow-600', bgColor: 'bg-yellow-100' };
        if (results.percentage >= 60) return { label: 'Poor', color: 'text-orange-600', bgColor: 'bg-orange-100' };
        return { label: 'Very Poor', color: 'text-red-600', bgColor: 'bg-red-100' };
    };

    const performanceLevel = getPerformanceLevel();

    // Format duration
    const formatDuration = (minutes: number) => {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        if (hours > 0) {
            return `${hours}j ${mins}m`;
        }
        return `${mins} menit`;
    };

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Dashboard',
            href: '/dashboard',
        },
        {
            title: 'Hasil Tryout',
            href: '/guest/tryouts/result',
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
                <Head title={`Hasil Tryout - ${tryout.title}`} />

                <div className="mx-auto max-w-7xl px-4 py-6">
                    {/* Header */}
                    <div className="mb-6">
                        <div className="mb-4 flex items-center gap-3">
                            <Button variant="outline" size="sm" asChild>
                                <Link href="/guest/tryouts">
                                    <ArrowLeft className="mr-2 h-4 w-4" />
                                    Kembali ke Daftar Tryout
                                </Link>
                            </Button>
                        </div>

                        <div className="flex items-center gap-4">
                            <Trophy className="h-8 w-8 text-blue-600" />
                            <div>
                                <h1 className="text-2xl font-bold">{tryout.title}</h1>
                                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                                    <Badge variant="outline" className="gap-1">
                                        <Lock className="h-3 w-3" />
                                        Guest Mode
                                    </Badge>
                                    <span>•</span>
                                    <span>{tryout.type_name}</span>
                                    <span>•</span>
                                    <span>Selesai pada {new Date(session.finished_at).toLocaleString('id-ID')}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="grid gap-6 lg:grid-cols-3">
                        {/* Main Results */}
                        <div className="space-y-6 lg:col-span-2">
                            {/* Guest Limitations Alert */}
                            <Alert className="border-yellow-200 bg-yellow-50 dark:bg-yellow-950/20">
                                <Lock className="h-4 w-4 text-yellow-600" />
                                <AlertDescription className="text-yellow-800 dark:text-yellow-200">
                                    <strong>{guest_limitations.message}</strong>
                                    <div className="mt-2 text-sm">
                                        <p className="mb-2">Anda mendapat hasil basic. Upgrade ke Premium untuk:</p>
                                        <ul className="space-y-1">
                                            {guest_limitations.premium_benefits.map((benefit, index) => (
                                                <li key={index}>• {benefit}</li>
                                            ))}
                                        </ul>
                                    </div>
                                </AlertDescription>
                            </Alert>

                            {/* Result Status Card */}
                            <Card className={`${resultStatus.bgColor} ${resultStatus.borderColor}`}>
                                <CardContent className="p-6">
                                    <div className="flex items-center gap-4">
                                        <div className={`rounded-full p-3 ${resultStatus.bgColor}`}>
                                            <resultStatus.icon className={`h-8 w-8 ${resultStatus.color}`} />
                                        </div>
                                        <div className="flex-1">
                                            <div className="mb-2 flex items-center gap-3">
                                                <Badge variant="outline" className={`${resultStatus.color} border-current`}>
                                                    {resultStatus.label}
                                                </Badge>
                                                <Badge className={`${performanceLevel.color} ${performanceLevel.bgColor}`}>
                                                    {performanceLevel.label}
                                                </Badge>
                                            </div>
                                            <h2 className="mb-1 text-xl font-bold">{results.percentage}% Benar</h2>
                                            <p className={`text-sm ${resultStatus.color}`}>{resultStatus.message}</p>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-2xl font-bold">{results.correct_answers}</div>
                                            <div className="text-sm text-gray-600">dari {results.total_questions} soal</div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Detailed Results */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <BarChart3 className="h-5 w-5" />
                                        Hasil Detail
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    {/* Score Overview */}
                                    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                                        <div className="rounded-lg bg-green-50 p-4 text-center dark:bg-green-950/20">
                                            <CheckCircle className="mx-auto mb-2 h-6 w-6 text-green-600" />
                                            <div className="text-2xl font-bold text-green-600">{results.correct_answers}</div>
                                            <div className="text-sm text-gray-600">Benar</div>
                                        </div>
                                        <div className="rounded-lg bg-red-50 p-4 text-center dark:bg-red-950/20">
                                            <XCircle className="mx-auto mb-2 h-6 w-6 text-red-600" />
                                            <div className="text-2xl font-bold text-red-600">{results.wrong_answers}</div>
                                            <div className="text-sm text-gray-600">Salah</div>
                                        </div>
                                        <div className="rounded-lg bg-orange-50 p-4 text-center dark:bg-orange-950/20">
                                            <AlertCircle className="mx-auto mb-2 h-6 w-6 text-orange-600" />
                                            <div className="text-2xl font-bold text-orange-600">{results.unanswered}</div>
                                            <div className="text-sm text-gray-600">Kosong</div>
                                        </div>
                                        <div className="rounded-lg bg-blue-50 p-4 text-center dark:bg-blue-950/20">
                                            <Target className="mx-auto mb-2 h-6 w-6 text-blue-600" />
                                            <div className="text-2xl font-bold text-blue-600">{results.total_score}</div>
                                            <div className="text-sm text-gray-600">Poin</div>
                                        </div>
                                    </div>

                                    <Separator />

                                    {/* Performance Metrics */}
                                    <div className="space-y-4">
                                        <h4 className="font-medium">Metrik Performa</h4>
                                        <div className="space-y-3">
                                            <div>
                                                <div className="mb-1 flex justify-between text-sm">
                                                    <span>Tingkat Kebenaran</span>
                                                    <span>{results.percentage}%</span>
                                                </div>
                                                <Progress value={results.percentage} className="h-2" />
                                            </div>
                                            <div>
                                                <div className="mb-1 flex justify-between text-sm">
                                                    <span>Akurasi (dari yang dijawab)</span>
                                                    <span>{accuracy}%</span>
                                                </div>
                                                <Progress value={accuracy} className="h-2" />
                                            </div>
                                            <div>
                                                <div className="mb-1 flex justify-between text-sm">
                                                    <span>Tingkat Penyelesaian</span>
                                                    <span>{completionRate}%</span>
                                                </div>
                                                <Progress value={completionRate} className="h-2" />
                                            </div>
                                        </div>
                                    </div>

                                    <Separator />

                                    {/* Session Info */}
                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div className="flex items-center gap-2">
                                            <Clock className="h-4 w-4 text-gray-500" />
                                            <span>Waktu: {formatDuration(session.duration_minutes)}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Target className="h-4 w-4 text-gray-500" />
                                            <span>Passing Score: {tryout.passing_score}</span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Subtest Analysis */}
                            {subtest_analysis.length > 0 && (
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Analisis per Subtest</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-4">
                                            {subtest_analysis.map((subtest) => (
                                                <div key={subtest.id} className="rounded-lg border p-4">
                                                    <div className="mb-2 flex items-center justify-between">
                                                        <h4 className="font-medium">{subtest.name}</h4>
                                                        <Badge variant="outline">
                                                            {subtest.correct_answers}/{subtest.total_questions}
                                                        </Badge>
                                                    </div>
                                                    <div className="mb-2 flex justify-between text-sm text-gray-600">
                                                        <span>Tingkat Kebenaran</span>
                                                        <span>{subtest.percentage}%</span>
                                                    </div>
                                                    <Progress value={subtest.percentage} className="h-2" />
                                                </div>
                                            ))}
                                        </div>
                                    </CardContent>
                                </Card>
                            )}
                        </div>

                        {/* Sidebar */}
                        <div className="space-y-6">
                            {/* Quick Actions */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-sm">Aksi Cepat</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    <Button variant="outline" className="w-full justify-start" disabled>
                                        <Share2 className="mr-2 h-4 w-4" />
                                        Bagikan Hasil
                                        <Lock className="ml-auto h-3 w-3 text-gray-400" />
                                    </Button>
                                    <Button variant="outline" className="w-full justify-start" disabled>
                                        <Download className="mr-2 h-4 w-4" />
                                        Download Laporan
                                        <Lock className="ml-auto h-3 w-3 text-gray-400" />
                                    </Button>
                                    <p className="text-xs text-gray-500">Fitur ini tersedia untuk pengguna Premium</p>
                                </CardContent>
                            </Card>

                            {/* Premium Upgrade CTA */}
                            <Card className="border-purple-200 bg-gradient-to-br from-purple-50 to-indigo-50 dark:from-purple-950/20 dark:to-indigo-950/20">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2 text-sm text-purple-800 dark:text-purple-200">
                                        <Crown className="h-4 w-4" />
                                        Upgrade ke Premium
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <p className="text-sm text-purple-700 dark:text-purple-300">Dapatkan analisis lengkap dan fitur premium:</p>
                                    <ul className="space-y-1 text-xs text-purple-600 dark:text-purple-400">
                                        <li>✓ Ranking dan percentile</li>
                                        <li>✓ Pembahasan detail setiap soal</li>
                                        <li>✓ Analisis performa mendalam</li>
                                        <li>✓ Dapat mengulang berkali-kali</li>
                                        <li>✓ Download laporan PDF</li>
                                        <li>✓ Perbandingan dengan peserta lain</li>
                                    </ul>
                                    <Button size="sm" className="w-full bg-purple-600 hover:bg-purple-700">
                                        {guest_limitations.upgrade_cta}
                                    </Button>
                                </CardContent>
                            </Card>

                            {/* Locked Features Preview */}
                            <Card className="opacity-60">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2 text-sm">
                                        <Lock className="h-4 w-4 text-gray-400" />
                                        Ranking & Perbandingan
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    <div className="py-8 text-center">
                                        <Lock className="mx-auto mb-4 h-12 w-12 text-gray-300" />
                                        <p className="mb-2 text-sm text-gray-500">Fitur Premium</p>
                                        <p className="text-xs text-gray-400">Lihat ranking Anda dibanding peserta lain</p>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Study Tips */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2 text-sm">
                                        <Star className="h-4 w-4 text-yellow-500" />
                                        Tips Belajar
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    <div className="space-y-2 text-sm">
                                        {results.percentage < 60 && (
                                            <div className="rounded-lg bg-red-50 p-3 dark:bg-red-950/20">
                                                <p className="mb-1 font-medium text-red-800 dark:text-red-200">Perlu Perbaikan</p>
                                                <p className="text-xs text-red-600 dark:text-red-300">
                                                    Fokus pada pemahaman konsep dasar dan perbanyak latihan soal.
                                                </p>
                                            </div>
                                        )}
                                        {results.percentage >= 60 && results.percentage < 80 && (
                                            <div className="rounded-lg bg-yellow-50 p-3 dark:bg-yellow-950/20">
                                                <p className="mb-1 font-medium text-yellow-800 dark:text-yellow-200">Cukup Baik</p>
                                                <p className="text-xs text-yellow-600 dark:text-yellow-300">
                                                    Tingkatkan kecepatan dan akurasi dalam mengerjakan soal.
                                                </p>
                                            </div>
                                        )}
                                        {results.percentage >= 80 && (
                                            <div className="rounded-lg bg-green-50 p-3 dark:bg-green-950/20">
                                                <p className="mb-1 font-medium text-green-800 dark:text-green-200">Sangat Baik</p>
                                                <p className="text-xs text-green-600 dark:text-green-300">
                                                    Pertahankan performa dan coba tryout yang lebih menantang.
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
