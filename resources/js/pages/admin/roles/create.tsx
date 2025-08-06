import { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { useFlashMessages, useCrudMessages } from '@/hooks/use-flash-messages';
import { ArrowLeft, Save, Shield, ChevronDown, ChevronRight } from 'lucide-react';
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

interface Permission {
    id: number;
    name: string;
}

interface PermissionGroup {
    [key: string]: Permission[];
}

interface Props {
    permissions: PermissionGroup;
}

interface RoleFormData {
    name: string;
    guard_name: string;
    permissions: string[];
    [key: string]: any;
}

export default function CreateRole({ permissions }: Props) {
    const [expandedGroups, setExpandedGroups] = useState<string[]>(Object.keys(permissions));

    // Toast notifications
    useFlashMessages();
    const crudMessages = useCrudMessages();

    const { data, setData, post, processing, errors, reset } = useForm<RoleFormData>({
        name: '',
        guard_name: 'web',
        permissions: [],
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const loadingToast = crudMessages.showLoadingCreate();

        post('/admin/roles', {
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

    const handleSaveAndNew = (e: React.FormEvent) => {
        e.preventDefault();

        const loadingToast = crudMessages.showLoadingCreate();

        post('/admin/roles?save_and_new=1', {
            onSuccess: () => {
                crudMessages.toast.dismiss(loadingToast);
                crudMessages.showSuccessCreate('Role');
                reset();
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

    return (
        <AppLayout>
            <Head title="Tambah Role Baru" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center space-x-4">
                    <Button variant="outline" size="sm" asChild>
                        <Link href="/admin/roles">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Kembali
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Tambah Role Baru</h1>
                        <p className="text-muted-foreground">
                            Buat role baru dengan permission yang sesuai
                        </p>
                    </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Main Form */}
                    <div className="lg:col-span-2">
                        <Card className="p-6">
                            <form onSubmit={handleSubmit} className="space-y-6">
                                {/* Basic Information */}
                                <div className="space-y-4">
                                    <h3 className="text-lg font-medium">Informasi Dasar</h3>

                                    <div className="grid gap-4 md:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="name">Nama Role *</Label>
                                            <Input
                                                id="name"
                                                value={data.name}
                                                onChange={(e) => setData('name', e.target.value)}
                                                placeholder="Masukkan nama role"
                                                className={errors.name ? 'border-red-500' : ''}
                                            />
                                            {errors.name && (
                                                <p className="text-sm text-red-600">{errors.name}</p>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="guard_name">Guard Name *</Label>
                                            <Select value={data.guard_name} onValueChange={(value) => setData('guard_name', value)}>
                                                <SelectTrigger className={errors.guard_name ? 'border-red-500' : ''}>
                                                    <SelectValue placeholder="Pilih guard" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="web">Web</SelectItem>
                                                    <SelectItem value="api">API</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            {errors.guard_name && (
                                                <p className="text-sm text-red-600">{errors.guard_name}</p>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Permissions */}
                                <div className="space-y-4 border-t pt-6">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-lg font-medium">Permissions</h3>
                                        <p className="text-sm text-muted-foreground">
                                            {data.permissions.length} permission(s) dipilih
                                        </p>
                                    </div>

                                    <div className="space-y-4">
                                        {Object.entries(permissions).map(([groupName, groupPermissions]) => (
                                            <div key={groupName} className="border rounded-lg">
                                                <Collapsible
                                                    open={expandedGroups.includes(groupName)}
                                                    onOpenChange={() => toggleGroupExpanded(groupName)}
                                                >
                                                    <CollapsibleTrigger asChild>
                                                        <div className="flex items-center justify-between p-4 hover:bg-muted/50 cursor-pointer">
                                                            <div className="flex items-center space-x-3">
                                                                <Checkbox
                                                                    checked={isGroupChecked(groupName)}
                                                                    indeterminate={isGroupIndeterminate(groupName)}
                                                                    onCheckedChange={(checked) =>
                                                                        handleGroupToggle(groupName, checked as boolean)
                                                                    }
                                                                    onClick={(e) => e.stopPropagation()}
                                                                />
                                                                <div>
                                                                    <h4 className="font-medium">{formatGroupName(groupName)}</h4>
                                                                    <p className="text-sm text-muted-foreground">
                                                                        {groupPermissions.length} permission(s)
                                                                    </p>
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center space-x-2">
                                                                <Shield className="h-4 w-4 text-muted-foreground" />
                                                                {expandedGroups.includes(groupName) ? (
                                                                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                                                                ) : (
                                                                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                                                                )}
                                                            </div>
                                                        </div>
                                                    </CollapsibleTrigger>
                                                    <CollapsibleContent>
                                                        <div className="border-t p-4 bg-muted/25">
                                                            <div className="grid gap-3 md:grid-cols-2">
                                                                {groupPermissions.map((permission) => (
                                                                    <div key={permission.id} className="flex items-center space-x-2">
                                                                        <Checkbox
                                                                            id={`permission-${permission.id}`}
                                                                            checked={data.permissions.includes(permission.name)}
                                                                            onCheckedChange={(checked) =>
                                                                                handlePermissionChange(permission.name, checked as boolean)
                                                                            }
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
                                                        </div>
                                                    </CollapsibleContent>
                                                </Collapsible>
                                            </div>
                                        ))}
                                    </div>

                                    {errors.permissions && (
                                        <p className="text-sm text-red-600">{errors.permissions}</p>
                                    )}
                                </div>

                                {/* Submit Buttons */}
                                <div className="flex justify-end space-x-4 pt-6 border-t">
                                    <Button type="button" variant="outline" asChild>
                                        <Link href="/admin/roles">Batal</Link>
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={handleSaveAndNew}
                                        disabled={processing}
                                    >
                                        <Save className="mr-2 h-4 w-4" />
                                        {processing ? 'Menyimpan...' : 'Simpan & Buat Lagi'}
                                    </Button>
                                    <Button type="submit" disabled={processing}>
                                        <Save className="mr-2 h-4 w-4" />
                                        {processing ? 'Menyimpan...' : 'Simpan & Tutup'}
                                    </Button>
                                </div>
                            </form>
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        <Card className="p-6">
                            <h3 className="text-lg font-medium mb-4">Panduan</h3>
                            <div className="space-y-3 text-sm text-muted-foreground">
                                <div>
                                    <strong>Nama Role:</strong>
                                    <p className="mt-1">
                                        Gunakan nama yang deskriptif seperti "editor", "moderator", atau "student"
                                    </p>
                                </div>
                                <div>
                                    <strong>Guard Name:</strong>
                                    <ul className="mt-1 space-y-1 ml-4 list-disc">
                                        <li><strong>Web:</strong> Untuk autentikasi web session</li>
                                        <li><strong>API:</strong> Untuk autentikasi API token</li>
                                    </ul>
                                </div>
                                <div>
                                    <strong>Permissions:</strong>
                                    <p className="mt-1">
                                        Pilih permission yang sesuai dengan tanggung jawab role ini.
                                        Gunakan checkbox group header untuk memilih semua permission dalam kategori.
                                    </p>
                                </div>
                            </div>
                        </Card>

                        <Card className="p-6">
                            <h3 className="text-lg font-medium mb-4">Tips Keamanan</h3>
                            <div className="space-y-3 text-sm text-muted-foreground">
                                <p>
                                    Berikan hanya permission yang benar-benar diperlukan untuk role ini (Principle of Least Privilege).
                                </p>
                                <p>
                                    Hindari memberikan permission sistem administrasi kecuali benar-benar diperlukan.
                                </p>
                                <p>
                                    Review dan audit permission secara berkala untuk memastikan keamanan sistem.
                                </p>
                            </div>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
