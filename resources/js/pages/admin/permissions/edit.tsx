import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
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
    ArrowLeft,
    Save,
    Shield,
    Users,
    AlertCircle,
    Trash2,
    Eye,
    Calendar,
    ShieldCheck,
    AlertTriangle,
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
    pivot?: {
        permission_id: number;
        role_id: number;
    };
}

interface Props {
    permission: Permission;
    roles?: Role[];
    permissionRoles?: string[];
    groups?: string[];
}

interface PermissionFormData {
    name: string;
    guard_name: string;
    roles: string[];
    [key: string]: any;
}

export default function EditPermission({ permission, roles, permissionRoles, groups }: Props) {
    const [data, setData] = useState<PermissionFormData>({
        name: permission.name,
        guard_name: permission.guard_name,
        roles: permissionRoles || [],
    });

    const [errors, setErrors] = useState<{[key: string]: string}>({});
    const [processing, setProcessing] = useState(false);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setProcessing(true);

        router.put(`/admin/permissions/${permission.id}`, data, {
            onError: (errors) => {
                setErrors(errors);
                setProcessing(false);
            },
            onSuccess: () => {
                setProcessing(false);
            },
        });
    };

    const handleDelete = () => {
        router.delete(`/admin/permissions/${permission.id}`, {
            onSuccess: () => {
                setShowDeleteDialog(false);
            },
        });
    };

    const handleRoleChange = (roleName: string, checked: boolean) => {
        setData(prev => ({
            ...prev,
            roles: checked
                ? [...(prev.roles || []), roleName]
                : (prev.roles || []).filter(r => r !== roleName)
        }));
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

    return (
        <AppLayout>
            <Head title={`Edit Permission - ${permission.name}`} />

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
                            <h1 className="text-3xl font-bold">Edit Permission</h1>
                            <p className="text-muted-foreground">
                                Ubah pengaturan permission {permission.name}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <Button variant="outline" asChild>
                            <Link href={`/admin/permissions/${permission.id}`}>
                                <Eye className="w-4 h-4 mr-2" />
                                Detail
                            </Link>
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={() => setShowDeleteDialog(true)}
                            disabled={!canDelete}
                        >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Hapus
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Form */}
                    <div className="lg:col-span-2 space-y-6">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Basic Information */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Shield className="w-5 h-5" />
                                        Informasi Permission
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="name">
                                            Nama Permission <span className="text-destructive">*</span>
                                        </Label>
                                        <Input
                                            id="name"
                                            placeholder="e.g., users-create, tryouts-delete"
                                            value={data.name}
                                            onChange={(e) => setData({ ...data, name: e.target.value })}
                                            className={errors.name ? 'border-destructive' : ''}
                                        />
                                        {errors.name && (
                                            <p className="text-sm text-destructive flex items-center gap-1">
                                                <AlertCircle className="w-4 h-4" />
                                                {errors.name}
                                            </p>
                                        )}
                                        <p className="text-sm text-muted-foreground">
                                            Gunakan format: [group]-[action] (contoh: users-create, tryouts-view)
                                        </p>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="guard_name">
                                            Guard Name <span className="text-destructive">*</span>
                                        </Label>
                                        <Select
                                            value={data.guard_name}
                                            onValueChange={(value) => setData({ ...data, guard_name: value })}
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="web">web</SelectItem>
                                                <SelectItem value="api">api</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        {errors.guard_name && (
                                            <p className="text-sm text-destructive flex items-center gap-1">
                                                <AlertCircle className="w-4 h-4" />
                                                {errors.guard_name}
                                            </p>
                                        )}
                                        <p className="text-sm text-muted-foreground">
                                            Pilih 'web' untuk aplikasi web, 'api' untuk API endpoint
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Role Assignment */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Users className="w-5 h-5" />
                                        Assignment ke Role
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-3">
                                        <p className="text-sm text-muted-foreground">
                                            Pilih role yang akan mendapatkan permission ini
                                        </p>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                            {(roles || []).map((role) => (
                                                <div
                                                    key={role.id}
                                                    className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-muted/50"
                                                >
                                                    <Checkbox
                                                        id={`role-${role.id}`}
                                                        checked={(data.roles || []).includes(role.name)}
                                                        onCheckedChange={(checked) =>
                                                            handleRoleChange(role.name, checked as boolean)
                                                        }
                                                    />
                                                    <div className="flex-1">
                                                        <label
                                                            htmlFor={`role-${role.id}`}
                                                            className="text-sm font-medium cursor-pointer"
                                                        >
                                                            {role.name}
                                                        </label>
                                                        <p className="text-xs text-muted-foreground">
                                                            {role.users_count} user(s)
                                                        </p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                        {errors.roles && (
                                            <p className="text-sm text-destructive flex items-center gap-1">
                                                <AlertCircle className="w-4 h-4" />
                                                {errors.roles}
                                            </p>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Action Buttons */}
                            <div className="flex items-center gap-3">
                                <Button type="submit" disabled={processing}>
                                    <Save className="w-4 h-4 mr-2" />
                                    {processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                                </Button>
                                <Button variant="ghost" asChild>
                                    <Link href="/admin/permissions">
                                        Batal
                                    </Link>
                                </Button>
                            </div>
                        </form>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Permission Info */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <ShieldCheck className="w-5 h-5" />
                                    Info Permission
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div>
                                        <Label className="text-sm font-medium">Grup</Label>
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
                                        <Label className="text-sm font-medium">Action</Label>
                                        <p className="mt-1 text-sm text-muted-foreground">
                                            {getPermissionAction(permission.name)}
                                        </p>
                                    </div>

                                    <div>
                                        <Label className="text-sm font-medium">Guard</Label>
                                        <p className="mt-1">
                                            <code className="text-sm bg-muted px-2 py-1 rounded">
                                                {permission.guard_name}
                                            </code>
                                        </p>
                                    </div>

                                    <div>
                                        <Label className="text-sm font-medium">Statistik</Label>
                                        <div className="mt-1 space-y-1">
                                            <div className="flex items-center justify-between text-sm">
                                                <span>Role:</span>
                                                <Badge variant="outline">{permission.roles_count}</Badge>
                                            </div>
                                            <div className="flex items-center justify-between text-sm">
                                                <span>User:</span>
                                                <Badge variant="outline">{permission.users_count}</Badge>
                                            </div>
                                        </div>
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
                                        <Label className="text-sm font-medium">Dibuat</Label>
                                        <p className="text-sm text-muted-foreground">
                                            {formatDate(permission.created_at)}
                                        </p>
                                    </div>
                                    <div>
                                        <Label className="text-sm font-medium">Diupdate</Label>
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
                                            Hapus semua assignment terlebih dahulu sebelum menghapus permission.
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
