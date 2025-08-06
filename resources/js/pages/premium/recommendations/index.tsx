import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    Search,
    Filter,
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
    ChevronRight,
    Settings,
    Download,
    RefreshCw,
    AlertCircle,
    CheckCircle,
    XCircle,
    Clock,
    Star,
    Trophy,
    Lightbulb,
    ArrowRight,
    Eye,
    ThumbsUp,
    Activity,
    TrendingDown,
    Calendar,
    School,
    BookOpenCheck
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';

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
}

interface Recommendation {
    ptn: Ptn;
    compatibility_score: number;
    category: 'Safety' | 'Target' | 'Reach' | 'Dream';
    acceptance_probability: number;
    recommended_majors: string[];
    strengths: string[];
    improvements_needed: string[];
    confidence_level: string;
    match_reasons: string[];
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

interface Analytics {
    prediction_accuracy: number;
    reliability_score: number;
    improvement_potential: string;
}

interface Props {
    recommendations: Recommendation[];
    userStats: UserStats | null;
    subjects: any[];
    analytics: Analytics | null;
    hasData: boolean;
    filters: any;
    filterOptions?: {
        provinces: string[];
        types: Record<string, string>;
        categories: string[];
    };
}

export default function PremiumRecommendationIndex({
    recommendations,
    userStats,
    subjects,
    analytics,
    hasData,
    filters,
    filterOptions
}: Props) {
    const [localFilters, setLocalFilters] = useState(filters);
    const [selectedCategory, setSelectedCategory] = useState<string>('all');

    const handleFilterChange = (key: string, value: string) => {
        const newFilters = { ...localFilters, [key]: value };
        setLocalFilters(newFilters);

        const cleanFilters = Object.fromEntries(
            Object.entries(newFilters).filter(([, v]) => v !== '' && v !== 'all')
        );

        router.get((window as any).route('premium.recommendations.index'), cleanFilters as any, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const clearFilters = () => {
        setLocalFilters({});
        router.get((window as any).route('premium.recommendations.index'));
    };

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
            'Safety': CheckCircle,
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

    const filteredRecommendations = selectedCategory === 'all' 
        ? recommendations 
        : recommendations.filter(rec => rec.category === selectedCategory);

    if (!hasData) {
        return (
            <AppLayout>
                <Head title="Rekomendasi PTN Premium - TOONLINE" />
                
                <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-emerald-900">
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                        <Card className="text-center">
                            <CardContent className="p-12">
                                <div className="max-w-md mx-auto">
                                    <Brain className="h-16 w-16 mx-auto mb-6 text-emerald-500" />
                                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                                        Belum Ada Data Tryout
                                    </h2>
                                    <p className="text-gray-600 dark:text-gray-400 mb-6">
                                        Untuk mendapatkan rekomendasi PTN yang akurat berdasarkan performa akademik sesungguhnya, 
                                        Anda perlu mengerjakan tryout terlebih dahulu. Sistem AI kami akan menganalisis hasil tryout 
                                        dan memberikan rekomendasi yang dipersonalisasi berdasarkan kekuatan mata pelajaran Anda.
                                    </p>
                                    <div className="space-y-4">
                                        <Button asChild className="w-full mb-4">
                                            <Link href={(window as any).route('premium.tryouts.index')}>
                                                <BookOpenCheck className="w-5 h-5 mr-2" />
                                                Mulai Tryout Pertama
                                            </Link>
                                        </Button>
                                        <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-lg p-4">
                                            <h3 className="font-semibold text-emerald-800 dark:text-emerald-200 mb-2">
                                                🎯 Rekomendasi akan menganalisis:
                                            </h3>
                                            <ul className="text-sm text-emerald-700 dark:text-emerald-300 space-y-1">
                                                <li>• Kekuatan mata pelajaran per subyek</li>
                                                <li>• Profil akademik (SAINTEK/SOSHUM/Balanced)</li>
                                                <li>• Kompatibilitas dengan jurusan PTN</li>
                                                <li>• Tren peningkatan performa</li>
                                                <li>• Estimasi peluang diterima</li>
                                            </ul>
                                        </div>
                                    </div>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
                                        💡 Minimal 3 tryout untuk akurasi rekomendasi yang optimal
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout>
            <Head title="Rekomendasi PTN Premium - TOONLINE" />

            <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-emerald-900">
                {/* Enhanced Header Section */}
                <div className="relative overflow-hidden mb-8">
                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-600/10 to-green-600/10 dark:from-emerald-400/5 dark:to-green-400/5 rounded-xl"></div>
                    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                        <div className="text-center mb-8">
                            <div className="flex items-center justify-center space-x-2 mb-4">
                                <Brain className="h-8 w-8 text-emerald-600" />
                                <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white">
                                    Rekomendasi PTN AI
                                </h1>
                            </div>
                            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
                                Rekomendasi PTN yang dipersonalisasi berdasarkan analisis mendalam performa tryout sesungguhnya Anda. 
                                Menggunakan algoritma machine learning untuk prediksi akurat berdasarkan kekuatan mata pelajaran.
                            </p>
                            <div className="mt-4 flex items-center justify-center space-x-6 text-sm text-emerald-600">
                                <div className="flex items-center">
                                    <Activity className="h-4 w-4 mr-1" />
                                    Data Real Tryout
                                </div>
                                <div className="flex items-center">
                                    <BarChart3 className="h-4 w-4 mr-1" />
                                    Analisis Per Mata Pelajaran
                                </div>
                                <div className="flex items-center">
                                    <Target className="h-4 w-4 mr-1" />
                                    Prediksi Akurat
                                </div>
                            </div>
                        </div>

                        {/* Enhanced Analytics Summary */}
                        {analytics && (
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                                <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur">
                                    <CardContent className="p-4 text-center">
                                        <div className="flex items-center justify-center mb-2">
                                            <School className="h-6 w-6 text-emerald-500 mr-2" />
                                            <span className="text-xs text-gray-500">Tryout Selesai</span>
                                        </div>
                                        <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                            {userStats?.total_attempts}
                                        </div>
                                        <div className="text-xs text-gray-600 dark:text-gray-400">
                                            Sesi Pengerjaan
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur">
                                    <CardContent className="p-4 text-center">
                                        <div className="flex items-center justify-center mb-2">
                                            <TrendingUp className="h-6 w-6 text-blue-500 mr-2" />
                                            <span className="text-xs text-gray-500">Akurasi Prediksi</span>
                                        </div>
                                        <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                            {analytics.prediction_accuracy}%
                                        </div>
                                        <div className="text-xs text-gray-600 dark:text-gray-400">
                                            ML Algorithm
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur">
                                    <CardContent className="p-4 text-center">
                                        <div className="flex items-center justify-center mb-2">
                                            <Award className="h-6 w-6 text-green-500 mr-2" />
                                            <span className="text-xs text-gray-500">Reliabilitas</span>
                                        </div>
                                        <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                            {analytics.reliability_score}%
                                        </div>
                                        <div className="text-xs text-gray-600 dark:text-gray-400">
                                            Data Quality
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur">
                                    <CardContent className="p-4 text-center">
                                        <div className="flex items-center justify-center mb-2">
                                            <Zap className="h-6 w-6 text-yellow-500 mr-2" />
                                            <span className="text-xs text-gray-500">Potensi</span>
                                        </div>
                                        <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                            {analytics.improvement_potential}
                                        </div>
                                        <div className="text-xs text-gray-600 dark:text-gray-400">
                                            Improvement
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        )}
                    </div>
                </div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                        {/* Enhanced Sidebar - User Profile & Filters */}
                        <div className="lg:col-span-1 space-y-6">
                            {/* Enhanced User Academic Profile */}
                            {userStats && (
                                <Card className="bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20 border-emerald-200">
                                    <CardHeader>
                                        <CardTitle className="flex items-center text-lg">
                                            <Brain className="w-5 h-5 mr-2 text-emerald-500" />
                                            Profil Akademik
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div>
                                            <div className="flex items-center justify-between mb-2">
                                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                                    Performa Keseluruhan
                                                </span>
                                                <span className="text-sm font-bold text-emerald-600">
                                                    {userStats.overall_accuracy}%
                                                </span>
                                            </div>
                                            <Progress 
                                                value={userStats.overall_accuracy} 
                                                className="w-full h-3"
                                            />
                                            <div className="text-xs text-gray-500 mt-1">
                                                Berdasarkan {userStats.total_attempts} tryout terbaik
                                            </div>
                                        </div>

                                        <div>
                                            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                Tipe Profil Akademik
                                            </h4>
                                            <Badge variant="outline" className="text-emerald-600 border-emerald-200 bg-emerald-50">
                                                {userStats.academic_profile.type}
                                            </Badge>
                                            <div className="text-xs text-gray-500 mt-1">
                                                {userStats.academic_profile.specialization_suggestion}
                                            </div>
                                        </div>

                                        <div>
                                            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                Mata Pelajaran Terkuat
                                            </h4>
                                            <div className="space-y-1">
                                                {userStats.strongest_subjects.slice(0, 3).map((subject, index) => (
                                                    <div key={subject} className="flex items-center text-sm">
                                                        <div className={`w-2 h-2 rounded-full mr-2 ${
                                                            index === 0 ? 'bg-emerald-500' : 
                                                            index === 1 ? 'bg-green-400' : 'bg-green-300'
                                                        }`}></div>
                                                        <span className="text-gray-700 dark:text-gray-300">{subject}</span>
                                                        {userStats.subject_scores[subject] && (
                                                            <span className="ml-auto text-xs text-emerald-600">
                                                                {userStats.subject_scores[subject].accuracy}%
                                                            </span>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        <div>
                                            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                Tren Performa
                                            </h4>
                                            <div className="flex items-center">
                                                {userStats.performance_trend.includes('Improvement') ? (
                                                    <TrendingUp className="w-4 h-4 text-green-500 mr-2" />
                                                ) : userStats.performance_trend.includes('Decline') ? (
                                                    <TrendingDown className="w-4 h-4 text-red-500 mr-2" />
                                                ) : (
                                                    <Activity className="w-4 h-4 text-blue-500 mr-2" />
                                                )}
                                                <span className="text-sm text-gray-600 dark:text-gray-400">
                                                    {userStats.performance_trend}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="text-xs text-gray-500 dark:text-gray-400">
                                            <Calendar className="w-3 h-3 inline mr-1" />
                                            Terakhir update: {userStats.last_attempt}
                                        </div>
                                    </CardContent>
                                </Card>
                            )}

                            {/* Enhanced Filters */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center text-lg">
                                        <Filter className="w-5 h-5 mr-2 text-emerald-500" />
                                        Filter Rekomendasi
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    {/* Category Filter */}
                                    <div>
                                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                                            Kategori Rekomendasi
                                        </label>
                                        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Pilih kategori" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">🎯 Semua Kategori</SelectItem>
                                                <SelectItem value="Safety">✅ Safety Schools</SelectItem>
                                                <SelectItem value="Target">🎯 Target Schools</SelectItem>
                                                <SelectItem value="Reach">📈 Reach Schools</SelectItem>
                                                <SelectItem value="Dream">⭐ Dream Schools</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    {/* Province Filter */}
                                    {filterOptions?.provinces && (
                                        <div>
                                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                                                Provinsi
                                            </label>
                                            <Select
                                                value={localFilters.province || 'all'}
                                                onValueChange={(value) => handleFilterChange('province', value)}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Pilih provinsi" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="all">Semua Provinsi</SelectItem>
                                                    {filterOptions.provinces.map((province) => (
                                                        <SelectItem key={province} value={province}>
                                                            {province}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    )}

                                    {/* Minimum Score Filter */}
                                    <div>
                                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                                            Skor Kompatibilitas Minimal
                                        </label>
                                        <Input
                                            type="number"
                                            min="0"
                                            max="100"
                                            placeholder="Contoh: 70"
                                            value={localFilters.min_score || ''}
                                            onChange={(e) => handleFilterChange('min_score', e.target.value)}
                                        />
                                    </div>

                                    {Object.keys(localFilters).length > 0 && (
                                        <Button variant="outline" onClick={clearFilters} className="w-full">
                                            <RefreshCw className="w-4 h-4 mr-2" />
                                            Reset Filter
                                        </Button>
                                    )}
                                </CardContent>
                            </Card>
                        </div>

                        {/* Main Content - Enhanced Recommendations */}
                        <div className="lg:col-span-3">
                            {/* Category Stats with better visuals */}
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center space-x-2">
                                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                                        Rekomendasi PTN
                                    </h2>
                                    <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">
                                        {filteredRecommendations.length} PTN
                                    </Badge>
                                </div>
                                
                                <div className="flex items-center space-x-2">
                                    <Button variant="outline" size="sm">
                                        <Download className="w-4 h-4 mr-2" />
                                        Export PDF
                                    </Button>
                                </div>
                            </div>

                            {/* Enhanced Category Stats */}
                            <div className="grid grid-cols-4 gap-4 mb-6">
                                {['Safety', 'Target', 'Reach', 'Dream'].map((category) => {
                                    const count = recommendations.filter(rec => rec.category === category).length;
                                    const Icon = getCategoryIcon(category).type;
                                    const isSelected = selectedCategory === category;
                                    
                                    return (
                                        <Card 
                                            key={category}
                                            className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                                                isSelected ? 'ring-2 ring-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' : ''
                                            }`}
                                            onClick={() => setSelectedCategory(category)}
                                        >
                                            <CardContent className="p-4 text-center">
                                                <Icon className="h-6 w-6 mx-auto mb-2 text-emerald-500" />
                                                <div className="text-lg font-bold text-gray-900 dark:text-white">
                                                    {count}
                                                </div>
                                                <div className="text-xs text-gray-600 dark:text-gray-400">
                                                    {category}
                                                </div>
                                            </CardContent>
                                        </Card>
                                    );
                                })}
                            </div>

                            {/* Enhanced Recommendations List */}
                            {filteredRecommendations.length === 0 ? (
                                <Card>
                                    <CardContent className="p-12 text-center">
                                        <AlertCircle className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                            Tidak ada rekomendasi ditemukan
                                        </h3>
                                        <p className="text-gray-600 dark:text-gray-400 mb-4">
                                            Coba ubah filter atau kategori yang dipilih
                                        </p>
                                        <Button onClick={clearFilters} variant="outline">
                                            Reset Filter
                                        </Button>
                                    </CardContent>
                                </Card>
                            ) : (
                                <div className="space-y-6">
                                    {filteredRecommendations.map((recommendation) => (
                                        <Card key={recommendation.ptn.id} className="group hover:shadow-lg transition-all duration-300 border-l-4 border-l-emerald-500">
                                            <CardContent className="p-6">
                                                <div className="flex items-start justify-between mb-4">
                                                    <div className="flex items-center space-x-4">
                                                        {recommendation.ptn.logo_url ? (
                                                            <img
                                                                src={recommendation.ptn.logo_url}
                                                                alt={`${recommendation.ptn.name} logo`}
                                                                className="w-16 h-16 rounded-lg object-cover border"
                                                            />
                                                        ) : (
                                                            <div className="w-16 h-16 rounded-lg bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center">
                                                                <GraduationCap className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
                                                            </div>
                                                        )}
                                                        <div>
                                                            <div className="flex items-center space-x-3 mb-1">
                                                                <h3 className="text-xl font-semibold text-gray-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                                                                    {recommendation.ptn.short_name}
                                                                </h3>
                                                                {recommendation.ptn.is_top_ranked && (
                                                                    <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
                                                                        <Trophy className="w-3 h-3 mr-1" />
                                                                        Top 50
                                                                    </Badge>
                                                                )}
                                                            </div>
                                                            <p className="text-gray-600 dark:text-gray-400 flex items-center mb-2">
                                                                <MapPin className="w-4 h-4 mr-2" />
                                                                {recommendation.ptn.location}, {recommendation.ptn.province}
                                                            </p>
                                                            <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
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
                                                        <div className="flex items-center space-x-2 mb-2">
                                                            <Badge className={getCategoryBadgeColor(recommendation.category)}>
                                                                {getCategoryIcon(recommendation.category)}
                                                                <span className="ml-1">{recommendation.category}</span>
                                                            </Badge>
                                                            <Badge variant="outline" className={getAccreditationBadgeColor(recommendation.ptn.accreditation_color)}>
                                                                {recommendation.ptn.accreditation_label}
                                                            </Badge>
                                                        </div>
                                                        <div className="text-right">
                                                            <div className="text-3xl font-bold text-emerald-600">
                                                                {recommendation.compatibility_score}%
                                                            </div>
                                                            <div className="text-xs text-gray-500">
                                                                Kompatibilitas
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Enhanced metrics display */}
                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                                                    <div>
                                                        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                            Peluang Diterima
                                                        </h4>
                                                        <div className="flex items-center space-x-2">
                                                            <Progress value={recommendation.acceptance_probability} className="flex-1 h-2" />
                                                            <span className="text-sm font-medium text-gray-900 dark:text-white">
                                                                {recommendation.acceptance_probability}%
                                                            </span>
                                                        </div>
                                                    </div>

                                                    <div>
                                                        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                            Tingkat Keyakinan
                                                        </h4>
                                                        <Badge variant="outline" className="text-emerald-600 border-emerald-200">
                                                            {recommendation.confidence_level}
                                                        </Badge>
                                                    </div>

                                                    <div>
                                                        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                            Jurusan Direkomendasikan
                                                        </h4>
                                                        <div className="text-sm text-gray-600 dark:text-gray-400">
                                                            {recommendation.recommended_majors.slice(0, 2).join(', ')}
                                                            {recommendation.recommended_majors.length > 2 && '...'}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Enhanced reasoning display */}
                                                {recommendation.match_reasons.length > 0 && (
                                                    <div className="mb-4">
                                                        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                            Alasan Rekomendasi
                                                        </h4>
                                                        <div className="flex flex-wrap gap-2">
                                                            {recommendation.match_reasons.slice(0, 3).map((reason, index) => (
                                                                <Badge key={index} variant="outline" className="text-xs">
                                                                    <ThumbsUp className="w-3 h-3 mr-1" />
                                                                    {reason}
                                                                </Badge>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center space-x-4">
                                                        <Button variant="outline" size="sm" asChild>
                                                            <Link href={(window as any).route('premium.ptns.show', recommendation.ptn.id)}>
                                                                <Eye className="w-4 h-4 mr-1" />
                                                                Info PTN
                                                            </Link>
                                                        </Button>
                                                    </div>
                                                    
                                                    <Button asChild className="bg-emerald-600 hover:bg-emerald-700">
                                                        <Link href={(window as any).route('premium.recommendations.show', recommendation.ptn.id)}>
                                                            Analisis Detail
                                                            <ArrowRight className="w-4 h-4 ml-2" />
                                                        </Link>
                                                    </Button>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Enhanced Footer Section */}
                    <div className="mt-12 mb-8">
                        <Alert className="bg-emerald-50 border-emerald-200 dark:bg-emerald-900/30 dark:border-emerald-800">
                            <Lightbulb className="h-4 w-4 text-emerald-600" />
                            <AlertDescription className="text-emerald-800 dark:text-emerald-200">
                                <strong>📊 Sistem Rekomendasi Berbasis Data Real:</strong> Rekomendasi ini didasarkan pada analisis mendalam 
                                performa tryout sesungguhnya Anda per mata pelajaran. Algoritma ML kami menganalisis kekuatan akademik, 
                                kompatibilitas jurusan, dan tren peningkatan untuk memberikan prediksi akurat. Semakin banyak tryout 
                                yang dikerjakan, semakin presisi rekomendasi yang diberikan.
                            </AlertDescription>
                        </Alert>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
} 