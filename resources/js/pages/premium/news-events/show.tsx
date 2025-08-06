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
    BarChart3,
    TrendingUp,
    Target,
    Trophy,
    ChevronRight,
    Share2
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';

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

interface Analytics {
    view_rank: number;
    total_published: number;
    category_rank: number;
    category_total: number;
    type_rank: number;
    type_total: number;
    view_percentile: number;
}

interface Props {
    newsEvent: NewsEvent;
    relatedItems: RelatedItem[];
    analytics: Analytics;
}

export default function PremiumNewsEventShow({ newsEvent, relatedItems, analytics }: Props) {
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
            'blue': 'bg-blue-100 text-blue-800 border-blue-200',
            'green': 'bg-green-100 text-green-800 border-green-200',
            'yellow': 'bg-yellow-100 text-yellow-800 border-yellow-200',
            'purple': 'bg-purple-100 text-purple-800 border-purple-200',
            'gray': 'bg-gray-100 text-gray-800 border-gray-200',
        };
        return colors[color as keyof typeof colors] || colors.gray;
    };

    const getPercentileColor = (percentile: number) => {
        if (percentile >= 90) return 'text-green-600';
        if (percentile >= 70) return 'text-blue-600';
        if (percentile >= 50) return 'text-yellow-600';
        return 'text-red-600';
    };

    const TypeIcon = getTypeIcon(newsEvent.type);

    const RelatedItemCard = ({ item }: { item: RelatedItem }) => {
        const ItemTypeIcon = getTypeIcon(item.type);
        
        return (
            <Card className="group hover:shadow-md transition-all duration-300">
                <CardContent className="p-4">
                    <div className="flex items-start space-x-3">
                        {item.thumbnail_url ? (
                            <img 
                                src={item.thumbnail_url} 
                                alt={item.title}
                                className="w-16 h-16 rounded-lg object-cover border"
                            />
                        ) : (
                            <div className="w-16 h-16 rounded-lg bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center">
                                <ItemTypeIcon className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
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
                            <h4 className="font-medium text-gray-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors line-clamp-2 mb-2">
                                {item.title}
                            </h4>
                            <p className="text-xs text-gray-500 mb-2 line-clamp-2">
                                {item.display_excerpt}
                            </p>
                            <div className="flex items-center justify-between text-xs text-gray-500">
                                <span>{item.formatted_publish_date}</span>
                                <span>{item.formatted_view_count} views</span>
                            </div>
                        </div>
                        <Link 
                            href={route('premium.news-events.show', item.id)}
                            className="text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300"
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
            <Head title={`${newsEvent.title} - News & Events Premium - TOONLINE`} />

            <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-emerald-900">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {/* Back Button */}
                    <div className="mb-6">
                        <Button variant="outline" asChild>
                            <Link href={route('premium.news-events.index')}>
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Kembali ke News & Events
                            </Link>
                        </Button>
                    </div>

                    {/* Header Section */}
                    <Card className="mb-8">
                        <CardContent className="p-8">
                            {newsEvent.thumbnail_url && (
                                <div className="relative aspect-video rounded-xl overflow-hidden mb-6">
                                    <img 
                                        src={newsEvent.thumbnail_url} 
                                        alt={newsEvent.title}
                                        className="w-full h-full object-cover"
                                    />
                                    {newsEvent.is_featured && (
                                        <Badge className="absolute top-4 right-4 bg-yellow-100 text-yellow-800 border-yellow-200">
                                            <Star className="w-4 h-4 mr-1" />
                                            Featured
                                        </Badge>
                                    )}
                                </div>
                            )}
                            
                            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between">
                                <div className="flex-1 mb-6 lg:mb-0 lg:mr-8">
                                    <div className="flex items-center space-x-3 mb-4">
                                        <TypeIcon className="w-6 h-6 text-emerald-600" />
                                        <Badge 
                                            variant="outline" 
                                            className={`text-base px-4 py-2 ${getTypeBadgeColor(newsEvent.type_color)}`}
                                        >
                                            {newsEvent.type_label}
                                        </Badge>
                                        <Badge variant="outline" className="text-base px-4 py-2 text-emerald-600 border-emerald-200">
                                            {newsEvent.category_label}
                                        </Badge>
                                        {!newsEvent.thumbnail_url && newsEvent.is_featured && (
                                            <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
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
                                            <Calendar className="w-5 h-5 mr-2 text-emerald-500" />
                                            {newsEvent.formatted_publish_date}
                                        </span>
                                        <span className="flex items-center">
                                            <Eye className="w-5 h-5 mr-2 text-emerald-500" />
                                            {newsEvent.formatted_view_count} views
                                        </span>
                                        <span className="flex items-center">
                                            <Clock className="w-5 h-5 mr-2 text-emerald-500" />
                                            {newsEvent.reading_time} min read
                                        </span>
                                        {newsEvent.creator && (
                                            <span className="flex items-center">
                                                <User className="w-5 h-5 mr-2 text-emerald-500" />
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
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center">
                                        <BookOpen className="w-5 h-5 mr-2 text-emerald-500" />
                                        Konten Lengkap
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div 
                                        className="prose prose-lg max-w-none dark:prose-invert prose-emerald"
                                        dangerouslySetInnerHTML={{ __html: newsEvent.content }}
                                    />
                                </CardContent>
                            </Card>

                            {/* Premium Analytics */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center">
                                        <BarChart3 className="w-5 h-5 mr-2 text-emerald-500" />
                                        Analytics Premium
                                        <Badge className="ml-2 bg-yellow-100 text-yellow-800 border-yellow-200">
                                            <Trophy className="w-3 h-3 mr-1" />
                                            Premium
                                        </Badge>
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-6">
                                        {/* View Percentile */}
                                        <div>
                                            <div className="flex items-center justify-between mb-2">
                                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                                    Persentil Views
                                                </span>
                                                <span className={`text-sm font-bold ${getPercentileColor(analytics.view_percentile)}`}>
                                                    {analytics.view_percentile}%
                                                </span>
                                            </div>
                                            <Progress 
                                                value={analytics.view_percentile} 
                                                className="w-full h-2"
                                            />
                                            <p className="text-xs text-gray-500 mt-1">
                                                Lebih populer dari {analytics.view_percentile}% konten lainnya
                                            </p>
                                        </div>

                                        {/* Rankings */}
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                            <div className="bg-emerald-50 dark:bg-emerald-900/30 rounded-lg p-4">
                                                <div className="flex items-center space-x-3">
                                                    <div className="bg-emerald-100 dark:bg-emerald-800 rounded-full p-2">
                                                        <TrendingUp className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-gray-900 dark:text-white">
                                                            Ranking #{analytics.view_rank}
                                                        </p>
                                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                                            Dari {analytics.total_published} konten
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="bg-blue-50 dark:bg-blue-900/30 rounded-lg p-4">
                                                <div className="flex items-center space-x-3">
                                                    <div className="bg-blue-100 dark:bg-blue-800 rounded-full p-2">
                                                        <Target className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-gray-900 dark:text-white">
                                                            #{analytics.category_rank} di Kategori
                                                        </p>
                                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                                            Dari {analytics.category_total} dalam {newsEvent.category_label}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="bg-purple-50 dark:bg-purple-900/30 rounded-lg p-4">
                                                <div className="flex items-center space-x-3">
                                                    <div className="bg-purple-100 dark:bg-purple-800 rounded-full p-2">
                                                        <TypeIcon className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-gray-900 dark:text-white">
                                                            #{analytics.type_rank} di Tipe
                                                        </p>
                                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                                            Dari {analytics.type_total} {newsEvent.type_label}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Sidebar */}
                        <div className="space-y-6">
                            {/* Related Content */}
                            {relatedItems.length > 0 && (
                                <Card>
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
                                    </CardContent>
                                </Card>
                            )}

                            {/* Quick Stats */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">Statistik Cepat</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600 dark:text-gray-400">Status</span>
                                        <Badge 
                                            variant="outline" 
                                            className={newsEvent.status_color === 'green' ? 
                                                'text-green-600 border-green-200' : 
                                                'text-red-600 border-red-200'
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
                                    {newsEvent.is_featured && (
                                        <>
                                            <Separator />
                                            <div className="bg-yellow-50 dark:bg-yellow-900/30 rounded-lg p-3">
                                                <div className="flex items-center space-x-2">
                                                    <Star className="w-4 h-4 text-yellow-600" />
                                                    <span className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                                                        Konten Featured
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
                                            <Link href={route('premium.news-events.index')}>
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