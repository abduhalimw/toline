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
    Globe,
    Trophy,
    Target,
    ChevronRight,
    Crown,
    Lock,
    Zap,
    TrendingUp,
    Shield,
    CheckCircle
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
    Alert,
    AlertDescription,
    AlertTitle,
} from '@/components/ui/alert';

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

interface BasicInfo {
    province_ranking: number;
    total_in_province: number;
}

interface GuestLimitations {
    message: string;
    available_features: string[];
    premium_features: string[];
    upgrade_benefits: string[];
}

interface Props {
    ptn: Ptn;
    similarPtns: SimilarPtn[];
    basicInfo: BasicInfo;
    guestLimitations: GuestLimitations;
}

export default function GuestPtnShow({ ptn, similarPtns, basicInfo, guestLimitations }: Props) {
    const getAccreditationBadgeColor = (color: string) => {
        const colors = {
            'green': 'bg-green-100 text-green-800 border-green-200',
            'blue': 'bg-blue-100 text-blue-800 border-blue-200',
            'yellow': 'bg-yellow-100 text-yellow-800 border-yellow-200',
            'gray': 'bg-gray-100 text-gray-800 border-gray-200',
        };
        return colors[color as keyof typeof colors] || colors.gray;
    };

    const SimilarPtnCard = ({ similarPtn }: { similarPtn: SimilarPtn }) => (
        <Card className="group hover:shadow-md transition-all duration-300 backdrop-blur-sm bg-white/80 dark:bg-gray-800/80">
            <CardContent className="p-4">
                <div className="flex items-center space-x-3">
                    {similarPtn.logo_url ? (
                        <img
                            src={similarPtn.logo_url}
                            alt={`${similarPtn.name} logo`}
                            className="w-12 h-12 rounded-lg object-cover border"
                        />
                    ) : (
                        <div className="w-12 h-12 rounded-lg bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                            <Building className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                        </div>
                    )}
                    <div className="flex-1">
                        <h4 className="font-medium text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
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
                        href={route('guest.ptns.show', similarPtn.id)}
                        className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                    >
                        <ChevronRight className="w-5 h-5" />
                    </Link>
                </div>
            </CardContent>
        </Card>
    );

    return (
        <AppLayout>
            <Head title={`${ptn.name} - Info PTN Guest - TOONLINE`} />

            <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-blue-900">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {/* Back Button */}
                    <div className="mb-6">
                        <Button variant="outline" asChild>
                            <Link href={route('guest.ptns.index')}>
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Kembali ke Daftar PTN
                            </Link>
                        </Button>
                    </div>

                    {/* Guest Access Notice */}
                    <Alert className="mb-6 border-blue-200 bg-blue-50 dark:bg-blue-900/30 dark:border-blue-800">
                        <Shield className="h-4 w-4 text-blue-600" />
                        <AlertTitle className="text-blue-800 dark:text-blue-200">
                            {guestLimitations.message}
                        </AlertTitle>
                        <AlertDescription className="text-blue-700 dark:text-blue-300 mt-2">
                            <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                    <p className="font-medium mb-2">Fitur yang tersedia:</p>
                                    <ul className="text-sm space-y-1">
                                        {guestLimitations.available_features.map((feature, index) => (
                                            <li key={index} className="flex items-center">
                                                <CheckCircle className="w-3 h-3 mr-2 text-green-600" />
                                                {feature}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                <div>
                                    <p className="font-medium mb-2">Fitur Premium terkunci:</p>
                                    <ul className="text-sm space-y-1">
                                        {guestLimitations.premium_features.slice(0, 4).map((feature, index) => (
                                            <li key={index} className="flex items-center">
                                                <Lock className="w-3 h-3 mr-2" />
                                                {feature}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </AlertDescription>
                    </Alert>

                    {/* Header Section */}
                    <Card className="mb-8 backdrop-blur-sm bg-white/80 dark:bg-gray-800/80">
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
                                        <div className="w-24 h-24 rounded-xl bg-blue-100 dark:bg-blue-900 flex items-center justify-center border-2 border-blue-200 dark:border-blue-800">
                                            <Building className="w-12 h-12 text-blue-600 dark:text-blue-400" />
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
                                                <MapPin className="w-5 h-5 mr-2 text-blue-500" />
                                                {ptn.location}, {ptn.province}
                                            </span>
                                            <span className="flex items-center">
                                                <Calendar className="w-5 h-5 mr-2 text-blue-500" />
                                                Berdiri {ptn.established_year} ({ptn.age} tahun)
                                            </span>
                                            {ptn.ranking_national && (
                                                <span className="flex items-center">
                                                    <Star className="w-5 h-5 mr-2 text-blue-500" />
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
                                        <Badge variant="outline" className="text-base px-4 py-2 text-blue-600 border-blue-200">
                                            {ptn.type_label}
                                        </Badge>
                                    </div>
                                    {ptn.website && (
                                        <Button asChild className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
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
                                <Card className="backdrop-blur-sm bg-white/80 dark:bg-gray-800/80">
                                    <CardHeader>
                                        <CardTitle className="flex items-center">
                                            <Building className="w-5 h-5 mr-2 text-blue-500" />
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

                            {/* Basic Statistics */}
                            <Card className="backdrop-blur-sm bg-white/80 dark:bg-gray-800/80">
                                <CardHeader>
                                    <CardTitle className="flex items-center">
                                        <Star className="w-5 h-5 mr-2 text-blue-500" />
                                        Statistik & Data Dasar
                                        <Badge variant="outline" className="ml-2 text-blue-600 border-blue-200">
                                            Mode Guest
                                        </Badge>
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-4">
                                            <div className="flex items-center justify-between">
                                                <span className="flex items-center text-gray-600 dark:text-gray-400">
                                                    <Users className="w-5 h-5 mr-2 text-blue-500" />
                                                    Jumlah Mahasiswa
                                                </span>
                                                <span className="font-semibold text-gray-900 dark:text-white">
                                                    {ptn.formatted_student_count}
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="flex items-center text-gray-600 dark:text-gray-400">
                                                    <GraduationCap className="w-5 h-5 mr-2 text-blue-500" />
                                                    Jumlah Fakultas
                                                </span>
                                                <span className="font-semibold text-gray-900 dark:text-white">
                                                    {ptn.faculty_count}
                                                </span>
                                            </div>
                                            {ptn.ranking_national && (
                                                <div className="flex items-center justify-between">
                                                    <span className="flex items-center text-gray-600 dark:text-gray-400">
                                                        <Star className="w-5 h-5 mr-2 text-blue-500" />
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
                                                    <Award className="w-5 h-5 mr-2 text-blue-500" />
                                                    Akreditasi
                                                </span>
                                                <Badge className={getAccreditationBadgeColor(ptn.accreditation_color)}>
                                                    {ptn.accreditation_label}
                                                </Badge>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="flex items-center text-gray-600 dark:text-gray-400">
                                                    <Calendar className="w-5 h-5 mr-2 text-blue-500" />
                                                    Tahun Berdiri
                                                </span>
                                                <span className="font-semibold text-gray-900 dark:text-white">
                                                    {ptn.established_year}
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="flex items-center text-gray-600 dark:text-gray-400">
                                                    <Building className="w-5 h-5 mr-2 text-blue-500" />
                                                    Tipe
                                                </span>
                                                <Badge variant="outline" className="text-blue-600 border-blue-200">
                                                    {ptn.type_label}
                                                </Badge>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Basic Provincial Ranking */}
                            <Card className="backdrop-blur-sm bg-white/80 dark:bg-gray-800/80">
                                <CardHeader>
                                    <CardTitle className="flex items-center">
                                        <Target className="w-5 h-5 mr-2 text-blue-500" />
                                        Posisi di Provinsi
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="bg-blue-50 dark:bg-blue-900/30 rounded-lg p-4">
                                        <div className="flex items-center space-x-3">
                                            <div className="bg-blue-100 dark:bg-blue-800 rounded-full p-2">
                                                <Target className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                                            </div>
                                            <div>
                                                <p className="font-medium text-gray-900 dark:text-white">
                                                    Ranking #{basicInfo.province_ranking} di {ptn.province}
                                                </p>
                                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                                    Dari {basicInfo.total_in_province} PTN/PTS di provinsi ini
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Premium Features Locked */}
                            <Card className="backdrop-blur-sm bg-white/80 dark:bg-gray-800/80 border-2 border-dashed border-gray-300 dark:border-gray-600">
                                <CardHeader>
                                    <CardTitle className="flex items-center text-gray-500">
                                        <Lock className="w-5 h-5 mr-2" />
                                        Analisis Premium Terkunci
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-center py-8">
                                        <Crown className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                                        <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                            Fitur Premium Tersedia
                                        </h3>
                                        <p className="text-gray-600 dark:text-gray-400 mb-6">
                                            Upgrade ke Premium untuk mendapatkan analisis mendalam
                                        </p>
                                        <div className="grid md:grid-cols-2 gap-4 mb-6 text-sm text-gray-600 dark:text-gray-400">
                                            {guestLimitations.premium_features.map((feature, index) => (
                                                <div key={index} className="flex items-center">
                                                    <Crown className="w-4 h-4 mr-2 text-yellow-500" />
                                                    {feature}
                                                </div>
                                            ))}
                                        </div>
                                        <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
                                            <Zap className="w-4 h-4 mr-2" />
                                            Upgrade ke Premium
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Sidebar */}
                        <div className="space-y-6">
                            {/* Similar PTNs */}
                            {similarPtns.length > 0 && (
                                <Card className="backdrop-blur-sm bg-white/80 dark:bg-gray-800/80">
                                    <CardHeader>
                                        <CardTitle className="text-lg">PTN Serupa</CardTitle>
                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                            PTN dengan lokasi atau ranking serupa (terbatas 4 untuk guest)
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
                            <Card className="backdrop-blur-sm bg-white/80 dark:bg-gray-800/80">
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
                            <Card className="backdrop-blur-sm bg-white/80 dark:bg-gray-800/80">
                                <CardContent className="p-4">
                                    <div className="space-y-3">
                                        {ptn.website && (
                                            <Button className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700" asChild>
                                                <a href={ptn.website} target="_blank" rel="noopener noreferrer">
                                                    <Globe className="w-4 h-4 mr-2" />
                                                    Website Resmi
                                                    <ExternalLink className="w-4 h-4 ml-2" />
                                                </a>
                                            </Button>
                                        )}
                                        <Button variant="outline" className="w-full" asChild>
                                            <Link href={route('guest.ptns.index')}>
                                                <ArrowLeft className="w-4 h-4 mr-2" />
                                                Kembali ke Daftar
                                            </Link>
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Premium Upgrade CTA */}
                            <Card className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-0">
                                <CardContent className="p-6 text-center">
                                    <Crown className="h-10 w-10 mx-auto mb-3 text-yellow-300" />
                                    <h3 className="text-lg font-bold mb-2">Upgrade Premium</h3>
                                    <p className="text-blue-100 text-sm mb-4">
                                        Dapatkan analisis mendalam dan rekomendasi personal
                                    </p>
                                    <div className="space-y-2 mb-4">
                                        {guestLimitations.upgrade_benefits.slice(0, 3).map((benefit, index) => (
                                            <div key={index} className="flex items-center text-xs text-blue-100">
                                                <TrendingUp className="w-3 h-3 mr-2 text-yellow-300" />
                                                {benefit}
                                            </div>
                                        ))}
                                    </div>
                                    <Button size="sm" className="w-full bg-white text-blue-600 hover:bg-gray-100">
                                        <Zap className="w-4 h-4 mr-2" />
                                        Mulai Premium
                                    </Button>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
