import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, router } from '@inertiajs/react';
import {
    Award,
    BarChart3,
    BookOpen,
    CheckCircle2,
    Clock,
    Crown,
    Download,
    Eye,
    FileText,
    Flag,
    Medal,
    Percent,
    PieChart,
    Star,
    Target,
    TrendingUp,
    Trophy,
    Users,
    XCircle,
} from 'lucide-react';
import { useMemo } from 'react';

interface Tryout {
    id: number;
    title: string;
    type_name: string;
    passing_score: number;
    allow_review: boolean;
}

interface Session {
    id: number;
    started_at: string;
    finished_at: string;
    duration_minutes: number;
}

interface Results {
    total_questions: number;
    correct_answers: number;
    wrong_answers: number;
    unanswered: number;
    total_score: number;
    max_score: number;
    percentage: number;
    passed: boolean;
    grade?: string;
    scaled_score?: number;
}

interface SubtestAnalysis {
    id: number;
    name: string;
    total_questions: number;
    correct_answers: number;
    score: number;
    percentage: number;
}

interface Ranking {
    user_rank: number;
    total_participants: number;
    percentile: number;
}

interface PremiumFeatures {
    detailed_analysis: boolean;
    question_review: boolean;
    performance_comparison: boolean;
    download_report: boolean;
}

interface TryoutResult {
    id: number;
    session_id: number;
    user_id: number;
    tryout_id: number;
    raw_score: number;
    scaled_score: number;
    percentile: number;
    total_questions: number;
    correct_answers: number;
    wrong_answers: number;
    unanswered: number;
    total_points: number;
    earned_points: number;
    time_taken_minutes: number;
    rank_position: number;
    total_participants: number;
    grade: string;
    passed: boolean;
    created_at: string;
    updated_at: string;
}

interface Props {
    tryout: Tryout;
    session: Session;
    results: Results;
    subtest_analysis: SubtestAnalysis[];
    ranking: Ranking;
    premium_features: PremiumFeatures;
    tryout_result?: TryoutResult; // Optional for backward compatibility
}

export default function TryoutResult({
    tryout,
    session,
    results,
    subtest_analysis,
    ranking,
    premium_features,
    tryout_result,
}: Props) {
    // Calculate performance metrics
    const performanceMetrics = useMemo(() => {
        const accuracy = results.total_questions > 0 ? 
            Math.round((results.correct_answers / results.total_questions) * 100) : 0;
        
        const efficiency = results.total_questions > 0 ?
            Math.round((results.correct_answers / session.duration_minutes) * 60) : 0; // correct per hour
        
        const completionRate = results.total_questions > 0 ?
            Math.round(((results.total_questions - results.unanswered) / results.total_questions) * 100) : 0;

        const scoreEfficiency = results.max_score > 0 ?
            Math.round((results.total_score / results.max_score) * 100) : 0;

        return {
            accuracy,
            efficiency,
            completionRate,
            scoreEfficiency,
        };
    }, [results, session]);

    // Performance level calculation
    const performanceLevel = useMemo(() => {
        if (results.percentage >= 90) return { level: 'Excellent', color: 'text-emerald-600', bg: 'bg-emerald-50', icon: Trophy };
        if (results.percentage >= 80) return { level: 'Very Good', color: 'text-blue-600', bg: 'bg-blue-50', icon: Medal };
        if (results.percentage >= 70) return { level: 'Good', color: 'text-green-600', bg: 'bg-green-50', icon: Award };
        if (results.percentage >= 60) return { level: 'Average', color: 'text-yellow-600', bg: 'bg-yellow-50', icon: Target };
        return { level: 'Needs Improvement', color: 'text-red-600', bg: 'bg-red-50', icon: TrendingUp };
    }, [results.percentage]);

    // Format duration
    const formatDuration = (minutes: number) => {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        if (hours > 0) {
            return `${hours}h ${mins}m`;
        }
        return `${mins}m`;
    };

    // Format date
    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    // Get rank badge color
    const getRankColor = (rank: number, total: number) => {
        const percentage = (rank / total) * 100;
        if (percentage <= 10) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
        if (percentage <= 25) return 'text-green-600 bg-green-50 border-green-200';
        if (percentage <= 50) return 'text-blue-600 bg-blue-50 border-blue-200';
        return 'text-gray-600 bg-gray-50 border-gray-200';
    };

    // Download report function
    const downloadReport = () => {
        // TODO: Implement PDF download
        router.post(route('premium.tryouts.download-report', [tryout.id, session.id]));
    };

    const PerformanceIcon = performanceLevel.icon;

    return (
        <AppLayout>
            <Head title={`Hasil ${tryout.title}`} />

            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
                <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                    {/* Header Section */}
                    <div className="mb-8">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <div className="flex items-center gap-2 text-sm text-slate-600">
                                    <Crown className="h-4 w-4 text-yellow-500" />
                                    <span>Premium Tryout Result</span>
                                </div>
                                <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
                                    {tryout.title}
                                </h1>
                                <p className="mt-1 text-slate-600">
                                    Completed on {formatDate(session.finished_at)}
                                </p>
                            </div>
                            <div className="flex gap-3">
                               
                                {premium_features.question_review && tryout.allow_review && (
                                    <Button
                                    variant="outline"
                                    onClick={() => router.visit(route('premium.tryouts.preview', [tryout.id, session.id]))}
                                    className="flex items-center gap-2"
                                >
                                    <FileText className="h-4 w-4" />
                                    Preview Questions
                                </Button>
                                )}
                                {premium_features.download_report && (
                                    <Button
                                        onClick={downloadReport}
                                        className="flex items-center gap-2"
                                    >
                                        <Download className="h-4 w-4" />
                                        Download Report
                                    </Button>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Main Content */}
                    <div className="grid gap-6 lg:grid-cols-12">
                        {/* Left Column - Main Results */}
                        <div className="space-y-6 lg:col-span-8">
                            {/* Overall Performance Card */}
                            <Card className="border-0 shadow-lg">
                                <CardHeader className="pb-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <CardTitle className="text-xl">Overall Performance</CardTitle>
                                            <CardDescription>Your complete tryout results and analysis</CardDescription>
                                        </div>
                                        <div className={`flex items-center gap-2 rounded-lg px-3 py-2 ${performanceLevel.bg}`}>
                                            <PerformanceIcon className={`h-5 w-5 ${performanceLevel.color}`} />
                                            <span className={`font-semibold ${performanceLevel.color}`}>
                                                {performanceLevel.level}
                                            </span>
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    {/* Score Overview */}
                                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                                        <div className="rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-600 p-4 text-white">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <p className="text-emerald-100">Final Score</p>
                                                    <p className="text-2xl font-bold">{results.percentage}%</p>
                                                </div>
                                                <Percent className="h-8 w-8 text-emerald-200" />
                                            </div>
                                            <div className="mt-2 text-xs text-emerald-100">
                                                {results.total_score} / {results.max_score} points
                                            </div>
                                        </div>

                                        <div className="rounded-lg bg-gradient-to-r from-blue-500 to-blue-600 p-4 text-white">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <p className="text-blue-100">Correct</p>
                                                    <p className="text-2xl font-bold">{results.correct_answers}</p>
                                                </div>
                                                <CheckCircle2 className="h-8 w-8 text-blue-200" />
                                            </div>
                                            <div className="mt-2 text-xs text-blue-100">
                                                out of {results.total_questions} questions
                                            </div>
                                        </div>

                                        <div className="rounded-lg bg-gradient-to-r from-orange-500 to-orange-600 p-4 text-white">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <p className="text-orange-100">Wrong</p>
                                                    <p className="text-2xl font-bold">{results.wrong_answers}</p>
                                                </div>
                                                <XCircle className="h-8 w-8 text-orange-200" />
                                            </div>
                                            <div className="mt-2 text-xs text-orange-100">
                                                incorrect answers
                                            </div>
                                        </div>

                                        <div className="rounded-lg bg-gradient-to-r from-gray-500 to-gray-600 p-4 text-white">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <p className="text-gray-100">Unanswered</p>
                                                    <p className="text-2xl font-bold">{results.unanswered}</p>
                                                </div>
                                                <Flag className="h-8 w-8 text-gray-200" />
                                            </div>
                                            <div className="mt-2 text-xs text-gray-100">
                                                skipped questions
                                            </div>
                                        </div>

                                        {/* Grade Card - only show if grade is available */}
                                        {(results.grade || tryout_result?.grade) && (
                                            <div className={`rounded-lg bg-gradient-to-r p-4 text-white ${
                                                (results.grade || tryout_result?.grade) === 'A' ? 'from-purple-500 to-purple-600' :
                                                (results.grade || tryout_result?.grade) === 'B' ? 'from-indigo-500 to-indigo-600' :
                                                (results.grade || tryout_result?.grade) === 'C' ? 'from-green-500 to-green-600' :
                                                (results.grade || tryout_result?.grade) === 'D' ? 'from-yellow-500 to-yellow-600' :
                                                'from-red-500 to-red-600'
                                            }`}>
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <p className={`${
                                                            (results.grade || tryout_result?.grade) === 'A' ? 'text-purple-100' :
                                                            (results.grade || tryout_result?.grade) === 'B' ? 'text-indigo-100' :
                                                            (results.grade || tryout_result?.grade) === 'C' ? 'text-green-100' :
                                                            (results.grade || tryout_result?.grade) === 'D' ? 'text-yellow-100' :
                                                            'text-red-100'
                                                        }`}>Grade</p>
                                                        <p className="text-2xl font-bold">{results.grade || tryout_result?.grade}</p>
                                                    </div>
                                                    <Award className={`h-8 w-8 ${
                                                        (results.grade || tryout_result?.grade) === 'A' ? 'text-purple-200' :
                                                        (results.grade || tryout_result?.grade) === 'B' ? 'text-indigo-200' :
                                                        (results.grade || tryout_result?.grade) === 'C' ? 'text-green-200' :
                                                        (results.grade || tryout_result?.grade) === 'D' ? 'text-yellow-200' :
                                                        'text-red-200'
                                                    }`} />
                                                </div>
                                                <div className={`mt-2 text-xs ${
                                                    (results.grade || tryout_result?.grade) === 'A' ? 'text-purple-100' :
                                                    (results.grade || tryout_result?.grade) === 'B' ? 'text-indigo-100' :
                                                    (results.grade || tryout_result?.grade) === 'C' ? 'text-green-100' :
                                                    (results.grade || tryout_result?.grade) === 'D' ? 'text-yellow-100' :
                                                    'text-red-100'
                                                }`}>
                                                    {(results.grade || tryout_result?.grade) === 'A' && 'Excellent performance'}
                                                    {(results.grade || tryout_result?.grade) === 'B' && 'Good performance'}
                                                    {(results.grade || tryout_result?.grade) === 'C' && 'Average performance'}
                                                    {(results.grade || tryout_result?.grade) === 'D' && 'Below average'}
                                                    {(results.grade || tryout_result?.grade) === 'E' && 'Needs improvement'}
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Additional Metrics Row - only if tryout_result available */}
                                    {tryout_result && (
                                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mt-4">
                                            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <p className="text-slate-600 text-sm">Scaled Score</p>
                                                        <p className="text-xl font-bold text-slate-900">{tryout_result.scaled_score}</p>
                                                    </div>
                                                    <BarChart3 className="h-6 w-6 text-slate-400" />
                                                </div>
                                                <div className="mt-2 text-xs text-slate-500">
                                                    out of 1000 points
                                                </div>
                                            </div>

                                            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <p className="text-slate-600 text-sm">Raw Score</p>
                                                        <p className="text-xl font-bold text-slate-900">{tryout_result.raw_score}</p>
                                                    </div>
                                                    <Target className="h-6 w-6 text-slate-400" />
                                                </div>
                                                <div className="mt-2 text-xs text-slate-500">
                                                    correct answers
                                                </div>
                                            </div>

                                            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <p className="text-slate-600 text-sm">Percentile</p>
                                                        <p className="text-xl font-bold text-slate-900">{tryout_result.percentile}%</p>
                                                    </div>
                                                    <PieChart className="h-6 w-6 text-slate-400" />
                                                </div>
                                                <div className="mt-2 text-xs text-slate-500">
                                                    better than others
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Progress Bars */}
                                    <div className="space-y-4">
                                        <div>
                                            <div className="flex justify-between text-sm font-medium">
                                                <span>Overall Accuracy</span>
                                                <span>{performanceMetrics.accuracy}%</span>
                                            </div>
                                            <Progress 
                                                value={performanceMetrics.accuracy} 
                                                className="mt-2 h-3"
                                            />
                                        </div>

                                        <div>
                                            <div className="flex justify-between text-sm font-medium">
                                                <span>Completion Rate</span>
                                                <span>{performanceMetrics.completionRate}%</span>
                                            </div>
                                            <Progress 
                                                value={performanceMetrics.completionRate} 
                                                className="mt-2 h-3"
                                            />
                                        </div>

                                        <div>
                                            <div className="flex justify-between text-sm font-medium">
                                                <span>Score Efficiency</span>
                                                <span>{performanceMetrics.scoreEfficiency}%</span>
                                            </div>
                                            <Progress 
                                                value={performanceMetrics.scoreEfficiency} 
                                                className="mt-2 h-3"
                                            />
                                        </div>
                                    </div>

                                    {/* Pass/Fail Status */}
                                    <div className={`rounded-lg p-4 ${results.passed ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
                                        <div className="flex items-center gap-3">
                                            {results.passed ? (
                                                <CheckCircle2 className="h-6 w-6 text-green-600" />
                                            ) : (
                                                <XCircle className="h-6 w-6 text-red-600" />
                                            )}
                                            <div>
                                                <h3 className={`font-semibold ${results.passed ? 'text-green-800' : 'text-red-800'}`}>
                                                    {results.passed ? 'Congratulations! You Passed' : 'Keep Trying!'}
                                                </h3>
                                                <p className={`text-sm ${results.passed ? 'text-green-600' : 'text-red-600'}`}>
                                                    {results.passed 
                                                        ? `You exceeded the passing score of ${tryout.passing_score} points.`
                                                        : `You need ${tryout.passing_score} points to pass. You scored ${results.total_score} points.`
                                                    }
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Detailed Analysis Tabs */}
                            <Card className="border-0 shadow-lg">
                                <Tabs defaultValue="subtests" className="w-full">
                                    <CardHeader>
                                        <TabsList className="grid w-full grid-cols-3">
                                            <TabsTrigger value="subtests">Subtest Analysis</TabsTrigger>
                                            <TabsTrigger value="performance">Performance Metrics</TabsTrigger>
                                            <TabsTrigger value="comparison">Comparison</TabsTrigger>
                                        </TabsList>
                                    </CardHeader>

                                    <CardContent>
                                        <TabsContent value="subtests" className="space-y-4">
                                            <div className="grid gap-4">
                                                {subtest_analysis.map((subtest) => (
                                                    <div
                                                        key={subtest.id}
                                                        className="rounded-lg border border-slate-200 p-4 transition-colors hover:bg-slate-50"
                                                    >
                                                        <div className="flex items-center justify-between">
                                                            <div className="flex-1">
                                                                <h4 className="font-semibold text-slate-900">
                                                                    {subtest.name}
                                                                </h4>
                                                                <p className="text-sm text-slate-600">
                                                                    {subtest.correct_answers} / {subtest.total_questions} correct
                                                                    • {subtest.score} points
                                                                </p>
                                                            </div>
                                                            <div className="text-right">
                                                                <div className="text-lg font-bold text-slate-900">
                                                                    {subtest.percentage}%
                                                                </div>
                                                                <Badge
                                                                    variant={subtest.percentage >= 70 ? 'default' : 'secondary'}
                                                                    className={
                                                                        subtest.percentage >= 70
                                                                            ? 'bg-green-100 text-green-800'
                                                                            : 'bg-red-100 text-red-800'
                                                                    }
                                                                >
                                                                    {subtest.percentage >= 70 ? 'Good' : 'Needs Work'}
                                                                </Badge>
                                                            </div>
                                                        </div>
                                                        <Progress value={subtest.percentage} className="mt-3 h-2" />
                                                    </div>
                                                ))}
                                            </div>
                                        </TabsContent>

                                        <TabsContent value="performance" className="space-y-6">
                                            <div className="grid gap-6 sm:grid-cols-2">
                                                <div className="space-y-4">
                                                    <h4 className="font-semibold text-slate-900">Time Management</h4>
                                                    <div className="space-y-3">
                                                        <div className="flex justify-between">
                                                            <span className="text-slate-600">Total Duration</span>
                                                            <span className="font-medium">{formatDuration(session.duration_minutes)}</span>
                                                        </div>
                                                        <div className="flex justify-between">
                                                            <span className="text-slate-600">Average per Question</span>
                                                            <span className="font-medium">
                                                                {Math.round(session.duration_minutes / results.total_questions)}m
                                                            </span>
                                                        </div>
                                                        <div className="flex justify-between">
                                                            <span className="text-slate-600">Efficiency Rate</span>
                                                            <span className="font-medium">{performanceMetrics.efficiency} correct/hour</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="space-y-4">
                                                    <h4 className="font-semibold text-slate-900">Answer Distribution</h4>
                                                    <div className="space-y-3">
                                                        <div className="flex justify-between">
                                                            <span className="text-slate-600">Correct Rate</span>
                                                            <span className="font-medium text-green-600">
                                                                {Math.round((results.correct_answers / results.total_questions) * 100)}%
                                                            </span>
                                                        </div>
                                                        <div className="flex justify-between">
                                                            <span className="text-slate-600">Error Rate</span>
                                                            <span className="font-medium text-red-600">
                                                                {Math.round((results.wrong_answers / results.total_questions) * 100)}%
                                                            </span>
                                                        </div>
                                                        <div className="flex justify-between">
                                                            <span className="text-slate-600">Skip Rate</span>
                                                            <span className="font-medium text-gray-600">
                                                                {Math.round((results.unanswered / results.total_questions) * 100)}%
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </TabsContent>

                                        <TabsContent value="comparison" className="space-y-4">
                                            <div className="text-center">
                                                <div className="mx-auto inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-yellow-100 to-orange-100 px-4 py-2">
                                                    <Trophy className="h-5 w-5 text-yellow-600" />
                                                    <span className="font-semibold text-yellow-800">
                                                        Rank #{ranking.user_rank}
                                                    </span>
                                                </div>
                                                <p className="mt-2 text-sm text-slate-600">
                                                    out of {ranking.total_participants} participants
                                                </p>
                                            </div>

                                            <Separator />

                                            <div className="grid gap-4 sm:grid-cols-3">
                                                <div className="text-center">
                                                    <div className="text-2xl font-bold text-slate-900">{ranking.percentile}%</div>
                                                    <p className="text-sm text-slate-600">Percentile</p>
                                                </div>
                                                <div className="text-center">
                                                    <div className="text-2xl font-bold text-slate-900">{ranking.user_rank}</div>
                                                    <p className="text-sm text-slate-600">Your Rank</p>
                                                </div>
                                                <div className="text-center">
                                                    <div className="text-2xl font-bold text-slate-900">{ranking.total_participants}</div>
                                                    <p className="text-sm text-slate-600">Total Participants</p>
                                                </div>
                                            </div>

                                            <div className={`rounded-lg border p-4 ${getRankColor(ranking.user_rank, ranking.total_participants)}`}>
                                                <div className="flex items-center gap-2">
                                                    <Users className="h-5 w-5" />
                                                    <span className="font-medium">
                                                        You performed better than {ranking.percentile}% of participants
                                                    </span>
                                                </div>
                                            </div>
                                        </TabsContent>
                                    </CardContent>
                                </Tabs>
                            </Card>
                        </div>

                        {/* Right Column - Quick Stats & Actions */}
                        <div className="space-y-6 lg:col-span-4">
                            {/* Quick Stats */}
                            <Card className="border-0 shadow-lg">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <BarChart3 className="h-5 w-5" />
                                        Quick Stats
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Clock className="h-4 w-4 text-slate-500" />
                                            <span className="text-sm text-slate-600">Duration</span>
                                        </div>
                                        <span className="font-medium">{formatDuration(session.duration_minutes)}</span>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Target className="h-4 w-4 text-slate-500" />
                                            <span className="text-sm text-slate-600">Accuracy</span>
                                        </div>
                                        <span className="font-medium">{performanceMetrics.accuracy}%</span>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <TrendingUp className="h-4 w-4 text-slate-500" />
                                            <span className="text-sm text-slate-600">Efficiency</span>
                                        </div>
                                        <span className="font-medium">{performanceMetrics.efficiency}/h</span>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <PieChart className="h-4 w-4 text-slate-500" />
                                            <span className="text-sm text-slate-600">Completion</span>
                                        </div>
                                        <span className="font-medium">{performanceMetrics.completionRate}%</span>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Actions */}
                            <Card className="border-0 shadow-lg">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Star className="h-5 w-5" />
                                        Next Steps
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    <Button
                                        variant="outline"
                                        className="w-full justify-start"
                                        onClick={() => router.visit(route('premium.tryouts.index'))}
                                    >
                                        <BookOpen className="mr-2 h-4 w-4" />
                                        Take Another Tryout
                                    </Button>

                                    {premium_features.question_review && tryout.allow_review && (
                                        <Button
                                            variant="outline"
                                            className="w-full justify-start"
                                            onClick={() => router.visit(route('premium.tryouts.review', [tryout.id, session.id]))}
                                        >
                                            <Eye className="mr-2 h-4 w-4" />
                                            Review Questions
                                        </Button>
                                    )}

                                    <Button
                                        variant="outline"
                                        className="w-full justify-start"
                                        onClick={() => router.visit(route('premium.dashboard'))}
                                    >
                                        <BarChart3 className="mr-2 h-4 w-4" />
                                        View Analytics
                                    </Button>

                                    {premium_features.download_report && (
                                        <Button
                                            variant="outline"
                                            className="w-full justify-start"
                                            onClick={downloadReport}
                                        >
                                            <FileText className="mr-2 h-4 w-4" />
                                            Download Report
                                        </Button>
                                    )}
                                </CardContent>
                            </Card>

                            {/* Premium Features */}
                            <Card className="border-0 bg-gradient-to-br from-yellow-50 to-orange-50 shadow-lg">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2 text-yellow-800">
                                        <Crown className="h-5 w-5" />
                                        Premium Benefits
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    <div className="flex items-center gap-2 text-sm text-yellow-700">
                                        <CheckCircle2 className="h-4 w-4" />
                                        Detailed performance analysis
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-yellow-700">
                                        <CheckCircle2 className="h-4 w-4" />
                                        Subtest breakdown & insights
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-yellow-700">
                                        <CheckCircle2 className="h-4 w-4" />
                                        Ranking & percentile comparison
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-yellow-700">
                                        <CheckCircle2 className="h-4 w-4" />
                                        Downloadable PDF reports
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