import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    Clock,
    Trophy,
    Target,
    BookOpen,
    BarChart3,
    TrendingUp,
    Users,
    CheckCircle,
    XCircle,
    MinusCircle,
    Timer,
    Calendar,
    Award,
    Activity,
    Zap,
    Brain,
    Eye,
    Download,
    Star,
    ChevronRight,
    PieChart,
    TrendingDown,
    AlertCircle,
    Lightbulb
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';

interface Session {
    id: number;
    tryout: {
        id: number;
        title: string;
        description: string;
        duration_minutes: number;
    };
    completed_at: string;
    formatted_completed_at: string;
    duration_minutes: number;
    formatted_duration: string;
    status: string;
    result: {
        total_score: number;
        max_score: number;
        percentage: number;
        grade: string;
        grade_color: string;
        correct_answers: number;
        wrong_answers: number;
        unanswered: number;
    };
}

interface DetailedAnalysis {
    time_efficiency: number;
    difficulty_performance: {
        easy: { correct: number; total: number; percentage: number };
        medium: { correct: number; total: number; percentage: number };
        hard: { correct: number; total: number; percentage: number };
    };
    answer_patterns: Record<string, number>;
    improvement_areas: Record<string, number>;
}

interface Comparison {
    percentile: number;
    total_participants: number;
    average_score: number;
    ranking: number;
}

interface SubjectPerformance {
    subject: string;
    correct: number;
    total: number;
    percentage: number;
    grade: string;
    grade_color: string;
}

interface Recommendation {
    id: number;
    title: string;
    description: string;
    duration_minutes: number;
    question_count: number;
}

interface Props {
    session: Session;
    detailedAnalysis: DetailedAnalysis;
    comparison: Comparison;
    subjectPerformance: SubjectPerformance[];
    recommendations: Recommendation[];
}

export default function PremiumHistoryShow({ 
    session, 
    detailedAnalysis, 
    comparison, 
    subjectPerformance, 
    recommendations 
}: Props) {
    
    const getPerformanceColor = (percentage: number) => {
        if (percentage >= 90) return 'text-green-600';
        if (percentage >= 70) return 'text-blue-600';
        if (percentage >= 50) return 'text-yellow-600';
        return 'text-red-600';
    };

    const getPerformanceLabel = (percentage: number) => {
        if (percentage >= 90) return 'Sangat Baik';
        if (percentage >= 70) return 'Baik';
        if (percentage >= 50) return 'Cukup';
        return 'Perlu Perbaikan';
    };

    const getEfficiencyLabel = (efficiency: number) => {
        if (efficiency <= 75) return 'Sangat Efisien';
        if (efficiency <= 90) return 'Efisien';
        if (efficiency <= 100) return 'Tepat Waktu';
        return 'Membutuhkan Lebih Banyak Waktu';
    };

    const getEfficiencyColor = (efficiency: number) => {
        if (efficiency <= 75) return 'text-green-600';
        if (efficiency <= 90) return 'text-blue-600';
        if (efficiency <= 100) return 'text-yellow-600';
        return 'text-red-600';
    };

    return (
        <AppLayout>
            <Head title={`Detail History - ${session.tryout.title} - TOONLINE`} />

            <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-emerald-900">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {/* Back Button */}
                    <div className="mb-6">
                        <Button variant="outline" asChild>
                            <Link href={route('premium.history.index')}>
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Kembali ke History Test
                            </Link>
                        </Button>
                    </div>

                    {/* Header Section */}
                    <Card className="mb-8">
                        <CardContent className="p-8">
                            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                                <div className="flex items-start space-x-6 mb-6 lg:mb-0">
                                    <div className="w-20 h-20 rounded-xl bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center">
                                        <Trophy className="w-10 h-10 text-emerald-600 dark:text-emerald-400" />
                                    </div>
                                    <div>
                                        <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-2">
                                            {session.tryout.title}
                                        </h1>
                                        <p className="text-lg text-gray-700 dark:text-gray-300 mb-3">
                                            {session.tryout.description}
                                        </p>
                                        <div className="flex flex-wrap items-center gap-4 text-gray-600 dark:text-gray-400">
                                            <span className="flex items-center">
                                                <Calendar className="w-5 h-5 mr-2 text-emerald-500" />
                                                {session.formatted_completed_at}
                                            </span>
                                            <span className="flex items-center">
                                                <Timer className="w-5 h-5 mr-2 text-emerald-500" />
                                                {session.formatted_duration}
                                            </span>
                                            <span className="flex items-center">
                                                <Clock className="w-5 h-5 mr-2 text-emerald-500" />
                                                Alokasi: {session.tryout.duration_minutes} menit
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex flex-col items-end space-y-3">
                                    <div className="text-center">
                                        <div className="text-4xl font-bold text-gray-900 dark:text-white mb-1">
                                            {session.result.percentage}%
                                        </div>
                                        <Badge className={session.result.grade_color}>
                                            Grade {session.result.grade}
                                        </Badge>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <Button variant="outline" asChild>
                                            <Link href={route('premium.tryouts.preview', [session.tryout.id, session.id])}>
                                                <Eye className="w-4 h-4 mr-2" />
                                                Lihat Jawaban
                                            </Link>
                                        </Button>
                                        <Button variant="outline" asChild>
                                            <Link href={route('premium.tryouts.result', [session.tryout.id, session.id])}>
                                                <Download className="w-4 h-4 mr-2" />
                                                Download Laporan
                                            </Link>
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Main Content */}
                        <div className="lg:col-span-2 space-y-8">
                            {/* Performance Overview */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center">
                                        <BarChart3 className="w-5 h-5 mr-2 text-emerald-500" />
                                        Overview Performa
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        <div className="text-center p-4 bg-green-50 dark:bg-green-900/30 rounded-lg">
                                            <CheckCircle className="w-8 h-8 mx-auto mb-2 text-green-500" />
                                            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                                                {session.result.correct_answers}
                                            </div>
                                            <div className="text-sm text-gray-600 dark:text-gray-400">Jawaban Benar</div>
                                        </div>
                                        <div className="text-center p-4 bg-red-50 dark:bg-red-900/30 rounded-lg">
                                            <XCircle className="w-8 h-8 mx-auto mb-2 text-red-500" />
                                            <div className="text-2xl font-bold text-red-600 dark:text-red-400">
                                                {session.result.wrong_answers}
                                            </div>
                                            <div className="text-sm text-gray-600 dark:text-gray-400">Jawaban Salah</div>
                                        </div>
                                        <div className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                                            <MinusCircle className="w-8 h-8 mx-auto mb-2 text-gray-500" />
                                            <div className="text-2xl font-bold text-gray-600 dark:text-gray-400">
                                                {session.result.unanswered}
                                            </div>
                                            <div className="text-sm text-gray-600 dark:text-gray-400">Tidak Dijawab</div>
                                        </div>
                                    </div>

                                    <Separator className="my-6" />

                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                                Total Skor
                                            </span>
                                            <span className="text-lg font-bold text-gray-900 dark:text-white">
                                                {session.result.total_score} / {session.result.max_score}
                                            </span>
                                        </div>
                                        <Progress value={session.result.percentage} className="w-full h-3" />
                                        <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
                                            <span>Persentase: {session.result.percentage}%</span>
                                            <span className={getPerformanceColor(session.result.percentage)}>
                                                {getPerformanceLabel(session.result.percentage)}
                                            </span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Time Efficiency Analysis */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center">
                                        <Zap className="w-5 h-5 mr-2 text-emerald-500" />
                                        Analisis Efisiensi Waktu
                                        <Badge className="ml-2 bg-yellow-100 text-yellow-800 border-yellow-200">
                                            <Star className="w-3 h-3 mr-1" />
                                            Premium
                                        </Badge>
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                                Efisiensi Waktu
                                            </span>
                                            <span className={`text-lg font-bold ${getEfficiencyColor(detailedAnalysis.time_efficiency)}`}>
                                                {detailedAnalysis.time_efficiency}%
                                            </span>
                                        </div>
                                        <Progress value={Math.min(detailedAnalysis.time_efficiency, 100)} className="w-full h-3" />
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-gray-600 dark:text-gray-400">
                                                Waktu Digunakan: {session.formatted_duration}
                                            </span>
                                            <span className={getEfficiencyColor(detailedAnalysis.time_efficiency)}>
                                                {getEfficiencyLabel(detailedAnalysis.time_efficiency)}
                                            </span>
                                        </div>
                                        
                                        {detailedAnalysis.time_efficiency <= 75 && (
                                            <div className="bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 rounded-lg p-3">
                                                <div className="flex items-center text-green-800 dark:text-green-200">
                                                    <Lightbulb className="w-4 h-4 mr-2" />
                                                    <span className="text-sm font-medium">
                                                        Excellent! Kamu sangat efisien dalam menggunakan waktu.
                                                    </span>
                                                </div>
                                            </div>
                                        )}

                                        {detailedAnalysis.time_efficiency > 100 && (
                                            <div className="bg-orange-50 dark:bg-orange-900/30 border border-orange-200 dark:border-orange-800 rounded-lg p-3">
                                                <div className="flex items-center text-orange-800 dark:text-orange-200">
                                                    <AlertCircle className="w-4 h-4 mr-2" />
                                                    <span className="text-sm font-medium">
                                                        Pertimbangkan untuk lebih cepat dalam menjawab soal.
                                                    </span>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Difficulty Performance */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center">
                                        <Target className="w-5 h-5 mr-2 text-emerald-500" />
                                        Performa Berdasarkan Tingkat Kesulitan
                                        <Badge className="ml-2 bg-yellow-100 text-yellow-800 border-yellow-200">
                                            <Star className="w-3 h-3 mr-1" />
                                            Premium
                                        </Badge>
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        {Object.entries(detailedAnalysis.difficulty_performance).map(([level, data]) => (
                                            <div key={level} className="space-y-2">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300 capitalize">
                                                        {level === 'easy' ? 'Mudah' : level === 'medium' ? 'Sedang' : 'Sulit'}
                                                    </span>
                                                    <span className="text-sm text-gray-600 dark:text-gray-400">
                                                        {data.correct} / {data.total} ({data.percentage}%)
                                                    </span>
                                                </div>
                                                <Progress value={data.percentage} className="w-full h-2" />
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Subject Performance */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center">
                                        <BookOpen className="w-5 h-5 mr-2 text-emerald-500" />
                                        Performa Per Mata Pelajaran
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        {subjectPerformance.map((subject, index) => (
                                            <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                                                <div className="flex items-center justify-between mb-3">
                                                    <h4 className="font-medium text-gray-900 dark:text-white">
                                                        {subject.subject}
                                                    </h4>
                                                    <Badge className={subject.grade_color}>
                                                        Grade {subject.grade}
                                                    </Badge>
                                                </div>
                                                <div className="space-y-2">
                                                    <div className="flex items-center justify-between text-sm">
                                                        <span className="text-gray-600 dark:text-gray-400">
                                                            {subject.correct} / {subject.total} benar
                                                        </span>
                                                        <span className={`font-medium ${getPerformanceColor(subject.percentage)}`}>
                                                            {subject.percentage}%
                                                        </span>
                                                    </div>
                                                    <Progress value={subject.percentage} className="w-full h-2" />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Answer Patterns */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center">
                                        <PieChart className="w-5 h-5 mr-2 text-emerald-500" />
                                        Pola Jawaban
                                        <Badge className="ml-2 bg-yellow-100 text-yellow-800 border-yellow-200">
                                            <Star className="w-3 h-3 mr-1" />
                                            Premium
                                        </Badge>
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid grid-cols-5 gap-4">
                                        {Object.entries(detailedAnalysis.answer_patterns).map(([option, count]) => (
                                            <div key={option} className="text-center">
                                                <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center mx-auto mb-2">
                                                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                                                        {option}
                                                    </span>
                                                </div>
                                                <div className="text-lg font-bold text-gray-900 dark:text-white">
                                                    {count}
                                                </div>
                                                <div className="text-xs text-gray-500">jawaban</div>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 rounded-lg">
                                        <div className="flex items-center text-blue-800 dark:text-blue-200">
                                            <Brain className="w-4 h-4 mr-2" />
                                            <span className="text-sm">
                                                Distribusi jawaban yang seimbang menunjukkan pemahaman yang baik terhadap variasi soal.
                                            </span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Sidebar */}
                        <div className="space-y-6">
                            {/* Comparison with Others */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center text-lg">
                                        <Users className="w-5 h-5 mr-2 text-emerald-500" />
                                        Perbandingan
                                        <Badge className="ml-2 bg-yellow-100 text-yellow-800 border-yellow-200">
                                            <Star className="w-3 h-3 mr-1" />
                                            Premium
                                        </Badge>
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="text-center">
                                        <div className="text-3xl font-bold text-emerald-600 dark:text-emerald-400 mb-1">
                                            #{comparison.ranking}
                                        </div>
                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                            dari {comparison.total_participants} peserta
                                        </p>
                                    </div>
                                    
                                    <Separator />
                                    
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm text-gray-600 dark:text-gray-400">Persentil</span>
                                            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                                                {comparison.percentile}%
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm text-gray-600 dark:text-gray-400">Rata-rata Peserta</span>
                                            <span className="font-semibold text-gray-900 dark:text-white">
                                                {comparison.average_score}%
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm text-gray-600 dark:text-gray-400">Skor Kamu</span>
                                            <span className="font-semibold text-gray-900 dark:text-white">
                                                {session.result.percentage}%
                                            </span>
                                        </div>
                                    </div>

                                    {comparison.percentile >= 75 && (
                                        <div className="bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 rounded-lg p-3">
                                            <div className="flex items-center text-green-800 dark:text-green-200">
                                                <Trophy className="w-4 h-4 mr-2" />
                                                <span className="text-sm font-medium">
                                                    Performa excellent! Kamu di top 25%.
                                                </span>
                                            </div>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>

                            {/* Improvement Areas */}
                            {Object.keys(detailedAnalysis.improvement_areas).length > 0 && (
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center text-lg">
                                            <TrendingUp className="w-5 h-5 mr-2 text-emerald-500" />
                                            Area Perbaikan
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-3">
                                        {Object.entries(detailedAnalysis.improvement_areas).map(([subject, errors], index) => (
                                            <div key={index} className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/30 rounded-lg">
                                                <span className="text-sm font-medium text-red-800 dark:text-red-200">
                                                    {subject}
                                                </span>
                                                <span className="text-sm text-red-600 dark:text-red-400">
                                                    {errors} kesalahan
                                                </span>
                                            </div>
                                        ))}
                                        <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 rounded-lg">
                                            <div className="flex items-center text-blue-800 dark:text-blue-200">
                                                <Lightbulb className="w-4 h-4 mr-2" />
                                                <span className="text-sm">
                                                    Fokus belajar pada mata pelajaran di atas untuk hasil yang lebih baik.
                                                </span>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            )}

                            {/* Recommendations */}
                            {recommendations.length > 0 && (
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center text-lg">
                                            <Activity className="w-5 h-5 mr-2 text-emerald-500" />
                                            Test Rekomendasi
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-3">
                                        {recommendations.slice(0, 3).map((rec) => (
                                            <div key={rec.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                                                <h4 className="font-medium text-gray-900 dark:text-white mb-1 line-clamp-1">
                                                    {rec.title}
                                                </h4>
                                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2 line-clamp-2">
                                                    {rec.description}
                                                </p>
                                                <div className="flex items-center justify-between text-xs text-gray-500">
                                                    <span>{rec.duration_minutes} menit</span>
                                                    <span>{rec.question_count} soal</span>
                                                </div>
                                                <Button variant="outline" size="sm" className="w-full mt-2" asChild>
                                                    <Link href={route('premium.tryouts.show', rec.id)}>
                                                        Lihat Test
                                                        <ChevronRight className="w-3 h-3 ml-1" />
                                                    </Link>
                                                </Button>
                                            </div>
                                        ))}
                                    </CardContent>
                                </Card>
                            )}

                            {/* Action Buttons */}
                            <Card>
                                <CardContent className="p-4">
                                    <div className="space-y-3">
                                        <Button className="w-full" asChild>
                                            <Link href={route('premium.tryouts.preview', [session.tryout.id, session.id])}>
                                                <Eye className="w-4 h-4 mr-2" />
                                                Review Jawaban
                                            </Link>
                                        </Button>
                                        <Button variant="outline" className="w-full" asChild>
                                            <Link href={route('premium.tryouts.result', [session.tryout.id, session.id])}>
                                                <Download className="w-4 h-4 mr-2" />
                                                Download Laporan
                                            </Link>
                                        </Button>
                                        <Button variant="outline" className="w-full" asChild>
                                            <Link href={route('premium.history.index')}>
                                                <ArrowLeft className="w-4 h-4 mr-2" />
                                                Kembali ke History
                                            </Link>
                                        </Button>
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