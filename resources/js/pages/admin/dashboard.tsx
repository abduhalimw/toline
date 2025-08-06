import { Head, Link } from '@inertiajs/react';
import {
    Shield,
    Users,
    Trophy,
    Video,
    FileText,
    BarChart3,
    TrendingUp,
    AlertTriangle,
    CheckCircle,
    Clock,
    Plus,
    Settings,
    Activity,
    Calendar,
    Newspaper,
    Database,
    Zap,
    ArrowRight,
    Bell,
    Star,
    Target
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

interface AdminDashboardProps {
    dashboardData: {
        welcome_message: string;
        tagline: string;
        system_stats: {
            active_users_today: number;
            total_guests: number;
            total_premium: number;
            active_tryouts: number;
            total_users: number;
            new_users_this_month: number;
            total_videos: number;
            active_videos: number;
            total_questions: number;
            total_classes: number;
        };
        recent_activity: {
            new_registrations_today: number;
            tryouts_taken_today: number;
            videos_uploaded_this_week: number;
            news_published_this_week: number;
        };
        performance_metrics: {
            user_growth: Array<{ date: string; users: number }>;
            tryout_participation: Array<{ date: string; sessions: number }>;
            top_tryouts: Array<{ title: string; participants: number; completion_rate: number }>;
            system_uptime: string;
            average_response_time: string;
            error_rate: string;
        };
        sticky_notes: Array<{
            id: number;
            task: string;
            completed: boolean;
            priority: string;
            due_date: string;
        }>;
        recent_users: Array<{
            id: number;
            name: string;
            email: string;
            role: string;
            status: string;
            created_at: string;
            last_login: string;
        }>;
        system_alerts: Array<{
            type: string;
            title: string;
            message: string;
            action_required: boolean;
            severity: string;
        }>;
        quick_actions: Array<{
            title: string;
            description: string;
            icon: string;
            route: string;
            color: string;
        }>;
        recent_actions: Array<{
            action: string;
            user: string;
            time: string;
            type: string;
        }>;
    };
}

export default function AdminDashboard({ dashboardData }: AdminDashboardProps) {
    const getIconComponent = (iconName: string) => {
        const icons: { [key: string]: any } = {
            Plus, Users, Video, FileText, Newspaper, BarChart3, Shield, Settings
        };
        return icons[iconName] || Plus;
    };

    const getColorClass = (color: string) => {
        const colors: { [key: string]: string } = {
            blue: 'bg-blue-500 hover:bg-blue-600',
            green: 'bg-green-500 hover:bg-green-600',
            purple: 'bg-purple-500 hover:bg-purple-600',
            orange: 'bg-orange-500 hover:bg-orange-600',
            red: 'bg-red-500 hover:bg-red-600',
            indigo: 'bg-indigo-500 hover:bg-indigo-600'
        };
        return colors[color] || 'bg-blue-500 hover:bg-blue-600';
    };

    const getPriorityColor = (priority: string) => {
        const colors: { [key: string]: string } = {
            high: 'border-red-500 bg-red-50 dark:bg-red-900/20',
            medium: 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20',
            low: 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
        };
        return colors[priority] || 'border-gray-500 bg-gray-50 dark:bg-gray-900/20';
    };

    const getAlertColor = (type: string) => {
        const colors: { [key: string]: string } = {
            warning: 'border-l-yellow-500 bg-yellow-50 dark:bg-yellow-900/20',
            info: 'border-l-blue-500 bg-blue-50 dark:bg-blue-900/20',
            success: 'border-l-green-500 bg-green-50 dark:bg-green-900/20',
            error: 'border-l-red-500 bg-red-50 dark:bg-red-900/20'
        };
        return colors[type] || 'border-l-gray-500 bg-gray-50 dark:bg-gray-900/20';
    };

    return (
        <AppLayout>
            <Head title="Admin Dashboard - TOONLINE" />

            <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 dark:from-gray-900 dark:via-gray-800 dark:to-purple-900">
                {/* Header Section */}
                <div className="relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-600/10 to-pink-600/10 dark:from-purple-400/5 dark:to-pink-400/5"></div>
                    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8">
                            <div className="mb-4 lg:mb-0">
                                <div className="flex items-center mb-2">
                                    <Shield className="h-8 w-8 text-purple-600 mr-3" />
                                    <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white">
                                        {dashboardData.welcome_message}
                                    </h1>
                                </div>
                                <p className="text-lg text-gray-600 dark:text-gray-300">
                                    {dashboardData.tagline}
                                </p>
                            </div>

                            {/* System Status Card */}
                            <Card className="bg-gradient-to-r from-purple-500 to-pink-500 text-white border-0 min-w-[280px]">
                                <CardContent className="p-4">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-sm font-medium opacity-90">System Status</span>
                                        <Badge variant="secondary" className="bg-white/20 text-white border-0">
                                            <CheckCircle className="h-3 w-3 mr-1" />
                                            Online
                                        </Badge>
                                    </div>
                                    <div className="grid grid-cols-3 gap-2 text-xs">
                                        <div>
                                            <div className="opacity-90">Uptime</div>
                                            <div className="font-bold">{dashboardData.performance_metrics.system_uptime}</div>
                                        </div>
                                        <div>
                                            <div className="opacity-90">Response</div>
                                            <div className="font-bold">{dashboardData.performance_metrics.average_response_time}</div>
                                        </div>
                                        <div>
                                            <div className="opacity-90">Error Rate</div>
                                            <div className="font-bold">{dashboardData.performance_metrics.error_rate}</div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* System Statistics Cards */}
                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 mb-8">
                            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
                                <CardContent className="p-4 text-center">
                                    <Activity className="h-8 w-8 mx-auto mb-2 text-green-600" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {dashboardData.system_stats.active_users_today}
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Aktif Hari Ini</div>
                                </CardContent>
                            </Card>

                            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
                                <CardContent className="p-4 text-center">
                                    <Users className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {dashboardData.system_stats.total_users}
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Total Users</div>
                                </CardContent>
                            </Card>

                            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
                                <CardContent className="p-4 text-center">
                                    <Trophy className="h-8 w-8 mx-auto mb-2 text-yellow-600" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {dashboardData.system_stats.active_tryouts}
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Tryout Aktif</div>
                                </CardContent>
                            </Card>

                            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
                                <CardContent className="p-4 text-center">
                                    <Video className="h-8 w-8 mx-auto mb-2 text-purple-600" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {dashboardData.system_stats.total_videos}
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Total Video</div>
                                </CardContent>
                            </Card>

                            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
                                <CardContent className="p-4 text-center">
                                    <FileText className="h-8 w-8 mx-auto mb-2 text-orange-600" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {dashboardData.system_stats.total_questions}
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Bank Soal</div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
                    <div className="grid lg:grid-cols-3 gap-8">
                        {/* Left Column - Main Content */}
                        <div className="lg:col-span-2 space-y-8">
                            {/* Quick Actions */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center">
                                        <Zap className="h-5 w-5 mr-2 text-purple-600" />
                                        Aksi Cepat
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                        {dashboardData.quick_actions.map((action, index) => {
                                            const IconComponent = getIconComponent(action.icon);
                                            return (
                                                <Button
                                                    key={index}
                                                    asChild
                                                    variant="outline"
                                                    className="h-auto p-4 flex flex-col items-center space-y-2 hover:shadow-md transition-shadow"
                                                >
                                                    <Link href={action.route === '#' ? '#' : route(action.route)}>
                                                        <div className={`p-2 rounded-lg ${getColorClass(action.color)} text-white`}>
                                                            <IconComponent className="h-6 w-6" />
                                                        </div>
                                                        <div className="text-center">
                                                            <div className="font-medium text-sm">{action.title}</div>
                                                            <div className="text-xs text-gray-500">{action.description}</div>
                                                        </div>
                                                    </Link>
                                                </Button>
                                            );
                                        })}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Sticky Notes / Tasks */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center">
                                        <Target className="h-5 w-5 mr-2 text-orange-600" />
                                        Task & Reminder
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        {dashboardData.sticky_notes.map((note) => (
                                            <div
                                                key={note.id}
                                                className={`border-l-4 p-3 rounded-r-lg ${getPriorityColor(note.priority)}`}
                                            >
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center space-x-3">
                                                        <div className="flex items-center">
                                                            {note.completed ? (
                                                                <CheckCircle className="h-5 w-5 text-green-500" />
                                                            ) : (
                                                                <Clock className="h-5 w-5 text-gray-400" />
                                                            )}
                                                        </div>
                                                        <div className="flex-1">
                                                            <p className={`font-medium ${note.completed ? 'line-through text-gray-500' : ''}`}>
                                                                {note.task}
                                                            </p>
                                                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                                                Due: {note.due_date}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <Badge variant={note.priority === 'high' ? 'destructive' : note.priority === 'medium' ? 'default' : 'secondary'}>
                                                        {note.priority}
                                                    </Badge>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Recent Users */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center justify-between">
                                        <div className="flex items-center">
                                            <Users className="h-5 w-5 mr-2 text-blue-600" />
                                            Pengguna Terbaru
                                        </div>
                                        <Button asChild variant="ghost" size="sm">
                                            <Link href={route('admin.users.index')}>
                                                Lihat Semua
                                                <ArrowRight className="ml-1 h-4 w-4" />
                                            </Link>
                                        </Button>
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        {dashboardData.recent_users.map((user) => (
                                            <div key={user.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                                                <div className="flex items-center space-x-3">
                                                    <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-medium">
                                                        {user.name.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <p className="font-medium">{user.name}</p>
                                                        <p className="text-sm text-gray-600 dark:text-gray-400">{user.email}</p>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <Badge variant="outline">{user.role}</Badge>
                                                    <p className="text-xs text-gray-500 mt-1">{user.created_at}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Right Column - Sidebar */}
                        <div className="space-y-6">
                            {/* System Alerts */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center">
                                        <Bell className="h-5 w-5 mr-2 text-red-600" />
                                        System Alerts
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        {dashboardData.system_alerts.map((alert, index) => (
                                            <div key={index} className={`border-l-4 pl-3 py-2 ${getAlertColor(alert.type)}`}>
                                                <div className="flex items-start justify-between">
                                                    <div className="flex-1">
                                                        <h5 className="font-medium text-sm">{alert.title}</h5>
                                                        <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                                                            {alert.message}
                                                        </p>
                                                        {alert.action_required && (
                                                            <Badge variant="destructive" className="mt-2 text-xs">
                                                                Action Required
                                                            </Badge>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Recent Activity */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center">
                                        <Activity className="h-5 w-5 mr-2 text-green-600" />
                                        Aktivitas Terbaru
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        {dashboardData.recent_actions.map((action, index) => (
                                            <div key={index} className="flex items-start space-x-3">
                                                <div className={`w-2 h-2 rounded-full mt-2 ${
                                                    action.type === 'success' ? 'bg-green-500' :
                                                    action.type === 'info' ? 'bg-blue-500' : 'bg-gray-500'
                                                }`}></div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-medium">{action.action}</p>
                                                    <p className="text-xs text-gray-500">
                                                        oleh {action.user} • {action.time}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Today's Activity Summary */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center">
                                        <Calendar className="h-5 w-5 mr-2 text-indigo-600" />
                                        Hari Ini
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm">Registrasi Baru</span>
                                            <Badge variant="secondary">
                                                {dashboardData.recent_activity.new_registrations_today}
                                            </Badge>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm">Tryout Diikuti</span>
                                            <Badge variant="secondary">
                                                {dashboardData.recent_activity.tryouts_taken_today}
                                            </Badge>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm">Video Upload (Minggu Ini)</span>
                                            <Badge variant="secondary">
                                                {dashboardData.recent_activity.videos_uploaded_this_week}
                                            </Badge>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm">Berita Dipublikasi (Minggu Ini)</span>
                                            <Badge variant="secondary">
                                                {dashboardData.recent_activity.news_published_this_week}
                                            </Badge>
                                        </div>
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