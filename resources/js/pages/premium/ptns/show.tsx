import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    MapPin,
    Users,
    GraduationCap,
    Star,
    Calendar,
    ExternalLink,
    Building,
    Award,
    TrendingUp,
    Globe,
    Trophy,
    BarChart3,
    Target,
    ChevronRight
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';

interface Ptn {
    id: number;
    name: string;
    short_name: string;
    location: string;
    province: string;
    type: string;
    type_label: string;
    logo_url?: string;
    description?: string;
    accreditation: string;
    accreditation_label: string;
    accreditation_color: string;
    established_year: number;
    age: number;
    student_count: number;
    formatted_student_count: string;
    faculty_count: number;
    ranking_national?: number;
    is_top_ranked: boolean;
    website?: string;
    status_label: string;
    status_color: string;
}

interface SimilarPtn {
    id: number;
    name: string;
    short_name: string;
    location: string;
    province: string;
    type_label: string;
    logo_url?: string;
    ranking_national?: number;
    accreditation: string;
    accreditation_color: string;
}

interface ComparisonData {
    ranking_percentile?: number;
    student_count_percentile?: number;
    province_ranking: number;
    total_in_province: number;
}

interface Props {
    ptn: Ptn;
    similarPtns: SimilarPtn[];
    comparisonData: ComparisonData;
}

export default function PremiumPtnShow({ ptn, similarPtns, comparisonData }: Props) {
    const getAccreditationBadgeColor = (color: string) => {
        const colors = {
            'green': 'bg-green-100 text-green-800 border-green-200',
            'blue': 'bg-blue-100 text-blue-800 border-blue-200',
            'yellow': 'bg-yellow-100 text-yellow-800 border-yellow-200',
            'gray': 'bg-gray-100 text-gray-800 border-gray-200',
        };
        return colors[color as keyof typeof colors] || colors.gray;
    };

    const getPercentileColor = (percentile?: number) => {
        if (!percentile) return 'text-gray-500';
        if (percentile >= 90) return 'text-green-600';
        if (percentile >= 70) return 'text-blue-600';
        if (percentile >= 50) return 'text-yellow-600';
        return 'text-red-600';
    };

    const SimilarPtnCard = ({ similarPtn }: { similarPtn: SimilarPtn }) => (
        <Card className="group hover:shadow-md transition-all duration-300">
            <CardContent className="p-4">
                <div className="flex items-center space-x-3">
                    {similarPtn.logo_url ? (
                        <img 
                            src={similarPtn.logo_url} 
                            alt={`${similarPtn.name} logo`}
                            className="w-12 h-12 rounded-lg object-cover border"
                        />
                    ) : (
                        <div className="w-12 h-12 rounded-lg bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center">
                            <Building className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                        </div>
                    )}
                    <div className="flex-1">
                        <h4 className="font-medium text-gray-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                            {similarPtn.short_name}
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center">
                            <MapPin className="w-3 h-3 mr-1" />
                            {similarPtn.location}
                        </p>
                        <div className="flex items-center space-x-2 mt-1">
                            <Badge 
                                variant="outline" 
                                className={`text-xs ${getAccreditationBadgeColor(similarPtn.accreditation_color)}`}
                            >
                                {similarPtn.accreditation}
                            </Badge>
                            {similarPtn.ranking_national && (
                                <span className="text-xs text-gray-500">
                                    #{similarPtn.ranking_national}
                                </span>
                            )}
                        </div>
                    </div>
                    <Link 
                        href={route('premium.ptns.show', similarPtn.id)}
                        className="text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300"
                    >
                        <ChevronRight className="w-5 h-5" />
                    </Link>
                </div>
            </CardContent>
        </Card>
    );

    return (
        <AppLayout>
            <Head title={`${ptn.name} - Info PTN Premium - TOONLINE`} />

            <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-emerald-900">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {/* Back Button */}
                    <div className="mb-6">
                        <Button variant="outline" asChild>
                            <Link href={route('premium.ptns.index')}>
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Kembali ke Daftar PTN
                            </Link>
                        </Button>
                    </div>

                    {/* Header Section */}
                    <Card className="mb-8">
                        <CardContent className="p-8">
                            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                                <div className="flex items-start space-x-6 mb-6 lg:mb-0">
                                    {ptn.logo_url ? (
                                        <img 
                                            src={ptn.logo_url} 
                                            alt={`${ptn.name} logo`}
                                            className="w-24 h-24 rounded-xl object-cover border-2 border-gray-200 dark:border-gray-700"
                                        />
                                    ) : (
                                        <div className="w-24 h-24 rounded-xl bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center border-2 border-emerald-200 dark:border-emerald-800">
                                            <Building className="w-12 h-12 text-emerald-600 dark:text-emerald-400" />
                                        </div>
                                    )}
                                    <div>
                                        <div className="flex items-center space-x-3 mb-2">
                                            <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white">
                                                {ptn.short_name}
                                            </h1>
                                            {ptn.is_top_ranked && (
                                                <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
                                                    <Trophy className="w-4 h-4 mr-1" />
                                                    Top 50
                                                </Badge>
                                            )}
                                        </div>
                                        <h2 className="text-xl text-gray-700 dark:text-gray-300 mb-3">
                                            {ptn.name}
                                        </h2>
                                        <div className="flex flex-wrap items-center gap-4 text-gray-600 dark:text-gray-400">
                                            <span className="flex items-center">
                                                <MapPin className="w-5 h-5 mr-2 text-emerald-500" />
                                                {ptn.location}, {ptn.province}
                                            </span>
                                            <span className="flex items-center">
                                                <Calendar className="w-5 h-5 mr-2 text-emerald-500" />
                                                Berdiri {ptn.established_year} ({ptn.age} tahun)
                                            </span>
                                            {ptn.ranking_national && (
                                                <span className="flex items-center">
                                                    <Star className="w-5 h-5 mr-2 text-emerald-500" />
                                                    Ranking Nasional #{ptn.ranking_national}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex flex-col space-y-3">
                                    <div className="flex items-center space-x-3">
                                        <Badge 
                                            variant="outline" 
                                            className={`text-base px-4 py-2 ${getAccreditationBadgeColor(ptn.accreditation_color)}`}
                                        >
                                            <Award className="w-4 h-4 mr-2" />
                                            {ptn.accreditation_label}
                                        </Badge>
                                        <Badge variant="outline" className="text-base px-4 py-2 text-emerald-600 border-emerald-200">
                                            {ptn.type_label}
                                        </Badge>
                                    </div>
                                    {ptn.website && (
                                        <Button asChild>
                                            <a href={ptn.website} target="_blank" rel="noopener noreferrer">
                                                <Globe className="w-4 h-4 mr-2" />
                                                Kunjungi Website
                                                <ExternalLink className="w-4 h-4 ml-2" />
                                            </a>
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Main Content */}
                        <div className="lg:col-span-2 space-y-8">
                            {/* Description */}
                            {ptn.description && (
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center">
                                            <Building className="w-5 h-5 mr-2 text-emerald-500" />
                                            Tentang {ptn.short_name}
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                                            {ptn.description}
                                        </p>
                                    </CardContent>
                                </Card>
                            )}

                            {/* Statistics */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center">
                                        <BarChart3 className="w-5 h-5 mr-2 text-emerald-500" />
                                        Statistik & Data
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-4">
                                            <div className="flex items-center justify-between">
                                                <span className="flex items-center text-gray-600 dark:text-gray-400">
                                                    <Users className="w-5 h-5 mr-2 text-emerald-500" />
                                                    Jumlah Mahasiswa
                                                </span>
                                                <span className="font-semibold text-gray-900 dark:text-white">
                                                    {ptn.formatted_student_count}
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="flex items-center text-gray-600 dark:text-gray-400">
                                                    <GraduationCap className="w-5 h-5 mr-2 text-emerald-500" />
                                                    Jumlah Fakultas
                                                </span>
                                                <span className="font-semibold text-gray-900 dark:text-white">
                                                    {ptn.faculty_count}
                                                </span>
                                            </div>
                                            {ptn.ranking_national && (
                                                <div className="flex items-center justify-between">
                                                    <span className="flex items-center text-gray-600 dark:text-gray-400">
                                                        <Star className="w-5 h-5 mr-2 text-emerald-500" />
                                                        Ranking Nasional
                                                    </span>
                                                    <span className="font-semibold text-gray-900 dark:text-white">
                                                        #{ptn.ranking_national}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                        <div className="space-y-4">
                                            <div className="flex items-center justify-between">
                                                <span className="flex items-center text-gray-600 dark:text-gray-400">
                                                    <Award className="w-5 h-5 mr-2 text-emerald-500" />
                                                    Akreditasi
                                                </span>
                                                <Badge className={getAccreditationBadgeColor(ptn.accreditation_color)}>
                                                    {ptn.accreditation_label}
                                                </Badge>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="flex items-center text-gray-600 dark:text-gray-400">
                                                    <Calendar className="w-5 h-5 mr-2 text-emerald-500" />
                                                    Tahun Berdiri
                                                </span>
                                                <span className="font-semibold text-gray-900 dark:text-white">
                                                    {ptn.established_year}
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="flex items-center text-gray-600 dark:text-gray-400">
                                                    <Building className="w-5 h-5 mr-2 text-emerald-500" />
                                                    Tipe
                                                </span>
                                                <Badge variant="outline" className="text-emerald-600 border-emerald-200">
                                                    {ptn.type_label}
                                                </Badge>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Premium Analytics */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center">
                                        <TrendingUp className="w-5 h-5 mr-2 text-emerald-500" />
                                        Analisis Premium
                                        <Badge className="ml-2 bg-yellow-100 text-yellow-800 border-yellow-200">
                                            <Trophy className="w-3 h-3 mr-1" />
                                            Premium
                                        </Badge>
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-6">
                                        {/* Ranking Percentile */}
                                        {comparisonData.ranking_percentile && (
                                            <div>
                                                <div className="flex items-center justify-between mb-2">
                                                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                                        Persentil Ranking Nasional
                                                    </span>
                                                    <span className={`text-sm font-bold ${getPercentileColor(comparisonData.ranking_percentile)}`}>
                                                        {comparisonData.ranking_percentile}%
                                                    </span>
                                                </div>
                                                <Progress 
                                                    value={comparisonData.ranking_percentile} 
                                                    className="w-full h-2"
                                                />
                                                <p className="text-xs text-gray-500 mt-1">
                                                    Lebih baik dari {comparisonData.ranking_percentile}% PTN lainnya
                                                </p>
                                            </div>
                                        )}

                                        {/* Student Count Percentile */}
                                        {comparisonData.student_count_percentile && (
                                            <div>
                                                <div className="flex items-center justify-between mb-2">
                                                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                                        Persentil Jumlah Mahasiswa
                                                    </span>
                                                    <span className={`text-sm font-bold ${getPercentileColor(comparisonData.student_count_percentile)}`}>
                                                        {comparisonData.student_count_percentile}%
                                                    </span>
                                                </div>
                                                <Progress 
                                                    value={comparisonData.student_count_percentile} 
                                                    className="w-full h-2"
                                                />
                                                <p className="text-xs text-gray-500 mt-1">
                                                    Lebih besar dari {comparisonData.student_count_percentile}% PTN lainnya
                                                </p>
                                            </div>
                                        )}

                                        {/* Province Ranking */}
                                        <div className="bg-emerald-50 dark:bg-emerald-900/30 rounded-lg p-4">
                                            <div className="flex items-center space-x-3">
                                                <div className="bg-emerald-100 dark:bg-emerald-800 rounded-full p-2">
                                                    <Target className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                                                </div>
                                                <div>
                                                    <p className="font-medium text-gray-900 dark:text-white">
                                                        Ranking #{comparisonData.province_ranking} di {ptn.province}
                                                    </p>
                                                    <p className="text-sm text-gray-600 dark:text-gray-400">
                                                        Dari {comparisonData.total_in_province} PTN/PTS di provinsi ini
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Sidebar */}
                        <div className="space-y-6">
                            {/* Similar PTNs */}
                            {similarPtns.length > 0 && (
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-lg">PTN Serupa</CardTitle>
                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                            PTN dengan ranking atau lokasi serupa
                                        </p>
                                    </CardHeader>
                                    <CardContent className="space-y-3">
                                        {similarPtns.map((similarPtn) => (
                                            <SimilarPtnCard key={similarPtn.id} similarPtn={similarPtn} />
                                        ))}
                                    </CardContent>
                                </Card>
                            )}

                            {/* Quick Facts */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">Fakta Singkat</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600 dark:text-gray-400">Status</span>
                                        <Badge 
                                            variant="outline" 
                                            className={ptn.status_color === 'green' ? 
                                                'text-green-600 border-green-200' : 
                                                'text-red-600 border-red-200'
                                            }
                                        >
                                            {ptn.status_label}
                                        </Badge>
                                    </div>
                                    <Separator />
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600 dark:text-gray-400">Usia</span>
                                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                                            {ptn.age} tahun
                                        </span>
                                    </div>
                                    {ptn.is_top_ranked && (
                                        <>
                                            <Separator />
                                            <div className="bg-yellow-50 dark:bg-yellow-900/30 rounded-lg p-3">
                                                <div className="flex items-center space-x-2">
                                                    <Trophy className="w-4 h-4 text-yellow-600" />
                                                    <span className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                                                        Top 50 PTN Nasional
                                                    </span>
                                                </div>
                                            </div>
                                        </>
                                    )}
                                </CardContent>
                            </Card>

                            {/* Action Buttons */}
                            <Card>
                                <CardContent className="p-4">
                                    <div className="space-y-3">
                                        {ptn.website && (
                                            <Button className="w-full" asChild>
                                                <a href={ptn.website} target="_blank" rel="noopener noreferrer">
                                                    <Globe className="w-4 h-4 mr-2" />
                                                    Website Resmi
                                                    <ExternalLink className="w-4 h-4 ml-2" />
                                                </a>
                                            </Button>
                                        )}
                                        <Button variant="outline" className="w-full" asChild>
                                            <Link href={route('premium.ptns.index')}>
                                                <ArrowLeft className="w-4 h-4 mr-2" />
                                                Kembali ke Daftar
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