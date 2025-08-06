import { Head, Link } from '@inertiajs/react';
import React, { useState } from 'react';
import {
    Trophy,
    Clock,
    Target,
    TrendingUp,
    Play,
    RotateCcw,
    Eye,
    BarChart3,
    CheckCircle,
    XCircle,
    BookOpen,
    Star,
    Crown,
    Download,
    ArrowLeft,
    Activity,
    AlertCircle,
    ChevronRight,
    FileText,
    List,
    PieChart
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ResponsiveContainer, LineChart as RechartsLineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar } from 'recharts';

interface Subtest {
    id: number;
    name: string;
    subject_name: string;
    duration_minutes: number;
    questions_count: number;
    total_points: number;
    difficulty_distribution: Array<{
        level: string;
        count: number;
        points: number;
    }>;
    user_performance?: {
        attempts: number;
        best_percentage: number;
        average_percentage: number;
        latest_percentage: number;
        improvement_trend: number;
    } | null;
}

interface Session {
    id: number;
    started_at: string;
    finished_at: string;
    duration_minutes: number;
    status: string;
    total_questions: number;
    correct_answers: number;
    wrong_answers: number;
    unanswered: number;
    total_score: number;
    percentage: number;
    accuracy_rate: number;
    subtest_breakdown: Array<{
        subtest_id: number;
        correct: number;
        total: number;
        percentage: number;
        score: number;
    }>;
    is_passed: boolean;
    efficiency_score: number;
}

interface Tryout {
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
    created_at: string;
    updated_at: string;
    subtests: Subtest[];
    total_questions: number;
    total_points: number;
    estimated_duration: number;
}

interface PerformanceAnalysis {
    total_attempts: number;
    completed_attempts: number;
    success_rate: number;
    average_score: number;
    improvement_rate: number;
    best_performance: {
        id: number;
        percentage: number;
        score: number;
        date: string;
    } | null;
    latest_performance: {
        id: number;
        percentage: number;
        score: number;
        date: string;
    } | null;
    consistency_score: number | null;
}

interface PremiumFeatures {
    unlimited_attempts: boolean;
    detailed_analytics: boolean;
    question_review: boolean;
    performance_tracking: boolean;
    download_reports: boolean;
    subtest_analysis: boolean;
    improvement_tracking: boolean;
}

interface Props {
    tryout: Tryout;
    session_history: Session[];
    performance_analysis: PerformanceAnalysis;
    can_start: boolean;
    attempts_left: string | number;
    has_attempted: boolean;
    _premium_features: PremiumFeatures;
}

export default function PremiumTryoutShow({
    tryout,
    session_history,
    performance_analysis,
    can_start,
    attempts_left,
    has_attempted,
    _premium_features
}: Props) {
    const [activeTab, setActiveTab] = useState('overview');

    const handleStartTryout = async () => {
        try {
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');

            const response = await fetch(route('premium.tryouts.start', tryout.id), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': csrfToken || '',
                    'X-Requested-With': 'XMLHttpRequest',
                },
                credentials: 'same-origin'
            });

            const data = await response.json();

            if (data.success && data.redirect_url) {
                // Redirect ke halaman work menggunakan window.location
                window.location.href = data.redirect_url;
            } else if (data.error) {
                // Handle error response
                console.error('Error:', data.error);
                alert(data.error);
            } else {
                console.error('Unexpected response:', data);
            }
        } catch (error) {
            console.error('Network error:', error);
            alert('Terjadi kesalahan jaringan. Silakan coba lagi.');
        }
    };

    const getTypeColor = (type: string) => {
        const colors = {
            'utbk': 'bg-blue-100 text-blue-800 border-blue-200',
            'utbk_sbmptn': 'bg-purple-100 text-purple-800 border-purple-200',
            'tes_minat_bakat': 'bg-green-100 text-green-800 border-green-200',
            'simulasi': 'bg-yellow-100 text-yellow-800 border-yellow-200',
        };
        return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-800 border-gray-200';
    };

    const getDifficultyColor = (level: string) => {
        const colors = {
            'easy': 'bg-green-100 text-green-800',
            'medium': 'bg-yellow-100 text-yellow-800',
            'hard': 'bg-red-100 text-red-800',
        };
        return colors[level as keyof typeof colors] || 'bg-gray-100 text-gray-800';
    };

    const isActive = new Date(tryout.period_start) <= new Date() && new Date(tryout.period_end) >= new Date();

    // Prepare chart data for performance trend
    const chartData = session_history
        .filter(s => s.status === 'completed')
        .reverse()
        .map((session, index) => ({
            attempt: index + 1,
            percentage: session.percentage,
            score: session.total_score,
            date: new Date(session.started_at).toLocaleDateString('id-ID', {
                day: '2-digit',
                month: 'short'
            })
        }));

    return (
        <AppLayout>
            <Head title={`${tryout.title} - Tryout Premium`} />

            <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-emerald-900">
                {/* Header Section */}
                <div className="relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-600/10 to-green-600/10 dark:from-emerald-400/5 dark:to-green-400/5"></div>
                    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                        {/* Breadcrumb */}
                        <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400 mb-6">
                            <Link href={route('premium.tryouts.index')} className="hover:text-emerald-600 dark:hover:text-emerald-400">
                                Tryout Premium
                            </Link>
                            <ChevronRight className="w-4 h-4" />
                            <span className="text-gray-900 dark:text-white font-medium">{tryout.title}</span>
                        </div>

                        {/* Main Header */}
                        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6 mb-8">
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-4">
                                    <Badge variant="outline" className={getTypeColor(tryout.type)}>
                                        {tryout.type_name}
                                    </Badge>
                                    {isActive ? (
                                        <Badge className="bg-green-100 text-green-800 border-green-200">
                                            <Activity className="w-3 h-3 mr-1" />
                                            Aktif
                                        </Badge>
                                    ) : (
                                        <Badge variant="outline" className="text-red-600 border-red-200">
                                            <XCircle className="w-3 h-3 mr-1" />
                                            Tidak Aktif
                                        </Badge>
                                    )}
                                    <Crown className="w-5 h-5 text-yellow-500" />
                                </div>

                                <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                                    {tryout.title}
                                </h1>

                                <p className="text-lg text-gray-600 dark:text-gray-300 mb-6">
                                    {tryout.description}
                                </p>

                                {/* Quick Stats */}
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    <div className="flex items-center space-x-2">
                                        <Clock className="w-5 h-5 text-emerald-500" />
                                        <div>
                                            <p className="text-sm text-gray-600 dark:text-gray-400">Durasi</p>
                                            <p className="font-semibold">{tryout.duration_minutes} menit</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <BookOpen className="w-5 h-5 text-blue-500" />
                                        <div>
                                            <p className="text-sm text-gray-600 dark:text-gray-400">Soal</p>
                                            <p className="font-semibold">{tryout.total_questions} soal</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <Target className="w-5 h-5 text-purple-500" />
                                        <div>
                                            <p className="text-sm text-gray-600 dark:text-gray-400">Passing Score</p>
                                            <p className="font-semibold">{tryout.passing_score} poin</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <RotateCcw className="w-5 h-5 text-orange-500" />
                                        <div>
                                            <p className="text-sm text-gray-600 dark:text-gray-400">Attempts</p>
                                            <p className="font-semibold">
                                                {attempts_left === 'unlimited' ? '∞' : attempts_left} tersisa
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex flex-col sm:flex-row gap-3">
                                <Button variant="outline" asChild>
                                    <Link href={route('premium.tryouts.index')}>
                                        <ArrowLeft className="w-4 h-4 mr-2" />
                                        Kembali
                                    </Link>
                                </Button>

                                {can_start && (
                                    (attempts_left === 'unlimited' || (typeof attempts_left === 'number' && attempts_left > 0))
                                ) && (
                                    <Button
                                        onClick={handleStartTryout}
                                        className="bg-emerald-600 hover:bg-emerald-700"
                                        size="lg"
                                    >
                                        <Play className="w-5 h-5 mr-2" />
                                        {has_attempted ? 'Mulai Ulang' : 'Mulai Tryout'}
                                    </Button>
                                )}
                            </div>
                        </div>

                        {/* Alert Messages */}
                        {!isActive && (
                            <Alert className="mb-6">
                                <AlertCircle className="h-4 w-4" />
                                <AlertDescription>
                                    Tryout ini tidak aktif. Periode: {new Date(tryout.period_start).toLocaleDateString('id-ID')} - {new Date(tryout.period_end).toLocaleDateString('id-ID')}
                                </AlertDescription>
                            </Alert>
                        )}

                        {has_attempted && performance_analysis.improvement_rate > 0 && (
                            <Alert className="mb-6 border-emerald-200 bg-emerald-50 dark:bg-emerald-900/30">
                                <TrendingUp className="h-4 w-4 text-emerald-600" />
                                <AlertDescription className="text-emerald-700 dark:text-emerald-300">
                                    Bagus! Performa Anda meningkat {performance_analysis.improvement_rate.toFixed(1)}% dari attempt sebelumnya.
                                </AlertDescription>
                            </Alert>
                        )}
                    </div>
                </div>

                {/* Main Content */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
                        <TabsList className="grid w-full grid-cols-4">
                            <TabsTrigger value="overview">Overview</TabsTrigger>
                            <TabsTrigger value="subtests">Subtests</TabsTrigger>
                            <TabsTrigger value="history">History</TabsTrigger>
                            <TabsTrigger value="analytics">Analytics</TabsTrigger>
                        </TabsList>

                        {/* Overview Tab */}
                        <TabsContent value="overview" className="space-y-6">
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                {/* Performance Summary */}
                                {has_attempted && (
                                    <Card className="lg:col-span-2">
                                        <CardHeader>
                                            <CardTitle className="flex items-center">
                                                <BarChart3 className="w-5 h-5 mr-2 text-emerald-500" />
                                                Performance Summary
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                                                <div className="text-center">
                                                    <div className="text-2xl font-bold text-emerald-600">
                                                        {performance_analysis.total_attempts}
                                                    </div>
                                                    <div className="text-sm text-gray-600 dark:text-gray-400">Total Attempts</div>
                                                </div>
                                                <div className="text-center">
                                                    <div className="text-2xl font-bold text-blue-600">
                                                        {performance_analysis.average_score.toFixed(1)}%
                                                    </div>
                                                    <div className="text-sm text-gray-600 dark:text-gray-400">Avg Score</div>
                                                </div>
                                                <div className="text-center">
                                                    <div className="text-2xl font-bold text-purple-600">
                                                        {performance_analysis.success_rate.toFixed(1)}%
                                                    </div>
                                                    <div className="text-sm text-gray-600 dark:text-gray-400">Success Rate</div>
                                                </div>
                                                <div className="text-center">
                                                    <div className="text-2xl font-bold text-orange-600">
                                                        {performance_analysis.consistency_score || 'N/A'}
                                                    </div>
                                                    <div className="text-sm text-gray-600 dark:text-gray-400">Consistency</div>
                                                </div>
                                            </div>

                                            {chartData.length > 1 && (
                                                <div className="h-64">
                                                    <ResponsiveContainer width="100%" height="100%">
                                                        <RechartsLineChart data={chartData}>
                                                            <CartesianGrid strokeDasharray="3 3" />
                                                            <XAxis dataKey="attempt" />
                                                            <YAxis domain={[0, 100]} />
                                                            <Tooltip
                                                                formatter={(value: number) => [`${value}%`, 'Score']}
                                                                labelFormatter={(label) => `Attempt ${label}`}
                                                            />
                                                            <Line
                                                                type="monotone"
                                                                dataKey="percentage"
                                                                stroke="#10b981"
                                                                strokeWidth={3}
                                                                dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
                                                            />
                                                        </RechartsLineChart>
                                                    </ResponsiveContainer>
                                                </div>
                                            )}
                                        </CardContent>
                                    </Card>
                                )}

                                {/* Best & Latest Performance */}
                                <div className="space-y-6">
                                    {performance_analysis.best_performance && (
                                        <Card>
                                            <CardHeader className="pb-3">
                                                <CardTitle className="text-sm font-medium flex items-center">
                                                    <Star className="w-4 h-4 mr-2 text-yellow-500" />
                                                    Best Performance
                                                </CardTitle>
                                            </CardHeader>
                                            <CardContent>
                                                <div className="text-3xl font-bold text-yellow-600 mb-2">
                                                    {performance_analysis.best_performance.percentage}%
                                                </div>
                                                <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                                                    Score: {performance_analysis.best_performance.score} points
                                                </div>
                                                <div className="text-xs text-gray-500">
                                                    {new Date(performance_analysis.best_performance.date).toLocaleDateString('id-ID')}
                                                </div>
                                            </CardContent>
                                        </Card>
                                    )}

                                    {performance_analysis.latest_performance && (
                                        <Card>
                                            <CardHeader className="pb-3">
                                                <CardTitle className="text-sm font-medium flex items-center">
                                                    <Activity className="w-4 h-4 mr-2 text-blue-500" />
                                                    Latest Performance
                                                </CardTitle>
                                            </CardHeader>
                                            <CardContent>
                                                <div className="text-3xl font-bold text-blue-600 mb-2">
                                                    {performance_analysis.latest_performance.percentage}%
                                                </div>
                                                <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                                                    Score: {performance_analysis.latest_performance.score} points
                                                </div>
                                                <div className="text-xs text-gray-500">
                                                    {new Date(performance_analysis.latest_performance.date).toLocaleDateString('id-ID')}
                                                </div>
                                            </CardContent>
                                        </Card>
                                    )}

                                    {!has_attempted && (
                                        <Card>
                                            <CardContent className="p-6 text-center">
                                                <Trophy className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                                                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                                                    Belum Ada Attempt
                                                </h3>
                                                <p className="text-gray-600 dark:text-gray-400 text-sm">
                                                    Mulai tryout untuk melihat performance analysis
                                                </p>
                                            </CardContent>
                                        </Card>
                                    )}
                                </div>
                            </div>

                            {/* Instructions */}
                            {tryout.instructions && (
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center">
                                            <FileText className="w-5 h-5 mr-2 text-blue-500" />
                                            Instruksi Tryout
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div
                                            className="prose prose-sm max-w-none dark:prose-invert"
                                            dangerouslySetInnerHTML={{ __html: tryout.instructions }}
                                        />
                                    </CardContent>
                                </Card>
                            )}
                        </TabsContent>

                        {/* Subtests Tab */}
                        <TabsContent value="subtests" className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {tryout.subtests.map((subtest, index) => (
                                    <Card key={subtest.id} className="group hover:shadow-lg transition-all duration-300">
                                        <CardHeader className="pb-4">
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1">
                                                    <Badge variant="outline" className="mb-2">
                                                        Subtest {index + 1}
                                                    </Badge>
                                                    <h3 className="font-semibold text-lg text-gray-900 dark:text-white mb-1">
                                                        {subtest.name}
                                                    </h3>
                                                    <p className="text-sm text-gray-600 dark:text-gray-400">
                                                        {subtest.subject_name}
                                                    </p>
                                                </div>
                                            </div>
                                        </CardHeader>
                                        <CardContent className="pt-0">
                                            <div className="space-y-3">
                                                <div className="grid grid-cols-2 gap-3 text-sm">
                                                    <div className="flex items-center">
                                                        <Clock className="w-4 h-4 mr-2 text-emerald-500" />
                                                        {subtest.duration_minutes} menit
                                                    </div>
                                                    <div className="flex items-center">
                                                        <BookOpen className="w-4 h-4 mr-2 text-blue-500" />
                                                        {subtest.questions_count} soal
                                                    </div>
                                                    <div className="flex items-center">
                                                        <Target className="w-4 h-4 mr-2 text-purple-500" />
                                                        {subtest.total_points} poin
                                                    </div>
                                                </div>

                                                {/* Difficulty Distribution */}
                                                <div>
                                                    <p className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                                                        Tingkat Kesulitan:
                                                    </p>
                                                    <div className="space-y-1">
                                                        {subtest.difficulty_distribution.map((diff) => (
                                                            <div key={diff.level} className="flex items-center justify-between text-sm">
                                                                <Badge
                                                                    variant="outline"
                                                                    className={getDifficultyColor(diff.level)}
                                                                >
                                                                    {diff.level}
                                                                </Badge>
                                                                <span className="text-gray-600 dark:text-gray-400">
                                                                    {diff.count} soal
                                                                </span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>

                                                {/* User Performance */}
                                                {subtest.user_performance && (
                                                    <div className="bg-emerald-50 dark:bg-emerald-900/30 rounded-lg p-3">
                                                        <div className="flex items-center justify-between mb-2">
                                                            <span className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
                                                                Your Performance
                                                            </span>
                                                            {subtest.user_performance.improvement_trend > 0 && (
                                                                <TrendingUp className="w-4 h-4 text-emerald-600" />
                                                            )}
                                                        </div>
                                                        <div className="space-y-1 text-sm">
                                                            <div className="flex justify-between">
                                                                <span className="text-emerald-600 dark:text-emerald-400">Best:</span>
                                                                <span className="font-medium">{subtest.user_performance.best_percentage}%</span>
                                                            </div>
                                                            <div className="flex justify-between">
                                                                <span className="text-emerald-600 dark:text-emerald-400">Average:</span>
                                                                <span className="font-medium">{subtest.user_performance.average_percentage.toFixed(1)}%</span>
                                                            </div>
                                                            <div className="flex justify-between">
                                                                <span className="text-emerald-600 dark:text-emerald-400">Latest:</span>
                                                                <span className="font-medium">{subtest.user_performance.latest_percentage}%</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        </TabsContent>

                        {/* History Tab */}
                        <TabsContent value="history" className="space-y-6">
                            {session_history.length > 0 ? (
                                <div className="space-y-4">
                                    {session_history.map((session, index) => (
                                        <Card key={session.id} className="group hover:shadow-md transition-all duration-300">
                                            <CardContent className="p-6">
                                                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-3 mb-3">
                                                            <Badge variant="outline">
                                                                Attempt #{session_history.length - index}
                                                            </Badge>
                                                            {session.is_passed ? (
                                                                <Badge className="bg-green-100 text-green-800">
                                                                    <CheckCircle className="w-3 h-3 mr-1" />
                                                                    Passed
                                                                </Badge>
                                                            ) : (
                                                                <Badge variant="outline" className="text-orange-600 border-orange-200">
                                                                    <XCircle className="w-3 h-3 mr-1" />
                                                                    Not Passed
                                                                </Badge>
                                                            )}
                                                            {session.status === 'completed' ? (
                                                                <Badge className="bg-blue-100 text-blue-800">Completed</Badge>
                                                            ) : (
                                                                <Badge variant="outline">In Progress</Badge>
                                                            )}
                                                        </div>

                                                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 text-sm">
                                                            <div>
                                                                <p className="text-gray-600 dark:text-gray-400">Score</p>
                                                                <p className="font-semibold text-lg">{session.percentage}%</p>
                                                            </div>
                                                            <div>
                                                                <p className="text-gray-600 dark:text-gray-400">Correct</p>
                                                                <p className="font-semibold text-green-600">{session.correct_answers}</p>
                                                            </div>
                                                            <div>
                                                                <p className="text-gray-600 dark:text-gray-400">Wrong</p>
                                                                <p className="font-semibold text-red-600">{session.wrong_answers}</p>
                                                            </div>
                                                            <div>
                                                                <p className="text-gray-600 dark:text-gray-400">Unanswered</p>
                                                                <p className="font-semibold text-gray-600">{session.unanswered}</p>
                                                            </div>
                                                            <div>
                                                                <p className="text-gray-600 dark:text-gray-400">Duration</p>
                                                                <p className="font-semibold">{session.duration_minutes}m</p>
                                                            </div>
                                                            <div>
                                                                <p className="text-gray-600 dark:text-gray-400">Efficiency</p>
                                                                <p className="font-semibold">{session.efficiency_score}/h</p>
                                                            </div>
                                                        </div>

                                                        <div className="mt-3 text-xs text-gray-500">
                                                            Started: {new Date(session.started_at).toLocaleString('id-ID')}
                                                            {session.finished_at && (
                                                                <> • Finished: {new Date(session.finished_at).toLocaleString('id-ID')}</>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <div className="flex gap-2">
                                                        {session.status === 'completed' && (
                                                            <>
                                                                <Button variant="outline" size="sm" asChild>
                                                                    <Link href={route('premium.tryouts.result', [tryout.id, session.id])}>
                                                                        <Eye className="w-4 h-4 mr-1" />
                                                                        Result
                                                                    </Link>
                                                                </Button>
                                                                {tryout.allow_review && (
                                                                    <Button variant="outline" size="sm" asChild>
                                                                        <Link href={route('premium.tryouts.preview', [tryout.id, session.id])}>
                                                                            <List className="w-4 h-4 mr-1" />
                                                                            Review
                                                                        </Link>
                                                                    </Button>
                                                                )}
                                                            </>
                                                        )}
                                                        {session.status === 'in_progress' && (
                                                            <Button size="sm" asChild>
                                                                <Link href={route('premium.tryouts.work', [tryout.id, session.id])}>
                                                                    <Play className="w-4 h-4 mr-1" />
                                                                    Continue
                                                                </Link>
                                                            </Button>
                                                        )}
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            ) : (
                                <Card>
                                    <CardContent className="p-12 text-center">
                                        <Trophy className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                            Belum Ada History
                                        </h3>
                                        <p className="text-gray-600 dark:text-gray-400 mb-4">
                                            Mulai tryout untuk melihat riwayat attempt Anda
                                        </p>
                                        {can_start && (
                                            <Button onClick={handleStartTryout}>
                                                <Play className="w-4 h-4 mr-2" />
                                                Mulai Tryout
                                            </Button>
                                        )}
                                    </CardContent>
                                </Card>
                            )}
                        </TabsContent>

                        {/* Analytics Tab */}
                        <TabsContent value="analytics" className="space-y-6">
                            {has_attempted ? (
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    {/* Detailed Performance Metrics */}
                                    <Card>
                                        <CardHeader>
                                            <CardTitle className="flex items-center">
                                                <PieChart className="w-5 h-5 mr-2 text-purple-500" />
                                                Performance Breakdown
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="space-y-4">
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm text-gray-600 dark:text-gray-400">Average Score</span>
                                                    <span className="font-semibold">{performance_analysis.average_score.toFixed(1)}%</span>
                                                </div>
                                                <Progress value={performance_analysis.average_score} className="w-full" />

                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm text-gray-600 dark:text-gray-400">Success Rate</span>
                                                    <span className="font-semibold">{performance_analysis.success_rate.toFixed(1)}%</span>
                                                </div>
                                                <Progress value={performance_analysis.success_rate} className="w-full" />

                                                {performance_analysis.consistency_score && (
                                                    <>
                                                        <div className="flex justify-between items-center">
                                                            <span className="text-sm text-gray-600 dark:text-gray-400">Consistency</span>
                                                            <span className="font-semibold">{performance_analysis.consistency_score}%</span>
                                                        </div>
                                                        <Progress value={performance_analysis.consistency_score} className="w-full" />
                                                    </>
                                                )}

                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm text-gray-600 dark:text-gray-400">Improvement Rate</span>
                                                    <span className={`font-semibold ${performance_analysis.improvement_rate >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                        {performance_analysis.improvement_rate >= 0 ? '+' : ''}{performance_analysis.improvement_rate.toFixed(1)}%
                                                    </span>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>

                                    {/* Subtest Performance Chart */}
                                    <Card>
                                        <CardHeader>
                                            <CardTitle className="flex items-center">
                                                <BarChart3 className="w-5 h-5 mr-2 text-blue-500" />
                                                Subtest Performance
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="h-64">
                                                <ResponsiveContainer width="100%" height="100%">
                                                    <BarChart
                                                        data={tryout.subtests
                                                            .filter(s => s.user_performance)
                                                            .map(s => ({
                                                                name: s.name.length > 15 ? s.name.substring(0, 15) + '...' : s.name,
                                                                percentage: s.user_performance?.average_percentage || 0
                                                            }))
                                                        }
                                                    >
                                                        <CartesianGrid strokeDasharray="3 3" />
                                                        <XAxis
                                                            dataKey="name"
                                                            fontSize={12}
                                                            interval={0}
                                                            angle={-45}
                                                            textAnchor="end"
                                                            height={80}
                                                        />
                                                        <YAxis domain={[0, 100]} />
                                                        <Tooltip
                                                            formatter={(value: number) => [`${value.toFixed(1)}%`, 'Average Score']}
                                                        />
                                                        <Bar dataKey="percentage" fill="#10b981" />
                                                    </BarChart>
                                                </ResponsiveContainer>
                                            </div>
                                        </CardContent>
                                    </Card>

                                    {/* Premium Features */}
                                    <Card className="lg:col-span-2">
                                        <CardHeader>
                                            <CardTitle className="flex items-center">
                                                <Crown className="w-5 h-5 mr-2 text-yellow-500" />
                                                Premium Analytics Features
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                                <div className="flex items-center space-x-2">
                                                    <CheckCircle className="w-5 h-5 text-green-500" />
                                                    <span className="text-sm">Detailed Performance Tracking</span>
                                                </div>
                                                <div className="flex items-center space-x-2">
                                                    <CheckCircle className="w-5 h-5 text-green-500" />
                                                    <span className="text-sm">Subtest Analysis</span>
                                                </div>
                                                <div className="flex items-center space-x-2">
                                                    <CheckCircle className="w-5 h-5 text-green-500" />
                                                    <span className="text-sm">Improvement Tracking</span>
                                                </div>
                                                <div className="flex items-center space-x-2">
                                                    <CheckCircle className="w-5 h-5 text-green-500" />
                                                    <span className="text-sm">Consistency Scoring</span>
                                                </div>
                                                <div className="flex items-center space-x-2">
                                                    <CheckCircle className="w-5 h-5 text-green-500" />
                                                    <span className="text-sm">Performance Charts</span>
                                                </div>
                                                <div className="flex items-center space-x-2">
                                                    <CheckCircle className="w-5 h-5 text-green-500" />
                                                    <span className="text-sm">Unlimited Attempts</span>
                                                </div>
                                                <div className="flex items-center space-x-2">
                                                    <Download className="w-5 h-5 text-blue-500" />
                                                    <span className="text-sm">Download Reports</span>
                                                </div>
                                                <div className="flex items-center space-x-2">
                                                    <Eye className="w-5 h-5 text-purple-500" />
                                                    <span className="text-sm">Question Review</span>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>
                            ) : (
                                <Card>
                                    <CardContent className="p-12 text-center">
                                        <BarChart3 className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                            Analytics Tersedia Setelah Attempt
                                        </h3>
                                        <p className="text-gray-600 dark:text-gray-400 mb-4">
                                            Selesaikan tryout minimal sekali untuk melihat analytics yang detailed
                                        </p>
                                        {can_start && (
                                            <Button onClick={handleStartTryout}>
                                                <Play className="w-4 h-4 mr-2" />
                                                Mulai Tryout
                                            </Button>
                                        )}
                                    </CardContent>
                                </Card>
                            )}
                        </TabsContent>
                    </Tabs>
                </div>
            </div>
        </AppLayout>
    );
}
