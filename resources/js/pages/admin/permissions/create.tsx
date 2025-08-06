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
    ArrowLeft,
    Save,
    Plus,
    Shield,
    Users,
    AlertCircle,
    HelpCircle,
    Code,
    Lightbulb,
    CheckCircle,
} from 'lucide-react';

interface Role {
    id: number;
    name: string;
    guard_name: string;
    users_count: number;
}

interface Props {
    roles: Role[];
    groups: string[];
}

interface PermissionFormData {
    name: string;
    guard_name: string;
    roles: string[];
    [key: string]: any;
}

export default function CreatePermission({ roles, groups }: Props) {
    const [data, setData] = useState<PermissionFormData>({
        name: '',
        guard_name: 'web',
        roles: [],
    });

    const [errors, setErrors] = useState<{[key: string]: string}>({});
    const [processing, setProcessing] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setProcessing(true);

        router.post('/admin/permissions', data, {
            onError: (errors) => {
                setErrors(errors);
                setProcessing(false);
            },
            onSuccess: () => {
                setProcessing(false);
            },
        });
    };

    const handleSaveAndNew = (e: React.FormEvent) => {
        e.preventDefault();
        setProcessing(true);

        router.post('/admin/permissions', { ...data, save_and_new: true }, {
            onError: (errors) => {
                setErrors(errors);
                setProcessing(false);
            },
            onSuccess: () => {
                setData({
                    name: '',
                    guard_name: 'web',
                    roles: [],
                });
                setProcessing(false);
            },
        });
    };

    const handleRoleChange = (roleName: string, checked: boolean) => {
        setData(prev => ({
            ...prev,
            roles: checked
                ? [...prev.roles, roleName]
                : prev.roles.filter(r => r !== roleName)
        }));
    };

    const formatGroupName = (groupName: string) => {
        const names = {
            'dashboard': 'Dashboard',
            'users': 'Manajemen User',
            'roles': 'Manajemen Role',
            'permissions': 'Manajemen Permission',
            'tryouts': 'Sistem Tryout',
            'questions': 'Manajemen Soal',
            'videos': 'Manajemen Video',
            'reports': 'Laporan & Analitik',
            'classes': 'Manajemen Kelas',
            'system': 'Sistem & Keamanan',
            'news': 'Berita & Events',
            'recommendations': 'Rekomendasi',
            'premium': 'Fitur Premium',
            'guest': 'Limitasi Guest',
        };
        return names[groupName as keyof typeof names] || groupName;
    };

    const getGroupColor = (groupName: string) => {
        const colors = {
            'dashboard': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
            'users': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
            'roles': 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
            'permissions': 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300',
            'tryouts': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
            'questions': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
            'videos': 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
            'reports': 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300',
            'classes': 'bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-300',
            'system': 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300',
        };
        return colors[groupName as keyof typeof colors] || 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    };

    const generatePermissionSuggestion = (group: string) => {
        const suggestions = {
            'dashboard': ['dashboard-access'],
            'users': ['users-access', 'users-view', 'users-create', 'users-update', 'users-delete'],
            'roles': ['roles-access', 'roles-view', 'roles-create', 'roles-update', 'roles-delete'],
            'permissions': ['permissions-access', 'permissions-view', 'permissions-create', 'permissions-update', 'permissions-delete'],
            'tryouts': ['tryouts-access', 'tryouts-view', 'tryouts-create', 'tryouts-update', 'tryouts-delete', 'tryouts-publish'],
            'questions': ['questions-access', 'questions-view', 'questions-create', 'questions-update', 'questions-delete'],
            'videos': ['videos-access', 'videos-view', 'videos-create', 'videos-update', 'videos-delete'],
            'reports': ['reports-access', 'reports-view', 'reports-export'],
            'classes': ['classes-access', 'classes-view', 'classes-create', 'classes-update', 'classes-delete'],
            'system': ['system-settings-access', 'system-monitoring', 'system-backup'],
        };
        return suggestions[group as keyof typeof suggestions] || [];
    };

    return (
        <AppLayout>
            <Head title="Tambah Permission" />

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
                            <h1 className="text-3xl font-bold">Tambah Permission</h1>
                            <p className="text-muted-foreground">
                                Buat permission baru untuk sistem
                            </p>
                        </div>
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
                                            Pilih role yang akan mendapatkan permission ini (opsional)
                                        </p>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                            {roles.map((role) => (
                                                <div
                                                    key={role.id}
                                                    className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-muted/50"
                                                >
                                                    <Checkbox
                                                        id={`role-${role.id}`}
                                                        checked={data.roles.includes(role.name)}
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
                                    {processing ? 'Menyimpan...' : 'Simpan'}
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={handleSaveAndNew}
                                    disabled={processing}
                                >
                                    <Plus className="w-4 h-4 mr-2" />
                                    Simpan & Buat Lagi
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
                        {/* Permission Groups */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Lightbulb className="w-5 h-5" />
                                    Grup Permission
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    <p className="text-sm text-muted-foreground">
                                        Grup permission yang tersedia di sistem:
                                    </p>
                                    <div className="space-y-2">
                                        {groups.map((group) => (
                                            <div key={group} className="flex items-center justify-between">
                                                <Badge
                                                    variant="secondary"
                                                    className={getGroupColor(group)}
                                                >
                                                    {formatGroupName(group)}
                                                </Badge>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => {
                                                        const suggestions = generatePermissionSuggestion(group);
                                                        if (suggestions.length > 0) {
                                                            setData({ ...data, name: suggestions[0] });
                                                        }
                                                    }}
                                                >
                                                    <Code className="w-3 h-3" />
                                                </Button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Permission Naming Convention */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <HelpCircle className="w-5 h-5" />
                                    Konvensi Penamaan
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    <div className="text-sm">
                                        <p className="font-medium mb-2">Format: [group]-[action]</p>
                                        <div className="space-y-2">
                                            <div className="flex items-center gap-2">
                                                <CheckCircle className="w-3 h-3 text-green-500" />
                                                <code className="text-xs bg-muted px-1 rounded">users-create</code>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <CheckCircle className="w-3 h-3 text-green-500" />
                                                <code className="text-xs bg-muted px-1 rounded">tryouts-delete</code>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <CheckCircle className="w-3 h-3 text-green-500" />
                                                <code className="text-xs bg-muted px-1 rounded">reports-export</code>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="text-sm">
                                        <p className="font-medium mb-2">Action umum:</p>
                                        <ul className="space-y-1 text-muted-foreground">
                                            <li>• access - akses modul</li>
                                            <li>• view - melihat data</li>
                                            <li>• create - membuat data</li>
                                            <li>• update - mengubah data</li>
                                            <li>• delete - menghapus data</li>
                                            <li>• export - export data</li>
                                        </ul>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Security Notice */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <AlertCircle className="w-5 h-5 text-amber-500" />
                                    Catatan Keamanan
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-2 text-sm text-muted-foreground">
                                    <p>• Permission yang dibuat akan langsung aktif</p>
                                    <p>• Gunakan nama yang deskriptif dan konsisten</p>
                                    <p>• Hindari duplikasi nama permission</p>
                                    <p>• Test permission setelah membuat</p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
