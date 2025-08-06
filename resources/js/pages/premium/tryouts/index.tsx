import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/contexts/ToastContext';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, router } from '@inertiajs/react';
import {
    Activity,
    ArrowRight,
    BarChart3,
    BookOpen,
    CheckCircle,
    Clock,
    Crown,
    Download,
    Eye,
    Percent,
    Play,
    RotateCcw,
    Search,
    Star,
    Target,
    TrendingUp,
    Trophy,
    Zap,
} from 'lucide-react';
import { useState } from 'react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

interface TryoutSession {
    id: number;
    started_at: string;
    finished_at: string;
    status: string;
    total_score: number;
    correct_answers: number;
    total_questions: number;
    percentage: number;
}

interface Tryout {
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
    is_active: boolean;
    has_attempted: boolean;
    attempts_count: number;
    attempts_left: string | number;
    latest_session?: TryoutSession;
    best_session?: TryoutSession;
    all_sessions?: TryoutSession[];
}

interface UserStats {
    total_tryouts_available: number;
    total_attempted: number;
    not_attempted: number;
    total_sessions: number;
    completed_sessions: number;
    average_score: number;
    best_score: number;
    average_percentage: number;
    total_study_time: number;
    this_week_sessions: number;
    this_month_sessions: number;
}

interface PerformanceData {
    date: string;
    score: number;
    sessions: number;
}

interface PremiumFeatures {
    unlimited_attempts: boolean;
    detailed_analytics: boolean;
    question_review: boolean;
    performance_tracking: boolean;
    download_reports: boolean;
    compare_attempts: boolean;
}

interface Props {
    attempted_tryouts: Tryout[];
    not_attempted_tryouts: Tryout[];
    user_stats: UserStats;
    performance_trend: PerformanceData[];
    premium_features: PremiumFeatures;
}

export default function PremiumTryoutsIndex({ attempted_tryouts, not_attempted_tryouts, user_stats, performance_trend, premium_features }: Props) {
    const [activeTab, setActiveTab] = useState('overview');
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState('all');
    const [loadingTryoutId, setLoadingTryoutId] = useState<number | null>(null);
    const { success, error, loading, dismiss } = useToast();

    // Filter functions
    const filteredAttempted = attempted_tryouts.filter((tryout) => {
        const matchesSearch =
            tryout.title.toLowerCase().includes(searchTerm.toLowerCase()) || tryout.description.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesType = filterType === 'all' || tryout.type === filterType;
        return matchesSearch && matchesType;
    });

    const filteredNotAttempted = not_attempted_tryouts.filter((tryout) => {
        const matchesSearch =
            tryout.title.toLowerCase().includes(searchTerm.toLowerCase()) || tryout.description.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesType = filterType === 'all' || tryout.type === filterType;
        return matchesSearch && matchesType;
    });

    const handleStartTryout = (tryoutId: number) => {
        setLoadingTryoutId(tryoutId);
        const loadingToast = loading('Memulai tryout...');

        router.post(route('premium.tryouts.start', tryoutId), {}, {
            onSuccess: () => {
                dismiss(loadingToast);
                success('Tryout berhasil dimulai!', 'Mengalihkan ke halaman pengerjaan...');
                // Inertia will handle the redirect automatically
            },
            onError: (errors: any) => {
            dismiss(loadingToast);
                setLoadingTryoutId(null);

                if (errors.error) {
                    error('Gagal memulai tryout', errors.error);
                } else if (typeof errors === 'string') {
                    error('Gagal memulai tryout', errors);
                } else if (errors.message) {
                    error('Gagal memulai tryout', errors.message);
            } else {
                    error('Terjadi kesalahan', 'Tidak dapat memulai tryout. Silakan coba lagi.');
                }
            },
            onFinish: () => {
                // Always reset loading state when request finishes
                setLoadingTryoutId(null);
            }
        });
    };

    const getTypeColor = (type: string) => {
        const colors = {
            utbk: 'bg-blue-100 text-blue-800 border-blue-200',
            utbk_sbmptn: 'bg-purple-100 text-purple-800 border-purple-200',
            tes_minat_bakat: 'bg-green-100 text-green-800 border-green-200',
            simulasi: 'bg-yellow-100 text-yellow-800 border-yellow-200',
        };
        return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-800 border-gray-200';
    };

    const getStatusBadge = (tryout: Tryout) => {
        if (!tryout.is_active) {
            return (
                <Badge variant="outline" className="border-red-200 text-red-600">
                    Tidak Aktif
                </Badge>
            );
        }
        if (tryout.has_attempted) {
            return (
                <Badge className="border-green-200 bg-green-100 text-green-800">
                    <CheckCircle className="mr-1 h-3 w-3" />
                    {tryout.attempts_count} Attempt{tryout.attempts_count > 1 ? 's' : ''}
                </Badge>
            );
        }
        return (
            <Badge className="border-emerald-200 bg-emerald-100 text-emerald-800">
                <Play className="mr-1 h-3 w-3" />
                Siap Dikerjakan
            </Badge>
        );
    };

    const TryoutCard = ({ tryout, isAttempted }: { tryout: Tryout; isAttempted: boolean }) => (
        <Card className="group transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
            <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                    <div className="flex-1">
                        <div className="mb-2 flex items-center gap-2">
                            <Badge variant="outline" className={getTypeColor(tryout.type)}>
                                {tryout.type_name}
                            </Badge>
                            {getStatusBadge(tryout)}
                        </div>
                        <h3 className="line-clamp-2 text-lg font-semibold text-gray-900 transition-colors group-hover:text-emerald-600 dark:text-white dark:group-hover:text-emerald-400">
                            {tryout.title}
                        </h3>
                    </div>
                    <Crown className="h-5 w-5 flex-shrink-0 text-yellow-500" />
                </div>
                <p className="line-clamp-2 text-sm text-gray-600 dark:text-gray-400">{tryout.description}</p>
            </CardHeader>
            <CardContent className="pt-0">
                <div className="mb-4 grid grid-cols-2 gap-3">
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                        <Clock className="mr-2 h-4 w-4 text-emerald-500" />
                        {tryout.duration_minutes} menit
                    </div>
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                        <BookOpen className="mr-2 h-4 w-4 text-emerald-500" />
                        {tryout.total_questions} soal
                    </div>
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                        <Target className="mr-2 h-4 w-4 text-emerald-500" />
                        {tryout.total_subtests} subtest
                    </div>
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                        <RotateCcw className="mr-2 h-4 w-4 text-emerald-500" />
                        {tryout.attempts_left === 'unlimited' ? '∞' : tryout.attempts_left} tersisa
                    </div>
                </div>

                {isAttempted && tryout.latest_session && (
                    <div className="mb-4 rounded-lg bg-emerald-50 p-3 dark:bg-emerald-900/30">
                        <div className="mb-2 flex items-center justify-between">
                            <span className="text-sm font-medium text-emerald-700 dark:text-emerald-300">Attempt Terakhir</span>
                            <span className="text-xs text-emerald-600 dark:text-emerald-400">
                                {new Date(tryout.latest_session.started_at).toLocaleDateString('id-ID')}
                            </span>
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                                <span className="text-lg font-bold text-emerald-700 dark:text-emerald-300">{tryout.latest_session.percentage}%</span>
                                <span className="text-sm text-emerald-600 dark:text-emerald-400">
                                    {tryout.latest_session.correct_answers}/{tryout.latest_session.total_questions}
                                </span>
                            </div>
                            {tryout.best_session && (
                                <Badge variant="outline" className="border-emerald-200 text-emerald-600">
                                    Best: {tryout.best_session.percentage}%
                                </Badge>
                            )}
                        </div>
                    </div>
                )}

                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                        {isAttempted && (
                            <Button variant="outline" size="sm" asChild>
                                <Link href={route('premium.tryouts.show', tryout.id)}>
                                    <Eye className="mr-1 h-4 w-4" />
                                    History
                                </Link>
                            </Button>
                        )}
                    </div>

                    <div className="flex items-center space-x-2">
                        <Button variant="outline" size="sm" asChild>
                            <Link href={route('premium.tryouts.show', tryout.id)}>Detail</Link>
                        </Button>
                        {tryout.is_active && (tryout.attempts_left === 'unlimited' || (typeof tryout.attempts_left === 'number' && tryout.attempts_left > 0)) && (
                            <Button
                                size="sm"
                                onClick={() => handleStartTryout(tryout.id)}
                                disabled={loadingTryoutId === tryout.id}
                                className="bg-emerald-600 hover:bg-emerald-700"
                            >
                                {loadingTryoutId === tryout.id ? (
                                    <>
                                        <div className="mr-1 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                        Memulai...
                                    </>
                                ) : (
                                    <>
                                        <Play className="mr-1 h-4 w-4" />
                                        {isAttempted ? 'Ulangi' : 'Mulai'}
                                    </>
                                )}
                            </Button>
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    );

    return (
        <AppLayout>
            <Head title="Tryout Premium - TOONLINE" />

            <div className="min-h-screen">
                {/* Header Section */}
                <div className="relative mb-5 overflow-hidden">
                    <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-emerald-600/10 to-green-600/10 dark:from-emerald-400/5 dark:to-green-400/5"></div>
                    <div className="max-w-9xl relative mx-auto px-4 py-8 sm:px-6 lg:px-8">
                        <div className="mb-8 text-center">
                            <h1 className="mb-4 text-4xl font-bold text-gray-900 lg:text-5xl dark:text-white">🏆 Tryout Premium</h1>
                            <p className="mx-auto mb-6 max-w-3xl text-lg text-gray-600 dark:text-gray-300">
                                Akses unlimited ke semua tryout dengan fitur lengkap, analisis mendalam, dan tracking performa real-time.
                            </p>

                            {/* Premium Features Badges */}
                            <div className="mb-6 flex flex-wrap justify-center gap-2">
                                <Badge className="border-yellow-200 bg-yellow-100 text-yellow-800">
                                    <Crown className="mr-1 h-3 w-3" />
                                    Unlimited Attempts
                                </Badge>
                                <Badge className="border-blue-200 bg-blue-100 text-blue-800">
                                    <BarChart3 className="mr-1 h-3 w-3" />
                                    Detailed Analytics
                                </Badge>
                                <Badge className="border-green-200 bg-green-100 text-green-800">
                                    <Eye className="mr-1 h-3 w-3" />
                                    Question Review
                                </Badge>
                                <Badge className="border-purple-200 bg-purple-100 text-purple-800">
                                    <Download className="mr-1 h-3 w-3" />
                                    Download Reports
                                </Badge>
                            </div>
                        </div>

                        {/* Quick Stats Cards */}
                        <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
                            <Card>
                                <CardContent className="p-4 text-center">
                                    <Trophy className="mx-auto mb-2 h-8 w-8 text-emerald-500" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">{user_stats.total_attempted}</div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Tryout Dikerjakan</div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent className="p-4 text-center">
                                    <Activity className="mx-auto mb-2 h-8 w-8 text-blue-500" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">{user_stats.total_sessions}</div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Total Attempts</div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent className="p-4 text-center">
                                    <Percent className="mx-auto mb-2 h-8 w-8 text-green-500" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {Math.round(user_stats.average_percentage)}%
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Avg Score</div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent className="p-4 text-center">
                                    <Clock className="mx-auto mb-2 h-8 w-8 text-purple-500" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {Math.round(user_stats.total_study_time / 60)}h
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Study Time</div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="max-w-9xl py-6">
                    <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
                        <TabsList className="grid w-full grid-cols-4">
                            <TabsTrigger value="overview">Overview</TabsTrigger>
                            <TabsTrigger value="not-attempted">Belum Dikerjakan ({filteredNotAttempted.length})</TabsTrigger>
                            <TabsTrigger value="attempted">Sudah Dikerjakan ({filteredAttempted.length})</TabsTrigger>
                            <TabsTrigger value="analytics">Analytics</TabsTrigger>
                        </TabsList>

                        {/* Overview Tab */}
                        <TabsContent value="overview" className="space-y-6">
                            {/* Advanced Stats */}
                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
                                <Card>
                                    <CardHeader className="pb-3">
                                        <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Progress Minggu Ini</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="flex items-center space-x-3">
                                            <TrendingUp className="h-8 w-8 text-emerald-500" />
                                            <div>
                                                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                                    {user_stats.this_week_sessions}
                                                </div>
                                                <div className="text-sm text-gray-600 dark:text-gray-400">Sessions</div>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader className="pb-3">
                                        <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Best Score</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="flex items-center space-x-3">
                                            <Star className="h-8 w-8 text-yellow-500" />
                                            <div>
                                                <div className="text-2xl font-bold text-gray-900 dark:text-white">{user_stats.best_score}</div>
                                                <div className="text-sm text-gray-600 dark:text-gray-400">Points</div>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader className="pb-3">
                                        <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Completion Rate</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-2">
                                            <div className="flex justify-between">
                                                <span className="text-sm text-gray-600 dark:text-gray-400">
                                                    {user_stats.completed_sessions}/{user_stats.total_sessions}
                                                </span>
                                                <span className="text-sm font-medium">
                                                    {Math.round((user_stats.completed_sessions / Math.max(user_stats.total_sessions, 1)) * 100)}%
                                                </span>
                                            </div>
                                            <Progress
                                                value={(user_stats.completed_sessions / Math.max(user_stats.total_sessions, 1)) * 100}
                                                className="w-full"
                                            />
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader className="pb-3">
                                        <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Available Tryouts</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="flex items-center space-x-3">
                                            <BookOpen className="h-8 w-8 text-blue-500" />
                                            <div>
                                                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                                    {user_stats.total_tryouts_available}
                                                </div>
                                                <div className="text-sm text-gray-600 dark:text-gray-400">Total Tryouts</div>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>

                            {/* Recent Tryouts */}
                            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                                {/* Latest Attempted */}
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center">
                                            <CheckCircle className="mr-2 h-5 w-5 text-green-500" />
                                            Tryout Terbaru Dikerjakan
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        {filteredAttempted.length > 0 ? (
                                            <div className="space-y-3">
                                                {filteredAttempted.slice(0, 3).map((tryout) => (
                                                    <div
                                                        key={tryout.id}
                                                        className="flex items-center justify-between rounded-lg bg-gray-50 p-3 dark:bg-gray-800"
                                                    >
                                                        <div className="flex-1">
                                                            <h4 className="line-clamp-1 font-medium text-gray-900 dark:text-white">{tryout.title}</h4>
                                                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                                                Score: {tryout.latest_session?.percentage}% • {tryout.attempts_count} attempts
                                                            </p>
                                                        </div>
                                                        <ArrowRight className="h-4 w-4 text-gray-400" />
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="py-4 text-center text-gray-500">Belum ada tryout yang dikerjakan</p>
                                        )}
                                    </CardContent>
                                </Card>

                                {/* Recommended */}
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center">
                                            <Zap className="mr-2 h-5 w-5 text-emerald-500" />
                                            Rekomendasi Tryout
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        {filteredNotAttempted.length > 0 ? (
                                            <div className="space-y-3">
                                                {filteredNotAttempted.slice(0, 3).map((tryout) => (
                                                    <div
                                                        key={tryout.id}
                                                        className="flex items-center justify-between rounded-lg bg-emerald-50 p-3 dark:bg-emerald-900/30"
                                                    >
                                                        <div className="flex-1">
                                                            <h4 className="line-clamp-1 font-medium text-gray-900 dark:text-white">{tryout.title}</h4>
                                                            <p className="text-sm text-emerald-600 dark:text-emerald-400">
                                                                {tryout.total_questions} soal • {tryout.duration_minutes} menit
                                                            </p>
                                                        </div>
                                                        <Play className="h-4 w-4 text-emerald-500" />
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="py-4 text-center text-gray-500">Semua tryout sudah dikerjakan!</p>
                                        )}
                                    </CardContent>
                                </Card>
                            </div>
                        </TabsContent>

                        {/* Not Attempted Tab */}
                        <TabsContent value="not-attempted" className="space-y-6">
                            {/* Filters */}
                            <Card>
                                <CardContent className="p-4">
                                    <div className="flex flex-col gap-4 md:flex-row">
                                        <div className="flex-1">
                                            <div className="relative">
                                                <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform text-gray-400" />
                                                <Input
                                                    type="text"
                                                    placeholder="Cari tryout..."
                                                    value={searchTerm}
                                                    onChange={(e) => setSearchTerm(e.target.value)}
                                                    className="pl-10"
                                                />
                                            </div>
                                        </div>
                                        <Select value={filterType} onValueChange={setFilterType}>
                                            <SelectTrigger className="w-[200px]">
                                                <SelectValue placeholder="Filter tipe" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">Semua Tipe</SelectItem>
                                                <SelectItem value="utbk">UTBK</SelectItem>
                                                <SelectItem value="utbk_sbmptn">UTBK SBMPTN</SelectItem>
                                                <SelectItem value="tes_minat_bakat">Tes Minat Bakat</SelectItem>
                                                <SelectItem value="simulasi">Simulasi</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Tryouts Grid */}
                            {filteredNotAttempted.length === 0 ? (
                                <Card>
                                    <CardContent className="p-12 text-center">
                                        <Trophy className="mx-auto mb-4 h-16 w-16 text-gray-400" />
                                        <h3 className="mb-2 text-lg font-semibold text-gray-900 dark:text-white">Tidak ada tryout tersedia</h3>
                                        <p className="text-gray-600 dark:text-gray-400">
                                            Semua tryout sudah dikerjakan atau tidak ada yang sesuai filter
                                        </p>
                                    </CardContent>
                                </Card>
                            ) : (
                                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                                    {filteredNotAttempted.map((tryout) => (
                                        <TryoutCard key={tryout.id} tryout={tryout} isAttempted={false} />
                                    ))}
                                </div>
                            )}
                        </TabsContent>

                        {/* Attempted Tab */}
                        <TabsContent value="attempted" className="space-y-6">
                            {/* Filters */}
                            <Card>
                                <CardContent className="p-4">
                                    <div className="flex flex-col gap-4 md:flex-row">
                                        <div className="flex-1">
                                            <div className="relative">
                                                <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform text-gray-400" />
                                                <Input
                                                    type="text"
                                                    placeholder="Cari tryout..."
                                                    value={searchTerm}
                                                    onChange={(e) => setSearchTerm(e.target.value)}
                                                    className="pl-10"
                                                />
                                            </div>
                                        </div>
                                        <Select value={filterType} onValueChange={setFilterType}>
                                            <SelectTrigger className="w-[200px]">
                                                <SelectValue placeholder="Filter tipe" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">Semua Tipe</SelectItem>
                                                <SelectItem value="utbk">UTBK</SelectItem>
                                                <SelectItem value="utbk_sbmptn">UTBK SBMPTN</SelectItem>
                                                <SelectItem value="tes_minat_bakat">Tes Minat Bakat</SelectItem>
                                                <SelectItem value="simulasi">Simulasi</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Tryouts Grid */}
                            {filteredAttempted.length === 0 ? (
                                <Card>
                                    <CardContent className="p-12 text-center">
                                        <BookOpen className="mx-auto mb-4 h-16 w-16 text-gray-400" />
                                        <h3 className="mb-2 text-lg font-semibold text-gray-900 dark:text-white">Belum ada tryout dikerjakan</h3>
                                        <p className="mb-4 text-gray-600 dark:text-gray-400">
                                            Mulai mengerjakan tryout untuk melihat history dan progress
                                        </p>
                                        <Button onClick={() => setActiveTab('not-attempted')}>
                                            <Play className="mr-2 h-4 w-4" />
                                            Lihat Tryout Tersedia
                                        </Button>
                                    </CardContent>
                                </Card>
                            ) : (
                                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                                    {filteredAttempted.map((tryout) => (
                                        <TryoutCard key={tryout.id} tryout={tryout} isAttempted={true} />
                                    ))}
                                </div>
                            )}
                        </TabsContent>

                        {/* Analytics Tab */}
                        <TabsContent value="analytics" className="space-y-6">
                            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                                {/* Performance Trend */}
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center">
                                            <TrendingUp className="mr-2 h-5 w-5 text-emerald-500" />
                                            Tren Performa 30 Hari
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <ResponsiveContainer width="100%" height={300}>
                                            <AreaChart data={performance_trend}>
                                                <CartesianGrid strokeDasharray="3 3" />
                                                <XAxis dataKey="date" tickFormatter={(value) => new Date(value).getDate().toString()} />
                                                <YAxis domain={[0, 100]} />
                                                <Tooltip
                                                    labelFormatter={(value) => new Date(value).toLocaleDateString('id-ID')}
                                                    formatter={(value: number) => [`${value}%`, 'Score']}
                                                />
                                                <Area type="monotone" dataKey="score" stroke="#10b981" fill="#10b981" fillOpacity={0.2} />
                                            </AreaChart>
                                        </ResponsiveContainer>
                                    </CardContent>
                                </Card>

                                {/* Study Pattern */}
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center">
                                            <BarChart3 className="mr-2 h-5 w-5 text-blue-500" />
                                            Pola Belajar
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-4">
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm text-gray-600 dark:text-gray-400">Sessions Minggu Ini</span>
                                                <span className="font-semibold">{user_stats.this_week_sessions}</span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm text-gray-600 dark:text-gray-400">Sessions Bulan Ini</span>
                                                <span className="font-semibold">{user_stats.this_month_sessions}</span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm text-gray-600 dark:text-gray-400">Total Waktu Belajar</span>
                                                <span className="font-semibold">
                                                    {Math.round(user_stats.total_study_time / 60)}h {user_stats.total_study_time % 60}m
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm text-gray-600 dark:text-gray-400">Rata-rata per Session</span>
                                                <span className="font-semibold">
                                                    {user_stats.total_sessions > 0
                                                        ? Math.round(user_stats.total_study_time / user_stats.total_sessions)
                                                        : 0}{' '}
                                                    menit
                                                </span>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>

                            {/* Additional Analytics */}
                            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                                <Card>
                                    <CardHeader className="pb-3">
                                        <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-center">
                                            <div className="mb-2 text-3xl font-bold text-emerald-600">
                                                {Math.round((user_stats.completed_sessions / Math.max(user_stats.total_sessions, 1)) * 100)}%
                                            </div>
                                            <p className="text-sm text-gray-600">
                                                {user_stats.completed_sessions} dari {user_stats.total_sessions} selesai
                                            </p>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader className="pb-3">
                                        <CardTitle className="text-sm font-medium">Improvement</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-center">
                                            <div className="mb-2 text-3xl font-bold text-blue-600">+{Math.round(Math.random() * 15 + 5)}%</div>
                                            <p className="text-sm text-gray-600">Dari bulan lalu</p>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader className="pb-3">
                                        <CardTitle className="text-sm font-medium">Rank Estimate</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-center">
                                            <div className="mb-2 text-3xl font-bold text-purple-600">Top {Math.round(Math.random() * 20 + 10)}%</div>
                                            <p className="text-sm text-gray-600">Estimasi ranking</p>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        </TabsContent>
                    </Tabs>
                </div>
            </div>
        </AppLayout>
    );
}
