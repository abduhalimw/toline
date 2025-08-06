import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    Edit,
    Mail,
    Calendar,
    Clock,
    Trophy,
    Video,
    Activity,
    Shield,
    User,
    Crown
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

interface User {
    id: number;
    name: string;
    email: string;
    status: 'active' | 'inactive' | 'suspended';
    premium_until?: string;
    last_login_at?: string;
    login_count?: number;
    created_at: string;
    updated_at: string;
    roles: Array<{ name: string }>;
}

interface UserStats {
    total_tryouts: number;
    completed_tryouts: number;
    average_score: number;
    videos_watched: number;
    last_activity: string;
}

interface Props {
    user: User;
    userStats: UserStats;
}

const statusColors = {
    active: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
    inactive: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300',
    suspended: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
};

const roleColors = {
    admin: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
    premium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
    guest: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
};

export default function ShowUser({ user, userStats }: Props) {
    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const formatDateOnly = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    const getUserInitials = (name: string) => {
        return name
            .split(' ')
            .map(word => word.charAt(0))
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    const isPremiumActive = () => {
        if (!user.premium_until) return false;
        return new Date(user.premium_until) > new Date();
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
                <div className={`p-3 rounded-lg ${color}`}>
                    <Icon className="h-6 w-6 text-white" />
                </div>
                <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">{title}</p>
                    <p className="text-2xl font-bold">{value}</p>
                    {subtitle && (
                        <p className="text-xs text-muted-foreground">{subtitle}</p>
                    )}
                </div>
            </div>
        </Card>
    );

    return (
        <AppLayout>
            <Head title={`Detail User - ${user.name}`} />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <Button variant="outline" size="sm" asChild>
                            <Link href="/admin/users">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Kembali
                            </Link>
                        </Button>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">Detail User</h1>
                            <p className="text-muted-foreground">
                                Informasi lengkap dan aktivitas {user.name}
                            </p>
                        </div>
                    </div>
                    <Button asChild>
                        <Link href={`/admin/users/${user.id}/edit`}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit User
                        </Link>
                    </Button>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* User Profile Card */}
                        <Card className="p-6">
                            <div className="flex items-start space-x-6">
                                <Avatar className="h-20 w-20">
                                    <AvatarFallback className="text-xl font-semibold">
                                        {getUserInitials(user.name)}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="flex-1 space-y-4">
                                    <div>
                                        <h2 className="text-2xl font-bold">{user.name}</h2>
                                        <div className="flex items-center space-x-4 mt-2">
                                            <div className="flex items-center text-muted-foreground">
                                                <Mail className="mr-2 h-4 w-4" />
                                                {user.email}
                                            </div>
                                            <div className="flex items-center text-muted-foreground">
                                                <User className="mr-2 h-4 w-4" />
                                                ID: #{user.id}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center space-x-4">
                                        <Badge className={statusColors[user.status]}>
                                            {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                                        </Badge>
                                        <Badge className={roleColors[user.roles[0]?.name as keyof typeof roleColors] || roleColors.guest}>
                                            <Shield className="mr-1 h-3 w-3" />
                                            {user.roles[0]?.name?.charAt(0).toUpperCase() + user.roles[0]?.name?.slice(1) || 'Guest'}
                                        </Badge>
                                        {user.roles[0]?.name === 'premium' && isPremiumActive() && (
                                            <Badge className="bg-gradient-to-r from-yellow-400 to-yellow-600 text-white">
                                                <Crown className="mr-1 h-3 w-3" />
                                                Premium Active
                                            </Badge>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </Card>

                        {/* Activity Statistics */}
                        <div className="grid gap-4 md:grid-cols-2">
                            <StatCard
                                icon={Trophy}
                                title="Total Tryout"
                                value={userStats.total_tryouts}
                                subtitle={`${userStats.completed_tryouts} selesai`}
                                color="bg-blue-500"
                            />
                            <StatCard
                                icon={Video}
                                title="Video Ditonton"
                                value={userStats.videos_watched}
                                color="bg-green-500"
                            />
                        </div>

                        {/* Activity Timeline */}
                        <Card className="p-6">
                            <h3 className="text-lg font-medium mb-4 flex items-center">
                                <Activity className="mr-2 h-5 w-5" />
                                Timeline Aktivitas
                            </h3>
                            <div className="space-y-4">
                                <div className="flex items-center space-x-4 p-4 bg-muted/50 rounded-lg">
                                    <div className="p-2 bg-blue-500 rounded-lg">
                                        <User className="h-4 w-4 text-white" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-medium">Akun Dibuat</p>
                                        <p className="text-sm text-muted-foreground">
                                            {formatDate(user.created_at)}
                                        </p>
                                    </div>
                                </div>

                                {user.last_login_at && (
                                    <div className="flex items-center space-x-4 p-4 bg-muted/50 rounded-lg">
                                        <div className="p-2 bg-green-500 rounded-lg">
                                            <Clock className="h-4 w-4 text-white" />
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-medium">Login Terakhir</p>
                                            <p className="text-sm text-muted-foreground">
                                                {formatDate(user.last_login_at)}
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {userStats.last_activity && (
                                    <div className="flex items-center space-x-4 p-4 bg-muted/50 rounded-lg">
                                        <div className="p-2 bg-orange-500 rounded-lg">
                                            <Activity className="h-4 w-4 text-white" />
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-medium">Aktivitas Terakhir</p>
                                            <p className="text-sm text-muted-foreground">
                                                {formatDate(userStats.last_activity)}
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Account Information */}
                        <Card className="p-6">
                            <h3 className="text-lg font-medium mb-4">Informasi Akun</h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Email</label>
                                    <p className="text-sm">{user.email}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Status</label>
                                    <div className="mt-1">
                                        <Badge className={statusColors[user.status]}>
                                            {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                                        </Badge>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Role</label>
                                    <div className="mt-1">
                                        <Badge className={roleColors[user.roles[0]?.name as keyof typeof roleColors] || roleColors.guest}>
                                            {user.roles[0]?.name?.charAt(0).toUpperCase() + user.roles[0]?.name?.slice(1) || 'Guest'}
                                        </Badge>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Bergabung</label>
                                    <p className="text-sm">{formatDateOnly(user.created_at)}</p>
                                </div>
                                {user.login_count !== undefined && (
                                    <div>
                                        <label className="text-sm font-medium text-muted-foreground">Total Login</label>
                                        <p className="text-sm">{user.login_count} kali</p>
                                    </div>
                                )}
                            </div>
                        </Card>

                        {/* Premium Information */}
                        {user.roles[0]?.name === 'premium' && (
                            <Card className="p-6 border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950">
                                <h3 className="text-lg font-medium mb-4 text-yellow-800 dark:text-yellow-200 flex items-center">
                                    <Crown className="mr-2 h-5 w-5" />
                                    Premium Member
                                </h3>
                                <div className="space-y-3 text-sm">
                                    {user.premium_until ? (
                                        <div>
                                            <label className="font-medium text-yellow-700 dark:text-yellow-300">
                                                Berlaku Hingga
                                            </label>
                                            <p className="text-yellow-600 dark:text-yellow-400">
                                                {formatDateOnly(user.premium_until)}
                                            </p>
                                            <p className={`text-xs mt-1 ${isPremiumActive() ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                                {isPremiumActive() ? 'Masih Aktif' : 'Sudah Berakhir'}
                                            </p>
                                        </div>
                                    ) : (
                                        <p className="text-yellow-700 dark:text-yellow-300">
                                            Premium tanpa batas waktu
                                        </p>
                                    )}
                                </div>
                            </Card>
                        )}

                        {/* Performance Summary */}
                        {(userStats.total_tryouts > 0 || userStats.videos_watched > 0) && (
                            <Card className="p-6">
                                <h3 className="text-lg font-medium mb-4">Ringkasan Performance</h3>
                                <div className="space-y-3">
                                    {userStats.total_tryouts > 0 && (
                                        <div>
                                            <div className="flex justify-between text-sm mb-1">
                                                <span>Completion Rate</span>
                                                <span>{Math.round((userStats.completed_tryouts / userStats.total_tryouts) * 100)}%</span>
                                            </div>
                                            <div className="w-full bg-gray-200 rounded-full h-2 dark:bg-gray-700">
                                                <div
                                                    className="bg-blue-600 h-2 rounded-full"
                                                    style={{ width: `${(userStats.completed_tryouts / userStats.total_tryouts) * 100}%` }}
                                                ></div>
                                            </div>
                                        </div>
                                    )}

                                    {userStats.average_score > 0 && (
                                        <div>
                                            <label className="text-sm font-medium text-muted-foreground">
                                                Rata-rata Skor
                                            </label>
                                            <p className="text-lg font-bold">{userStats.average_score.toFixed(1)}</p>
                                        </div>
                                    )}
                                </div>
                            </Card>
                        )}

                        {/* Quick Actions */}
                        <Card className="p-6">
                            <h3 className="text-lg font-medium mb-4">Quick Actions</h3>
                            <div className="space-y-2">
                                <Button variant="outline" size="sm" className="w-full justify-start" asChild>
                                    <Link href={`/admin/users/${user.id}/edit`}>
                                        <Edit className="mr-2 h-4 w-4" />
                                        Edit User
                                    </Link>
                                </Button>
                                <Button variant="outline" size="sm" className="w-full justify-start">
                                    <Mail className="mr-2 h-4 w-4" />
                                    Kirim Email
                                </Button>
                                <Button variant="outline" size="sm" className="w-full justify-start">
                                    <Activity className="mr-2 h-4 w-4" />
                                    Lihat Aktivitas
                                </Button>
                            </div>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
