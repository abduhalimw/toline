import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    Calendar,
    Clock,
    Eye,
    User,
    ExternalLink,
    Star,
    Newspaper,
    Megaphone,
    GraduationCap,
    BookOpen,
    TrendingUp,
    ChevronRight,
    Share2,
    Crown,
    Zap,
    CheckCircle,
    Lock,
    Users,
    FileText
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

interface NewsEvent {
    id: number;
    title: string;
    content: string;
    excerpt: string;
    type: string;
    type_label: string;
    type_color: string;
    category: string;
    category_label: string;
    thumbnail_url?: string;
    external_link?: string;
    publish_date: string;
    formatted_publish_date: string;
    status: string;
    status_label: string;
    status_color: string;
    is_featured: boolean;
    view_count: number;
    formatted_view_count: string;
    display_excerpt: string;
    reading_time: number;
    creator?: {
        id: number;
        name: string;
    };
}

interface RelatedItem {
    id: number;
    title: string;
    type: string;
    type_label: string;
    type_color: string;
    category: string;
    category_label: string;
    thumbnail_url?: string;
    formatted_publish_date: string;
    formatted_view_count: string;
    display_excerpt: string;
}

interface BasicStats {
    total_published: number;
    category_total: number;
    type_total: number;
}

interface UpgradePrompt {
    title: string;
    description: string;
    benefits: string[];
}

interface Props {
    newsEvent: NewsEvent;
    relatedItems: RelatedItem[];
    basicStats: BasicStats;
    upgradePrompt: UpgradePrompt;
}

export default function GuestNewsEventShow({ newsEvent, relatedItems, basicStats, upgradePrompt }: Props) {
    const getTypeIcon = (type: string) => {
        const icons = {
            'news': Newspaper,
            'event': Calendar,
            'announcement': Megaphone,
            'tutorial': GraduationCap,
        };
        return icons[type as keyof typeof icons] || BookOpen;
    };

    const getTypeBadgeColor = (color: string) => {
        const colors = {
            'blue': 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-700',
            'green': 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-700',
            'yellow': 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-700',
            'purple': 'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/30 dark:text-purple-300 dark:border-purple-700',
            'gray': 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-900/30 dark:text-gray-300 dark:border-gray-700',
        };
        return colors[color as keyof typeof colors] || colors.gray;
    };

    const TypeIcon = getTypeIcon(newsEvent.type);

    const RelatedItemCard = ({ item }: { item: RelatedItem }) => {
        const ItemTypeIcon = getTypeIcon(item.type);

        return (
            <Card className="group hover:shadow-md transition-all duration-300 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                <CardContent className="p-4">
                    <div className="flex items-start space-x-3">
                        {item.thumbnail_url ? (
                            <img
                                src={item.thumbnail_url}
                                alt={item.title}
                                className="w-16 h-16 rounded-lg object-cover border"
                            />
                        ) : (
                            <div className="w-16 h-16 rounded-lg bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                                <ItemTypeIcon className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                            </div>
                        )}
                        <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-1">
                                <Badge
                                    variant="outline"
                                    className={`text-xs ${getTypeBadgeColor(item.type_color)}`}
                                >
                                    {item.type_label}
                                </Badge>
                            </div>
                            <h4 className="font-medium text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2 mb-2">
                                {item.title}
                            </h4>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-2 line-clamp-2">
                                {item.display_excerpt}
                            </p>
                            <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                                <span>{item.formatted_publish_date}</span>
                                <span>{item.formatted_view_count} views</span>
                            </div>
                        </div>
                        <Link
                            href={route('guest.news-events.show', item.id)}
                            className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                        >
                            <ChevronRight className="w-5 h-5" />
                        </Link>
                    </div>
                </CardContent>
            </Card>
        );
    };

    return (
        <AppLayout>
            <Head title={`${newsEvent.title} - Berita & Kegiatan - TOONLINE`} />

            <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-blue-900">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {/* Back Button */}
                    <div className="mb-6">
                        <Button variant="outline" asChild>
                            <Link href={route('guest.news-events.index')}>
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Kembali ke Berita & Kegiatan
                            </Link>
                        </Button>
                    </div>

                    {/* Header Section */}
                    <Card className="mb-8 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                        <CardContent className="p-8">
                            {newsEvent.thumbnail_url && (
                                <div className="relative aspect-video rounded-xl overflow-hidden mb-6">
                                    <img
                                        src={newsEvent.thumbnail_url}
                                        alt={newsEvent.title}
                                        className="w-full h-full object-cover"
                                    />
                                    {newsEvent.is_featured && (
                                        <Badge className="absolute top-4 right-4 bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-700">
                                            <Star className="w-4 h-4 mr-1" />
                                            Featured
                                        </Badge>
                                    )}
                                </div>
                            )}

                            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between">
                                <div className="flex-1 mb-6 lg:mb-0 lg:mr-8">
                                    <div className="flex items-center space-x-3 mb-4">
                                        <TypeIcon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                                        <Badge
                                            variant="outline"
                                            className={`text-base px-4 py-2 ${getTypeBadgeColor(newsEvent.type_color)}`}
                                        >
                                            {newsEvent.type_label}
                                        </Badge>
                                        <Badge variant="outline" className="text-base px-4 py-2 text-blue-600 border-blue-200 dark:text-blue-400 dark:border-blue-700">
                                            {newsEvent.category_label}
                                        </Badge>
                                        {!newsEvent.thumbnail_url && newsEvent.is_featured && (
                                            <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-700">
                                                <Star className="w-4 h-4 mr-1" />
                                                Featured
                                            </Badge>
                                        )}
                                    </div>

                                    <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                                        {newsEvent.title}
                                    </h1>

                                    <div className="flex flex-wrap items-center gap-6 text-gray-600 dark:text-gray-400 mb-4">
                                        <span className="flex items-center">
                                            <Calendar className="w-5 h-5 mr-2 text-blue-500" />
                                            {newsEvent.formatted_publish_date}
                                        </span>
                                        <span className="flex items-center">
                                            <Eye className="w-5 h-5 mr-2 text-blue-500" />
                                            {newsEvent.formatted_view_count} views
                                        </span>
                                        <span className="flex items-center">
                                            <Clock className="w-5 h-5 mr-2 text-blue-500" />
                                            {newsEvent.reading_time} min read
                                        </span>
                                        {newsEvent.creator && (
                                            <span className="flex items-center">
                                                <User className="w-5 h-5 mr-2 text-blue-500" />
                                                {newsEvent.creator.name}
                                            </span>
                                        )}
                                    </div>

                                    {newsEvent.display_excerpt && (
                                        <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
                                            {newsEvent.display_excerpt}
                                        </p>
                                    )}
                                </div>

                                <div className="flex flex-col space-y-3 lg:items-end">
                                    {newsEvent.external_link && (
                                        <Button asChild>
                                            <a href={newsEvent.external_link} target="_blank" rel="noopener noreferrer">
                                                <ExternalLink className="w-4 h-4 mr-2" />
                                                Link Eksternal
                                            </a>
                                        </Button>
                                    )}
                                    <Button variant="outline">
                                        <Share2 className="w-4 h-4 mr-2" />
                                        Share
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Main Content */}
                        <div className="lg:col-span-2 space-y-8">
                            {/* Content */}
                            <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                                <CardHeader>
                                    <CardTitle className="flex items-center">
                                        <BookOpen className="w-5 h-5 mr-2 text-blue-500" />
                                        Konten Lengkap
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div
                                        className="prose prose-lg max-w-none dark:prose-invert prose-blue"
                                        dangerouslySetInnerHTML={{ __html: newsEvent.content }}
                                    />
                                </CardContent>
                            </Card>

                            {/* Upgrade to Premium Analytics */}
                            <Card className="bg-gradient-to-r from-indigo-600 to-blue-600 border-0 text-white">
                                <CardHeader>
                                    <CardTitle className="flex items-center">
                                        <Crown className="w-5 h-5 mr-2" />
                                        {upgradePrompt.title}
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-blue-100 mb-4">
                                        {upgradePrompt.description}
                                    </p>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
                                        {upgradePrompt.benefits.map((benefit, index) => (
                                            <div key={index} className="flex items-center space-x-3">
                                                <CheckCircle className="w-5 h-5 text-green-300 flex-shrink-0" />
                                                <span className="text-sm">{benefit}</span>
                                            </div>
                                        ))}
                                    </div>
                                    <Button asChild variant="secondary" size="lg" className="w-full">
                                        <Link href={route('register')}>
                                            <Crown className="w-4 h-4 mr-2" />
                                            Upgrade ke Premium Sekarang
                                        </Link>
                                    </Button>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Sidebar */}
                        <div className="space-y-6">
                            {/* Related Content */}
                            {relatedItems.length > 0 && (
                                <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                                    <CardHeader>
                                        <CardTitle className="text-lg">Konten Terkait</CardTitle>
                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                            Konten serupa yang mungkin Anda suka
                                        </p>
                                    </CardHeader>
                                    <CardContent className="space-y-3">
                                        {relatedItems.map((item) => (
                                            <RelatedItemCard key={item.id} item={item} />
                                        ))}

                                        {/* Limited notice for guests */}
                                        <div className="bg-blue-50 dark:bg-blue-900/30 rounded-lg p-3 mt-4">
                                            <div className="flex items-center space-x-2 mb-2">
                                                <Lock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                                <span className="text-sm font-medium text-blue-800 dark:text-blue-200">
                                                    Akses Terbatas
                                                </span>
                                            </div>
                                            <p className="text-xs text-blue-700 dark:text-blue-300">
                                                Premium users mendapat akses ke lebih banyak konten terkait
                                            </p>
                                        </div>
                                    </CardContent>
                                </Card>
                            )}

                            {/* Basic Stats */}
                            <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                                <CardHeader>
                                    <CardTitle className="text-lg">Statistik Dasar</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600 dark:text-gray-400">Status</span>
                                        <Badge
                                            variant="outline"
                                            className={newsEvent.status_color === 'green' ?
                                                'text-green-600 border-green-200 dark:text-green-400 dark:border-green-700' :
                                                'text-red-600 border-red-200 dark:text-red-400 dark:border-red-700'
                                            }
                                        >
                                            {newsEvent.status_label}
                                        </Badge>
                                    </div>
                                    <Separator />
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600 dark:text-gray-400">Total Views</span>
                                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                                            {newsEvent.formatted_view_count}
                                        </span>
                                    </div>
                                    <Separator />
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600 dark:text-gray-400">Waktu Baca</span>
                                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                                            {newsEvent.reading_time} menit
                                        </span>
                                    </div>
                                    <Separator />
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600 dark:text-gray-400">Total {newsEvent.type_label}</span>
                                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                                            {basicStats.type_total}
                                        </span>
                                    </div>
                                    <Separator />
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600 dark:text-gray-400">Kategori {newsEvent.category_label}</span>
                                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                                            {basicStats.category_total}
                                        </span>
                                    </div>
                                    {newsEvent.is_featured && (
                                        <>
                                            <Separator />
                                            <div className="bg-yellow-50 dark:bg-yellow-900/30 rounded-lg p-3">
                                                <div className="flex items-center space-x-2">
                                                    <Star className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
                                                    <span className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                                                        Konten Featured
                                                    </span>
                                                </div>
                                            </div>
                                        </>
                                    )}
                                </CardContent>
                            </Card>

                            {/* Guest Access Notice */}
                            <Card className="bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-700">
                                <CardContent className="p-4">
                                    <div className="flex items-center space-x-3 mb-3">
                                        <Zap className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                                        <span className="font-medium text-blue-800 dark:text-blue-200">
                                            Akses Guest
                                        </span>
                                    </div>
                                    <p className="text-sm text-blue-700 dark:text-blue-300 mb-3">
                                        Anda sedang mengakses konten dengan akses guest. Daftar untuk mendapatkan fitur lengkap!
                                    </p>
                                    <Button asChild size="sm" className="w-full">
                                        <Link href={route('register')}>
                                            Daftar Gratis
                                        </Link>
                                    </Button>
                                </CardContent>
                            </Card>

                            {/* Action Buttons */}
                            <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                                <CardContent className="p-4">
                                    <div className="space-y-3">
                                        {newsEvent.external_link && (
                                            <Button className="w-full" asChild>
                                                <a href={newsEvent.external_link} target="_blank" rel="noopener noreferrer">
                                                    <ExternalLink className="w-4 h-4 mr-2" />
                                                    Buka Link
                                                </a>
                                            </Button>
                                        )}
                                        <Button variant="outline" className="w-full">
                                            <Share2 className="w-4 h-4 mr-2" />
                                            Share Konten
                                        </Button>
                                        <Button variant="outline" className="w-full" asChild>
                                            <Link href={route('guest.news-events.index')}>
                                                <ArrowLeft className="w-4 h-4 mr-2" />
                                                Kembali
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
