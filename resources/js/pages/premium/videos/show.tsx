import { Head, Link, router } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';
import {
    ArrowLeft,
    Play,
    Pause,
    RotateCcw,
    SkipBack,
    SkipForward,
    Volume2,
    VolumeX,
    Maximize,
    Clock,
    Eye,
    ThumbsUp,
    Star,
    User,
    BookOpen,
    TrendingUp,
    Target,
    Trophy,
    BarChart3,
    ChevronRight,
    Share2,
    Download,
    Bookmark,
    Heart,
    MessageSquare,
    CheckCircle,
    PlayCircle,
    VideoIcon,
    Calendar
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';

// YouTube API Types
declare global {
    interface Window {
        YT: any;
        onYouTubeIframeAPIReady: () => void;
    }
}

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
        watched_duration_seconds: number;
        last_watched_at: string;
    };
}

interface RelatedVideo {
    id: number;
    title: string;
    description: string;
    subject: string;
    topic: string;
    duration_seconds: number;
    view_count: number;
    like_count: number;
    is_premium: boolean;
    formatted_duration: string;
    youtube_thumbnail_url?: string;
    user_progress?: {
        progress_percentage: number;
        completed: boolean;
    };
}

interface Analytics {
    view_rank: number;
    total_published: number;
    subject_rank: number;
    subject_total: number;
    popularity_score: number;
    view_percentile: number;
    engagement_rate: number;
}

interface Props {
    video: Video;
    relatedVideos: RelatedVideo[];
    analytics: Analytics;
}

export default function PremiumVideoShow({ video, relatedVideos, analytics }: Props) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(video.user_progress?.watched_duration_seconds || 0);
    const [volume, setVolume] = useState(100);
    const [isMuted, setIsMuted] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [showControls, setShowControls] = useState(true);
    const [isYouTubeReady, setIsYouTubeReady] = useState(false);
    
    const youtubePlayerRef = useRef<any>(null);
    const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);

    // Progress tracking
    const progressPercentage = (currentTime / video.duration_seconds) * 100;

    // Load YouTube API
    useEffect(() => {
        if (video.youtube_video_id && !window.YT) {
            const tag = document.createElement('script');
            tag.src = 'https://www.youtube.com/iframe_api';
            const firstScriptTag = document.getElementsByTagName('script')[0];
            firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);

            window.onYouTubeIframeAPIReady = () => {
                setIsYouTubeReady(true);
            };
        } else if (window.YT && video.youtube_video_id) {
            setIsYouTubeReady(true);
        }
    }, [video.youtube_video_id]);

    // Initialize YouTube Player
    useEffect(() => {
        if (isYouTubeReady && video.youtube_video_id && !youtubePlayerRef.current) {
            youtubePlayerRef.current = new window.YT.Player('youtube-player', {
                height: '100%',
                width: '100%',
                videoId: video.youtube_video_id,
                playerVars: {
                    autoplay: 0,
                    controls: 1,
                    rel: 0,
                    showinfo: 0,
                    modestbranding: 1,
                    start: Math.floor(currentTime)
                },
                events: {
                    onReady: (event: any) => {
                        // Set initial time if user has progress
                        if (currentTime > 0) {
                            event.target.seekTo(currentTime);
                        }
                    },
                    onStateChange: (event: any) => {
                        if (event.data === window.YT.PlayerState.PLAYING) {
                            setIsPlaying(true);
                            startProgressTracking();
                        } else if (event.data === window.YT.PlayerState.PAUSED) {
                            setIsPlaying(false);
                            stopProgressTracking();
                        } else if (event.data === window.YT.PlayerState.ENDED) {
                            setIsPlaying(false);
                            stopProgressTracking();
                            // Mark as completed
                            updateProgress(video.duration_seconds);
                        }
                    }
                }
            });
        }

        return () => {
            stopProgressTracking();
        };
    }, [isYouTubeReady, video.youtube_video_id]);

    const startProgressTracking = () => {
        stopProgressTracking(); // Clear any existing interval
        
        progressIntervalRef.current = setInterval(() => {
            if (youtubePlayerRef.current && youtubePlayerRef.current.getCurrentTime) {
                const current = youtubePlayerRef.current.getCurrentTime();
                setCurrentTime(current);
                
                // Update progress every 30 seconds
                if (Math.floor(current) % 30 === 0) {
                    updateProgress(current);
                }
            }
        }, 1000);
    };

    const stopProgressTracking = () => {
        if (progressIntervalRef.current) {
            clearInterval(progressIntervalRef.current);
            progressIntervalRef.current = null;
        }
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

    const getPercentileColor = (percentile: number) => {
        if (percentile >= 90) return 'text-green-600';
        if (percentile >= 70) return 'text-blue-600';
        if (percentile >= 50) return 'text-yellow-600';
        return 'text-red-600';
    };

    const formatTime = (seconds: number) => {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = Math.floor(seconds % 60);
        
        if (hours > 0) {
            return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        }
        return `${minutes}:${secs.toString().padStart(2, '0')}`;
    };

    const updateProgress = async (newTime: number) => {
        if (video.user_progress) {
            try {
                const response = await fetch((window as any).route('premium.videos.updateProgress', video.id), {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                        'Accept': 'application/json',
                    },
                    body: JSON.stringify({
                        watched_duration_seconds: Math.floor(newTime),
                        completed: newTime >= video.duration_seconds * 0.9
                    }),
                });

                if (response.ok) {
                    const data = await response.json();
                    // Optionally update UI with progress data
                    console.log('Progress updated:', data.progress);
                } else {
                    console.error('Failed to update progress');
                }
            } catch (error) {
                console.error('Error updating progress:', error);
            }
        }
    };

    const handlePlayPause = () => {
        setIsPlaying(!isPlaying);
    };

    const handleSeek = (value: number[]) => {
        const newTime = (value[0] / 100) * video.duration_seconds;
        setCurrentTime(newTime);
        updateProgress(newTime);
    };

    const handleVolumeChange = (value: number[]) => {
        setVolume(value[0]);
        setIsMuted(value[0] === 0);
    };

    const toggleMute = () => {
        setIsMuted(!isMuted);
    };

    const skipForward = () => {
        const newTime = Math.min(currentTime + 10, video.duration_seconds);
        setCurrentTime(newTime);
        updateProgress(newTime);
    };

    const skipBackward = () => {
        const newTime = Math.max(currentTime - 10, 0);
        setCurrentTime(newTime);
        updateProgress(newTime);
    };

    const RelatedVideoCard = ({ relatedVideo }: { relatedVideo: RelatedVideo }) => {
        const thumbnail = relatedVideo.youtube_thumbnail_url || '/logo.png';
        
        return (
            <Card className="group hover:shadow-md transition-all duration-300">
                <CardContent className="p-4">
                    <div className="flex items-start space-x-3">
                        <div className="relative w-20 h-12 rounded-lg overflow-hidden flex-shrink-0">
                            <img 
                                src={thumbnail} 
                                alt={relatedVideo.title}
                                className="w-full h-full object-cover border"
                            />
                            <div className="absolute inset-0 bg-black bg-opacity-30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                                <PlayCircle className="w-6 h-6 text-white" />
                            </div>
                            <Badge className="absolute bottom-0 right-0 bg-black bg-opacity-80 text-white border-0 text-xs">
                                {relatedVideo.formatted_duration}
                            </Badge>
                            {relatedVideo.user_progress && relatedVideo.user_progress.progress_percentage > 0 && (
                                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-200">
                                    <div 
                                        className="h-full bg-emerald-500"
                                        style={{ width: `${relatedVideo.user_progress.progress_percentage}%` }}
                                    />
                                </div>
                            )}
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-1">
                                <Badge 
                                    variant="outline" 
                                    className={`text-xs ${getPremiumBadgeColor(relatedVideo.is_premium)}`}
                                >
                                    {relatedVideo.is_premium ? 'Premium' : 'Free'}
                                </Badge>
                                {relatedVideo.user_progress?.completed && (
                                    <Badge className="bg-green-100 text-green-800 border-green-200 text-xs">
                                        <CheckCircle className="w-2 h-2 mr-1" />
                                        Selesai
                                    </Badge>
                                )}
                            </div>
                            <h4 className="font-medium text-gray-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors line-clamp-2 mb-1 text-sm">
                                {relatedVideo.title}
                            </h4>
                            <div className="flex items-center justify-between text-xs text-gray-500">
                                <span>{relatedVideo.view_count.toLocaleString()} views</span>
                                <span>{relatedVideo.like_count.toLocaleString()} likes</span>
                            </div>
                            {relatedVideo.user_progress && relatedVideo.user_progress.progress_percentage > 0 && (
                                <div className="mt-1">
                                    <div className="text-xs text-gray-500">
                                        Progress: {relatedVideo.user_progress.progress_percentage}%
                                    </div>
                                </div>
                            )}
                        </div>
                        <Link 
                            href={(window as any).route('premium.videos.show', relatedVideo.id)}
                            className="text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300"
                        >
                            <ChevronRight className="w-4 h-4" />
                        </Link>
                    </div>
                </CardContent>
            </Card>
        );
    };

    return (
        <AppLayout>
            <Head title={`${video.title} - Video Premium - TOONLINE`} />

            <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-emerald-900">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {/* Back Button */}
                    <div className="mb-6">
                        <Button variant="outline" asChild>
                            <Link href={(window as any).route('premium.videos.index')}>
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Kembali ke Video
                            </Link>
                        </Button>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Main Video Player */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* Video Player */}
                            <Card>
                                <CardContent className="p-0">
                                    <div className="relative aspect-video rounded-lg overflow-hidden bg-black">
                                        {/* YouTube Video Player */}
                                        {video.youtube_video_id ? (
                                            <div id="youtube-player" className="w-full h-full"></div>
                                        ) : video.video_url ? (
                                            <video
                                                src={video.video_url}
                                                controls
                                                className="w-full h-full"
                                                onTimeUpdate={(e) => {
                                                    const target = e.target as HTMLVideoElement;
                                                    setCurrentTime(target.currentTime);
                                                }}
                                                onPlay={() => setIsPlaying(true)}
                                                onPause={() => setIsPlaying(false)}
                                            />
                                        ) : (
                                            <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                                                <div className="text-center">
                                                    <VideoIcon className="w-24 h-24 text-gray-400 mx-auto mb-4" />
                                                    <p className="text-gray-400">Video tidak tersedia</p>
                                                </div>
                                            </div>
                                        )}

                                        {/* Video Controls */}
                                        {showControls && !video.youtube_video_id && (
                                            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/50 to-transparent p-4">
                                                {/* Progress Bar */}
                                                <div className="mb-4">
                                                    <input
                                                        type="range"
                                                        value={progressPercentage}
                                                        onChange={(e) => handleSeek([parseFloat(e.target.value)])}
                                                        min={0}
                                                        max={100}
                                                        step={0.1}
                                                        className="w-full h-2 bg-gray-300 rounded-lg appearance-none cursor-pointer slider"
                                                    />
                                                </div>

                                                {/* Control Buttons */}
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center space-x-4">
                                                        <Button 
                                                            variant="ghost" 
                                                            size="sm"
                                                            onClick={handlePlayPause}
                                                            className="text-white hover:bg-white/20"
                                                        >
                                                            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                                                        </Button>
                                                        
                                                        <Button 
                                                            variant="ghost" 
                                                            size="sm"
                                                            onClick={skipBackward}
                                                            className="text-white hover:bg-white/20"
                                                        >
                                                            <SkipBack className="w-4 h-4" />
                                                        </Button>
                                                        
                                                        <Button 
                                                            variant="ghost" 
                                                            size="sm"
                                                            onClick={skipForward}
                                                            className="text-white hover:bg-white/20"
                                                        >
                                                            <SkipForward className="w-4 h-4" />
                                                        </Button>

                                                        <div className="flex items-center space-x-2">
                                                            <Button 
                                                                variant="ghost" 
                                                                size="sm"
                                                                onClick={toggleMute}
                                                                className="text-white hover:bg-white/20"
                                                            >
                                                                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                                                            </Button>
                                                            <input
                                                                type="range"
                                                                value={isMuted ? 0 : volume}
                                                                onChange={(e) => handleVolumeChange([parseInt(e.target.value)])}
                                                                min={0}
                                                                max={100}
                                                                step={1}
                                                                className="w-16 h-1 bg-gray-300 rounded-lg appearance-none cursor-pointer"
                                                            />
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center space-x-4">
                                                        <span className="text-white text-sm">
                                                            {formatTime(currentTime)} / {video.formatted_duration}
                                                        </span>
                                                        
                                                        <Button 
                                                            variant="ghost" 
                                                            size="sm"
                                                            onClick={() => setIsFullscreen(!isFullscreen)}
                                                            className="text-white hover:bg-white/20"
                                                        >
                                                            <Maximize className="w-4 h-4" />
                                                        </Button>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {/* Premium Badge */}
                                        <Badge className={`absolute top-4 left-4 ${getPremiumBadgeColor(video.is_premium)}`}>
                                            {video.is_premium ? (
                                                <>
                                                    <Star className="w-3 h-3 mr-1" />
                                                    Premium
                                                </>
                                            ) : (
                                                'Free'
                                            )}
                                        </Badge>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Video Info */}
                            <Card>
                                <CardContent className="p-6">
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="flex-1">
                                            <div className="flex items-center space-x-3 mb-3">
                                                <span className="text-2xl">{getSubjectIcon(video.subject)}</span>
                                                <Badge variant="outline" className="text-emerald-600 border-emerald-200">
                                                    {video.subject}
                                                </Badge>
                                                <Badge variant="outline" className="text-blue-600 border-blue-200">
                                                    {video.grade_level}
                                                </Badge>
                                                {video.user_progress?.completed && (
                                                    <Badge className="bg-green-100 text-green-800 border-green-200">
                                                        <CheckCircle className="w-3 h-3 mr-1" />
                                                        Selesai
                                                    </Badge>
                                                )}
                                            </div>
                                            
                                            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white mb-3">
                                                {video.title}
                                            </h1>
                                            
                                            <div className="flex flex-wrap items-center gap-6 text-gray-600 dark:text-gray-400 mb-4">
                                                <span className="flex items-center">
                                                    <Eye className="w-4 h-4 mr-2 text-emerald-500" />
                                                    {video.view_count.toLocaleString()} views
                                                </span>
                                                <span className="flex items-center">
                                                    <ThumbsUp className="w-4 h-4 mr-2 text-emerald-500" />
                                                    {video.like_count.toLocaleString()} likes
                                                </span>
                                                <span className="flex items-center">
                                                    <Clock className="w-4 h-4 mr-2 text-emerald-500" />
                                                    {video.formatted_duration}
                                                </span>
                                                {video.uploader && (
                                                    <span className="flex items-center">
                                                        <User className="w-4 h-4 mr-2 text-emerald-500" />
                                                        {video.uploader.name}
                                                    </span>
                                                )}
                                            </div>

                                            {video.topic && (
                                                <p className="text-sm text-emerald-600 dark:text-emerald-400 mb-4 font-medium">
                                                    📋 Topik: {video.topic}
                                                </p>
                                            )}
                                            
                                            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                                                {video.description}
                                            </p>
                                        </div>
                                        
                                        <div className="flex flex-col space-y-2 ml-6">
                                            <Button variant="outline" size="sm">
                                                <Heart className="w-4 h-4 mr-2" />
                                                Like
                                            </Button>
                                            <Button variant="outline" size="sm">
                                                <Bookmark className="w-4 h-4 mr-2" />
                                                Save
                                            </Button>
                                            <Button variant="outline" size="sm">
                                                <Share2 className="w-4 h-4 mr-2" />
                                                Share
                                            </Button>
                                        </div>
                                    </div>

                                    {/* Progress Tracking */}
                                    {video.user_progress && (
                                        <div className="mt-6 p-4 bg-emerald-50 dark:bg-emerald-900/30 rounded-lg">
                                            <div className="flex items-center justify-between mb-2">
                                                <span className="font-medium text-gray-900 dark:text-white">
                                                    Progress Pembelajaran
                                                </span>
                                                <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                                                    {video.user_progress.progress_percentage.toFixed(1)}%
                                                </span>
                                            </div>
                                            <Progress value={video.user_progress.progress_percentage} className="w-full h-3 mb-2" />
                                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                                Terakhir ditonton {video.user_progress.last_watched_at}
                                            </p>
                                        </div>
                                    )}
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
                                                    Persentil Popularitas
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
                                                Lebih populer dari {analytics.view_percentile}% video lainnya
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
                                                            Dari {analytics.total_published} video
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
                                                            #{analytics.subject_rank} di {video.subject}
                                                        </p>
                                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                                            Dari {analytics.subject_total} video subjek
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="bg-purple-50 dark:bg-purple-900/30 rounded-lg p-4">
                                                <div className="flex items-center space-x-3">
                                                    <div className="bg-purple-100 dark:bg-purple-800 rounded-full p-2">
                                                        <Star className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-gray-900 dark:text-white">
                                                            Score: {analytics.popularity_score}
                                                        </p>
                                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                                            Engagement: {analytics.engagement_rate}%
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
                            {/* Related Videos */}
                            {relatedVideos.length > 0 && (
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-lg">Video Terkait</CardTitle>
                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                            Video serupa yang mungkin Anda suka
                                        </p>
                                    </CardHeader>
                                    <CardContent className="space-y-3">
                                        {relatedVideos.map((relatedVideo) => (
                                            <RelatedVideoCard key={relatedVideo.id} relatedVideo={relatedVideo} />
                                        ))}
                                    </CardContent>
                                </Card>
                            )}

                            {/* Quick Stats */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">Statistik Video</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600 dark:text-gray-400">Status</span>
                                        <Badge 
                                            variant="outline" 
                                            className={video.status_color === 'green' ? 
                                                'text-green-600 border-green-200' : 
                                                'text-red-600 border-red-200'
                                            }
                                        >
                                            {video.status_label}
                                        </Badge>
                                    </div>
                                    <Separator />
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600 dark:text-gray-400">Total Views</span>
                                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                                            {video.view_count.toLocaleString()}
                                        </span>
                                    </div>
                                    <Separator />
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600 dark:text-gray-400">Total Likes</span>
                                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                                            {video.like_count.toLocaleString()}
                                        </span>
                                    </div>
                                    <Separator />
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600 dark:text-gray-400">Durasi</span>
                                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                                            {video.formatted_duration}
                                        </span>
                                    </div>
                                    <Separator />
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600 dark:text-gray-400">Publish Date</span>
                                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                                            {new Date(video.published_at).toLocaleDateString('id-ID')}
                                        </span>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Action Buttons */}
                            <Card>
                                <CardContent className="p-4">
                                    <div className="space-y-3">
                                        <Button className="w-full">
                                            <Heart className="w-4 h-4 mr-2" />
                                            Like Video
                                        </Button>
                                        <Button variant="outline" className="w-full">
                                            <Bookmark className="w-4 h-4 mr-2" />
                                            Simpan ke Playlist
                                        </Button>
                                        <Button variant="outline" className="w-full">
                                            <Share2 className="w-4 h-4 mr-2" />
                                            Share Video
                                        </Button>
                                        <Button variant="outline" className="w-full" asChild>
                                            <Link href={(window as any).route('premium.videos.index')}>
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