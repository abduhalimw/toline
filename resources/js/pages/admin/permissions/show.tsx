import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    ArrowLeft,
    Edit,
    Trash2,
    Shield,
    Users,
    Calendar,
    MoreVertical,
    UserCheck,
    ShieldCheck,
    AlertTriangle,
    Settings,
    Copy,
    Check,
    Eye,
    Mail,
} from 'lucide-react';

interface Permission {
    id: number;
    name: string;
    guard_name: string;
    created_at: string;
    updated_at: string;
    roles_count: number;
    users_count: number;
}

interface Role {
    id: number;
    name: string;
    guard_name: string;
    users_count: number;
    created_at: string;
    is_system_role?: boolean;
}

interface User {
    id: number;
    name: string;
    email: string;
    created_at: string;
    avatar?: string;
}

interface Props {
    permission: Permission;
    roles: Role[];
    users: User[];
    statistics: {
        total_roles: number;
        total_users: number;
        direct_users: number;
        inherited_users: number;
    };
}

export default function ShowPermission({ permission, roles, users, statistics }: Props) {
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [copied, setCopied] = useState(false);

    const handleDelete = () => {
        router.delete(`/admin/permissions/${permission.id}`, {
            onSuccess: () => {
                setShowDeleteDialog(false);
            },
        });
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const getPermissionGroupColor = (permissionName: string) => {
        const group = permissionName.split('-')[0];
        const colors = {
            'dashboard': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
            'users': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
            'roles': 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
            'permissions': 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300',
            'tryouts': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
            'questions': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
            'videos': 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
            'reports': 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300',
            'system': 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300',
        };
        return colors[group as keyof typeof colors] || 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    };

    const getPermissionAction = (permissionName: string) => {
        const parts = permissionName.split('-');
        return parts.length > 1 ? parts.slice(1).join('-') : 'unknown';
    };

    const canDelete = permission.roles_count === 0 && permission.users_count === 0;

    const StatCard = ({ icon: Icon, title, value, subtitle, color }: {
        icon: any;
        title: string;
        value: number;
        subtitle?: string;
        color: string;
    }) => (
        <Card>
            <CardContent className="p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-muted-foreground">{title}</p>
                        <p className="text-2xl font-bold">{value}</p>
                        {subtitle && (
                            <p className="text-xs text-muted-foreground">{subtitle}</p>
                        )}
                    </div>
                    <div className={`p-3 rounded-full ${color}`}>
                        <Icon className="w-6 h-6 text-white" />
                    </div>
                </div>
            </CardContent>
        </Card>
    );

    return (
        <AppLayout>
            <Head title={`Permission - ${permission.name}`} />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button variant="outline" size="sm" asChild>
                            <Link href="/admin/permissions">
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Kembali
                            </Link>
                        </Button>
                        <div>
                            <div className="flex items-center gap-3">
                                <h1 className="text-3xl font-bold">{permission.name}</h1>
                                <Badge
                                    variant="secondary"
                                    className={getPermissionGroupColor(permission.name)}
                                >
                                    {permission.name.split('-')[0]}
                                </Badge>
                            </div>
                            <p className="text-muted-foreground">
                                Detail permission dan assignment
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <Button
                            variant="outline"
                            onClick={() => copyToClipboard(permission.name)}
                        >
                            {copied ? (
                                <Check className="w-4 h-4 mr-2" />
                            ) : (
                                <Copy className="w-4 h-4 mr-2" />
                            )}
                            {copied ? 'Tersalin!' : 'Copy Nama'}
                        </Button>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="outline">
                                    <MoreVertical className="w-4 h-4 mr-2" />
                                    Aksi
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem asChild>
                                    <Link href={`/admin/permissions/${permission.id}/edit`}>
                                        <Edit className="w-4 h-4 mr-2" />
                                        Edit Permission
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                    className="text-destructive"
                                    onClick={() => setShowDeleteDialog(true)}
                                    disabled={!canDelete}
                                >
                                    <Trash2 className="w-4 h-4 mr-2" />
                                    Hapus Permission
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>

                {/* Statistics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatCard
                        icon={ShieldCheck}
                        title="Total Role"
                        value={statistics.total_roles}
                        color="bg-purple-500"
                    />
                    <StatCard
                        icon={Users}
                        title="Total User"
                        value={statistics.total_users}
                        color="bg-blue-500"
                    />
                    <StatCard
                        icon={UserCheck}
                        title="User Langsung"
                        value={statistics.direct_users}
                        subtitle="Via assignment langsung"
                        color="bg-green-500"
                    />
                    <StatCard
                        icon={Users}
                        title="User Inherited"
                        value={statistics.inherited_users}
                        subtitle="Via role"
                        color="bg-orange-500"
                    />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Roles */}
                        <Card>
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <CardTitle className="flex items-center gap-2">
                                        <ShieldCheck className="w-5 h-5" />
                                        Role yang Memiliki Permission ({roles.length})
                                    </CardTitle>
                                    <Button variant="outline" size="sm" asChild>
                                        <Link href={`/admin/permissions/${permission.id}/edit`}>
                                            <Settings className="w-4 h-4 mr-2" />
                                            Kelola Assignment
                                        </Link>
                                    </Button>
                                </div>
                            </CardHeader>
                            <CardContent>
                                {roles.length === 0 ? (
                                    <div className="text-center py-8">
                                        <ShieldCheck className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                                        <p className="text-muted-foreground">
                                            Belum ada role yang memiliki permission ini
                                        </p>
                                        <Button variant="outline" size="sm" className="mt-4" asChild>
                                            <Link href={`/admin/permissions/${permission.id}/edit`}>
                                                Assign ke Role
                                            </Link>
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {roles.map((role) => (
                                            <div
                                                key={role.id}
                                                className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                                                        <ShieldCheck className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                                                    </div>
                                                    <div>
                                                        <div className="flex items-center gap-2">
                                                            <p className="font-medium">{role.name}</p>
                                                            {role.is_system_role && (
                                                                <Badge variant="secondary" className="text-xs">
                                                                    System
                                                                </Badge>
                                                            )}
                                                        </div>
                                                        <p className="text-sm text-muted-foreground">
                                                            {role.users_count} user(s) • Dibuat {formatDate(role.created_at)}
                                                        </p>
                                                    </div>
                                                </div>
                                                <Button variant="ghost" size="sm" asChild>
                                                    <Link href={`/admin/roles/${role.id}`}>
                                                        <Eye className="w-4 h-4" />
                                                    </Link>
                                                </Button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Users with Direct Permission */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <UserCheck className="w-5 h-5" />
                                    User dengan Permission Langsung ({users.length})
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {users.length === 0 ? (
                                    <div className="text-center py-8">
                                        <UserCheck className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                                        <p className="text-muted-foreground">
                                            Tidak ada user yang memiliki permission ini secara langsung
                                        </p>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {users.map((user) => (
                                            <div
                                                key={user.id}
                                                className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <Avatar>
                                                        <AvatarImage src={user.avatar} />
                                                        <AvatarFallback>
                                                            {user.name.substring(0, 2).toUpperCase()}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                    <div>
                                                        <p className="font-medium">{user.name}</p>
                                                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                                                            <Mail className="w-3 h-3" />
                                                            {user.email}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-sm text-muted-foreground">
                                                        Bergabung {formatDate(user.created_at)}
                                                    </p>
                                                    <Button variant="ghost" size="sm" asChild>
                                                        <Link href={`/admin/users/${user.id}`}>
                                                            <Eye className="w-4 h-4" />
                                                        </Link>
                                                    </Button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Permission Details */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Shield className="w-5 h-5" />
                                    Detail Permission
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div>
                                        <p className="text-sm font-medium">Nama Permission</p>
                                        <p className="text-sm text-muted-foreground mt-1">
                                            {permission.name}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-sm font-medium">Grup</p>
                                        <div className="mt-1">
                                            <Badge
                                                variant="secondary"
                                                className={getPermissionGroupColor(permission.name)}
                                            >
                                                {permission.name.split('-')[0]}
                                            </Badge>
                                        </div>
                                    </div>

                                    <div>
                                        <p className="text-sm font-medium">Action</p>
                                        <p className="text-sm text-muted-foreground mt-1">
                                            {getPermissionAction(permission.name)}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-sm font-medium">Guard</p>
                                        <p className="text-sm text-muted-foreground mt-1">
                                            <code className="bg-muted px-2 py-1 rounded text-xs">
                                                {permission.guard_name}
                                            </code>
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Timestamps */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Calendar className="w-5 h-5" />
                                    Timestamp
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    <div>
                                        <p className="text-sm font-medium">Dibuat</p>
                                        <p className="text-sm text-muted-foreground">
                                            {formatDate(permission.created_at)}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium">Terakhir Diupdate</p>
                                        <p className="text-sm text-muted-foreground">
                                            {formatDate(permission.updated_at)}
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Delete Warning */}
                        {!canDelete && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <AlertTriangle className="w-5 h-5 text-amber-500" />
                                        Peringatan
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-2 text-sm text-muted-foreground">
                                        <p>Permission ini tidak dapat dihapus karena:</p>
                                        <ul className="space-y-1 ml-4">
                                            {permission.roles_count > 0 && (
                                                <li>• Digunakan oleh {permission.roles_count} role</li>
                                            )}
                                            {permission.users_count > 0 && (
                                                <li>• Digunakan oleh {permission.users_count} user</li>
                                            )}
                                        </ul>
                                        <p className="mt-2">
                                            Hapus semua assignment terlebih dahulu.
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>
            </div>

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Hapus Permission</AlertDialogTitle>
                        <AlertDialogDescription>
                            Apakah Anda yakin ingin menghapus permission "{permission.name}"?
                            Tindakan ini tidak dapat dibatalkan.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Batal</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDelete}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            Hapus
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </AppLayout>
    );
}
