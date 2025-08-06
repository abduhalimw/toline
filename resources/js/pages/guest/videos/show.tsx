import { Head, Link, router } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';
import {
    ArrowLeft,
    Play,
    Pause,
    Volume2,
    VolumeX,
    Maximize,
    Clock,
    Eye,
    ThumbsUp,
    Star,
    User,
    ChevronRight,
    Share2,
    Crown,
    Lock,
    Zap,
    CheckCircle,
    PlayCircle,
    VideoIcon,
    Gift,
    AlertTriangle,
    ExternalLink
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';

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
    guest_access: {
        can_watch_full: boolean;
        preview_duration: number;
        requires_upgrade: boolean;
        access_type: string;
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
    guest_preview: {
        can_watch_full: boolean;
        requires_upgrade: boolean;
    };
}

interface BasicStats {
    view_count: number;
    like_count: number;
    duration_formatted: string;
    published_date: string;
    subject_videos_count: number;
}

interface GuestNotice {
    message: string;
    access_info: string;
    premium_features_locked: string[];
    upgrade_benefits: string[];
}

interface Props {
    video: Video;
    relatedVideos: RelatedVideo[];
    basicStats: BasicStats;
    guestNotice: GuestNotice;
}

export default function GuestVideoShow({ video, relatedVideos, basicStats, guestNotice }: Props) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [volume, setVolume] = useState(100);
    const [isMuted, setIsMuted] = useState(false);
    const [showControls, setShowControls] = useState(true);
    const [isYouTubeReady, setIsYouTubeReady] = useState(false);
    const [previewEnded, setPreviewEnded] = useState(false);

    const youtubePlayerRef = useRef<any>(null);
    const previewTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    // For premium videos, limit preview to the allowed duration
    const maxWatchTime = video.guest_access.preview_duration;
    const isPreviewLimited = video.guest_access.requires_upgrade;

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
                    controls: isPreviewLimited ? 0 : 1, // Disable controls for premium videos
                    rel: 0,
                    showinfo: 0,
                    modestbranding: 1,
                    disablekb: isPreviewLimited ? 1 : 0, // Disable keyboard controls for premium
                    fs: isPreviewLimited ? 0 : 1, // Disable fullscreen for premium
                },
                events: {
                    onReady: (event: any) => {
                        // For premium videos, immediately pause and show upgrade notice
                        if (isPreviewLimited) {
                            event.target.pauseVideo();
                            setPreviewEnded(true);
                        }
                    },
                    onStateChange: (event: any) => {
                        // For premium videos, prevent any playback
                        if (isPreviewLimited) {
                            if (event.data === window.YT.PlayerState.PLAYING) {
                                // Immediately pause if user somehow starts playing
                                event.target.pauseVideo();
                                setPreviewEnded(true);
                                setIsPlaying(false);
                            }
                            return;
                        }

                        // Normal behavior for free videos
                        if (event.data === window.YT.PlayerState.PLAYING) {
                            setIsPlaying(true);
                        } else if (event.data === window.YT.PlayerState.PAUSED) {
                            setIsPlaying(false);
                        } else if (event.data === window.YT.PlayerState.ENDED) {
                            setIsPlaying(false);
                        }
                    }
                }
            });
        }

        return () => {
            stopPreviewTimer();
        };
    }, [isYouTubeReady, video.youtube_video_id, isPreviewLimited]);

    const startPreviewTimer = () => {
        stopPreviewTimer(); // Clear any existing timer

        if (isPreviewLimited) {
            previewTimeoutRef.current = setTimeout(() => {
                if (youtubePlayerRef.current && youtubePlayerRef.current.pauseVideo) {
                    youtubePlayerRef.current.pauseVideo();
                    setPreviewEnded(true);
                    setIsPlaying(false);
                }
            }, maxWatchTime * 1000); // Convert to milliseconds
        }
    };

    const stopPreviewTimer = () => {
        if (previewTimeoutRef.current) {
            clearTimeout(previewTimeoutRef.current);
            previewTimeoutRef.current = null;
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
            ? 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-600'
            : 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-600';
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
                                {relatedVideo.guest_preview.requires_upgrade ? (
                                    <Lock className="w-4 h-4 text-white" />
                                ) : (
                                    <PlayCircle className="w-6 h-6 text-white" />
                                )}
                            </div>
                            <Badge className="absolute bottom-0 right-0 bg-black bg-opacity-80 text-white border-0 text-xs">
                                {relatedVideo.formatted_duration}
                            </Badge>
                            {relatedVideo.guest_preview.requires_upgrade && (
                                <Crown className="absolute top-0 left-0 w-3 h-3 text-yellow-400 m-1" />
                            )}
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-1">
                                <Badge
                                    variant="outline"
                                    className={`text-xs ${getPremiumBadgeColor(relatedVideo.is_premium)}`}
                                >
                                    {relatedVideo.is_premium ? 'Premium' : 'Gratis'}
                                </Badge>
                            </div>
                            <h4 className="font-medium text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2 mb-1 text-sm">
                                {relatedVideo.title}
                            </h4>
                            <div className="flex items-center justify-between text-xs text-gray-500">
                                <span>{relatedVideo.view_count.toLocaleString()} views</span>
                                <span>{relatedVideo.like_count.toLocaleString()} likes</span>
                            </div>
                        </div>
                        <Link
                            href={route('guest.videos.show', relatedVideo.id)}
                            className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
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
            <Head title={`${video.title} - Video Pembelajaran - TOONLINE`} />

            <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-blue-900">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {/* Back Button */}
                    <div className="mb-6">
                        <Button variant="outline" asChild>
                            <Link href={route('guest.videos.index')}>
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Kembali ke Video
                            </Link>
                        </Button>
                    </div>

                    {/* Guest Access Notice */}
                    <Alert className="mb-6 border-blue-200 bg-blue-50 dark:bg-blue-900/30 dark:border-blue-600">
                        <AlertTriangle className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                        <AlertDescription className="text-blue-800 dark:text-blue-300">
                            <strong>{guestNotice.message}</strong> - {guestNotice.access_info}
                        </AlertDescription>
                    </Alert>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Main Video Player */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* Video Player */}
                            <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm">
                                <CardContent className="p-0">
                                    <div className="relative aspect-video rounded-lg overflow-hidden bg-black">
                                        {/* YouTube Video Player */}
                                        {video.youtube_video_id ? (
                                            <>
                                                <div id="youtube-player" className="w-full h-full"></div>
                                                {/* Overlay for premium videos to prevent interaction */}
                                                {isPreviewLimited && (
                                                    <div className="absolute inset-0 bg-transparent z-10 cursor-not-allowed"></div>
                                                )}
                                            </>
                                        ) : video.video_url ? (
                                            isPreviewLimited ? (
                                                // For premium videos, show locked state instead of video
                                                <div className="w-full h-full bg-gray-900 flex items-center justify-center">
                                                    <div className="text-center text-white">
                                                        <Lock className="w-24 h-24 mx-auto mb-4 text-yellow-400" />
                                                        <h3 className="text-xl font-bold mb-2">Video Premium Terkunci</h3>
                                                        <p className="text-gray-300 mb-4">Upgrade ke Premium untuk menonton video ini</p>
                                                        <Button asChild className="bg-blue-600 hover:bg-blue-700">
                                                            <Link href="/premium">
                                                                <Crown className="w-4 h-4 mr-2" />
                                                                Upgrade Premium
                                                            </Link>
                                                        </Button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <video
                                                    src={video.video_url}
                                                    controls
                                                    className="w-full h-full"
                                                    onPlay={() => setIsPlaying(true)}
                                                    onPause={() => setIsPlaying(false)}
                                                />
                                            )
                                        ) : (
                                            <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                                                <div className="text-center">
                                                    <VideoIcon className="w-24 h-24 text-gray-400 mx-auto mb-4" />
                                                    <p className="text-gray-400">Video tidak tersedia</p>
                                                </div>
                                            </div>
                                        )}

                                        {/* Premium Badge */}
                                        <Badge className={`absolute top-4 left-4 ${getPremiumBadgeColor(video.is_premium)}`}>
                                            {video.is_premium ? (
                                                <>
                                                    <Crown className="w-3 h-3 mr-1" />
                                                    Premium
                                                </>
                                            ) : (
                                                <>
                                                    <Gift className="w-3 h-3 mr-1" />
                                                    Gratis
                                                </>
                                            )}
                                        </Badge>

                                        {/* Premium Lock Indicator */}
                                        {isPreviewLimited && (
                                            <Badge className="absolute top-4 right-4 bg-red-500 text-white border-0">
                                                <Lock className="w-3 h-3 mr-1" />
                                                Video Terkunci
                                            </Badge>
                                        )}

                                        {/* Premium Video Locked Overlay */}
                                        {isPreviewLimited && previewEnded && (
                                            <div className="absolute inset-0 bg-black bg-opacity-90 flex items-center justify-center z-20">
                                                <div className="text-center text-white p-8 max-w-md">
                                                    <Lock className="w-16 h-16 mx-auto mb-4 text-yellow-400" />
                                                    <h3 className="text-xl font-bold mb-2">Video Premium Terkunci</h3>
                                                    <p className="mb-4 text-gray-300">
                                                        Video ini hanya tersedia untuk pengguna Premium.
                                                        Upgrade sekarang untuk akses unlimited!
                                                    </p>
                                                    <div className="space-y-3">
                                                        <Button asChild className="w-full bg-blue-600 hover:bg-blue-700">
                                                            <Link href="/premium">
                                                                <Crown className="w-4 h-4 mr-2" />
                                                                Upgrade Premium
                                                            </Link>
                                                        </Button>
                                                        <Button variant="outline" asChild className="w-full text-gray-900">
                                                            <Link href={route('guest.videos.index')}>
                                                                <ArrowLeft className="w-4 h-4 mr-2" />
                                                                Kembali ke Daftar
                                                            </Link>
                                                        </Button>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Video Info */}
                            <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm">
                                <CardContent className="p-6">
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="flex-1">
                                            <div className="flex items-center space-x-3 mb-3">
                                                <span className="text-2xl">{getSubjectIcon(video.subject)}</span>
                                                <Badge variant="outline" className="text-blue-600 border-blue-200 dark:text-blue-400 dark:border-blue-600">
                                                    {video.subject}
                                                </Badge>
                                                <Badge variant="outline" className="text-indigo-600 border-indigo-200 dark:text-indigo-400 dark:border-indigo-600">
                                                    {video.grade_level}
                                                </Badge>
                                            </div>

                                            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white mb-3">
                                                {video.title}
                                            </h1>

                                            <div className="flex flex-wrap items-center gap-6 text-gray-600 dark:text-gray-400 mb-4">
                                                <span className="flex items-center">
                                                    <Eye className="w-4 h-4 mr-2 text-blue-500" />
                                                    {video.view_count.toLocaleString()} views
                                                </span>
                                                <span className="flex items-center">
                                                    <ThumbsUp className="w-4 h-4 mr-2 text-blue-500" />
                                                    {video.like_count.toLocaleString()} likes
                                                </span>
                                                <span className="flex items-center">
                                                    <Clock className="w-4 h-4 mr-2 text-blue-500" />
                                                    {isPreviewLimited ? (
                                                        <span className="text-red-600 dark:text-red-400 font-medium">
                                                            🔒 Terkunci - {video.formatted_duration}
                                                        </span>
                                                    ) : (
                                                        video.formatted_duration
                                                    )}
                                                </span>
                                                {video.uploader && (
                                                    <span className="flex items-center">
                                                        <User className="w-4 h-4 mr-2 text-blue-500" />
                                                        {video.uploader.name}
                                                    </span>
                                                )}
                                            </div>

                                            {video.topic && (
                                                <p className="text-sm text-blue-600 dark:text-blue-400 mb-4 font-medium">
                                                    📋 Topik: {video.topic}
                                                </p>
                                            )}

                                            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                                                {video.description}
                                            </p>
                                        </div>

                                        <div className="flex flex-col space-y-2 ml-6">
                                            <Button variant="outline" size="sm">
                                                <Share2 className="w-4 h-4 mr-2" />
                                                Share
                                            </Button>
                                            <Button variant="outline" size="sm" asChild>
                                                <Link href="/premium">
                                                    <Crown className="w-4 h-4 mr-2" />
                                                    Upgrade
                                                </Link>
                                            </Button>
                                        </div>
                                    </div>

                                    {/* Guest Limitations Notice */}
                                    {isPreviewLimited && (
                                        <div className="mt-6 p-4 bg-red-50 dark:bg-red-900/30 rounded-lg border border-red-200 dark:border-red-600">
                                            <div className="flex items-start space-x-3">
                                                <Lock className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5" />
                                                <div>
                                                    <h4 className="font-medium text-red-800 dark:text-red-300 mb-2">
                                                        🚫 Video Premium Terkunci
                                                    </h4>
                                                    <p className="text-sm text-red-700 dark:text-red-400 mb-3">
                                                        Video ini hanya tersedia untuk pengguna Premium.
                                                        Sebagai pengguna Guest, Anda tidak dapat memutar video premium.
                                                        Upgrade ke Premium untuk akses penuh ke semua video.
                                                    </p>
                                                    <div className="flex items-center space-x-2">
                                                        <Button size="sm" asChild>
                                                            <Link href="/premium">
                                                                <Crown className="w-4 h-4 mr-2" />
                                                                Upgrade Premium
                                                            </Link>
                                                        </Button>
                                                        <Button size="sm" variant="outline" asChild>
                                                            <Link href="/premium" target="_blank">
                                                                <ExternalLink className="w-4 h-4 mr-2" />
                                                                Lihat Paket
                                                            </Link>
                                                        </Button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>

                            {/* Premium Features Locked */}
                            <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm">
                                <CardHeader>
                                    <CardTitle className="flex items-center">
                                        <Lock className="w-5 h-5 mr-2 text-yellow-500" />
                                        Fitur Premium Terkunci
                                        <Badge className="ml-2 bg-yellow-100 text-yellow-800 border-yellow-200">
                                            <Crown className="w-3 h-3 mr-1" />
                                            Premium Only
                                        </Badge>
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {guestNotice.premium_features_locked.map((feature, index) => (
                                                <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg opacity-60">
                                                    <Lock className="w-4 h-4 text-gray-400" />
                                                    <span className="text-sm text-gray-600 dark:text-gray-400">{feature}</span>
                                                </div>
                                            ))}
                                        </div>

                                        <Separator />

                                        <div>
                                            <h4 className="font-medium text-gray-900 dark:text-white mb-3">
                                                Dapatkan dengan Premium:
                                            </h4>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                                {guestNotice.upgrade_benefits.map((benefit, index) => (
                                                    <div key={index} className="flex items-center space-x-2">
                                                        <CheckCircle className="w-4 h-4 text-green-500" />
                                                        <span className="text-sm text-gray-700 dark:text-gray-300">{benefit}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        <Button className="w-full" asChild>
                                            <Link href="/premium">
                                                <Crown className="w-4 h-4 mr-2" />
                                                Upgrade ke Premium Sekarang
                                            </Link>
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Sidebar */}
                        <div className="space-y-6">
                            {/* Related Videos */}
                            {relatedVideos.length > 0 && (
                                <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm">
                                    <CardHeader>
                                        <CardTitle className="text-lg">Video Terkait</CardTitle>
                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                            Video serupa yang mungkin Anda suka (Terbatas 4 untuk Guest)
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
                            <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm">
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
                                            {basicStats.view_count.toLocaleString()}
                                        </span>
                                    </div>
                                    <Separator />
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600 dark:text-gray-400">Total Likes</span>
                                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                                            {basicStats.like_count.toLocaleString()}
                                        </span>
                                    </div>
                                    <Separator />
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600 dark:text-gray-400">Durasi</span>
                                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                                            {basicStats.duration_formatted}
                                        </span>
                                    </div>
                                    <Separator />
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600 dark:text-gray-400">Tanggal Publish</span>
                                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                                            {basicStats.published_date}
                                        </span>
                                    </div>
                                    <Separator />
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600 dark:text-gray-400">Video {video.subject}</span>
                                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                                            {basicStats.subject_videos_count} video
                                        </span>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Upgrade CTA */}
                            <Card className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
                                <CardContent className="p-6 text-center">
                                    <Crown className="w-12 h-12 mx-auto mb-4" />
                                    <h3 className="text-lg font-bold mb-2">Upgrade ke Premium</h3>
                                    <p className="text-blue-100 text-sm mb-4">
                                        Dapatkan akses unlimited ke semua video premium, progress tracking, dan fitur eksklusif lainnya!
                                    </p>
                                    <Button asChild className="w-full bg-white text-blue-600 hover:bg-blue-50">
                                        <Link href="/premium">
                                            <Zap className="w-4 h-4 mr-2" />
                                            Mulai Premium
                                        </Link>
                                    </Button>
                                </CardContent>
                            </Card>

                            {/* Action Buttons */}
                            <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm">
                                <CardContent className="p-4">
                                    <div className="space-y-3">
                                        <Button variant="outline" className="w-full">
                                            <Share2 className="w-4 h-4 mr-2" />
                                            Share Video
                                        </Button>
                                        <Button variant="outline" className="w-full" asChild>
                                            <Link href={route('guest.videos.index')}>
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
