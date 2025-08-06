import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
    Plus,
    Shield,
    Users,
    Settings,
    Search,
    MoreVertical,
    Eye,
    Edit,
    Trash2,
    Download,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    Filter,
    ShieldCheck,
    UserCheck,
    AlertTriangle,
    X,
} from 'lucide-react';

interface Permission {
    id: number;
    name: string;
    guard_name: string;
    created_at: string;
    roles_count: number;
    users_count: number;
}

interface Statistics {
    total_permissions: number;
    total_roles: number;
    permissions_with_roles: number;
    unused_permissions: number;
}

interface Props {
    permissions: {
        data: Permission[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number;
        to: number;
        links: Array<{
            url: string | null;
            label: string;
            active: boolean;
        }>;
    };
    statistics: Statistics;
    guards: string[];
    groups: string[];
    filters: {
        search?: string;
        guard_name?: string;
        group?: string;
        sort?: string;
        order?: string;
    };
}

export default function PermissionsIndex({ permissions, statistics, guards, groups, filters }: Props) {
    const [search, setSearch] = useState(filters.search || '');
    const [guardFilter, setGuardFilter] = useState(filters.guard_name || '');
    const [groupFilter, setGroupFilter] = useState(filters.group || '');
    const [selectedPermissions, setSelectedPermissions] = useState<number[]>([]);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [permissionToDelete, setPermissionToDelete] = useState<Permission | null>(null);

    const handleSearch = (value: string) => {
        setSearch(value);
        router.get('/admin/permissions', {
            ...filters,
            search: value,
            page: 1,
        }, {
            preserveState: true,
            replace: true,
        });
    };

    const handleFilterChange = (key: string, value: string) => {
        const newFilters = { ...filters, [key]: value, page: 1 };
        if (!value) delete newFilters[key as keyof typeof newFilters];

        router.get('/admin/permissions', newFilters, {
            preserveState: true,
            replace: true,
        });
    };

    const handleSort = (field: string) => {
        const order = filters.sort === field && filters.order === 'asc' ? 'desc' : 'asc';
        router.get('/admin/permissions', {
            ...filters,
            sort: field,
            order,
        }, {
            preserveState: true,
            replace: true,
        });
    };

    const handleSelectPermission = (permissionId: number) => {
        setSelectedPermissions(prev =>
            prev.includes(permissionId)
                ? prev.filter(id => id !== permissionId)
                : [...prev, permissionId]
        );
    };

    const handleSelectAll = () => {
        if (selectedPermissions.length === permissions.data.length) {
            setSelectedPermissions([]);
        } else {
            setSelectedPermissions(permissions.data.map(permission => permission.id));
        }
    };

    const handleDelete = (permission: Permission) => {
        setPermissionToDelete(permission);
        setShowDeleteDialog(true);
    };

    const confirmDelete = () => {
        if (permissionToDelete) {
            router.delete(`/admin/permissions/${permissionToDelete.id}`, {
                onSuccess: () => {
                    setShowDeleteDialog(false);
                    setPermissionToDelete(null);
                },
            });
        }
    };

    const handleExport = () => {
        router.get('/admin/permissions/export', filters);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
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

    const StatCard = ({ icon: Icon, title, value, color }: {
        icon: any;
        title: string;
        value: number;
        color: string;
    }) => (
        <Card>
            <CardContent className="p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-muted-foreground">{title}</p>
                        <p className="text-2xl font-bold">{value.toLocaleString()}</p>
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
            <Head title="Manajemen Permission" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold">Manajemen Permission</h1>
                        <p className="text-muted-foreground">
                            Kelola hak akses dan permission sistem
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Button
                            variant="outline"
                            onClick={handleExport}
                        >
                            <Download className="w-4 h-4 mr-2" />
                            Export
                        </Button>
                        <Button asChild>
                            <Link href="/admin/permissions/create">
                                <Plus className="w-4 h-4 mr-2" />
                                Tambah Permission
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Statistics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatCard
                        icon={Shield}
                        title="Total Permission"
                        value={statistics.total_permissions}
                        color="bg-blue-500"
                    />
                    <StatCard
                        icon={ShieldCheck}
                        title="Permission dengan Role"
                        value={statistics.permissions_with_roles}
                        color="bg-green-500"
                    />
                    <StatCard
                        icon={AlertTriangle}
                        title="Permission Tidak Digunakan"
                        value={statistics.unused_permissions}
                        color="bg-yellow-500"
                    />
                    <StatCard
                        icon={Users}
                        title="Total Role"
                        value={statistics.total_roles}
                        color="bg-purple-500"
                    />
                </div>

                {/* Filters & Search */}
                <Card>
                    <CardContent className="p-6">
                        <div className="flex flex-col lg:flex-row gap-4">
                            {/* Search */}
                            <div className="flex-1">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                                    <Input
                                        placeholder="Cari permission..."
                                        value={search}
                                        onChange={(e) => handleSearch(e.target.value)}
                                        className="pl-10"
                                    />
                                </div>
                            </div>

                            {/* Filters */}
                            <div className="flex gap-3">
                                <Select
                                    value={guardFilter}
                                    onValueChange={(value) => {
                                        setGuardFilter(value);
                                        handleFilterChange('guard_name', value);
                                    }}
                                >
                                    <SelectTrigger className="w-40">
                                        <SelectValue placeholder="Guard" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Semua Guard</SelectItem>
                                        {guards.map((guard) => (
                                            <SelectItem key={guard} value={guard}>
                                                {guard}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>

                                <Select
                                    value={groupFilter}
                                    onValueChange={(value) => {
                                        setGroupFilter(value);
                                        handleFilterChange('group', value);
                                    }}
                                >
                                    <SelectTrigger className="w-40">
                                        <SelectValue placeholder="Grup" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Semua Grup</SelectItem>
                                        {groups.map((group) => (
                                            <SelectItem key={group} value={group}>
                                                {group}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>

                                {(search || guardFilter || groupFilter) && (
                                    <Button
                                        variant="outline"
                                        onClick={() => {
                                            setSearch('');
                                            setGuardFilter('');
                                            setGroupFilter('');
                                            router.get('/admin/permissions');
                                        }}
                                    >
                                        <X className="w-4 h-4" />
                                    </Button>
                                )}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Permissions Table */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <CardTitle className="flex items-center gap-2">
                                <Shield className="w-5 h-5" />
                                Daftar Permission
                            </CardTitle>
                            {selectedPermissions.length > 0 && (
                                <div className="flex items-center gap-2">
                                    <span className="text-sm text-muted-foreground">
                                        {selectedPermissions.length} dipilih
                                    </span>
                                    <Button variant="destructive" size="sm">
                                        <Trash2 className="w-4 h-4 mr-2" />
                                        Hapus Terpilih
                                    </Button>
                                </div>
                            )}
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b">
                                        <th className="text-left p-3">
                                            <input
                                                type="checkbox"
                                                checked={selectedPermissions.length === permissions.data.length}
                                                onChange={handleSelectAll}
                                                className="rounded"
                                            />
                                        </th>
                                        <th
                                            className="text-left p-3 cursor-pointer hover:bg-muted/50"
                                            onClick={() => handleSort('name')}
                                        >
                                            Nama Permission
                                        </th>
                                        <th className="text-left p-3">Grup</th>
                                        <th
                                            className="text-left p-3 cursor-pointer hover:bg-muted/50"
                                            onClick={() => handleSort('guard_name')}
                                        >
                                            Guard
                                        </th>
                                        <th
                                            className="text-left p-3 cursor-pointer hover:bg-muted/50"
                                            onClick={() => handleSort('created_at')}
                                        >
                                            Dibuat
                                        </th>
                                        <th className="text-center p-3">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {permissions.data.map((permission) => (
                                        <tr key={permission.id} className="border-b hover:bg-muted/50">
                                            <td className="p-3">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedPermissions.includes(permission.id)}
                                                    onChange={() => handleSelectPermission(permission.id)}
                                                    className="rounded"
                                                />
                                            </td>
                                            <td className="p-3">
                                                <div className="font-medium">{permission.name}</div>
                                            </td>
                                            <td className="p-3">
                                                <Badge
                                                    variant="secondary"
                                                    className={getPermissionGroupColor(permission.name)}
                                                >
                                                    {permission.name.split('-')[0]}
                                                </Badge>
                                            </td>
                                            <td className="p-3">
                                                <code className="text-sm bg-muted px-2 py-1 rounded">
                                                    {permission.guard_name}
                                                </code>
                                            </td>
                                            <td className="p-3 text-sm text-muted-foreground">
                                                {formatDate(permission.created_at)}
                                            </td>
                                            <td className="p-3 text-center">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="sm">
                                                            <MoreVertical className="w-4 h-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem asChild>
                                                            <Link href={`/admin/permissions/${permission.id}`}>
                                                                <Eye className="w-4 h-4 mr-2" />
                                                                Detail
                                                            </Link>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem asChild>
                                                            <Link href={`/admin/permissions/${permission.id}/edit`}>
                                                                <Edit className="w-4 h-4 mr-2" />
                                                                Edit
                                                            </Link>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem
                                                            className="text-destructive"
                                                            onClick={() => handleDelete(permission)}
                                                        >
                                                            <Trash2 className="w-4 h-4 mr-2" />
                                                            Hapus
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {permissions.last_page > 1 && (
                            <div className="flex items-center justify-between mt-6">
                                <div className="text-sm text-muted-foreground">
                                    Menampilkan {permissions.from} sampai {permissions.to} dari {permissions.total} permission
                                </div>
                                <div className="flex items-center gap-2">
                                    {permissions.links.map((link, index) => (
                                        <Button
                                            key={index}
                                            variant={link.active ? "default" : "outline"}
                                            size="sm"
                                            onClick={() => link.url && router.get(link.url)}
                                            disabled={!link.url}
                                        >
                                            {link.label === "&laquo; Previous" ? <ChevronLeft className="w-4 h-4" /> :
                                             link.label === "Next &raquo;" ? <ChevronRight className="w-4 h-4" /> :
                                             link.label}
                                        </Button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Hapus Permission</AlertDialogTitle>
                        <AlertDialogDescription>
                            Apakah Anda yakin ingin menghapus permission "{permissionToDelete?.name}"?
                            Tindakan ini tidak dapat dibatalkan.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Batal</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={confirmDelete}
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
