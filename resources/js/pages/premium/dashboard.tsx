import { Head, Link } from '@inertiajs/react';
import {
    Crown,
    Trophy,
    Play,
    BarChart3,
    Target,
    TrendingUp,
    Calendar,
    Clock,
    Star,
    Award,
    BookOpen,
    Zap,
    ArrowRight,
    Bell,
    CheckCircle,
    Users,
    Video,
    FileText,
    Newspaper,
    Activity,
    Brain,
    Timer,
    Medal,
    ChevronRight,
    Flame,
    Eye,
    Download,
    BookMarked,
    GraduationCap,
    TrendingDown,
    AlertCircle,
    Sparkles
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';

interface PremiumDashboardProps {
    dashboardData: {
        welcome_message: string;
        tagline: string;
        premium_status: {
            is_active: boolean;
            expires_at: string;
            days_remaining: number;
            subscription_type: string;
        };
        activity_summary: {
            tryouts_taken: number;
            average_score: number;
            best_score: number;
            videos_watched: number;
            videos_completed: number;
            total_watch_time_hours: number;
            learning_streak: number;
            rank_percentile: number;
        };
        available_tryouts: Array<{
            id: number;
            title: string;
            description: string;
            total_questions: number;
            duration_minutes: number;
            status: string;
            user_score?: number;
            can_retake: boolean;
            period_end: string;
        }>;
        recent_videos: Array<{
            id: number;
            title: string;
            subject: string;
            progress_percentage: number;
            thumbnail_url?: string;
            last_watched: string;
            completed: boolean;
        }>;
        performance_insights: {
            performance_trend: Array<{ date: string; score: number }>;
            strong_subjects: string[];
            weak_subjects: string[];
            improvement_tips: string[];
        };
        subject_performance?: Array<{
            subject: string;
            score: number;
            color: string;
        }>;
        learning_analytics?: {
            video_completion: Array<{
                name: string;
                value: number;
                color: string;
            }>;
        };
        notifications: Array<{
            type: string;
            title: string;
            message: string;
            time: string;
            action_url: string;
        }>;
        latest_news: Array<{
            id: number;
            title: string;
            excerpt: string;
            date: string;
        }>;
        quick_actions: Array<{
            title: string;
            description: string;
            icon: string;
            route: string;
            color: string;
        }>;
    };
}

export default function PremiumDashboard({ dashboardData }: PremiumDashboardProps) {
    const getIconComponent = (iconName: string) => {
        const icons: { [key: string]: any } = {
            Trophy, Play, BarChart3, Target, Video, FileText, Newspaper, Users, Brain, BookOpen
        };
        return icons[iconName] || Trophy;
    };

    const getColorClass = (color: string) => {
        const colors: { [key: string]: string } = {
            blue: 'bg-blue-500 hover:bg-blue-600 text-white',
            green: 'bg-green-500 hover:bg-green-600 text-white',
            purple: 'bg-purple-500 hover:bg-purple-600 text-white',
            orange: 'bg-orange-500 hover:bg-orange-600 text-white',
            red: 'bg-red-500 hover:bg-red-600 text-white',
            indigo: 'bg-indigo-500 hover:bg-indigo-600 text-white'
        };
        return colors[color] || 'bg-blue-500 hover:bg-blue-600 text-white';
    };

    // Chart data for performance trends
    const performanceData = dashboardData.performance_insights.performance_trend.map(item => ({
        date: new Date(item.date).toLocaleDateString('id-ID', { month: 'short', day: 'numeric' }),
        score: item.score,
        target: 80 // Target score
    }));

    // Subject performance data from controller
    const subjectData = dashboardData.subject_performance || [
        { subject: 'Matematika', score: 85, color: '#3b82f6' },
        { subject: 'Fisika', score: 78, color: '#10b981' },
        { subject: 'Kimia', score: 72, color: '#f59e0b' },
        { subject: 'Biologi', score: 88, color: '#8b5cf6' },
        { subject: 'Bahasa', score: 82, color: '#ef4444' }
    ];

    // Learning progress data from controller
    const learningProgressData = dashboardData.learning_analytics?.video_completion || [
        { name: 'Video Selesai', value: dashboardData.activity_summary.videos_completed, color: '#10b981' },
        { name: 'Video Berlanjut', value: dashboardData.activity_summary.videos_watched - dashboardData.activity_summary.videos_completed, color: '#f59e0b' }
    ];

    return (
        <AppLayout>
            <Head title="Premium Dashboard - TOONLINE" />

            <div className="min-h-screen bg-background">
                {/* Premium Header Section */}
                <div className="relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 via-green-500/5 to-blue-500/10 dark:from-emerald-400/5 dark:via-green-400/5 dark:to-blue-400/5"></div>
                    <div className="relative px-4 sm:px-6 lg:px-8 py-8">
                        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-8">
                            <div className="space-y-2">
                                <div className="flex items-center gap-3">
                                    <div className="relative">
                                        <Crown className="h-10 w-10 text-yellow-500" />
                                        <Sparkles className="h-4 w-4 text-yellow-400 absolute -top-1 -right-1" />
                                    </div>
                                    <div>
                                        <h1 className="text-3xl lg:text-4xl font-bold text-foreground">
                                        {dashboardData.welcome_message}
                                    </h1>
                                        <p className="text-lg text-muted-foreground">
                                            {dashboardData.tagline}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Premium Status Card */}
                            <Card className="bg-gradient-to-r from-emerald-500 to-green-500 text-white border-0 min-w-[320px] shadow-xl">
                                <CardContent className="p-6">
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="flex items-center gap-2">
                                            <Crown className="h-5 w-5" />
                                            <span className="font-semibold">Status Premium</span>
                                        </div>
                                        <Badge variant="secondary" className="bg-white/20 text-white border-0 font-medium">
                                            {dashboardData.premium_status.subscription_type}
                                        </Badge>
                                    </div>
                                    <div className="space-y-2">
                                        <div className="text-xl font-bold">
                                        Aktif hingga {dashboardData.premium_status.expires_at}
                                    </div>
                                        <div className="flex items-center gap-2 text-sm opacity-90">
                                            <Timer className="h-4 w-4" />
                                            <span>{dashboardData.premium_status.days_remaining} hari tersisa</span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Key Metrics Cards */}
                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4 mb-8">
                            <Card className="col-span-2 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 border-blue-200 dark:border-blue-800">
                                <CardContent className="p-6 text-center">
                                    <div className="flex items-center justify-center mb-3">
                                        <div className="p-3 bg-blue-500 rounded-full">
                                            <Trophy className="h-6 w-6 text-white" />
                                        </div>
                                    </div>
                                    <div className="text-3xl font-bold text-blue-700 dark:text-blue-300 mb-1">
                                        {dashboardData.activity_summary.tryouts_taken}
                                    </div>
                                    <div className="text-sm text-blue-600 dark:text-blue-400 font-medium">Tryout Diikuti</div>
                                </CardContent>
                            </Card>

                            <Card className="col-span-2 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900 border-green-200 dark:border-green-800">
                                <CardContent className="p-6 text-center">
                                    <div className="flex items-center justify-center mb-3">
                                        <div className="p-3 bg-green-500 rounded-full">
                                            <TrendingUp className="h-6 w-6 text-white" />
                                        </div>
                                    </div>
                                    <div className="text-3xl font-bold text-green-700 dark:text-green-300 mb-1">
                                        {dashboardData.activity_summary.average_score}
                                    </div>
                                    <div className="text-sm text-green-600 dark:text-green-400 font-medium">Rata-rata Nilai</div>
                                </CardContent>
                            </Card>

                            <Card className="col-span-2 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950 dark:to-purple-900 border-purple-200 dark:border-purple-800">
                                <CardContent className="p-6 text-center">
                                    <div className="flex items-center justify-center mb-3">
                                        <div className="p-3 bg-purple-500 rounded-full">
                                            <Play className="h-6 w-6 text-white" />
                                        </div>
                                    </div>
                                    <div className="text-3xl font-bold text-purple-700 dark:text-purple-300 mb-1">
                                        {dashboardData.activity_summary.videos_watched}
                                    </div>
                                    <div className="text-sm text-purple-600 dark:text-purple-400 font-medium">Video Ditonton</div>
                                </CardContent>
                            </Card>

                            <Card className="col-span-2 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950 dark:to-orange-900 border-orange-200 dark:border-orange-800">
                                <CardContent className="p-6 text-center">
                                    <div className="flex items-center justify-center mb-3">
                                        <div className="p-3 bg-orange-500 rounded-full">
                                            <Flame className="h-6 w-6 text-white" />
                                        </div>
                                    </div>
                                    <div className="text-3xl font-bold text-orange-700 dark:text-orange-300 mb-1">
                                        {dashboardData.activity_summary.learning_streak}
                                    </div>
                                    <div className="text-sm text-orange-600 dark:text-orange-400 font-medium">Hari Berturut</div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="px-4 sm:px-6 lg:px-8 pb-12">
                    <div className="grid lg:grid-cols-12 gap-8">
                        {/* Left Column - Main Content */}
                        <div className="lg:col-span-8 space-y-8">
                            {/* Performance Analytics */}
                            <div className="grid md:grid-cols-2 gap-6">
                                {/* Performance Trend Chart */}
                                <Card className="md:col-span-2">
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <TrendingUp className="h-5 w-5 text-blue-600" />
                                            Trend Performa Tryout
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="h-[300px] w-full">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <AreaChart data={performanceData}>
                                                    <defs>
                                                        <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
                                                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                                                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                                                        </linearGradient>
                                                    </defs>
                                                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                                                    <XAxis 
                                                        dataKey="date" 
                                                        className="text-xs"
                                                        tickLine={false}
                                                        axisLine={false}
                                                    />
                                                    <YAxis 
                                                        className="text-xs"
                                                        tickLine={false}
                                                        axisLine={false}
                                                        domain={[0, 100]}
                                                    />
                                                    <Tooltip />
                                                    <Area 
                                                        type="monotone" 
                                                        dataKey="score" 
                                                        stroke="#3b82f6" 
                                                        fill="url(#scoreGradient)"
                                                        strokeWidth={3}
                                                    />

                                                </AreaChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* Subject Performance */}
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <Brain className="h-5 w-5 text-purple-600" />
                                            Performa per Mata Pelajaran
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-4">
                                            {subjectData.map((subject, index) => (
                                                <div key={index} className="space-y-2">
                                                    <div className="flex justify-between items-center">
                                                        <span className="text-sm font-medium">{subject.subject}</span>
                                                        <span className="text-sm font-bold">{subject.score}</span>
                                                    </div>
                                                    <Progress 
                                                        value={subject.score} 
                                                        className="h-2"
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* Learning Progress Pie Chart */}
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <Activity className="h-5 w-5 text-green-600" />
                                            Progress Pembelajaran
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="h-[200px] flex items-center justify-center">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <PieChart>
                                                    <Pie
                                                        data={learningProgressData}
                                                        cx="50%"
                                                        cy="50%"
                                                        innerRadius={40}
                                                        outerRadius={80}
                                                        paddingAngle={5}
                                                        dataKey="value"
                                                    >
                                                        {learningProgressData.map((entry, index) => (
                                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                                        ))}
                                                    </Pie>
                                                    <Tooltip />
                                                </PieChart>
                                            </ResponsiveContainer>
                                        </div>
                                        <div className="flex justify-center gap-4 mt-4">
                                            {learningProgressData.map((entry, index) => (
                                                <div key={index} className="flex items-center gap-2">
                                                    <div 
                                                        className="w-3 h-3 rounded-full" 
                                                        style={{ backgroundColor: entry.color }}
                                                    />
                                                    <span className="text-xs text-muted-foreground">{entry.name}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>

                            {/* Quick Actions */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Zap className="h-5 w-5 text-emerald-600" />
                                        Aksi Cepat Premium
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                        {dashboardData.quick_actions.map((action, index) => {
                                            const IconComponent = getIconComponent(action.icon);
                                            return (
                                                <Button
                                                    key={index}
                                                    asChild
                                                    variant="outline"
                                                    className="h-auto p-4 flex flex-col items-center space-y-3 hover:shadow-lg transition-all duration-200 group"
                                                >
                                                    <Link href={action.route === '#' ? '#' : route(action.route)}>
                                                        <div className={`p-3 rounded-xl ${getColorClass(action.color)} group-hover:scale-110 transition-transform duration-200`}>
                                                            <IconComponent className="h-6 w-6" />
                                                        </div>
                                                        <div className="text-center">
                                                            <div className="font-semibold text-sm">{action.title}</div>
                                                            <div className="text-xs text-muted-foreground">{action.description}</div>
                                                        </div>
                                                    </Link>
                                                </Button>
                                            );
                                        })}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Available Tryouts */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center justify-between">
                                        <div className="flex items-center">
                                            <Trophy className="h-5 w-5 mr-2 text-yellow-600" />
                                            Tryout Tersedia
                                        </div>
                                        <Button asChild variant="ghost" size="sm">
                                            <Link href={route('premium.tryouts.index')}>
                                                Lihat Semua
                                                <ArrowRight className="ml-1 h-4 w-4" />
                                            </Link>
                                        </Button>
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        {dashboardData.available_tryouts.slice(0, 3).map((tryout) => (
                                            <Card key={tryout.id} className="border-l-4 border-l-emerald-500">
                                                <CardContent className="p-4">
                                                    <div className="flex justify-between items-start mb-3">
                                                        <div className="flex-1">
                                                            <h4 className="font-semibold text-foreground mb-1">
                                                                {tryout.title}
                                                            </h4>
                                                            <p className="text-sm text-muted-foreground mb-2">
                                                                {tryout.description}
                                                            </p>
                                                        </div>
                                                        <Badge variant={tryout.status === 'completed' ? 'default' : 'secondary'}>
                                                            {tryout.status === 'completed' ? 'Selesai' : 'Tersedia'}
                                                        </Badge>
                                                    </div>
                                                    <div className="grid grid-cols-3 gap-4 text-sm text-muted-foreground mb-3">
                                                        <div>
                                                            <FileText className="h-4 w-4 inline mr-1" />
                                                            {tryout.total_questions} soal
                                                        </div>
                                                        <div>
                                                            <Clock className="h-4 w-4 inline mr-1" />
                                                            {tryout.duration_minutes} menit
                                                        </div>
                                                        <div>
                                                            <Calendar className="h-4 w-4 inline mr-1" />
                                                            {tryout.period_end}
                                                        </div>
                                                    </div>
                                                    {tryout.user_score && (
                                                        <div className="mb-3">
                                                            <div className="flex justify-between text-sm mb-1">
                                                                <span>Nilai Anda:</span>
                                                                <span className="font-semibold">{tryout.user_score}</span>
                                                            </div>
                                                        </div>
                                                    )}
                                                    <Button
                                                        asChild
                                                        className="w-full"
                                                        variant={tryout.status === 'completed' ? 'outline' : 'default'}
                                                    >
                                                        <Link href={route('premium.tryouts.show', tryout.id)}>
                                                            {tryout.status === 'completed' ? 'Lihat Hasil' : 'Mulai Tryout'}
                                                        </Link>
                                                    </Button>
                                                </CardContent>
                                            </Card>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Performance Insights */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <BarChart3 className="h-5 w-5 text-purple-600" />
                                        Analisis Performa
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-6">
                                        <div>
                                            <h4 className="font-medium mb-3 text-green-700 dark:text-green-400">Mata Pelajaran Kuat</h4>
                                            <div className="space-y-2">
                                                {dashboardData.performance_insights.strong_subjects.map((subject, index) => (
                                                    <div key={index} className="flex items-center gap-2">
                                                        <CheckCircle className="h-4 w-4 text-green-500" />
                                                        <span className="text-sm">{subject}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                        <div>
                                            <h4 className="font-medium mb-3 text-orange-700 dark:text-orange-400">Perlu Diperbaiki</h4>
                                            <div className="space-y-2">
                                                {dashboardData.performance_insights.weak_subjects.map((subject, index) => (
                                                    <div key={index} className="flex items-center gap-2">
                                                        <Target className="h-4 w-4 text-orange-500" />
                                                        <span className="text-sm">{subject}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                        <div>
                                        <h4 className="font-medium mb-3">Tips Peningkatan</h4>
                                        <div className="space-y-2">
                                            {dashboardData.performance_insights.improvement_tips.map((tip, index) => (
                                                    <div key={index} className="flex items-start gap-2">
                                                        <Star className="h-4 w-4 text-yellow-500 mt-0.5" />
                                                        <span className="text-sm text-muted-foreground">{tip}</span>
                                                </div>
                                            ))}
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Right Column - Sidebar */}
                        <div className="lg:col-span-4 space-y-6">
                            {/* Notifications */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Bell className="h-5 w-5 text-blue-600" />
                                        Notifikasi
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        {dashboardData.notifications.map((notification, index) => (
                                            <div key={index} className="border-l-4 border-l-blue-500 pl-3 py-2">
                                                <div className="flex items-start justify-between">
                                                    <div className="flex-1">
                                                        <h5 className="font-medium text-sm">{notification.title}</h5>
                                                        <p className="text-xs text-muted-foreground mt-1">
                                                            {notification.message}
                                                        </p>
                                                        <span className="text-xs text-muted-foreground">{notification.time}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Recent Videos */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Play className="h-5 w-5 text-green-600" />
                                        Video Terakhir
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        {dashboardData.recent_videos.slice(0, 3).map((video) => (
                                            <div key={video.id} className="flex items-center space-x-3">
                                                <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center">
                                                    <Play className="h-5 w-5 text-muted-foreground" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <h5 className="font-medium text-sm truncate">{video.title}</h5>
                                                    <p className="text-xs text-muted-foreground">{video.subject}</p>
                                                    <div className="mt-1">
                                                        <Progress value={video.progress_percentage} className="h-1" />
                                                        <span className="text-xs text-muted-foreground">
                                                            {video.progress_percentage}% • {video.last_watched}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Latest News */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Newspaper className="h-5 w-5 text-red-600" />
                                        Berita Terbaru
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        {dashboardData.latest_news.map((news) => (
                                            <div key={news.id} className="border-b border-border last:border-b-0 pb-3 last:pb-0">
                                                <h5 className="font-medium text-sm line-clamp-2 mb-1">{news.title}</h5>
                                                <p className="text-xs text-muted-foreground line-clamp-2 mb-1">
                                                    {news.excerpt}
                                                </p>
                                                <span className="text-xs text-muted-foreground">{news.date}</span>
                                            </div>
                                        ))}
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
