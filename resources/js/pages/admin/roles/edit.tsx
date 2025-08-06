import { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { useFlashMessages, useCrudMessages } from '@/hooks/use-flash-messages';
import { ArrowLeft, Save, Shield, ChevronDown, ChevronRight, Trash2 } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

interface Permission {
    id: number;
    name: string;
}

interface PermissionGroup {
    [key: string]: Permission[];
}

interface Role {
    id: number;
    name: string;
    guard_name: string;
    users_count: number;
    permissions: Permission[];
    is_system_role: boolean;
    created_at: string;
    updated_at: string;
}

interface Props {
    role: Role;
    permissions: PermissionGroup;
}

interface RoleFormData {
    name: string;
    guard_name: string;
    permissions: string[];
    [key: string]: any;
}

export default function EditRole({ role, permissions }: Props) {
    const [expandedGroups, setExpandedGroups] = useState<string[]>(Object.keys(permissions));

    // Toast notifications
    useFlashMessages();
    const crudMessages = useCrudMessages();

    const { data, setData, put, processing, errors, delete: destroy } = useForm<RoleFormData>({
        name: role.name,
        guard_name: role.guard_name,
        permissions: role.permissions.map(p => p.name),
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const loadingToast = crudMessages.showLoadingUpdate();

        put(`/admin/roles/${role.id}`, {
            onSuccess: () => {
                crudMessages.toast.dismiss(loadingToast);
                // Success message akan muncul di halaman index dari Laravel flash
            },
            onError: () => {
                crudMessages.toast.dismiss(loadingToast);
            },
            onFinish: () => {
                crudMessages.toast.dismiss(loadingToast);
            },
        });
    };

    const handleDelete = () => {
        const loadingToast = crudMessages.showLoadingDelete();

        destroy(`/admin/roles/${role.id}`, {
            onSuccess: () => {
                crudMessages.toast.dismiss(loadingToast);
                // Success message akan muncul di halaman index dari Laravel flash
            },
            onError: () => {
                crudMessages.toast.dismiss(loadingToast);
            },
            onFinish: () => {
                crudMessages.toast.dismiss(loadingToast);
            },
        });
    };

    const handlePermissionChange = (permissionName: string, checked: boolean) => {
        if (checked) {
            setData('permissions', [...data.permissions, permissionName]);
        } else {
            setData('permissions', data.permissions.filter(p => p !== permissionName));
        }
    };

    const handleGroupToggle = (groupName: string, checked: boolean) => {
        const groupPermissions = permissions[groupName].map(p => p.name);

        if (checked) {
            // Add all permissions from this group
            const newPermissions = [...data.permissions];
            groupPermissions.forEach(permissionName => {
                if (!newPermissions.includes(permissionName)) {
                    newPermissions.push(permissionName);
                }
            });
            setData('permissions', newPermissions);
        } else {
            // Remove all permissions from this group
            setData('permissions', data.permissions.filter(p => !groupPermissions.includes(p)));
        }
    };

    const isGroupChecked = (groupName: string) => {
        const groupPermissions = permissions[groupName].map(p => p.name);
        return groupPermissions.length > 0 && groupPermissions.every(p => data.permissions.includes(p));
    };

    const isGroupIndeterminate = (groupName: string) => {
        const groupPermissions = permissions[groupName].map(p => p.name);
        const checkedCount = groupPermissions.filter(p => data.permissions.includes(p)).length;
        return checkedCount > 0 && checkedCount < groupPermissions.length;
    };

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

    const canDelete = !role.is_system_role && role.users_count === 0;

    return (
        <AppLayout>
            <Head title={`Edit Role: ${role.name}`} />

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
                            <h1 className="text-3xl font-bold tracking-tight">Edit Role</h1>
                            <p className="text-muted-foreground">
                                Update role "{role.name}" dan permission-nya
                            </p>
                        </div>
                    </div>

                    {/* Delete Button */}
                    {canDelete && (
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button variant="destructive" size="sm">
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Hapus Role
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>Hapus Role</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        Apakah Anda yakin ingin menghapus role "{role.name}"?
                                        Tindakan ini tidak dapat dibatalkan.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>Batal</AlertDialogCancel>
                                    <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                                        Ya, Hapus
                                    </AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    )}
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Main Form */}
                    <div className="lg:col-span-2">
                        <Card className="p-6">
                            <form onSubmit={handleSubmit} className="space-y-6">
                                {/* Basic Information */}
                                <div className="space-y-4">
                                    <h3 className="text-lg font-medium">Informasi Dasar</h3>

                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div>
                                            <Label htmlFor="name">Nama Role</Label>
                                            <Input
                                                id="name"
                                                type="text"
                                                value={data.name}
                                                onChange={(e) => setData('name', e.target.value)}
                                                placeholder="Masukkan nama role"
                                                disabled={role.is_system_role}
                                                className={errors.name ? 'border-destructive' : ''}
                                            />
                                            {errors.name && (
                                                <p className="mt-1 text-sm text-destructive">{errors.name}</p>
                                            )}
                                            {role.is_system_role && (
                                                <p className="mt-1 text-sm text-muted-foreground">
                                                    Nama role sistem tidak dapat diubah
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <Label htmlFor="guard_name">Guard</Label>
                                            <Select
                                                value={data.guard_name}
                                                onValueChange={(value) => setData('guard_name', value)}
                                                disabled={role.is_system_role}
                                            >
                                                <SelectTrigger className={errors.guard_name ? 'border-destructive' : ''}>
                                                    <SelectValue placeholder="Pilih guard" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="web">Web</SelectItem>
                                                    <SelectItem value="api">API</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            {errors.guard_name && (
                                                <p className="mt-1 text-sm text-destructive">{errors.guard_name}</p>
                                            )}
                                            {role.is_system_role && (
                                                <p className="mt-1 text-sm text-muted-foreground">
                                                    Guard role sistem tidak dapat diubah
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Permissions */}
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-lg font-medium">Permission Management</h3>
                                        <div className="text-sm text-muted-foreground">
                                            {data.permissions.length} dari {Object.values(permissions).flat().length} permission dipilih
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        {Object.entries(permissions).map(([groupName, groupPermissions]) => (
                                            <Card key={groupName} className="p-4">
                                                <Collapsible open={expandedGroups.includes(groupName)}>
                                                    <CollapsibleTrigger
                                                        onClick={() => toggleGroupExpanded(groupName)}
                                                        className="flex w-full items-center justify-between text-left"
                                                    >
                                                        <div className="flex items-center space-x-3">
                                                            <Checkbox
                                                                checked={isGroupChecked(groupName)}
                                                                indeterminate={isGroupIndeterminate(groupName)}
                                                                onCheckedChange={(checked) => handleGroupToggle(groupName, !!checked)}
                                                                onClick={(e) => e.stopPropagation()}
                                                            />
                                                            <div>
                                                                <div className="font-medium">
                                                                    {formatGroupName(groupName)}
                                                                </div>
                                                                <div className="text-sm text-muted-foreground">
                                                                    {groupPermissions.filter(p => data.permissions.includes(p.name)).length} / {groupPermissions.length} permission
                                                                </div>
                                                            </div>
                                                        </div>
                                                        {expandedGroups.includes(groupName) ? (
                                                            <ChevronDown className="h-4 w-4" />
                                                        ) : (
                                                            <ChevronRight className="h-4 w-4" />
                                                        )}
                                                    </CollapsibleTrigger>
                                                    <CollapsibleContent className="mt-3 space-y-2">
                                                        <div className="grid gap-2 sm:grid-cols-2">
                                                            {groupPermissions.map((permission) => (
                                                                <div key={permission.id} className="flex items-center space-x-2">
                                                                    <Checkbox
                                                                        id={`permission-${permission.id}`}
                                                                        checked={data.permissions.includes(permission.name)}
                                                                        onCheckedChange={(checked) => handlePermissionChange(permission.name, !!checked)}
                                                                    />
                                                                    <Label
                                                                        htmlFor={`permission-${permission.id}`}
                                                                        className="text-sm font-normal cursor-pointer"
                                                                    >
                                                                        {formatPermissionName(permission.name)}
                                                                    </Label>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </CollapsibleContent>
                                                </Collapsible>
                                            </Card>
                                        ))}
                                    </div>

                                    {errors.permissions && (
                                        <p className="text-sm text-destructive">{errors.permissions}</p>
                                    )}
                                </div>

                                {/* Form Actions */}
                                <div className="flex items-center justify-between pt-6 border-t">
                                    <Button variant="outline" asChild>
                                        <Link href="/admin/roles">Batal</Link>
                                    </Button>
                                    <Button type="submit" disabled={processing}>
                                        <Save className="mr-2 h-4 w-4" />
                                        {processing ? 'Menyimpan...' : 'Update Role'}
                                    </Button>
                                </div>
                            </form>
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Role Information */}
                        <Card className="p-6">
                            <div className="flex items-center space-x-3 mb-4">
                                <Shield className="h-5 w-5 text-muted-foreground" />
                                <h3 className="font-medium">Informasi Role</h3>
                            </div>
                            <div className="space-y-3 text-sm">
                                <div>
                                    <span className="text-muted-foreground">ID:</span>
                                    <span className="ml-2 font-mono">{role.id}</span>
                                </div>
                                <div>
                                    <span className="text-muted-foreground">Tipe:</span>
                                    <span className={`ml-2 px-2 py-1 rounded-full text-xs ${
                                        role.is_system_role
                                            ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                                            : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                    }`}>
                                        {role.is_system_role ? 'System Role' : 'Custom Role'}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-muted-foreground">Users:</span>
                                    <span className="ml-2 font-medium">{role.users_count}</span>
                                </div>
                                <div>
                                    <span className="text-muted-foreground">Dibuat:</span>
                                    <span className="ml-2">{new Date(role.created_at).toLocaleDateString('id-ID')}</span>
                                </div>
                                <div>
                                    <span className="text-muted-foreground">Diupdate:</span>
                                    <span className="ml-2">{new Date(role.updated_at).toLocaleDateString('id-ID')}</span>
                                </div>
                            </div>
                        </Card>

                        {/* Tips */}
                        <Card className="p-6">
                            <h3 className="font-medium mb-3">Tips Edit Role</h3>
                            <div className="space-y-2 text-sm text-muted-foreground">
                                <p>• Role sistem tidak dapat diubah nama atau guard-nya</p>
                                <p>• Permission dapat dikelola dengan mudah menggunakan group checkbox</p>
                                <p>• Role tidak dapat dihapus jika masih digunakan oleh user</p>
                                <p>• Perubahan permission akan langsung terrefleksi ke user yang memiliki role ini</p>
                            </div>
                        </Card>

                        {/* Warning for System Roles */}
                        {role.is_system_role && (
                            <Card className="p-6 border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-950">
                                <h3 className="font-medium mb-3 text-orange-800 dark:text-orange-200">
                                    ⚠️ Role Sistem
                                </h3>
                                <div className="space-y-2 text-sm text-orange-700 dark:text-orange-300">
                                    <p>Role ini adalah role sistem yang kritis untuk aplikasi.</p>
                                    <p>Hanya permission yang dapat dimodifikasi. Hati-hati dalam mengubah permission.</p>
                                </div>
                            </Card>
                        )}

                        {/* Warning for Roles with Users */}
                        {role.users_count > 0 && (
                            <Card className="p-6 border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950">
                                <h3 className="font-medium mb-3 text-yellow-800 dark:text-yellow-200">
                                    👥 Role Digunakan
                                </h3>
                                <div className="space-y-2 text-sm text-yellow-700 dark:text-yellow-300">
                                    <p>Role ini digunakan oleh {role.users_count} user.</p>
                                    <p>Perubahan permission akan mempengaruhi akses semua user tersebut.</p>
                                </div>
                            </Card>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
