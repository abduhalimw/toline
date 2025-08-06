import { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { useFlashMessages } from '@/hooks/use-flash-messages';
import {
    ArrowLeft,
    Edit,
    Video as VideoIcon,
    Eye,
    ThumbsUp,
    Users,
    Clock,
    Calendar,
    Crown,
    Globe,
    Play,
    Pause,
    ExternalLink,
    TrendingUp,
    BarChart3,
    User
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

interface VideoProgress {
    id: number;
    user: {
        id: number;
        name: string;
        email: string;
    };
    watched_duration_seconds: number;
    completed: boolean;
    completion_percentage: number;
    last_watched_at: string;
}

interface VideoData {
    id: number;
    title: string;
    description?: string;
    subject: string;
    topic?: string;
    grade_level?: string;
    video_url: string;
    thumbnail_url?: string;
    duration_seconds?: number;
    formatted_duration: string;
    view_count: number;
    like_count: number;
    status: string;
    status_label: string;
    status_color: string;
    is_premium: boolean;
    is_published: boolean;
    published_at?: string;
    uploader: {
        id: number;
        name: string;
        email: string;
    };
    progress: VideoProgress[];
    youtube_video_id?: string;
    created_at: string;
    updated_at: string;
}

interface Statistics {
    total_views: number;
    total_likes: number;
    total_watchers: number;
    completion_rate: number;
    avg_watch_time: number;
}

interface Props {
    video: VideoData;
    statistics: Statistics;
}

export default function ShowVideo({ video, statistics }: Props) {
    const [activeTab, setActiveTab] = useState<'overview' | 'progress' | 'analytics'>('overview');

    // Toast notifications
    useFlashMessages();

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatDuration = (seconds: number): string => {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;

        if (hours > 0) {
            return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        }
        return `${minutes}:${secs.toString().padStart(2, '0')}`;
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'active': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
            case 'inactive': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
            case 'draft': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
            case 'archived': return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
            default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
        }
    };

    const StatCard = ({ icon: Icon, title, value, subtitle, color }: {
        icon: any;
        title: string;
        value: string | number;
        subtitle?: string;
        color: string;
    }) => (
        <Card className="p-6">
            <div className="flex items-center">
                <div className={`p-2 rounded-lg ${color}`}>
                    <Icon className="h-6 w-6 text-white" />
                </div>
                <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">{title}</p>
                    <p className="text-2xl font-bold">{typeof value === 'number' ? value.toLocaleString() : value}</p>
                    {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
                </div>
            </div>
        </Card>
    );

    return (
        <AppLayout>
            <Head title={`Video: ${video.title}`} />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <Button variant="outline" size="sm" asChild>
                            <Link href="/admin/videos">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Kembali
                            </Link>
                        </Button>
                        <div>
                            <div className="flex items-center space-x-3">
                                <h1 className="text-3xl font-bold tracking-tight">{video.title}</h1>
                                <Badge className={getStatusColor(video.status)}>
                                    {video.status_label}
                                </Badge>
                                {video.is_premium && (
                                    <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300">
                                        <Crown className="h-3 w-3 mr-1" />
                                        Premium
                                    </Badge>
                                )}
                            </div>
                            <p className="text-muted-foreground">
                                {video.subject}{video.topic ? ` - ${video.topic}` : ''} • {video.formatted_duration}
                            </p>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center space-x-2">
                        {video.video_url && (
                            <Button variant="outline" size="sm" asChild>
                                <a href={video.video_url} target="_blank" rel="noopener noreferrer">
                                    <ExternalLink className="mr-2 h-4 w-4" />
                                    Lihat Video
                                </a>
                            </Button>
                        )}
                        <Button asChild>
                            <Link href={`/admin/videos/${video.id}/edit`}>
                                <Edit className="mr-2 h-4 w-4" />
                                Edit Video
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Statistics Cards */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                    <StatCard
                        icon={Eye}
                        title="Total Views"
                        value={statistics.total_views}
                        color="bg-blue-500"
                    />
                    <StatCard
                        icon={ThumbsUp}
                        title="Total Likes"
                        value={statistics.total_likes}
                        color="bg-green-500"
                    />
                    <StatCard
                        icon={Users}
                        title="Total Watchers"
                        value={statistics.total_watchers}
                        color="bg-purple-500"
                    />
                    <StatCard
                        icon={TrendingUp}
                        title="Completion Rate"
                        value={`${statistics.completion_rate.toFixed(1)}%`}
                        color="bg-indigo-500"
                    />
                    <StatCard
                        icon={Clock}
                        title="Avg Watch Time"
                        value={formatDuration(Math.round(statistics.avg_watch_time))}
                        color="bg-orange-500"
                    />
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Video Preview */}
                        <Card className="p-6">
                            <div className="flex items-center space-x-3 mb-6">
                                <VideoIcon className="h-5 w-5 text-muted-foreground" />
                                <h3 className="text-lg font-medium">Preview Video</h3>
                            </div>

                            <div className="aspect-video bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden mb-4">
                                {video.thumbnail_url ? (
                                    <img
                                        src={video.thumbnail_url}
                                        alt={video.title}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center">
                                        <VideoIcon className="h-16 w-16 text-gray-400" />
                                    </div>
                                )}
                            </div>

                            {video.description && (
                                <div>
                                    <h4 className="font-medium mb-2">Deskripsi</h4>
                                    <p className="text-muted-foreground text-sm leading-relaxed">
                                        {video.description}
                                    </p>
                                </div>
                            )}
                        </Card>

                        {/* Tabs */}
                        <Card className="p-6">
                            <div className="flex space-x-4 mb-6 border-b">
                                <button
                                    onClick={() => setActiveTab('overview')}
                                    className={`pb-2 px-1 border-b-2 font-medium text-sm ${
                                        activeTab === 'overview'
                                            ? 'border-primary text-primary'
                                            : 'border-transparent text-muted-foreground hover:text-foreground'
                                    }`}
                                >
                                    Overview
                                </button>
                                <button
                                    onClick={() => setActiveTab('progress')}
                                    className={`pb-2 px-1 border-b-2 font-medium text-sm ${
                                        activeTab === 'progress'
                                            ? 'border-primary text-primary'
                                            : 'border-transparent text-muted-foreground hover:text-foreground'
                                    }`}
                                >
                                    User Progress ({video.progress.length})
                                </button>
                                <button
                                    onClick={() => setActiveTab('analytics')}
                                    className={`pb-2 px-1 border-b-2 font-medium text-sm ${
                                        activeTab === 'analytics'
                                            ? 'border-primary text-primary'
                                            : 'border-transparent text-muted-foreground hover:text-foreground'
                                    }`}
                                >
                                    Analytics
                                </button>
                            </div>

                            {/* Tab Content */}
                            {activeTab === 'overview' && (
                                <div className="space-y-6">
                                    <div className="grid gap-6 sm:grid-cols-2">
                                        <div className="space-y-4">
                                            <div>
                                                <span className="text-sm text-muted-foreground">Mata Pelajaran</span>
                                                <p className="font-medium">{video.subject}</p>
                                            </div>
                                            {video.topic && (
                                                <div>
                                                    <span className="text-sm text-muted-foreground">Topik</span>
                                                    <p className="font-medium">{video.topic}</p>
                                                </div>
                                            )}
                                            {video.grade_level && (
                                                <div>
                                                    <span className="text-sm text-muted-foreground">Tingkat Pendidikan</span>
                                                    <p className="font-medium">{video.grade_level}</p>
                                                </div>
                                            )}
                                            <div>
                                                <span className="text-sm text-muted-foreground">Durasi</span>
                                                <p className="font-medium">{video.formatted_duration}</p>
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            <div>
                                                <span className="text-sm text-muted-foreground">Status</span>
                                                <p className="font-medium">{video.status_label}</p>
                                            </div>
                                            <div>
                                                <span className="text-sm text-muted-foreground">Tipe</span>
                                                <p className="font-medium">{video.is_premium ? 'Premium' : 'Gratis'}</p>
                                            </div>
                                            <div>
                                                <span className="text-sm text-muted-foreground">Diupload oleh</span>
                                                <p className="font-medium">{video.uploader.name}</p>
                                            </div>
                                            {video.published_at && (
                                                <div>
                                                    <span className="text-sm text-muted-foreground">Dipublikasi</span>
                                                    <p className="font-medium">{formatDate(video.published_at)}</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'progress' && (
                                <div className="space-y-4">
                                    {video.progress.length === 0 ? (
                                        <div className="text-center py-8">
                                            <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                            <p className="text-muted-foreground">Belum ada user yang menonton video ini</p>
                                        </div>
                                    ) : (
                                        <div className="space-y-3">
                                            {video.progress.map((progress) => (
                                                <div key={progress.id} className="flex items-center space-x-4 p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                                                    <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                                                        <User className="h-5 w-5" />
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center justify-between mb-1">
                                                            <p className="font-medium truncate">{progress.user.name}</p>
                                                            <span className="text-sm text-muted-foreground">
                                                                {progress.completion_percentage.toFixed(1)}%
                                                            </span>
                                                        </div>
                                                        <div className="flex items-center space-x-4">
                                                            <Progress
                                                                value={progress.completion_percentage}
                                                                className="flex-1"
                                                            />
                                                            <span className="text-sm text-muted-foreground">
                                                                {formatDuration(progress.watched_duration_seconds)}
                                                            </span>
                                                        </div>
                                                        <p className="text-xs text-muted-foreground mt-1">
                                                            Terakhir ditonton: {formatDate(progress.last_watched_at)}
                                                        </p>
                                                    </div>
                                                    {progress.completed && (
                                                        <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">
                                                            Selesai
                                                        </Badge>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}

                            {activeTab === 'analytics' && (
                                <div className="space-y-6">
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <Card className="p-4">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <p className="text-sm text-muted-foreground">Engagement Rate</p>
                                                    <p className="text-2xl font-bold">
                                                        {statistics.total_views > 0
                                                            ? ((statistics.total_watchers / statistics.total_views) * 100).toFixed(1)
                                                            : 0
                                                        }%
                                                    </p>
                                                </div>
                                                <BarChart3 className="h-8 w-8 text-muted-foreground" />
                                            </div>
                                        </Card>

                                        <Card className="p-4">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <p className="text-sm text-muted-foreground">Like Rate</p>
                                                    <p className="text-2xl font-bold">
                                                        {statistics.total_views > 0
                                                            ? ((statistics.total_likes / statistics.total_views) * 100).toFixed(1)
                                                            : 0
                                                        }%
                                                    </p>
                                                </div>
                                                <ThumbsUp className="h-8 w-8 text-muted-foreground" />
                                            </div>
                                        </Card>
                                    </div>

                                    <div>
                                        <h4 className="font-medium mb-3">Statistik Pemutaran</h4>
                                        <div className="space-y-3">
                                            <div className="flex justify-between items-center">
                                                <span className="text-sm text-muted-foreground">Total Views</span>
                                                <span className="font-medium">{statistics.total_views.toLocaleString()}</span>
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <span className="text-sm text-muted-foreground">Unique Watchers</span>
                                                <span className="font-medium">{statistics.total_watchers.toLocaleString()}</span>
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <span className="text-sm text-muted-foreground">Completion Rate</span>
                                                <span className="font-medium">{statistics.completion_rate.toFixed(1)}%</span>
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <span className="text-sm text-muted-foreground">Average Watch Time</span>
                                                <span className="font-medium">{formatDuration(Math.round(statistics.avg_watch_time))}</span>
                                            </div>
                                            {video.duration_seconds && (
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm text-muted-foreground">Watch Time Percentage</span>
                                                    <span className="font-medium">
                                                        {((statistics.avg_watch_time / video.duration_seconds) * 100).toFixed(1)}%
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Quick Stats */}
                        <Card className="p-6">
                            <h3 className="font-medium mb-4">Statistik Video</h3>
                            <div className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-muted-foreground">Views</span>
                                    <span className="font-medium">{video.view_count.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-muted-foreground">Likes</span>
                                    <span className="font-medium">{video.like_count.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-muted-foreground">Watchers</span>
                                    <span className="font-medium">{statistics.total_watchers}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-muted-foreground">Status</span>
                                    <Badge className={getStatusColor(video.status)}>
                                        {video.status_label}
                                    </Badge>
                                </div>
                            </div>
                        </Card>

                        {/* Timestamps */}
                        <Card className="p-6">
                            <div className="flex items-center space-x-3 mb-4">
                                <Calendar className="h-5 w-5 text-muted-foreground" />
                                <h3 className="font-medium">Timeline</h3>
                            </div>
                            <div className="space-y-3 text-sm">
                                <div>
                                    <span className="text-muted-foreground">Dibuat:</span>
                                    <p className="font-medium">{formatDate(video.created_at)}</p>
                                </div>
                                <div>
                                    <span className="text-muted-foreground">Terakhir diupdate:</span>
                                    <p className="font-medium">{formatDate(video.updated_at)}</p>
                                </div>
                                {video.published_at && (
                                    <div>
                                        <span className="text-muted-foreground">Dipublikasi:</span>
                                        <p className="font-medium">{formatDate(video.published_at)}</p>
                                    </div>
                                )}
                            </div>
                        </Card>

                        {/* Actions */}
                        <Card className="p-6">
                            <h3 className="font-medium mb-4">Aksi</h3>
                            <div className="space-y-2">
                                <Button className="w-full" asChild>
                                    <Link href={`/admin/videos/${video.id}/edit`}>
                                        <Edit className="mr-2 h-4 w-4" />
                                        Edit Video
                                    </Link>
                                </Button>
                                {video.video_url && (
                                    <Button variant="outline" className="w-full" asChild>
                                        <a href={video.video_url} target="_blank" rel="noopener noreferrer">
                                            <ExternalLink className="mr-2 h-4 w-4" />
                                            Buka Video
                                        </a>
                                    </Button>
                                )}
                                <Button variant="outline" className="w-full" asChild>
                                    <Link href="/admin/videos/create">
                                        Buat Video Serupa
                                    </Link>
                                </Button>
                            </div>
                        </Card>

                        {/* Premium Badge */}
                        {video.is_premium && (
                            <Card className="p-6 border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950">
                                <h3 className="font-medium mb-3 text-yellow-800 dark:text-yellow-200">
                                    <Crown className="h-4 w-4 inline mr-2" />
                                    Video Premium
                                </h3>
                                <div className="space-y-2 text-sm text-yellow-700 dark:text-yellow-300">
                                    <p>Video ini hanya dapat diakses oleh user dengan akun premium.</p>
                                    <p>Pastikan konten memberikan nilai tambah yang sesuai dengan status premium.</p>
                                </div>
                            </Card>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
