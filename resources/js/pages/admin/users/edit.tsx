import { useState } from 'react';
import { Head, Link, useForm, router } from '@inertiajs/react';
import { useFlashMessages, useCrudMessages } from '@/hooks/use-flash-messages';
import { ArrowLeft, Save, Eye, EyeOff, User, Trash2 } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

interface Role {
    id: number;
    name: string;
}

interface User {
    id: number;
    name: string;
    email: string;
    status: 'active' | 'inactive' | 'suspended';
    premium_until?: string;
    created_at: string;
    roles: Array<{ name: string }>;
    avatar_url?: string;
}

interface Props {
    user: User;
    roles: Role[];
}

interface UserEditFormData {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
    role: string;
    status: string;
    premium_until: string;
    avatar: File | null;
    [key: string]: any;
}

const statusColors = {
    active: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
    inactive: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300',
    suspended: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
};

export default function EditUser({ user, roles }: Props) {
    const [showPassword, setShowPassword] = useState(false);
    const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false);

    // Toast notifications
    useFlashMessages();
    const crudMessages = useCrudMessages();

    const { data, setData, put, post, processing, errors } = useForm<UserEditFormData>({
        name: user.name,
        email: user.email,
        password: '',
        password_confirmation: '',
        role: user.roles[0]?.name || '',
        status: user.status,
        premium_until: user.premium_until ? user.premium_until.split('T')[0] : '',
        avatar: null,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const loadingToast = crudMessages.showLoadingUpdate();

        // Use router.post with FormData for file uploads since PUT doesn't support files properly
        const formData = new FormData();
        formData.append('_method', 'PUT');
        formData.append('name', data.name);
        formData.append('email', data.email);
        formData.append('role', data.role);
        formData.append('status', data.status);
        if (data.password) formData.append('password', data.password);
        if (data.password_confirmation) formData.append('password_confirmation', data.password_confirmation);
        if (data.premium_until) formData.append('premium_until', data.premium_until);
        if (data.avatar) formData.append('avatar', data.avatar);

        router.post(`/admin/users/${user.id}`, formData, {
            onFinish: () => {
                crudMessages.toast.dismiss(loadingToast);
                // Success message akan muncul di halaman index dari Laravel flash
            },
        });
    };

    const handleUpdateAndStay = (e: React.FormEvent) => {
        e.preventDefault();

        const loadingToast = crudMessages.showLoadingUpdate();

        // Use router.post with FormData for file uploads since PUT doesn't support files properly
        const formData = new FormData();
        formData.append('_method', 'PUT');
        formData.append('name', data.name);
        formData.append('email', data.email);
        formData.append('role', data.role);
        formData.append('status', data.status);
        if (data.password) formData.append('password', data.password);
        if (data.password_confirmation) formData.append('password_confirmation', data.password_confirmation);
        if (data.premium_until) formData.append('premium_until', data.premium_until);
        if (data.avatar) formData.append('avatar', data.avatar);

        router.post(`/admin/users/${user.id}?update_and_stay=1`, formData, {
            onSuccess: () => {
                crudMessages.toast.dismiss(loadingToast);
                crudMessages.showSuccessUpdate('User');
            },
            onError: () => {
                crudMessages.toast.dismiss(loadingToast);
            },
            onFinish: () => {
                crudMessages.toast.dismiss(loadingToast);
            },
        });
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    return (
        <AppLayout>
            <Head title={`Edit User - ${user.name}`} />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center space-x-4">
                    <Button variant="outline" size="sm" asChild>
                        <Link href="/admin/users">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Kembali
                        </Link>
                    </Button>
                    <div className="flex-1">
                        <h1 className="text-3xl font-bold tracking-tight">Edit User</h1>
                        <p className="text-muted-foreground">
                            Perbarui informasi untuk {user.name}
                        </p>
                    </div>
                    <Button variant="outline" asChild>
                        <Link href={`/admin/users/${user.id}`}>
                            <User className="mr-2 h-4 w-4" />
                            Lihat Profile
                        </Link>
                    </Button>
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
                                            <Label htmlFor="name">Nama Lengkap *</Label>
                                            <Input
                                                id="name"
                                                value={data.name}
                                                onChange={(e) => setData('name', e.target.value)}
                                                placeholder="Masukkan nama lengkap"
                                                className={errors.name ? 'border-red-500' : ''}
                                            />
                                            {errors.name && (
                                                <p className="text-sm text-red-600">{errors.name}</p>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="email">Email *</Label>
                                            <Input
                                                id="email"
                                                type="email"
                                                value={data.email}
                                                onChange={(e) => setData('email', e.target.value)}
                                                placeholder="user@example.com"
                                                className={errors.email ? 'border-red-500' : ''}
                                            />
                                            {errors.email && (
                                                <p className="text-sm text-red-600">{errors.email}</p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="grid gap-4 md:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="password">Password Baru</Label>
                                            <div className="relative">
                                                <Input
                                                    id="password"
                                                    type={showPassword ? "text" : "password"}
                                                    value={data.password}
                                                    onChange={(e) => setData('password', e.target.value)}
                                                    placeholder="Kosongkan jika tidak ingin mengubah"
                                                    className={errors.password ? 'border-red-500 pr-10' : 'pr-10'}
                                                />
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                                    onClick={() => setShowPassword(!showPassword)}
                                                >
                                                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                                </Button>
                                            </div>
                                            {errors.password && (
                                                <p className="text-sm text-red-600">{errors.password}</p>
                                            )}
                                            <p className="text-sm text-muted-foreground">
                                                Minimal 8 karakter jika ingin mengubah password
                                            </p>
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="password_confirmation">Konfirmasi Password</Label>
                                            <div className="relative">
                                                <Input
                                                    id="password_confirmation"
                                                    type={showPasswordConfirmation ? "text" : "password"}
                                                    value={data.password_confirmation}
                                                    onChange={(e) => setData('password_confirmation', e.target.value)}
                                                    placeholder="Ulangi password baru"
                                                    className={errors.password_confirmation ? 'border-red-500 pr-10' : 'pr-10'}
                                                />
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                                    onClick={() => setShowPasswordConfirmation(!showPasswordConfirmation)}
                                                >
                                                    {showPasswordConfirmation ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                                </Button>
                                            </div>
                                            {errors.password_confirmation && (
                                                <p className="text-sm text-red-600">{errors.password_confirmation}</p>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Account Settings */}
                                <div className="space-y-4 border-t pt-6">
                                    <h3 className="text-lg font-medium">Pengaturan Akun</h3>

                                    <div className="grid gap-4 md:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="role">Role *</Label>
                                            <Select value={data.role} onValueChange={(value) => setData('role', value)}>
                                                <SelectTrigger className={errors.role ? 'border-red-500' : ''}>
                                                    <SelectValue placeholder="Pilih role user" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {roles.map((role) => (
                                                        <SelectItem key={role.id} value={role.name}>
                                                            {role.name.charAt(0).toUpperCase() + role.name.slice(1)}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            {errors.role && (
                                                <p className="text-sm text-red-600">{errors.role}</p>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="status">Status *</Label>
                                            <Select value={data.status} onValueChange={(value) => setData('status', value)}>
                                                <SelectTrigger className={errors.status ? 'border-red-500' : ''}>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="active">Active</SelectItem>
                                                    <SelectItem value="inactive">Inactive</SelectItem>
                                                    <SelectItem value="suspended">Suspended</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            {errors.status && (
                                                <p className="text-sm text-red-600">{errors.status}</p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="avatar">Avatar (Opsional)</Label>
                                        <Input
                                            id="avatar"
                                            type="file"
                                            accept="image/*"
                                            onChange={(e) => {
                                                const file = e.target.files?.[0] || null;
                                                setData('avatar', file);
                                            }}
                                            className={errors.avatar ? 'border-red-500' : ''}
                                        />
                                        {errors.avatar && (
                                            <p className="text-sm text-red-600">{errors.avatar}</p>
                                        )}
                                        <p className="text-sm text-muted-foreground">
                                            Upload gambar avatar baru (JPG, PNG, GIF - Max: 2MB)
                                        </p>

                                        {/* Current Avatar Preview */}
                                        {user.avatar_url && !data.avatar && (
                                            <div className="mt-2">
                                                <div className="flex items-center justify-between mb-2">
                                                    <p className="text-sm font-medium">Avatar Saat Ini:</p>
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        className="text-red-600 hover:text-red-700"
                                                        onClick={() => {
                                                            if (confirm('Apakah Anda yakin ingin menghapus avatar ini?')) {
                                                                const loadingToast = crudMessages.showLoadingDelete();

                                                                router.delete(`/admin/users/${user.id}/avatar`, {
                                                                    onFinish: () => {
                                                                        crudMessages.toast.dismiss(loadingToast);
                                                                    }
                                                                });
                                                            }
                                                        }}
                                                    >
                                                        <Trash2 className="h-4 w-4 mr-1" />
                                                        Hapus
                                                    </Button>
                                                </div>
                                                <img
                                                    src={user.avatar_url}
                                                    alt="Current avatar"
                                                    className="w-20 h-20 object-cover rounded-full border"
                                                />
                                            </div>
                                        )}

                                        {/* New Avatar Preview */}
                                        {data.avatar && (
                                            <div className="mt-2">
                                                <p className="text-sm font-medium mb-2">Preview Avatar Baru:</p>
                                                <img
                                                    src={URL.createObjectURL(data.avatar)}
                                                    alt="Preview new avatar"
                                                    className="w-20 h-20 object-cover rounded-full border"
                                                />
                                            </div>
                                        )}
                                    </div>

                                    {data.role === 'premium' && (
                                        <div className="space-y-2">
                                            <Label htmlFor="premium_until">Premium Berlaku Hingga</Label>
                                            <Input
                                                id="premium_until"
                                                type="date"
                                                value={data.premium_until}
                                                onChange={(e) => setData('premium_until', e.target.value)}
                                                className={errors.premium_until ? 'border-red-500' : ''}
                                            />
                                            {errors.premium_until && (
                                                <p className="text-sm text-red-600">{errors.premium_until}</p>
                                            )}
                                            <p className="text-sm text-muted-foreground">
                                                Kosongkan jika premium tanpa batas waktu
                                            </p>
                                        </div>
                                    )}
                                </div>

                                {/* Submit Buttons */}
                                <div className="flex justify-end space-x-4 pt-6 border-t">
                                    <Button type="button" variant="outline" asChild>
                                        <Link href="/admin/users">Batal</Link>
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={handleUpdateAndStay}
                                        disabled={processing}
                                    >
                                        <Save className="mr-2 h-4 w-4" />
                                        {processing ? 'Menyimpan...' : 'Simpan & Lanjut Edit'}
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
                        {/* Current User Info */}
                        <Card className="p-6">
                            <h3 className="text-lg font-medium mb-4">Informasi Saat Ini</h3>
                            <div className="space-y-3">
                                <div>
                                    <Label className="text-sm font-medium">User ID</Label>
                                    <p className="text-sm text-muted-foreground">#{user.id}</p>
                                </div>
                                <div>
                                    <Label className="text-sm font-medium">Status</Label>
                                    <div className="mt-1">
                                        <Badge className={statusColors[user.status]}>
                                            {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                                        </Badge>
                                    </div>
                                </div>
                                <div>
                                    <Label className="text-sm font-medium">Role</Label>
                                    <p className="text-sm text-muted-foreground">
                                        {user.roles[0]?.name?.charAt(0).toUpperCase() + user.roles[0]?.name?.slice(1) || 'Guest'}
                                    </p>
                                </div>
                                <div>
                                    <Label className="text-sm font-medium">Bergabung</Label>
                                    <p className="text-sm text-muted-foreground">
                                        {formatDate(user.created_at)}
                                    </p>
                                </div>
                                {user.premium_until && (
                                    <div>
                                        <Label className="text-sm font-medium">Premium Hingga</Label>
                                        <p className="text-sm text-muted-foreground">
                                            {formatDate(user.premium_until)}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </Card>

                        {/* Security Warning */}
                        <Card className="p-6 border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-950">
                            <h3 className="text-lg font-medium mb-4 text-orange-800 dark:text-orange-200">
                                Peringatan Keamanan
                            </h3>
                            <div className="space-y-3 text-sm text-orange-700 dark:text-orange-300">
                                <p>
                                    Perubahan role atau status akan mempengaruhi akses user ke sistem.
                                </p>
                                <p>
                                    Pastikan user telah diberitahu tentang perubahan yang dilakukan.
                                </p>
                                <p>
                                    Password yang diubah akan mengharuskan user login ulang.
                                </p>
                            </div>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
