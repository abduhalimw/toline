import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    TrendingUp,
    Target,
    Award,
    MapPin,
    Users,
    GraduationCap,
    Brain,
    BarChart3,
    Zap,
    BookOpen,
    Star,
    Trophy,
    CheckCircle,
    XCircle,
    AlertTriangle,
    Lightbulb,
    Download,
    Share2,
    Eye,
    Calendar,
    Clock,
    Calculator,
    Activity,
    ThumbsUp,
    ThumbsDown,
    ExternalLink,
    ChevronRight,
    TrendingDown,
    Shield,
    FlameKindling
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface Ptn {
    id: number;
    name: string;
    short_name: string;
    location: string;
    province: string;
    type_label: string;
    logo_url?: string;
    accreditation_label: string;
    accreditation_color: string;
    ranking_national?: number;
    is_top_ranked: boolean;
    student_count: number;
    formatted_student_count: string;
    faculty_count: number;
    website?: string;
    description?: string;
}

interface RecommendedMajor {
    name: string;
    faculty: string;
    compatibility: number;
    entry_score_prediction: number;
    reasons: string[];
}

interface AnalysisSection {
    score: number;
    explanation: string;
    factors?: string[];
    user_tier?: string;
    ptn_tier?: string;
    strong_matches?: string[];
    weak_matches?: string[];
    trajectory?: string;
    stability?: string;
}

interface DetailedRecommendation {
    ptn: Ptn;
    compatibility_score: number;
    category: 'Safety' | 'Target' | 'Reach' | 'Dream';
    acceptance_probability: number;
    recommended_majors: RecommendedMajor[];
    strengths: string[];
    improvements_needed: string[];
    confidence_level: string;
    match_reasons: string[];
    detailed_analysis: {
        academic_fit: AnalysisSection;
        ranking_compatibility: AnalysisSection;
        subject_alignment: AnalysisSection;
        performance_trend: AnalysisSection;
    };
    historical_data: {
        acceptance_rates: Record<string, number>;
        score_trends: Record<string, number>;
        competition_level: string;
    };
    recommendations: {
        preparation_tips: string[];
        study_focus: string[];
        target_scores: Record<string, number>;
        timeline_suggestions: string[];
    };
}

interface UserStats {
    total_attempts: number;
    overall_accuracy: number;
    subject_scores: Record<string, any>;
    strongest_subjects: string[];
    weakest_subjects: string[];
    academic_profile: {
        type: string;
        dominant_subjects: string[];
        specialization_suggestion: string;
    };
    last_attempt: string;
    performance_trend: string;
}

interface Subject {
    id: number;
    name: string;
    icon: string;
}

interface Props {
    recommendation: DetailedRecommendation;
    userStats: UserStats;
    subjects: Subject[];
}

export default function PremiumRecommendationShow({
    recommendation,
    userStats,
    subjects
}: Props) {
    const [activeTab, setActiveTab] = useState('overview');

    const getCategoryBadgeColor = (category: string) => {
        const colors = {
            'Safety': 'bg-green-100 text-green-800 border-green-200',
            'Target': 'bg-blue-100 text-blue-800 border-blue-200',
            'Reach': 'bg-yellow-100 text-yellow-800 border-yellow-200',
            'Dream': 'bg-purple-100 text-purple-800 border-purple-200',
        };
        return colors[category as keyof typeof colors] || 'bg-gray-100 text-gray-800 border-gray-200';
    };

    const getCategoryIcon = (category: string) => {
        const icons = {
            'Safety': Shield,
            'Target': Target,
            'Reach': TrendingUp,
            'Dream': Star,
        };
        const IconComponent = icons[category as keyof typeof icons] || Target;
        return <IconComponent className="w-4 h-4" />;
    };

    const getAccreditationBadgeColor = (color: string) => {
        const colors = {
            'green': 'bg-green-100 text-green-800 border-green-200',
            'blue': 'bg-blue-100 text-blue-800 border-blue-200',
            'yellow': 'bg-yellow-100 text-yellow-800 border-yellow-200',
            'gray': 'bg-gray-100 text-gray-800 border-gray-200',
        };
        return colors[color as keyof typeof colors] || colors.gray;
    };

    const getScoreColor = (score: number) => {
        if (score >= 80) return 'text-green-600';
        if (score >= 60) return 'text-yellow-600';
        return 'text-red-600';
    };

    const getScoreBadgeColor = (score: number) => {
        if (score >= 80) return 'bg-green-100 text-green-800 border-green-200';
        if (score >= 60) return 'bg-yellow-100 text-yellow-800 border-yellow-200';
        return 'bg-red-100 text-red-800 border-red-200';
    };

    // Handle cases where data might not be available
    if (!recommendation || !recommendation.ptn) {
        return (
            <AppLayout>
                <Head title="Error - TOONLINE" />
                <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-emerald-900">
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                        <Card className="text-center">
                            <CardContent className="p-12">
                                <AlertTriangle className="h-16 w-16 mx-auto mb-6 text-red-500" />
                                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                                    Data Tidak Ditemukan
                                </h2>
                                <p className="text-gray-600 dark:text-gray-400 mb-6">
                                    Tidak dapat memuat data rekomendasi PTN. Silakan coba lagi nanti.
                                </p>
                                <Button asChild>
                                    <Link href={(window as any).route('premium.recommendations.index')}>
                                        Kembali ke Rekomendasi
                                    </Link>
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout>
            <Head title={`Analisis Detail - ${recommendation.ptn.short_name} | TOONLINE`} />

            <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-emerald-900">
                {/* Header */}
                <div className="relative overflow-hidden mb-8">
                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-600/10 to-green-600/10 dark:from-emerald-400/5 dark:to-green-400/5 rounded-xl"></div>
                    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                        <div className="flex items-center mb-6">
                            <Button variant="outline" size="sm" asChild>
                                <Link href={(window as any).route('premium.recommendations.index')}>
                                    <ArrowLeft className="w-4 h-4 mr-2" />
                                    Kembali ke Rekomendasi
                                </Link>
                            </Button>
                        </div>

                        <div className="flex items-start justify-between mb-8">
                            <div className="flex items-center space-x-6">
                                {recommendation.ptn.logo_url ? (
                                    <img
                                        src={recommendation.ptn.logo_url}
                                        alt={`${recommendation.ptn.name} logo`}
                                        className="w-20 h-20 rounded-xl object-cover border shadow-lg"
                                    />
                                ) : (
                                    <div className="w-20 h-20 rounded-xl bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center shadow-lg">
                                        <GraduationCap className="w-10 h-10 text-emerald-600 dark:text-emerald-400" />
                                    </div>
                                )}
                                <div>
                                    <div className="flex items-center space-x-3 mb-2">
                                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                                            {recommendation.ptn.short_name}
                                        </h1>
                                        {recommendation.ptn.is_top_ranked && (
                                            <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
                                                <Trophy className="w-4 h-4 mr-1" />
                                                Top 50
                                            </Badge>
                                        )}
                                    </div>
                                    <p className="text-lg text-gray-600 dark:text-gray-400 mb-2">
                                        {recommendation.ptn.name}
                                    </p>
                                    <div className="flex items-center space-x-4 text-gray-600 dark:text-gray-400">
                                        <span className="flex items-center">
                                            <MapPin className="w-4 h-4 mr-1" />
                                            {recommendation.ptn.location}, {recommendation.ptn.province}
                                        </span>
                                        <span className="flex items-center">
                                            <Users className="w-4 h-4 mr-1" />
                                            {recommendation.ptn.formatted_student_count} mahasiswa
                                        </span>
                                        {recommendation.ptn.ranking_national && (
                                            <span className="flex items-center">
                                                <Star className="w-4 h-4 mr-1" />
                                                Ranking #{recommendation.ptn.ranking_national}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="text-right">
                                <div className="flex items-center space-x-2 mb-3">
                                    <Badge className={getCategoryBadgeColor(recommendation.category)} variant="outline">
                                        {getCategoryIcon(recommendation.category)}
                                        <span className="ml-1">{recommendation.category} School</span>
                                    </Badge>
                                    <Badge variant="outline" className={getAccreditationBadgeColor(recommendation.ptn.accreditation_color)}>
                                        {recommendation.ptn.accreditation_label}
                                    </Badge>
                                </div>
                                <div className="text-center">
                                    <div className="text-4xl font-bold text-emerald-600 mb-1">
                                        {recommendation.compatibility_score}%
                                    </div>
                                    <div className="text-sm text-gray-500">
                                        Skor Kompatibilitas
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Quick Stats */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <Card>
                                <CardContent className="p-4 text-center">
                                    <Target className="h-8 w-8 mx-auto mb-2 text-emerald-500" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {recommendation.acceptance_probability}%
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Peluang Diterima</div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent className="p-4 text-center">
                                    <Brain className="h-8 w-8 mx-auto mb-2 text-blue-500" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {recommendation.confidence_level}
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Confidence</div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent className="p-4 text-center">
                                    <BookOpen className="h-8 w-8 mx-auto mb-2 text-purple-500" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {recommendation.recommended_majors?.length || 0}
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Jurusan Cocok</div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent className="p-4 text-center">
                                    <Activity className="h-8 w-8 mx-auto mb-2 text-orange-500" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {recommendation.historical_data?.competition_level || 'N/A'}
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Kompetisi</div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
                        <TabsList className="grid w-full grid-cols-5">
                            <TabsTrigger value="overview">Overview</TabsTrigger>
                            <TabsTrigger value="analysis">Analisis Detail</TabsTrigger>
                            <TabsTrigger value="majors">Jurusan</TabsTrigger>
                            <TabsTrigger value="preparation">Persiapan</TabsTrigger>
                            <TabsTrigger value="historical">Data Historis</TabsTrigger>
                        </TabsList>

                        {/* Overview Tab */}
                        <TabsContent value="overview" className="space-y-6">
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                <div className="lg:col-span-2 space-y-6">
                                    {/* Compatibility Analysis */}
                                    {recommendation.detailed_analysis && (
                                        <Card>
                                            <CardHeader>
                                                <CardTitle className="flex items-center">
                                                    <BarChart3 className="w-5 h-5 mr-2 text-emerald-500" />
                                                    Analisis Kompatibilitas
                                                </CardTitle>
                                            </CardHeader>
                                            <CardContent className="space-y-4">
                                                {Object.entries(recommendation.detailed_analysis).map(([key, analysis]) => (
                                                    <div key={key} className="space-y-3">
                                                        <div className="flex items-center justify-between">
                                                            <span className="text-sm font-medium capitalize">
                                                                {key.replace(/_/g, ' ')}
                                                            </span>
                                                            <span className={`text-sm font-bold ${getScoreColor(analysis.score)}`}>
                                                                {analysis.score}%
                                                            </span>
                                                        </div>
                                                        <Progress value={analysis.score} className="w-full h-2" />
                                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                                            {analysis.explanation}
                                                        </p>
                                                    </div>
                                                ))}
                                            </CardContent>
                                        </Card>
                                    )}

                                    {/* Match Reasons */}
                                    <Card>
                                        <CardHeader>
                                            <CardTitle className="flex items-center">
                                                <ThumbsUp className="w-5 h-5 mr-2 text-emerald-500" />
                                                Mengapa PTN Ini Cocok Untuk Anda
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div>
                                                    <h4 className="font-medium text-green-700 dark:text-green-400 mb-3 flex items-center">
                                                        <CheckCircle className="w-4 h-4 mr-2" />
                                                        Kekuatan Anda
                                                    </h4>
                                                    <ul className="space-y-2">
                                                        {recommendation.strengths?.map((strength, index) => (
                                                            <li key={index} className="text-sm flex items-start">
                                                                <div className="w-2 h-2 rounded-full bg-green-500 mt-2 mr-3 flex-shrink-0"></div>
                                                                {strength}
                                                            </li>
                                                        )) || <li className="text-sm text-gray-500">Tidak ada data kekuatan</li>}
                                                    </ul>
                                                </div>

                                                <div>
                                                    <h4 className="font-medium text-yellow-700 dark:text-yellow-400 mb-3 flex items-center">
                                                        <AlertTriangle className="w-4 h-4 mr-2" />
                                                        Area Pengembangan
                                                    </h4>
                                                    <ul className="space-y-2">
                                                        {recommendation.improvements_needed?.map((improvement, index) => (
                                                            <li key={index} className="text-sm flex items-start">
                                                                <div className="w-2 h-2 rounded-full bg-yellow-500 mt-2 mr-3 flex-shrink-0"></div>
                                                                {improvement}
                                                            </li>
                                                        )) || <li className="text-sm text-gray-500">Tidak ada area yang perlu dikembangkan</li>}
                                                    </ul>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>

                                {/* Sidebar */}
                                <div className="space-y-6">
                                    {/* Quick Actions */}
                                    <Card>
                                        <CardHeader>
                                            <CardTitle>Aksi Cepat</CardTitle>
                                        </CardHeader>
                                        <CardContent className="space-y-3">
                                            <Button className="w-full" asChild>
                                                <Link href={(window as any).route('premium.ptns.show', recommendation.ptn.id)}>
                                                    <Eye className="w-4 h-4 mr-2" />
                                                    Info Detail PTN
                                                </Link>
                                            </Button>
                                            
                                            {recommendation.ptn.website && (
                                                <Button variant="outline" className="w-full" asChild>
                                                    <a href={recommendation.ptn.website} target="_blank" rel="noopener noreferrer">
                                                        <ExternalLink className="w-4 h-4 mr-2" />
                                                        Website PTN
                                                    </a>
                                                </Button>
                                            )}

                                            <Button variant="outline" className="w-full">
                                                <Download className="w-4 h-4 mr-2" />
                                                Download Laporan
                                            </Button>

                                            <Button variant="outline" className="w-full">
                                                <Share2 className="w-4 h-4 mr-2" />
                                                Bagikan Analisis
                                            </Button>
                                        </CardContent>
                                    </Card>

                                    {/* User Performance */}
                                    <Card>
                                        <CardHeader>
                                            <CardTitle className="flex items-center">
                                                <Activity className="w-5 h-5 mr-2 text-emerald-500" />
                                                Performa Anda
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent className="space-y-4">
                                            <div>
                                                <div className="flex items-center justify-between mb-2">
                                                    <span className="text-sm font-medium">Overall Accuracy</span>
                                                    <span className="text-sm font-bold text-emerald-600">
                                                        {userStats?.overall_accuracy || 0}%
                                                    </span>
                                                </div>
                                                <Progress value={userStats?.overall_accuracy || 0} className="w-full h-2" />
                                            </div>

                                            <div>
                                                <h4 className="text-sm font-medium mb-2">Profil Akademik</h4>
                                                <Badge variant="outline" className="text-emerald-600 border-emerald-200">
                                                    {userStats?.academic_profile?.type || 'Tidak Diketahui'}
                                                </Badge>
                                            </div>

                                            <div>
                                                <h4 className="text-sm font-medium mb-2">Mata Pelajaran Terkuat</h4>
                                                <div className="space-y-1">
                                                    {userStats?.strongest_subjects?.slice(0, 3).map((subject, index) => (
                                                        <div key={subject} className="flex items-center text-sm">
                                                            <div className="w-2 h-2 rounded-full bg-green-500 mr-2"></div>
                                                            {subject}
                                                        </div>
                                                    )) || <div className="text-sm text-gray-500">Tidak ada data</div>}
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>
                            </div>
                        </TabsContent>

                        {/* Analysis Tab */}
                        <TabsContent value="analysis" className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {recommendation.detailed_analysis && Object.entries(recommendation.detailed_analysis).map(([key, analysis]) => (
                                    <Card key={key}>
                                        <CardHeader>
                                            <CardTitle className="text-lg capitalize">
                                                {key.replace(/_/g, ' ')}
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="space-y-4">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-2xl font-bold text-gray-900 dark:text-white">
                                                        {analysis.score}%
                                                    </span>
                                                    <Badge className={getScoreBadgeColor(analysis.score)} variant="outline">
                                                        {analysis.score >= 80 ? 'Excellent' : analysis.score >= 60 ? 'Good' : 'Needs Improvement'}
                                                    </Badge>
                                                </div>
                                                
                                                <Progress value={analysis.score} className="w-full h-3" />
                                                
                                                <p className="text-gray-600 dark:text-gray-400">
                                                    {analysis.explanation}
                                                </p>

                                                {('factors' in analysis) && analysis.factors && analysis.factors.length > 0 && (
                                                    <div>
                                                        <h5 className="font-medium mb-2">Faktor Pendukung:</h5>
                                                        <ul className="space-y-1">
                                                            {analysis.factors.map((factor: string, index: number) => (
                                                                <li key={index} className="text-sm flex items-start">
                                                                    <ChevronRight className="w-4 h-4 mt-0.5 mr-2 text-emerald-500 flex-shrink-0" />
                                                                    {factor}
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                )}

                                                {('strong_matches' in analysis) && analysis.strong_matches && analysis.strong_matches.length > 0 && (
                                                    <div>
                                                        <h5 className="font-medium mb-2 text-green-700 dark:text-green-400">
                                                            Kecocokan Kuat:
                                                        </h5>
                                                        <div className="flex flex-wrap gap-2">
                                                            {analysis.strong_matches.map((match: string, index: number) => (
                                                                <Badge key={index} variant="outline" className="bg-green-50 text-green-700 border-green-200">
                                                                    {match}
                                                                </Badge>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                {('weak_matches' in analysis) && analysis.weak_matches && analysis.weak_matches.length > 0 && (
                                                    <div>
                                                        <h5 className="font-medium mb-2 text-yellow-700 dark:text-yellow-400">
                                                            Perlu Peningkatan:
                                                        </h5>
                                                        <div className="flex flex-wrap gap-2">
                                                            {analysis.weak_matches.map((match: string, index: number) => (
                                                                <Badge key={index} variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
                                                                    {match}
                                                                </Badge>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        </TabsContent>

                        {/* Majors Tab */}
                        <TabsContent value="majors" className="space-y-6">
                            <div className="grid grid-cols-1 gap-6">
                                {recommendation.recommended_majors && recommendation.recommended_majors.length > 0 ? (
                                    recommendation.recommended_majors.map((major, index) => (
                                        <Card key={index}>
                                            <CardContent className="p-6">
                                                <div className="flex items-start justify-between mb-4">
                                                    <div>
                                                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                                                            {major.name}
                                                        </h3>
                                                        <p className="text-gray-600 dark:text-gray-400 mb-2">
                                                            Fakultas {major.faculty}
                                                        </p>
                                                        <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                                                            <span className="flex items-center">
                                                                <Target className="w-4 h-4 mr-1" />
                                                                Prediksi Skor Masuk: {major.entry_score_prediction}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <div className="text-right">
                                                        <div className="text-2xl font-bold text-emerald-600 mb-1">
                                                            {major.compatibility}%
                                                        </div>
                                                        <div className="text-sm text-gray-500">
                                                            Kompatibilitas
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="mb-4">
                                                    <Progress value={major.compatibility} className="w-full h-2" />
                                                </div>

                                                <div>
                                                    <h4 className="font-medium mb-2">Alasan Rekomendasi:</h4>
                                                    <div className="space-y-2">
                                                        {major.reasons?.map((reason, reasonIndex) => (
                                                            <div key={reasonIndex} className="flex items-start text-sm">
                                                                <CheckCircle className="w-4 h-4 mt-0.5 mr-2 text-emerald-500 flex-shrink-0" />
                                                                {reason}
                                                            </div>
                                                        )) || <div className="text-sm text-gray-500">Tidak ada alasan yang tersedia</div>}
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))
                                ) : (
                                    <Card>
                                        <CardContent className="p-12 text-center">
                                            <BookOpen className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                                Belum Ada Jurusan yang Direkomendasikan
                                            </h3>
                                            <p className="text-gray-600 dark:text-gray-400">
                                                Tingkatkan performa tryout untuk mendapatkan rekomendasi jurusan yang sesuai
                                            </p>
                                        </CardContent>
                                    </Card>
                                )}
                            </div>
                        </TabsContent>

                        {/* Preparation Tab */}
                        <TabsContent value="preparation" className="space-y-6">
                            {recommendation.recommendations ? (
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    <Card>
                                        <CardHeader>
                                            <CardTitle className="flex items-center">
                                                <Lightbulb className="w-5 h-5 mr-2 text-emerald-500" />
                                                Tips Persiapan
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <ul className="space-y-3">
                                                {recommendation.recommendations.preparation_tips?.map((tip, index) => (
                                                    <li key={index} className="flex items-start">
                                                        <CheckCircle className="w-5 h-5 mt-0.5 mr-3 text-emerald-500 flex-shrink-0" />
                                                        <span className="text-sm">{tip}</span>
                                                    </li>
                                                )) || <li className="text-sm text-gray-500">Tidak ada tips yang tersedia</li>}
                                            </ul>
                                        </CardContent>
                                    </Card>

                                    <Card>
                                        <CardHeader>
                                            <CardTitle className="flex items-center">
                                                <BookOpen className="w-5 h-5 mr-2 text-emerald-500" />
                                                Fokus Belajar
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <ul className="space-y-3">
                                                {recommendation.recommendations.study_focus?.map((focus, index) => (
                                                    <li key={index} className="flex items-start">
                                                        <Star className="w-5 h-5 mt-0.5 mr-3 text-yellow-500 flex-shrink-0" />
                                                        <span className="text-sm">{focus}</span>
                                                    </li>
                                                )) || <li className="text-sm text-gray-500">Tidak ada fokus belajar yang tersedia</li>}
                                            </ul>
                                        </CardContent>
                                    </Card>

                                    <Card>
                                        <CardHeader>
                                            <CardTitle className="flex items-center">
                                                <Target className="w-5 h-5 mr-2 text-emerald-500" />
                                                Target Skor
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="space-y-3">
                                                {recommendation.recommendations.target_scores ? 
                                                    Object.entries(recommendation.recommendations.target_scores).map(([subject, score]) => (
                                                        <div key={subject} className="flex items-center justify-between">
                                                            <span className="text-sm font-medium">{subject}</span>
                                                            <Badge variant="outline" className="text-emerald-600 border-emerald-200">
                                                                {score}
                                                            </Badge>
                                                        </div>
                                                    )) : 
                                                    <div className="text-sm text-gray-500">Tidak ada target skor yang tersedia</div>
                                                }
                                            </div>
                                        </CardContent>
                                    </Card>

                                    <Card>
                                        <CardHeader>
                                            <CardTitle className="flex items-center">
                                                <Clock className="w-5 h-5 mr-2 text-emerald-500" />
                                                Timeline Persiapan
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <ul className="space-y-3">
                                                {recommendation.recommendations.timeline_suggestions?.map((timeline, index) => (
                                                    <li key={index} className="flex items-start">
                                                        <Calendar className="w-5 h-5 mt-0.5 mr-3 text-blue-500 flex-shrink-0" />
                                                        <span className="text-sm">{timeline}</span>
                                                    </li>
                                                )) || <li className="text-sm text-gray-500">Tidak ada timeline yang tersedia</li>}
                                            </ul>
                                        </CardContent>
                                    </Card>
                                </div>
                            ) : (
                                <Card>
                                    <CardContent className="p-12 text-center">
                                        <Lightbulb className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                            Rekomendasi Persiapan Belum Tersedia
                                        </h3>
                                        <p className="text-gray-600 dark:text-gray-400">
                                            Data persiapan akan tersedia setelah analisis yang lebih mendalam
                                        </p>
                                    </CardContent>
                                </Card>
                            )}
                        </TabsContent>

                        {/* Historical Tab */}
                        <TabsContent value="historical" className="space-y-6">
                            {recommendation.historical_data ? (
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    <Card>
                                        <CardHeader>
                                            <CardTitle className="flex items-center">
                                                <BarChart3 className="w-5 h-5 mr-2 text-emerald-500" />
                                                Tingkat Penerimaan
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="space-y-4">
                                                {Object.entries(recommendation.historical_data.acceptance_rates).map(([year, rate]) => (
                                                    <div key={year} className="space-y-2">
                                                        <div className="flex items-center justify-between">
                                                            <span className="text-sm font-medium">{year}</span>
                                                            <span className="text-sm font-bold">{rate}%</span>
                                                        </div>
                                                        <Progress value={rate} className="w-full h-2" />
                                                    </div>
                                                ))}
                                            </div>
                                        </CardContent>
                                    </Card>

                                    <Card>
                                        <CardHeader>
                                            <CardTitle className="flex items-center">
                                                <TrendingUp className="w-5 h-5 mr-2 text-emerald-500" />
                                                Tren Skor
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="space-y-4">
                                                {Object.entries(recommendation.historical_data.score_trends).map(([year, score]) => (
                                                    <div key={year} className="space-y-2">
                                                        <div className="flex items-center justify-between">
                                                            <span className="text-sm font-medium">{year}</span>
                                                            <span className="text-sm font-bold">{score}</span>
                                                        </div>
                                                        <Progress value={(Number(score) / 1000) * 100} className="w-full h-2" />
                                                    </div>
                                                ))}
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>
                            ) : (
                                <Card>
                                    <CardContent className="p-12 text-center">
                                        <BarChart3 className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                            Data Historis Belum Tersedia
                                        </h3>
                                        <p className="text-gray-600 dark:text-gray-400">
                                            Data historis akan tersedia dalam update mendatang
                                        </p>
                                    </CardContent>
                                </Card>
                            )}

                            {recommendation.historical_data && (
                                <Alert className="bg-blue-50 border-blue-200 dark:bg-blue-900/30 dark:border-blue-800">
                                    <Activity className="h-4 w-4 text-blue-600" />
                                    <AlertDescription className="text-blue-800 dark:text-blue-200">
                                        <strong>Tingkat Kompetisi:</strong> {recommendation.historical_data.competition_level}
                                        <br />
                                        Data historis menunjukkan tren performa dan tingkat penerimaan PTN ini dalam beberapa tahun terakhir.
                                    </AlertDescription>
                                </Alert>
                            )}
                        </TabsContent>
                    </Tabs>

                    {/* Footer Tips */}
                    <div className="mt-12 mb-8">
                        <Alert className="bg-emerald-50 border-emerald-200 dark:bg-emerald-900/30 dark:border-emerald-800">
                            <Lightbulb className="h-4 w-4 text-emerald-600" />
                            <AlertDescription className="text-emerald-800 dark:text-emerald-200">
                                <strong>Tips Sukses:</strong> Gunakan analisis ini sebagai panduan persiapan. 
                                Fokus pada area yang perlu diperbaiki dan manfaatkan kekuatan yang sudah ada. 
                                Konsistensi dalam belajar dan latihan tryout adalah kunci kesuksesan.
                            </AlertDescription>
                        </Alert>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}