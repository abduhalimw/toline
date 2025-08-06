import { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { useFlashMessages, useCrudMessages } from '@/hooks/use-flash-messages';
import { ArrowLeft, Save, Eye, EyeOff } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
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

interface Props {
    roles: Role[];
}

interface UserFormData {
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

export default function CreateUser({ roles }: Props) {
    const [showPassword, setShowPassword] = useState(false);
    const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false);
    const [saveAndClose, setSaveAndClose] = useState(false);

    // Toast notifications
    useFlashMessages();
    const crudMessages = useCrudMessages();

    const { data, setData, post, processing, errors, reset } = useForm<UserFormData>({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        role: '',
        status: 'active',
        premium_until: '',
        avatar: null,
    });

                    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const loadingToast = crudMessages.showLoadingCreate();

        post('/admin/users', {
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

        post('/admin/users?save_and_new=1', {
            onSuccess: () => {
                crudMessages.toast.dismiss(loadingToast);
                crudMessages.showSuccessCreate('User');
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

    return (
        <AppLayout>
            <Head title="Tambah User Baru" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center space-x-4">
                    <Button variant="outline" size="sm" asChild>
                        <Link href="/admin/users">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Kembali
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Tambah User Baru</h1>
                        <p className="text-muted-foreground">
                            Buat akun user baru dengan informasi lengkap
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
                                            <Label htmlFor="password">Password *</Label>
                                            <div className="relative">
                                                <Input
                                                    id="password"
                                                    type={showPassword ? "text" : "password"}
                                                    value={data.password}
                                                    onChange={(e) => setData('password', e.target.value)}
                                                    placeholder="Minimal 8 karakter"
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
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="password_confirmation">Konfirmasi Password *</Label>
                                            <div className="relative">
                                                <Input
                                                    id="password_confirmation"
                                                    type={showPasswordConfirmation ? "text" : "password"}
                                                    value={data.password_confirmation}
                                                    onChange={(e) => setData('password_confirmation', e.target.value)}
                                                    placeholder="Ulangi password"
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
                                            Upload gambar avatar user (JPG, PNG, GIF - Max: 2MB)
                                        </p>
                                        {data.avatar && (
                                            <div className="mt-2">
                                                <img
                                                    src={URL.createObjectURL(data.avatar)}
                                                    alt="Preview avatar"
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
                                                min={new Date().toISOString().split('T')[0]}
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

                                {/* Submit Button */}
                                <div className="flex justify-end space-x-4 pt-6 border-t">
                                    <Button type="button" variant="outline" asChild>
                                        <Link href="/admin/users">Batal</Link>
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
                                    <strong>Role User:</strong>
                                    <ul className="mt-1 space-y-1 ml-4 list-disc">
                                        <li><strong>Guest:</strong> Akses terbatas, preview konten</li>
                                        <li><strong>Premium:</strong> Akses penuh semua fitur</li>
                                        <li><strong>Admin:</strong> Akses manajemen sistem</li>
                                    </ul>
                                </div>
                                <div>
                                    <strong>Status Akun:</strong>
                                    <ul className="mt-1 space-y-1 ml-4 list-disc">
                                        <li><strong>Active:</strong> Dapat login dan akses sistem</li>
                                        <li><strong>Inactive:</strong> Tidak dapat login</li>
                                        <li><strong>Suspended:</strong> Diblokir sementara</li>
                                    </ul>
                                </div>
                            </div>
                        </Card>

                        <Card className="p-6">
                            <h3 className="text-lg font-medium mb-4">Keamanan</h3>
                            <div className="space-y-3 text-sm text-muted-foreground">
                                <p>
                                    Password harus minimal 8 karakter dan disarankan menggunakan kombinasi huruf, angka, dan simbol.
                                </p>
                                <p>
                                    Email akan terverifikasi otomatis untuk user yang dibuat admin.
                                </p>
                            </div>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
