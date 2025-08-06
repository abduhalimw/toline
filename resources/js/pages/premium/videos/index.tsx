import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import {
    Search,
    Play,
    Clock,
    Eye,
    ThumbsUp,
    Star,
    User,
    BookOpen,
    GraduationCap,
    Filter,
    Grid,
    List,
    ArrowUpDown,
    SortAsc,
    SortDesc,
    ChevronRight,
    PlayCircle,
    CheckCircle,
    TrendingUp,
    VideoIcon,
    MonitorPlay
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from '@/components/ui/select';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { Progress as ProgressBar } from '@/components/ui/progress';

interface Video {
    id: number;
    title: string;
    description: string;
    subject: string;
    topic: string;
    grade_level: string;
    video_url: string;
    thumbnail_url?: string;
    duration_seconds: number;
    view_count: number;
    like_count: number;
    status: string;
    is_premium: boolean;
    published_at: string;
    formatted_duration: string;
    youtube_video_id?: string;
    youtube_thumbnail_url?: string;
    status_color: string;
    status_label: string;
    is_published: boolean;
    uploader?: {
        id: number;
        name: string;
    };
    user_progress?: {
        progress_percentage: number;
        completed: boolean;
        last_watched_at: string;
    };
}

interface Statistics {
    total_videos: number;
    premium_videos: number;
    free_videos: number;
    total_duration_hours: number;
    total_views: number;
    total_likes: number;
    subjects_count: number;
    latest_publish_date: string;
}

interface FilterOptions {
    subjects: string[];
    grade_levels: string[];
    statuses: Record<string, string>;
    topics: string[];
}

interface PaginatedVideos {
    data: Video[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

interface Props {
    videos: PaginatedVideos;
    statistics: Statistics;
    filterOptions: FilterOptions;
    filters: {
        search?: string;
        subject?: string;
        topic?: string;
        grade_level?: string;
        is_premium?: string;
        status?: string;
        sort?: string;
        order?: string;
    };
}

export default function PremiumVideosIndex({ videos, statistics, filterOptions, filters }: Props) {
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [localFilters, setLocalFilters] = useState(filters);

    const handleFilterChange = (key: string, value: string | boolean) => {
        const newFilters = { ...localFilters, [key]: value };
        setLocalFilters(newFilters);

        // Remove empty filters and 'all' values
        const cleanFilters = Object.fromEntries(
            Object.entries(newFilters).filter(([, v]) => {
                if (typeof v === 'string') {
                    return v !== '' && v !== 'all';
                }
                if (typeof v === 'boolean') {
                    return v !== false;
                }
                return v !== null && v !== undefined;
            })
        );

        router.get((window as any).route('premium.videos.index'), cleanFilters, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const handleSort = (field: string) => {
        const newOrder = filters.sort === field && filters.order === 'asc' ? 'desc' : 'asc';
        handleFilterChange('sort', field);
        handleFilterChange('order', newOrder);
    };

    const clearFilters = () => {
        setLocalFilters({});
        router.get((window as any).route('premium.videos.index'));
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

    const VideoCard = ({ video }: { video: Video }) => {
        const thumbnail = video.youtube_thumbnail_url || video.thumbnail_url || '/logo.png';

        return (
            <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border border-gray-200 dark:border-gray-700">
                <CardHeader className="pb-3">
                    <div className="relative aspect-video rounded-lg overflow-hidden mb-3">
                        <img
                            src={thumbnail}
                            alt={video.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        
                        {/* Play Button Overlay */}
                        <div className="absolute inset-0 bg-black bg-opacity-30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                            <PlayCircle className="w-16 h-16 text-white" />
                        </div>

                        {/* Duration */}
                        <Badge className="absolute bottom-2 right-2 bg-black bg-opacity-80 text-white border-0">
                            <Clock className="w-3 h-3 mr-1" />
                            {video.formatted_duration}
                        </Badge>

                        {/* Premium Badge */}
                        <Badge className={`absolute top-2 left-2 ${getPremiumBadgeColor(video.is_premium)}`}>
                            {video.is_premium ? (
                                <>
                                    <Star className="w-3 h-3 mr-1" />
                                    Premium
                                </>
                            ) : (
                                'Free'
                            )}
                        </Badge>

                        {/* Progress Bar */}
                        {video.user_progress && video.user_progress.progress_percentage > 0 && (
                            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-200">
                                <div 
                                    className="h-full bg-emerald-500 transition-all duration-300"
                                    style={{ width: `${video.user_progress.progress_percentage}%` }}
                                />
                            </div>
                        )}
                    </div>

                    <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-2 mb-2">
                            <span className="text-lg">{getSubjectIcon(video.subject)}</span>
                            <Badge variant="outline" className="text-emerald-600 border-emerald-200">
                                {video.subject}
                            </Badge>
                            <Badge variant="outline" className="text-blue-600 border-blue-200">
                                {video.grade_level}
                            </Badge>
                        </div>
                        {video.user_progress?.completed && (
                            <Badge className="bg-green-100 text-green-800 border-green-200">
                                <CheckCircle className="w-3 h-3 mr-1" />
                                Selesai
                            </Badge>
                        )}
                    </div>

                    <h3 className="font-semibold text-lg text-gray-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors line-clamp-2">
                        {video.title}
                    </h3>
                </CardHeader>
                
                <CardContent className="pt-0">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                        {video.description}
                    </p>

                    {video.topic && (
                        <p className="text-xs text-emerald-600 dark:text-emerald-400 mb-3 font-medium">
                            📋 {video.topic}
                        </p>
                    )}

                    <div className="grid grid-cols-2 gap-3 mb-4">
                        <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                            <Eye className="w-4 h-4 mr-2 text-emerald-500" />
                            {video.view_count.toLocaleString()}
                        </div>
                        <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                            <ThumbsUp className="w-4 h-4 mr-2 text-emerald-500" />
                            {video.like_count.toLocaleString()}
                        </div>
                        {video.uploader && (
                            <div className="flex items-center text-sm text-gray-600 dark:text-gray-400 col-span-2">
                                <User className="w-4 h-4 mr-2 text-emerald-500" />
                                {video.uploader.name}
                            </div>
                        )}
                    </div>

                    {video.user_progress && (
                        <div className="mb-4">
                            <div className="flex items-center justify-between mb-1">
                                <span className="text-xs text-gray-600 dark:text-gray-400">Progress</span>
                                <span className="text-xs font-medium text-emerald-600">
                                    {video.user_progress.progress_percentage}%
                                </span>
                            </div>
                            <ProgressBar value={video.user_progress.progress_percentage} className="w-full h-2" />
                            <p className="text-xs text-gray-500 mt-1">
                                Terakhir ditonton {video.user_progress.last_watched_at}
                            </p>
                        </div>
                    )}

                    <div className="flex items-center justify-between">
                        <Link
                            href={(window as any).route('premium.videos.show', video.id)}
                            className="inline-flex items-center text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 font-medium text-sm transition-colors"
                        >
                            <Play className="w-4 h-4 mr-1" />
                            {video.user_progress ? 'Lanjutkan' : 'Tonton'}
                            <ChevronRight className="w-4 h-4 ml-1" />
                        </Link>
                    </div>
                </CardContent>
            </Card>
        );
    };

    const VideoListItem = ({ video }: { video: Video }) => {
        const thumbnail = video.youtube_thumbnail_url || video.thumbnail_url || '/logo.png';

        return (
            <Card className="group hover:shadow-md transition-all duration-300">
                <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-4 flex-1">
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

                                {/* Progress Bar */}
                                {video.user_progress && video.user_progress.progress_percentage > 0 && (
                                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-200">
                                        <div 
                                            className="h-full bg-emerald-500"
                                            style={{ width: `${video.user_progress.progress_percentage}%` }}
                                        />
                                    </div>
                                )}
                            </div>
                            
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center space-x-2 mb-2">
                                    <span className="text-sm">{getSubjectIcon(video.subject)}</span>
                                    <Badge variant="outline" className="text-emerald-600 border-emerald-200">
                                        {video.subject}
                                    </Badge>
                                    <Badge variant="outline" className="text-blue-600 border-blue-200">
                                        {video.grade_level}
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
                                    {video.user_progress?.completed && (
                                        <Badge className="bg-green-100 text-green-800 border-green-200">
                                            <CheckCircle className="w-3 h-3 mr-1" />
                                            Selesai
                                        </Badge>
                                    )}
                                </div>

                                <h3 className="font-semibold text-lg text-gray-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-300 transition-colors mb-2 line-clamp-2">
                                    {video.title}
                                </h3>

                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2 line-clamp-2">
                                    {video.description}
                                </p>

                                {video.topic && (
                                    <p className="text-xs text-emerald-600 dark:text-emerald-400 mb-2 font-medium">
                                        📋 {video.topic}
                                    </p>
                                )}

                                <div className="flex items-center space-x-6 text-sm text-gray-600 dark:text-gray-400">
                                    <span className="flex items-center">
                                        <Eye className="w-4 h-4 mr-1" />
                                        {video.view_count.toLocaleString()}
                                    </span>
                                    <span className="flex items-center">
                                        <ThumbsUp className="w-4 h-4 mr-1" />
                                        {video.like_count.toLocaleString()}
                                    </span>
                                    {video.uploader && (
                                        <span className="flex items-center">
                                            <User className="w-4 h-4 mr-1" />
                                            {video.uploader.name}
                                        </span>
                                    )}
                                </div>

                                {video.user_progress && (
                                    <div className="mt-2">
                                        <div className="flex items-center justify-between mb-1">
                                            <span className="text-xs text-gray-600 dark:text-gray-400">Progress: {video.user_progress.progress_percentage}%</span>
                                            <span className="text-xs text-gray-500">
                                                {video.user_progress.last_watched_at}
                                            </span>
                                        </div>
                                        <ProgressBar value={video.user_progress.progress_percentage} className="w-full h-1" />
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="flex items-center space-x-2 ml-4">
                            <Button variant="outline" size="sm" asChild>
                                <Link
                                    href={(window as any).route('premium.videos.show', video.id)}
                                    className="inline-flex items-center text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 font-medium text-sm transition-colors"
                                >
                                    <Play className="w-4 h-4 mr-1" />
                                    {video.user_progress ? 'Lanjutkan' : 'Tonton'}
                                    <ChevronRight className="w-4 h-4 ml-1" />
                                </Link>
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>
        );
    };

    return (
        <AppLayout>
            <Head title="Video Premium - TOONLINE" />

            <div className="min-h-screen">
                {/* Header Section */}
                <div className="relative overflow-hidden mb-5">
                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-600/10 to-green-600/10 dark:from-emerald-400/5 dark:to-green-400/5 rounded-xl"></div>
                    <div className="relative max-w-9xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                        <div className="text-center mb-8">
                            <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-4">
                                🎥 Video Premium
                            </h1>
                            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
                                Akses koleksi video pembelajaran eksklusif dengan kualitas HD. 
                                Pelajari materi dari instruktur terbaik dengan fitur progress tracking.
                            </p>
                        </div>

                        {/* Statistics Cards */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                            <Card>
                                <CardContent className="p-4 text-center">
                                    <VideoIcon className="h-8 w-8 mx-auto mb-2 text-emerald-500" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {statistics.total_videos}
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Total Video</div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent className="p-4 text-center">
                                    <Star className="h-8 w-8 mx-auto mb-2 text-yellow-500" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {statistics.premium_videos}
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Premium</div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent className="p-4 text-center">
                                    <Clock className="h-8 w-8 mx-auto mb-2 text-blue-500" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {statistics.total_duration_hours}h
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Total Durasi</div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent className="p-4 text-center">
                                    <TrendingUp className="h-8 w-8 mx-auto mb-2 text-purple-500" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {(statistics.total_views / 1000).toFixed(1)}K
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Total Views</div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>

                {/* Filters & Controls */}
                <div className="max-w-9xl py-6">
                    <Card className="mb-6">
                        <CardContent className="p-6">
                            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0 gap-2">
                                {/* Search */}
                                <div className="flex-1 max-w-md">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                        <Input
                                            type="text"
                                            placeholder="Cari video, topik, atau subjek..."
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
                                            {filterOptions.subjects.map((subject) => (
                                                <SelectItem key={subject} value={subject}>
                                                    {getSubjectIcon(subject)} {subject}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>

                                    <Select
                                        value={getSafeSelectValue(localFilters.grade_level)}
                                        onValueChange={(value) => handleFilterChange('grade_level', value)}
                                    >
                                        <SelectTrigger className="w-[140px]">
                                            <SelectValue placeholder="Tingkat" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">Semua Tingkat</SelectItem>
                                            {filterOptions.grade_levels.map((grade) => (
                                                <SelectItem key={grade} value={grade}>{grade}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>

                                    <Select
                                        value={getSafeSelectValue(localFilters.topic)}
                                        onValueChange={(value) => handleFilterChange('topic', value)}
                                    >
                                        <SelectTrigger className="w-[160px]">
                                            <SelectValue placeholder="Topik" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">Semua Topik</SelectItem>
                                            {filterOptions.topics.map((topic) => (
                                                <SelectItem key={topic} value={topic}>{topic}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>

                                    <Select
                                        value={getSafeSelectValue(localFilters.is_premium)}
                                        onValueChange={(value) => handleFilterChange('is_premium', value)}
                                    >
                                        <SelectTrigger className="w-[140px]">
                                            <SelectValue placeholder="Akses" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">Semua</SelectItem>
                                            <SelectItem value="premium">Premium</SelectItem>
                                            <SelectItem value="free">Free</SelectItem>
                                        </SelectContent>
                                    </Select>

                                    {/* Sort */}
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="outline" className="whitespace-nowrap">
                                                <ArrowUpDown className="w-4 h-4 mr-2" />
                                                Urutkan
                                                {filters.sort && (
                                                    filters.order === 'asc' ?
                                                    <SortAsc className="w-4 h-4 ml-2" /> :
                                                    <SortDesc className="w-4 h-4 ml-2" />
                                                )}
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent>
                                            <DropdownMenuItem onClick={() => handleSort('published_at')}>
                                                Tanggal Publish
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => handleSort('title')}>
                                                Judul
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => handleSort('view_count')}>
                                                Jumlah Views
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => handleSort('like_count')}>
                                                Jumlah Like
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => handleSort('duration_seconds')}>
                                                Durasi
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>

                                    {/* View Mode */}
                                    <div className="flex items-center border rounded-lg">
                                        <Button
                                            variant={viewMode === 'grid' ? 'default' : 'ghost'}
                                            size="sm"
                                            onClick={() => setViewMode('grid')}
                                            className="rounded-r-none"
                                        >
                                            <Grid className="w-4 h-4" />
                                        </Button>
                                        <Button
                                            variant={viewMode === 'list' ? 'default' : 'ghost'}
                                            size="sm"
                                            onClick={() => setViewMode('list')}
                                            className="rounded-l-none"
                                        >
                                            <List className="w-4 h-4" />
                                        </Button>
                                    </div>

                                    {/* Clear Filters */}
                                    {Object.keys(localFilters).length > 0 && (
                                        <Button variant="outline" onClick={clearFilters}>
                                            Reset Filter
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Quick Access to History */}
                    <div className="mb-6">
                        <Button asChild variant="outline" className="mr-4">
                            <Link href={(window as any).route('premium.videos.history')}>
                                <MonitorPlay className="w-4 h-4 mr-2" />
                                Riwayat Tontonan
                            </Link>
                        </Button>
                    </div>

                    {/* Results Info */}
                    <div className="flex items-center justify-between mb-6">
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            Menampilkan {videos.from}-{videos.to} dari {videos.total} video
                        </p>
                    </div>

                    {/* Videos List/Grid */}
                    {videos.data.length === 0 ? (
                        <Card>
                            <CardContent className="p-12 text-center">
                                <VideoIcon className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                    Tidak ada video ditemukan
                                </h3>
                                <p className="text-gray-600 dark:text-gray-400 mb-4">
                                    Coba ubah filter pencarian atau kata kunci
                                </p>
                                <Button onClick={clearFilters} variant="outline">
                                    Reset Filter
                                </Button>
                            </CardContent>
                        </Card>
                    ) : (
                        <>
                            {viewMode === 'grid' ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                                    {videos.data.map((video) => (
                                        <VideoCard key={video.id} video={video} />
                                    ))}
                                </div>
                            ) : (
                                <div className="space-y-4 mb-8">
                                    {videos.data.map((video) => (
                                        <VideoListItem key={video.id} video={video} />
                                    ))}
                                </div>
                            )}

                            {/* Pagination */}
                            {videos.last_page > 1 && (
                                <div className="flex items-center justify-center space-x-2">
                                    {Array.from({ length: videos.last_page }, (_, i) => i + 1).map((page) => (
                                        <Button
                                            key={page}
                                            variant={page === videos.current_page ? 'default' : 'outline'}
                                            size="sm"
                                            onClick={() => {
                                                router.get((window as any).route('premium.videos.index'), {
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