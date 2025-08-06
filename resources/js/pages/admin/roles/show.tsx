import { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { useFlashMessages } from '@/hooks/use-flash-messages';
import { ArrowLeft, Edit, Shield, Users, Key, Calendar, ChevronDown, ChevronRight } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';

interface Permission {
    id: number;
    name: string;
}

interface User {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    created_at: string;
}

interface PermissionGroup {
    [key: string]: Permission[];
}

interface Role {
    id: number;
    name: string;
    guard_name: string;
    users_count: number;
    permissions?: Permission[];
    users?: User[];
    is_system_role: boolean;
    created_at: string;
    updated_at: string;
}

interface Props {
    role: Role;
    groupedPermissions?: PermissionGroup;
}

export default function ShowRole({ role, groupedPermissions }: Props) {
    const [expandedGroups, setExpandedGroups] = useState<string[]>([]);

    // Toast notifications
    useFlashMessages();

    const toggleGroupExpanded = (groupName: string) => {
        setExpandedGroups(prev =>
            prev.includes(groupName)
                ? prev.filter(g => g !== groupName)
                : [...prev, groupName]
        );
    };

    const formatGroupName = (groupName: string) => {
        const groupNameMap: { [key: string]: string } = {
            'users': 'User Management',
            'roles': 'Role Management',
            'permissions': 'Permission Management',
            'classes': 'Class Management',
            'tryouts': 'Tryout System',
            'questions': 'Question Management',
            'answers': 'Answer Analysis',
            'videos': 'Video Management',
            'ptn': 'PTN Information',
            'news': 'News & Events',
            'reports': 'Reports & Analytics',
            'recommendations': 'Recommendations',
            'premium': 'Premium Features',
            'system': 'System Administration',
            'dashboard': 'Dashboard',
            'guest': 'Guest Features',
            'other': 'Other Permissions'
        };

        return groupNameMap[groupName] || groupName.charAt(0).toUpperCase() + groupName.slice(1);
    };

    const formatPermissionName = (permissionName: string) => {
        return permissionName
            .split('-')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    };

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map(word => word.charAt(0))
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

            // Group role permissions by category
    const rolePermissionsByGroup = Object.entries(groupedPermissions || {}).reduce((acc, [groupName, permissions]) => {
        const rolePermissionNames = (role.permissions || []).map(p => p.name);
        const groupRolePermissions = permissions.filter(p => rolePermissionNames.includes(p.name));

        if (groupRolePermissions.length > 0) {
            acc[groupName] = groupRolePermissions;
        }

        return acc;
    }, {} as PermissionGroup);

    return (
        <AppLayout>
            <Head title={`Role: ${role.name}`} />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <Button variant="outline" size="sm" asChild>
                            <Link href="/admin/roles">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Kembali
                            </Link>
                        </Button>
                        <div>
                            <div className="flex items-center space-x-3">
                                <h1 className="text-3xl font-bold tracking-tight">{role.name}</h1>
                                <Badge variant={role.is_system_role ? "secondary" : "default"}>
                                    {role.is_system_role ? 'System Role' : 'Custom Role'}
                                </Badge>
                            </div>
                            <p className="text-muted-foreground">
                                Detail lengkap role dan permission yang dimiliki
                            </p>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center space-x-2">
                        <Button asChild>
                            <Link href={`/admin/roles/${role.id}/edit`}>
                                <Edit className="mr-2 h-4 w-4" />
                                Edit Role
                            </Link>
                        </Button>
                    </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Role Overview */}
                        <Card className="p-6">
                            <div className="flex items-center space-x-3 mb-6">
                                <Shield className="h-5 w-5 text-muted-foreground" />
                                <h3 className="text-lg font-medium">Informasi Role</h3>
                            </div>

                            <div className="grid gap-6 sm:grid-cols-2">
                                <div className="space-y-4">
                                    <div>
                                        <span className="text-sm text-muted-foreground">Nama Role</span>
                                        <p className="font-medium">{role.name}</p>
                                    </div>
                                    <div>
                                        <span className="text-sm text-muted-foreground">Guard</span>
                                        <p className="font-medium">{role.guard_name}</p>
                                    </div>
                                    <div>
                                        <span className="text-sm text-muted-foreground">Tipe Role</span>
                                        <p className="font-medium">
                                            {role.is_system_role ? 'System Role' : 'Custom Role'}
                                        </p>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <span className="text-sm text-muted-foreground">Total Users</span>
                                        <p className="font-medium">{role.users_count} users</p>
                                    </div>
                                    <div>
                                        <span className="text-sm text-muted-foreground">Total Permissions</span>
                                        <p className="font-medium">{(role.permissions || []).length} permissions</p>
                                    </div>
                                    <div>
                                        <span className="text-sm text-muted-foreground">Dibuat</span>
                                        <p className="font-medium">
                                            {new Date(role.created_at).toLocaleDateString('id-ID', {
                                                year: 'numeric',
                                                month: 'long',
                                                day: 'numeric'
                                            })}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </Card>

                        {/* Permissions */}
                        <Card className="p-6">
                            <div className="flex items-center space-x-3 mb-6">
                                <Key className="h-5 w-5 text-muted-foreground" />
                                <h3 className="text-lg font-medium">Permissions ({(role.permissions || []).length})</h3>
                            </div>

                            {Object.keys(rolePermissionsByGroup).length === 0 ? (
                                <div className="text-center py-8">
                                    <Key className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                    <p className="text-muted-foreground">Role ini belum memiliki permission</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {Object.entries(rolePermissionsByGroup).map(([groupName, permissions]) => (
                                        <Card key={groupName} className="p-4">
                                            <Collapsible open={expandedGroups.includes(groupName)}>
                                                <CollapsibleTrigger
                                                    onClick={() => toggleGroupExpanded(groupName)}
                                                    className="flex w-full items-center justify-between text-left"
                                                >
                                                    <div className="flex items-center space-x-3">
                                                        <div>
                                                            <div className="font-medium">
                                                                {formatGroupName(groupName)}
                                                            </div>
                                                            <div className="text-sm text-muted-foreground">
                                                                {permissions.length} permission(s)
                                                            </div>
                                                        </div>
                                                    </div>
                                                    {expandedGroups.includes(groupName) ? (
                                                        <ChevronDown className="h-4 w-4" />
                                                    ) : (
                                                        <ChevronRight className="h-4 w-4" />
                                                    )}
                                                </CollapsibleTrigger>
                                                <CollapsibleContent className="mt-3">
                                                    <div className="grid gap-2 sm:grid-cols-2">
                                                        {permissions.map((permission) => (
                                                            <Badge
                                                                key={permission.id}
                                                                variant="outline"
                                                                className="justify-start"
                                                            >
                                                                {formatPermissionName(permission.name)}
                                                            </Badge>
                                                        ))}
                                                    </div>
                                                </CollapsibleContent>
                                            </Collapsible>
                                        </Card>
                                    ))}
                                </div>
                            )}
                        </Card>

                        {/* Users with this Role */}
                        <Card className="p-6">
                            <div className="flex items-center space-x-3 mb-6">
                                <Users className="h-5 w-5 text-muted-foreground" />
                                <h3 className="text-lg font-medium">Users dengan Role ini ({role.users_count})</h3>
                            </div>

                            {(role.users || []).length === 0 ? (
                                <div className="text-center py-8">
                                    <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                    <p className="text-muted-foreground">Belum ada user yang menggunakan role ini</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {(role.users || []).map((user) => (
                                        <div key={user.id} className="flex items-center space-x-4 p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                                            <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                                                {user.avatar ? (
                                                    <img
                                                        src={user.avatar}
                                                        alt={user.name}
                                                        className="h-10 w-10 rounded-full object-cover"
                                                    />
                                                ) : (
                                                    <span className="text-sm font-medium">
                                                        {getInitials(user.name)}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-medium truncate">{user.name}</p>
                                                <p className="text-sm text-muted-foreground truncate">{user.email}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-sm text-muted-foreground">
                                                    Bergabung {new Date(user.created_at).toLocaleDateString('id-ID')}
                                                </p>
                                            </div>
                                            <Button variant="outline" size="sm" asChild>
                                                <Link href={`/admin/users/${user.id}`}>
                                                    Lihat
                                                </Link>
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {role.users_count > (role.users || []).length && (
                                <div className="mt-4 text-center">
                                    <Button variant="outline" asChild>
                                        <Link href={`/admin/users?role=${role.id}`}>
                                            Lihat Semua Users ({role.users_count})
                                        </Link>
                                    </Button>
                                </div>
                            )}
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Quick Stats */}
                        <Card className="p-6">
                            <h3 className="font-medium mb-4">Statistik Role</h3>
                            <div className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-muted-foreground">Total Users</span>
                                    <span className="font-medium">{role.users_count}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-muted-foreground">Total Permissions</span>
                                    <span className="font-medium">{(role.permissions || []).length}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-muted-foreground">Permission Groups</span>
                                    <span className="font-medium">{Object.keys(rolePermissionsByGroup).length}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-muted-foreground">Guard Type</span>
                                    <Badge variant="outline">{role.guard_name}</Badge>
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
                                    <p className="font-medium">
                                        {new Date(role.created_at).toLocaleDateString('id-ID', {
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit'
                                        })}
                                    </p>
                                </div>
                                <div>
                                    <span className="text-muted-foreground">Terakhir diupdate:</span>
                                    <p className="font-medium">
                                        {new Date(role.updated_at).toLocaleDateString('id-ID', {
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit'
                                        })}
                                    </p>
                                </div>
                            </div>
                        </Card>

                        {/* Actions */}
                        <Card className="p-6">
                            <h3 className="font-medium mb-4">Aksi</h3>
                            <div className="space-y-2">
                                <Button className="w-full" asChild>
                                    <Link href={`/admin/roles/${role.id}/edit`}>
                                        <Edit className="mr-2 h-4 w-4" />
                                        Edit Role
                                    </Link>
                                </Button>
                                <Button variant="outline" className="w-full" asChild>
                                    <Link href="/admin/roles/create">
                                        Buat Role Serupa
                                    </Link>
                                </Button>
                            </div>
                        </Card>

                        {/* System Role Warning */}
                        {role.is_system_role && (
                            <Card className="p-6 border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-950">
                                <h3 className="font-medium mb-3 text-orange-800 dark:text-orange-200">
                                    ⚠️ Role Sistem
                                </h3>
                                <div className="space-y-2 text-sm text-orange-700 dark:text-orange-300">
                                    <p>Role ini adalah role sistem yang penting untuk aplikasi.</p>
                                    <p>Berhati-hati saat mengubah permission atau menghapus role ini.</p>
                                </div>
                            </Card>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
