import { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Save, School, Users, AlertTriangle } from 'lucide-react';
import Swal from 'sweetalert2';
import axios from 'axios';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

interface ClassData {
    id: string;
    name: string;
    code: string;
    description?: string;
    max_students: number;
    status: string;
}

interface Props {
    class: ClassData;
    statuses: Record<string, string>;
}

interface ClassFormData {
    name: string;
    code: string;
    description: string;
    max_students: number | '';
    status: string;
    [key: string]: any;
}

interface FormErrors {
    [key: string]: string[];
}

export default function EditClass({ class: classData, statuses }: Props) {
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState<FormErrors>({});

    const [data, setData] = useState<ClassFormData>({
        name: classData.name,
        code: classData.code,
        description: classData.description || '',
        max_students: classData.max_students,
        status: classData.status,
    });

    const handleSubmit = async (e: React.FormEvent, updateAndStay = false) => {
        e.preventDefault();
        setIsLoading(true);
        setErrors({});

        try {
            const formData = { ...data };
            if (updateAndStay) {
                formData.update_and_stay = '1';
            }

            const response = await axios.put(`/admin/classes/${classData.id}`, formData, {
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content')
                }
            });

            if (response.data.success) {
                await Swal.fire({
                    title: 'Berhasil!',
                    text: response.data.message,
                    icon: 'success',
                    timer: 2000,
                    showConfirmButton: false
                });

                if (!updateAndStay) {
                    // Redirect ke index
                    window.location.href = '/admin/classes';
                }
            }
        } catch (error: any) {
            console.error('Update class error:', error);

            if (error.response?.status === 422) {
                // Validation errors
                setErrors(error.response.data.errors || {});
                await Swal.fire({
                    title: 'Data Tidak Valid',
                    text: error.response.data.message || 'Silakan periksa kembali data yang dimasukkan.',
                    icon: 'error'
                });
            } else {
                // Other errors
                await Swal.fire({
                    title: 'Error!',
                    text: error.response?.data?.message || 'Gagal memperbarui kelas',
                    icon: 'error'
                });
            }
        } finally {
            setIsLoading(false);
        }
    };

    const getError = (field: string): string | undefined => {
        return errors[field]?.[0];
    };

    const generateClassCode = () => {
        const prefix = 'CLS-';
        const randomString = Math.random().toString(36).substring(2, 8).toUpperCase();
        setData(prev => ({ ...prev, code: prefix + randomString }));
    };

    const hasChanges = () => {
        return (
            data.name !== classData.name ||
            data.code !== classData.code ||
            data.description !== (classData.description || '') ||
            data.max_students !== classData.max_students ||
            data.status !== classData.status
        );
    };

    return (
        <AppLayout>
            <Head title={`Edit Kelas - ${classData.name}`} />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center space-x-4">
                    <Button variant="outline" size="sm" asChild>
                        <Link href="/admin/classes">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Kembali
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Edit Kelas</h1>
                        <p className="text-muted-foreground">
                            Perbarui informasi kelas: {classData.name}
                        </p>
                    </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Main Form */}
                    <div className="lg:col-span-2">
                        <Card className="p-6">
                            <form onSubmit={(e) => handleSubmit(e)} className="space-y-6">
                                {/* Basic Information */}
                                <div className="space-y-4">
                                    <h3 className="text-lg font-medium">Informasi Kelas</h3>

                                    <div className="space-y-4">
                                        <div>
                                            <Label htmlFor="name">Nama Kelas *</Label>
                                            <Input
                                                id="name"
                                                value={data.name}
                                                onChange={(e) => setData(prev => ({ ...prev, name: e.target.value }))}
                                                placeholder="Contoh: Kelas 12 IPA 1, Intensif UTBK 2025"
                                                className={getError('name') ? 'border-red-500' : ''}
                                                disabled={isLoading}
                                            />
                                            {getError('name') && (
                                                <p className="text-sm text-red-600 mt-1">{getError('name')}</p>
                                            )}
                                        </div>

                                        <div>
                                            <Label htmlFor="code">Kode Kelas</Label>
                                            <div className="flex space-x-2">
                                                <Input
                                                    id="code"
                                                    value={data.code}
                                                    onChange={(e) => setData(prev => ({ ...prev, code: e.target.value }))}
                                                    placeholder="Kosongkan untuk auto-generate"
                                                    className={getError('code') ? 'border-red-500' : ''}
                                                    disabled={isLoading}
                                                />
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    onClick={generateClassCode}
                                                    disabled={isLoading}
                                                >
                                                    Generate
                                                </Button>
                                            </div>
                                            {getError('code') && (
                                                <p className="text-sm text-red-600 mt-1">{getError('code')}</p>
                                            )}
                                            <p className="text-sm text-muted-foreground mt-1">
                                                Kode unik untuk identifikasi kelas. Akan dibuat otomatis jika kosong.
                                            </p>
                                        </div>

                                        <div>
                                            <Label htmlFor="description">Deskripsi</Label>
                                            <Textarea
                                                id="description"
                                                value={data.description}
                                                onChange={(e) => setData(prev => ({ ...prev, description: e.target.value }))}
                                                placeholder="Jelaskan tujuan kelas, target pembelajaran, atau informasi penting lainnya..."
                                                rows={4}
                                                className={getError('description') ? 'border-red-500' : ''}
                                                disabled={isLoading}
                                            />
                                            {getError('description') && (
                                                <p className="text-sm text-red-600 mt-1">{getError('description')}</p>
                                            )}
                                            <p className="text-sm text-muted-foreground mt-1">
                                                Maksimal 5000 karakter
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Capacity Settings */}
                                <div className="space-y-4 border-t pt-6">
                                    <h3 className="text-lg font-medium">Pengaturan Kapasitas</h3>

                                    <div className="space-y-4">
                                        <div>
                                            <Label htmlFor="max_students">Kapasitas Maksimal Siswa *</Label>
                                            <Input
                                                id="max_students"
                                                type="number"
                                                min="1"
                                                max="1000"
                                                value={data.max_students}
                                                onChange={(e) => setData(prev => ({ ...prev, max_students: e.target.value ? parseInt(e.target.value) : '' }))}
                                                placeholder="30"
                                                className={getError('max_students') ? 'border-red-500' : ''}
                                                disabled={isLoading}
                                            />
                                            {getError('max_students') && (
                                                <p className="text-sm text-red-600 mt-1">{getError('max_students')}</p>
                                            )}
                                            <p className="text-sm text-muted-foreground mt-1">
                                                Jumlah maksimal siswa yang dapat bergabung dalam kelas ini (1-1000)
                                            </p>

                                            {/* Warning if reducing capacity */}
                                            {typeof data.max_students === 'number' && data.max_students < classData.max_students && (
                                                <Alert className="mt-2">
                                                    <AlertTriangle className="h-4 w-4" />
                                                    <AlertDescription>
                                                        Anda mengurangi kapasitas dari {classData.max_students} menjadi {data.max_students}.
                                                        Pastikan jumlah siswa saat ini tidak melebihi kapasitas baru.
                                                    </AlertDescription>
                                                </Alert>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Status Settings */}
                                <div className="space-y-4 border-t pt-6">
                                    <h3 className="text-lg font-medium">Pengaturan Status</h3>

                                    <div>
                                        <Label htmlFor="status">Status Kelas *</Label>
                                        <Select
                                            value={data.status}
                                            onValueChange={(value) => setData(prev => ({ ...prev, status: value }))}
                                            disabled={isLoading}
                                        >
                                            <SelectTrigger className={getError('status') ? 'border-red-500' : ''}>
                                                <SelectValue placeholder="Pilih status kelas" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {Object.entries(statuses).map(([value, label]) => (
                                                    <SelectItem key={value} value={value}>
                                                        {label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {getError('status') && (
                                            <p className="text-sm text-red-600 mt-1">{getError('status')}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Submit Buttons */}
                                <div className="flex justify-end space-x-4 pt-6 border-t">
                                    <Button type="button" variant="outline" asChild disabled={isLoading}>
                                        <Link href="/admin/classes">Batal</Link>
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={(e) => handleSubmit(e, true)}
                                        disabled={isLoading || !hasChanges()}
                                    >
                                        <Save className="mr-2 h-4 w-4" />
                                        {isLoading ? 'Menyimpan...' : 'Simpan & Tetap Disini'}
                                    </Button>
                                    <Button type="submit" disabled={isLoading || !hasChanges()}>
                                        <Save className="mr-2 h-4 w-4" />
                                        {isLoading ? 'Menyimpan...' : 'Simpan & Tutup'}
                                    </Button>
                                </div>

                                {!hasChanges() && (
                                    <p className="text-sm text-muted-foreground text-center">
                                        Tidak ada perubahan yang perlu disimpan
                                    </p>
                                )}
                            </form>
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Current Class Info */}
                        <Card className="p-6">
                            <h3 className="text-lg font-medium mb-4">Informasi Saat Ini</h3>
                            <div className="space-y-3">
                                <div className="p-4 border rounded-lg">
                                    <div className="flex items-center space-x-3 mb-2">
                                        <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                                            <School className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                                        </div>
                                        <div className="flex-1">
                                            <h4 className="font-medium">
                                                {classData.name}
                                            </h4>
                                            <p className="text-sm text-muted-foreground font-mono">
                                                {classData.code}
                                            </p>
                                        </div>
                                    </div>

                                    {classData.description && (
                                        <p className="text-sm text-muted-foreground mb-3">
                                            {classData.description}
                                        </p>
                                    )}

                                    <div className="flex items-center justify-between text-sm">
                                        <div className="flex items-center space-x-1">
                                            <Users className="h-4 w-4 text-muted-foreground" />
                                            <span>?/{classData.max_students} siswa</span>
                                        </div>
                                        <div className="text-right">
                                            <span className={`px-2 py-1 rounded-full text-xs ${
                                                classData.status === 'active' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                                                classData.status === 'inactive' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
                                                'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
                                            }`}>
                                                {statuses[classData.status] || 'Status'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Card>

                        {/* Preview Changes */}
                        {hasChanges() && (
                            <Card className="p-6">
                                <h3 className="text-lg font-medium mb-4">Preview Perubahan</h3>
                                <div className="space-y-3">
                                    <div className="p-4 border rounded-lg">
                                        <div className="flex items-center space-x-3 mb-2">
                                            <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                                                <School className="h-4 w-4 text-green-600 dark:text-green-400" />
                                            </div>
                                            <div className="flex-1">
                                                <h4 className="font-medium">
                                                    {data.name || 'Nama Kelas'}
                                                </h4>
                                                {data.code && (
                                                    <p className="text-sm text-muted-foreground font-mono">
                                                        {data.code}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        {data.description && (
                                            <p className="text-sm text-muted-foreground mb-3">
                                                {data.description}
                                            </p>
                                        )}

                                        <div className="flex items-center justify-between text-sm">
                                            <div className="flex items-center space-x-1">
                                                <Users className="h-4 w-4 text-muted-foreground" />
                                                <span>?/{data.max_students || 0} siswa</span>
                                            </div>
                                            <div className="text-right">
                                                <span className={`px-2 py-1 rounded-full text-xs ${
                                                    data.status === 'active' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                                                    data.status === 'inactive' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
                                                    'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
                                                }`}>
                                                    {statuses[data.status] || 'Status'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        )}

                        {/* Quick Actions */}
                        <Card className="p-6">
                            <h3 className="text-lg font-medium mb-4">Aksi Cepat</h3>
                            <div className="space-y-2">
                                <Button variant="outline" size="sm" className="w-full" asChild>
                                    <Link href={`/admin/classes/${classData.id}`}>
                                        Lihat Detail Kelas
                                    </Link>
                                </Button>
                                <Button variant="outline" size="sm" className="w-full" asChild>
                                    <Link href="/admin/classes">
                                        Kembali ke Daftar Kelas
                                    </Link>
                                </Button>
                            </div>
                        </Card>

                        {/* Guidelines */}
                        <Card className="p-6">
                            <h3 className="text-lg font-medium mb-4">Panduan Edit</h3>
                            <div className="space-y-3 text-sm text-muted-foreground">
                                <div>
                                    <strong>Nama Kelas:</strong>
                                    <p className="mt-1">Pastikan nama tetap jelas dan mudah diidentifikasi setelah perubahan.</p>
                                </div>
                                <div>
                                    <strong>Kapasitas:</strong>
                                    <p className="mt-1">Hati-hati saat mengurangi kapasitas. Pastikan tidak ada siswa yang akan terpengaruh.</p>
                                </div>
                                <div>
                                    <strong>Status:</strong>
                                    <p className="mt-1">Mengubah status ke "Tidak Aktif" akan mencegah siswa baru bergabung.</p>
                                </div>
                            </div>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
