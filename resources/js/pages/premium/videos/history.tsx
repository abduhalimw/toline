import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import {
    Search,
    ArrowLeft,
    Play,
    Clock,
    Eye,
    ThumbsUp,
    Star,
    BookOpen,
    CheckCircle,
    PlayCircle,
    RotateCcw,
    Calendar,
    VideoIcon,
    TrendingUp,
    Award,
    Target,
    ChevronRight,
    Filter
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';

interface VideoHistory {
    id: number;
    video: {
        id: number;
        title: string;
        description: string;
        subject: string;
        topic: string;
        duration_seconds: number;
        thumbnail_url?: string;
        is_premium: boolean;
        formatted_duration: string;
        youtube_thumbnail_url?: string;
    };
    progress_percentage: number;
    completed: boolean;
    watched_duration_seconds: number;
    last_watched_at: string;
    formatted_last_watched: string;
}

interface Statistics {
    total_watched: number;
    total_completed: number;
    completion_rate: number;
    total_watch_time_hours: number;
}

interface PaginatedHistory {
    data: VideoHistory[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

interface Props {
    history: PaginatedHistory;
    statistics: Statistics;
    filters: {
        search?: string;
        subject?: string;
        completed?: string;
    };
}

export default function PremiumVideoHistory({ history, statistics, filters }: Props) {
    const [localFilters, setLocalFilters] = useState(filters);

    const handleFilterChange = (key: string, value: string) => {
        const newFilters = { ...localFilters, [key]: value };
        setLocalFilters(newFilters);

        // Remove empty filters and 'all' values
        const cleanFilters = Object.fromEntries(
            Object.entries(newFilters).filter(([, v]) => v !== '' && v !== 'all')
        );

        router.get(route('premium.videos.history'), cleanFilters, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const clearFilters = () => {
        setLocalFilters({});
        router.get(route('premium.videos.history'));
    };

    // Safe value function for Select components
    const getSafeSelectValue = (value?: string): string => {
        return value && value !== '' ? value : 'all';
    };

    const getSubjectIcon = (subject: string) => {
        const icons = {
            'Matematika': '🔢',
            'Fisika': '⚛️',
            'Kimia': '🧪',
            'Biologi': '🧬',
            'Bahasa Indonesia': '📚',
            'Bahasa Inggris': '🌐',
            'Sejarah': '📜',
            'Geografi': '🌍',
            'Ekonomi': '💰',
            'Sosiologi': '👥',
        };
        return icons[subject as keyof typeof icons] || '📖';
    };

    const getPremiumBadgeColor = (isPremium: boolean) => {
        return isPremium 
            ? 'bg-yellow-100 text-yellow-800 border-yellow-200'
            : 'bg-green-100 text-green-800 border-green-200';
    };

    const getProgressColor = (percentage: number) => {
        if (percentage >= 90) return 'bg-green-500';
        if (percentage >= 70) return 'bg-blue-500';
        if (percentage >= 50) return 'bg-yellow-500';
        return 'bg-gray-400';
    };

    const HistoryCard = ({ historyItem }: { historyItem: VideoHistory }) => {
        const { video } = historyItem;
        const thumbnail = video.youtube_thumbnail_url || video.thumbnail_url || '/logo.png';

        return (
            <Card className="group hover:shadow-lg transition-all duration-300">
                <CardContent className="p-4">
                    <div className="flex items-start space-x-4">
                        <div className="relative w-32 h-20 rounded-lg overflow-hidden flex-shrink-0">
                            <img
                                src={thumbnail}
                                alt={video.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                            
                            {/* Play Button Overlay */}
                            <div className="absolute inset-0 bg-black bg-opacity-30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                                <PlayCircle className="w-8 h-8 text-white" />
                            </div>

                            {/* Duration */}
                            <Badge className="absolute bottom-1 right-1 bg-black bg-opacity-80 text-white border-0 text-xs">
                                {video.formatted_duration}
                            </Badge>

                            {/* Progress Overlay */}
                            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-200">
                                <div 
                                    className={`h-full ${getProgressColor(historyItem.progress_percentage)} transition-all duration-300`}
                                    style={{ width: `${historyItem.progress_percentage}%` }}
                                />
                            </div>
                        </div>
                        
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center space-x-2 mb-2">
                                <span className="text-sm">{getSubjectIcon(video.subject)}</span>
                                <Badge variant="outline" className="text-emerald-600 border-emerald-200">
                                    {video.subject}
                                </Badge>
                                <Badge className={getPremiumBadgeColor(video.is_premium)}>
                                    {video.is_premium ? (
                                        <>
                                            <Star className="w-3 h-3 mr-1" />
                                            Premium
                                        </>
                                    ) : (
                                        'Free'
                                    )}
                                </Badge>
                                {historyItem.completed && (
                                    <Badge className="bg-green-100 text-green-800 border-green-200">
                                        <CheckCircle className="w-3 h-3 mr-1" />
                                        Selesai
                                    </Badge>
                                )}
                            </div>

                            <h3 className="font-semibold text-lg text-gray-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-300 transition-colors mb-2 line-clamp-2">
                                {video.title}
                            </h3>

                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                                {video.description}
                            </p>

                            {video.topic && (
                                <p className="text-xs text-emerald-600 dark:text-emerald-400 mb-3 font-medium">
                                    📋 {video.topic}
                                </p>
                            )}

                            {/* Progress Information */}
                            <div className="space-y-2 mb-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Progress
                                    </span>
                                    <span className="text-sm font-bold text-emerald-600">
                                        {historyItem.progress_percentage.toFixed(1)}%
                                    </span>
                                </div>
                                <Progress 
                                    value={historyItem.progress_percentage} 
                                    className="w-full h-2"
                                />
                                <div className="flex items-center justify-between text-xs text-gray-500">
                                    <span>
                                        Ditonton: {Math.floor(historyItem.watched_duration_seconds / 60)} menit
                                    </span>
                                    <span>
                                        {historyItem.formatted_last_watched}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center justify-between">
                                <p className="text-xs text-gray-500">
                                    Terakhir ditonton {historyItem.last_watched_at}
                                </p>
                                
                                <div className="flex items-center space-x-2">
                                    <Button variant="outline" size="sm" asChild>
                                        <Link href={route('premium.videos.show', video.id)}>
                                            {historyItem.completed ? (
                                                <>
                                                    <RotateCcw className="w-4 h-4 mr-1" />
                                                    Tonton Lagi
                                                </>
                                            ) : (
                                                <>
                                                    <Play className="w-4 h-4 mr-1" />
                                                    Lanjutkan
                                                </>
                                            )}
                                            <ChevronRight className="w-4 h-4 ml-1" />
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        );
    };

    return (
        <AppLayout>
            <Head title="Riwayat Video - TOONLINE" />

            <div className="min-h-screen">
                {/* Header Section */}
                <div className="relative overflow-hidden mb-5">
                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-600/10 to-green-600/10 dark:from-emerald-400/5 dark:to-green-400/5 rounded-xl"></div>
                    <div className="relative max-w-9xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                        {/* Back Button */}
                        <div className="mb-6">
                            <Button variant="outline" asChild>
                                <Link href={route('premium.videos.index')}>
                                    <ArrowLeft className="w-4 h-4 mr-2" />
                                    Kembali ke Video
                                </Link>
                            </Button>
                        </div>

                        <div className="text-center mb-8">
                            <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-4">
                                📽️ Riwayat Tontonan
                            </h1>
                            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
                                Lacak progress pembelajaran Anda dengan riwayat tontonan video yang lengkap.
                                Lanjutkan video yang belum selesai atau tonton ulang favorit Anda.
                            </p>
                        </div>

                        {/* Statistics Cards */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                            <Card>
                                <CardContent className="p-4 text-center">
                                    <VideoIcon className="h-8 w-8 mx-auto mb-2 text-emerald-500" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {statistics.total_watched}
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Video Ditonton</div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent className="p-4 text-center">
                                    <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-500" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {statistics.total_completed}
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Selesai</div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent className="p-4 text-center">
                                    <Target className="h-8 w-8 mx-auto mb-2 text-blue-500" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {statistics.completion_rate}%
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Completion Rate</div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent className="p-4 text-center">
                                    <Clock className="h-8 w-8 mx-auto mb-2 text-purple-500" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {statistics.total_watch_time_hours}h
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Total Waktu</div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>

                {/* Filters & Controls */}
                <div className="max-w-9xl py-6">
                    <Card className="mb-6">
                        <CardContent className="p-6">
                            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0 gap-4">
                                {/* Search */}
                                <div className="flex-1 max-w-md">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                        <Input
                                            type="text"
                                            placeholder="Cari video yang pernah ditonton..."
                                            value={localFilters.search || ''}
                                            onChange={(e) => handleFilterChange('search', e.target.value)}
                                            className="pl-10"
                                        />
                                    </div>
                                </div>

                                {/* Filters */}
                                <div className="flex flex-wrap items-center gap-4">
                                    <Select
                                        value={getSafeSelectValue(localFilters.subject)}
                                        onValueChange={(value) => handleFilterChange('subject', value)}
                                    >
                                        <SelectTrigger className="w-[160px]">
                                            <SelectValue placeholder="Subjek" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">Semua Subjek</SelectItem>
                                            <SelectItem value="Matematika">🔢 Matematika</SelectItem>
                                            <SelectItem value="Fisika">⚛️ Fisika</SelectItem>
                                            <SelectItem value="Kimia">🧪 Kimia</SelectItem>
                                            <SelectItem value="Biologi">🧬 Biologi</SelectItem>
                                            <SelectItem value="Bahasa Indonesia">📚 Bahasa Indonesia</SelectItem>
                                            <SelectItem value="Bahasa Inggris">🌐 Bahasa Inggris</SelectItem>
                                            <SelectItem value="Sejarah">📜 Sejarah</SelectItem>
                                            <SelectItem value="Geografi">🌍 Geografi</SelectItem>
                                            <SelectItem value="Ekonomi">💰 Ekonomi</SelectItem>
                                            <SelectItem value="Sosiologi">👥 Sosiologi</SelectItem>
                                        </SelectContent>
                                    </Select>

                                    <Select
                                        value={getSafeSelectValue(localFilters.completed)}
                                        onValueChange={(value) => handleFilterChange('completed', value)}
                                    >
                                        <SelectTrigger className="w-[160px]">
                                            <SelectValue placeholder="Status" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">Semua Status</SelectItem>
                                            <SelectItem value="completed">
                                                <CheckCircle className="w-4 h-4 mr-2 inline" />
                                                Selesai
                                            </SelectItem>
                                            <SelectItem value="in_progress">
                                                <Play className="w-4 h-4 mr-2 inline" />
                                                Sedang Berlangsung
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>

                                    {/* Clear Filters */}
                                    {Object.keys(localFilters).length > 0 && (
                                        <Button variant="outline" onClick={clearFilters}>
                                            <Filter className="w-4 h-4 mr-2" />
                                            Reset Filter
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Results Info */}
                    <div className="flex items-center justify-between mb-6">
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            Menampilkan {history.from}-{history.to} dari {history.total} riwayat video
                        </p>
                    </div>

                    {/* History List */}
                    {history.data.length === 0 ? (
                        <Card>
                            <CardContent className="p-12 text-center">
                                <VideoIcon className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                    Belum ada riwayat tontonan
                                </h3>
                                <p className="text-gray-600 dark:text-gray-400 mb-4">
                                    Mulai menonton video untuk melihat riwayat progress Anda di sini
                                </p>
                                <Button asChild>
                                    <Link href={route('premium.videos.index')}>
                                        <Play className="w-4 h-4 mr-2" />
                                        Jelajahi Video
                                    </Link>
                                </Button>
                            </CardContent>
                        </Card>
                    ) : (
                        <>
                            <div className="space-y-4 mb-8">
                                {history.data.map((historyItem) => (
                                    <HistoryCard key={historyItem.id} historyItem={historyItem} />
                                ))}
                            </div>

                            {/* Pagination */}
                            {history.last_page > 1 && (
                                <div className="flex items-center justify-center space-x-2">
                                    {Array.from({ length: history.last_page }, (_, i) => i + 1).map((page) => (
                                        <Button
                                            key={page}
                                            variant={page === history.current_page ? 'default' : 'outline'}
                                            size="sm"
                                            onClick={() => {
                                                router.get(route('premium.videos.history'), {
                                                    ...localFilters,
                                                    page
                                                });
                                            }}
                                        >
                                            {page}
                                        </Button>
                                    ))}
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </AppLayout>
    );
} 