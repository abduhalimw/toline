import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, router } from '@inertiajs/react';
import axios from 'axios';
import { ArrowLeft, Building, CheckCircle, ExternalLink, Info, Save, Trash2 } from 'lucide-react';
import React, { useState } from 'react';
import Swal from 'sweetalert2';

interface Ptn {
    id: number;
    name: string;
    short_name: string;
    location: string;
    province: string;
    type: string;
    website: string;
    logo_url: string;
    description: string;
    accreditation: string;
    established_year: number;
    student_count: number;
    faculty_count: number;
    ranking_national: number;
    is_active: boolean;
}

interface FormData {
    name: string;
    short_name: string;
    location: string;
    province: string;
    type: string;
    website: string;
    logo_url: string;
    description: string;
    accreditation: string;
    established_year: string;
    student_count: string;
    faculty_count: string;
    ranking_national: string;
    is_active: boolean;
}

interface PageProps {
    ptn: Ptn;
    provinces: string[];
    accreditations: string[];
    types: Record<string, string>;
}

export default function Edit({ ptn, provinces, accreditations, types }: PageProps) {
    const [formData, setFormData] = useState<FormData>({
        name: ptn.name || '',
        short_name: ptn.short_name || '',
        location: ptn.location || '',
        province: ptn.province || '',
        type: ptn.type || 'PTN',
        website: ptn.website || '',
        logo_url: ptn.logo_url || '',
        description: ptn.description || '',
        accreditation: ptn.accreditation || 'none',
        established_year: ptn.established_year ? ptn.established_year.toString() : '',
        student_count: ptn.student_count ? ptn.student_count.toString() : '',
        faculty_count: ptn.faculty_count ? ptn.faculty_count.toString() : '',
        ranking_national: ptn.ranking_national ? ptn.ranking_national.toString() : '',
        is_active: ptn.is_active ?? true,
    });

    const [errors, setErrors] = useState<Record<string, string>>({});
    const [isLoading, setIsLoading] = useState(false);
    const [updateAndStay, setUpdateAndStay] = useState(false);

    // Handle input change
    const handleInputChange = (field: keyof FormData, value: string | boolean) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        // Clear error when user starts typing
        if (errors[field]) {
            setErrors((prev) => ({ ...prev, [field]: '' }));
        }
    };

    // Validate form
    const validateForm = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (!formData.name.trim()) {
            newErrors.name = 'Nama PTN wajib diisi';
        }

        if (!formData.location.trim()) {
            newErrors.location = 'Lokasi wajib diisi';
        }

        if (!formData.province.trim()) {
            newErrors.province = 'Provinsi wajib diisi';
        }

        if (!formData.type.trim()) {
            newErrors.type = 'Jenis perguruan tinggi wajib dipilih';
        }

        if (formData.website && !isValidUrl(formData.website)) {
            newErrors.website = 'Format URL website tidak valid';
        }

        if (formData.logo_url && !isValidUrl(formData.logo_url)) {
            newErrors.logo_url = 'Format URL logo tidak valid';
        }

        if (
            formData.established_year &&
            (isNaN(Number(formData.established_year)) ||
                Number(formData.established_year) < 1800 ||
                Number(formData.established_year) > new Date().getFullYear())
        ) {
            newErrors.established_year = 'Tahun didirikan tidak valid';
        }

        if (formData.student_count && isNaN(Number(formData.student_count))) {
            newErrors.student_count = 'Jumlah mahasiswa harus berupa angka';
        }

        if (formData.faculty_count && isNaN(Number(formData.faculty_count))) {
            newErrors.faculty_count = 'Jumlah fakultas harus berupa angka';
        }

        if (formData.ranking_national && isNaN(Number(formData.ranking_national))) {
            newErrors.ranking_national = 'Peringkat nasional harus berupa angka';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Check if URL is valid
    const isValidUrl = (url: string): boolean => {
        try {
            new URL(url);
            return true;
        } catch {
            return false;
        }
    };

    // Handle submit
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) {
            Swal.fire({
                title: 'Validasi Error',
                text: 'Mohon periksa kembali data yang diinput',
                icon: 'error',
            });
            return;
        }

        setIsLoading(true);
        try {
            const response = await axios.put(route('admin.ptns.update', ptn.id), {
                ...formData,
                accreditation: formData.accreditation === 'none' ? '' : formData.accreditation,
                established_year: formData.established_year ? Number(formData.established_year) : null,
                student_count: formData.student_count ? Number(formData.student_count) : null,
                faculty_count: formData.faculty_count ? Number(formData.faculty_count) : null,
                ranking_national: formData.ranking_national ? Number(formData.ranking_national) : null,
            });

            if (response.data.success) {
                Swal.fire({
                    title: 'Berhasil',
                    text: response.data.message,
                    icon: 'success',
                });

                if (!updateAndStay) {
                    router.get(route('admin.ptns.index'));
                }
                setUpdateAndStay(false);
            }
        } catch (error: any) {
            if (error.response?.status === 422) {
                setErrors(error.response.data.errors || {});
                Swal.fire({
                    title: 'Validasi Error',
                    text: 'Mohon periksa kembali data yang diinput',
                    icon: 'error',
                });
            } else {
                Swal.fire({
                    title: 'Error',
                    text: error.response?.data?.message || 'Terjadi kesalahan saat memperbarui data',
                    icon: 'error',
                });
            }
        } finally {
            setIsLoading(false);
        }
    };

    // Handle delete
    const handleDelete = async () => {
        const result = await Swal.fire({
            title: 'Konfirmasi Hapus',
            html: `
                <div class="text-left">
                    <p>Apakah Anda yakin ingin menghapus PTN ini?</p>
                    <div class="mt-4 p-4 bg-gray-50 rounded-lg">
                        <div class="flex items-center space-x-3">
                            ${ptn.logo_url ? `<img src="${ptn.logo_url}" alt="${ptn.name}" class="w-12 h-12 object-contain rounded-lg bg-white p-1">` : '<div class="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center"><span class="text-gray-500 text-xs">No Logo</span></div>'}
                            <div>
                                <p class="font-semibold text-gray-900">${ptn.name}</p>
                                <p class="text-sm text-gray-600">${ptn.location}</p>
                                <p class="text-xs text-gray-500">${ptn.type}</p>
                            </div>
                        </div>
                    </div>
                    <div class="mt-3 p-3 bg-red-50 rounded border border-red-200">
                        <p class="text-sm text-red-700"><strong>Peringatan:</strong> Tindakan ini tidak dapat dibatalkan!</p>
                    </div>
                </div>
            `,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Ya, Hapus',
            cancelButtonText: 'Batal',
            confirmButtonColor: '#dc2626',
        });

        if (result.isConfirmed) {
            setIsLoading(true);
            try {
                const response = await axios.delete(route('admin.ptns.destroy', ptn.id));

                if (response.data.success) {
                    Swal.fire({
                        title: 'Berhasil',
                        text: response.data.message,
                        icon: 'success',
                    });
                    router.get(route('admin.ptns.index'));
                }
            } catch (error: any) {
                Swal.fire({
                    title: 'Error',
                    text: error.response?.data?.message || 'Terjadi kesalahan saat menghapus data',
                    icon: 'error',
                });
            } finally {
                setIsLoading(false);
            }
        }
    };

    // Character count for description
    const descriptionLength = formData.description.length;
    const maxDescriptionLength = 1000;

    return (
        <AppLayout>
            <Head title={`Edit PTN - ${ptn.name}`} />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Link href={route('admin.ptns.index')}>
                        <Button variant="outline" size="sm">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Kembali
                        </Button>
                    </Link>
                    <div className="flex-1">
                        <h1 className="text-2xl font-bold text-gray-900">Edit PTN</h1>
                        <p className="mt-1 text-gray-600">Perbarui informasi {ptn.name}</p>
                    </div>
                    <div className="flex items-center gap-2">
                        {ptn.website && (
                            <a href={ptn.website} target="_blank" rel="noopener noreferrer">
                                <Button variant="outline" size="sm">
                                    <ExternalLink className="mr-2 h-4 w-4" />
                                    Website
                                </Button>
                            </a>
                        )}
                        <Link href={route('admin.ptns.show', ptn.id)}>
                            <Button variant="outline" size="sm">
                                Lihat Detail
                            </Button>
                        </Link>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    {/* Main Form */}
                    <div className="space-y-6 lg:col-span-2">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Basic Information */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Building className="h-5 w-5" />
                                        Informasi Dasar
                                    </CardTitle>
                                    <CardDescription>Informasi dasar tentang perguruan tinggi</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="name">
                                                Nama Lengkap PTN <span className="text-red-500">*</span>
                                            </Label>
                                            <Input
                                                id="name"
                                                value={formData.name}
                                                onChange={(e) => handleInputChange('name', e.target.value)}
                                                placeholder="Contoh: Universitas Indonesia"
                                                className={errors.name ? 'border-red-500' : ''}
                                            />
                                            {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="short_name">Nama Singkat</Label>
                                            <Input
                                                id="short_name"
                                                value={formData.short_name}
                                                onChange={(e) => handleInputChange('short_name', e.target.value)}
                                                placeholder="Contoh: UI"
                                                className={errors.short_name ? 'border-red-500' : ''}
                                            />
                                            {errors.short_name && <p className="text-sm text-red-500">{errors.short_name}</p>}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="location">
                                                Lokasi <span className="text-red-500">*</span>
                                            </Label>
                                            <Input
                                                id="location"
                                                value={formData.location}
                                                onChange={(e) => handleInputChange('location', e.target.value)}
                                                placeholder="Contoh: Depok, Jawa Barat"
                                                className={errors.location ? 'border-red-500' : ''}
                                            />
                                            {errors.location && <p className="text-sm text-red-500">{errors.location}</p>}
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="province">
                                                Provinsi <span className="text-red-500">*</span>
                                            </Label>
                                            <Select value={formData.province} onValueChange={(value) => handleInputChange('province', value)}>
                                                <SelectTrigger className={errors.province ? 'border-red-500' : ''}>
                                                    <SelectValue placeholder="Pilih Provinsi" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {Array.isArray(provinces) &&
                                                        provinces.map((province) => (
                                                            <SelectItem key={province} value={province}>
                                                                {province}
                                                            </SelectItem>
                                                        ))}
                                                </SelectContent>
                                            </Select>
                                            {errors.province && <p className="text-sm text-red-500">{errors.province}</p>}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="type">
                                                Jenis <span className="text-red-500">*</span>
                                            </Label>
                                            <Select value={formData.type} onValueChange={(value) => handleInputChange('type', value)}>
                                                <SelectTrigger className={errors.type ? 'border-red-500' : ''}>
                                                    <SelectValue placeholder="Pilih Jenis" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {Object.entries(types).map(([key, value]) => (
                                                        <SelectItem key={key} value={key}>
                                                            {value}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            {errors.type && <p className="text-sm text-red-500">{errors.type}</p>}
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="accreditation">Akreditasi</Label>
                                            <Select
                                                value={formData.accreditation}
                                                onValueChange={(value) => handleInputChange('accreditation', value)}
                                            >
                                                <SelectTrigger className={errors.accreditation ? 'border-red-500' : ''}>
                                                    <SelectValue placeholder="Pilih Akreditasi" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="none">Tidak Ada</SelectItem>
                                                    {Object.entries(accreditations).map(([key, value]) => (
                                                        <SelectItem key={key} value={key}>
                                                            {value}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            {errors.accreditation && <p className="text-sm text-red-500">{errors.accreditation}</p>}
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="description">Deskripsi</Label>
                                        <Textarea
                                            id="description"
                                            value={formData.description}
                                            onChange={(e) => handleInputChange('description', e.target.value)}
                                            placeholder="Deskripsi singkat tentang perguruan tinggi..."
                                            rows={4}
                                            maxLength={maxDescriptionLength}
                                            className={errors.description ? 'border-red-500' : ''}
                                        />
                                        <div className="flex justify-between text-sm text-gray-500">
                                            <span>{errors.description && <span className="text-red-500">{errors.description}</span>}</span>
                                            <span>
                                                {descriptionLength}/{maxDescriptionLength}
                                            </span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Additional Information */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Info className="h-5 w-5" />
                                        Informasi Tambahan
                                    </CardTitle>
                                    <CardDescription>Data statistik dan informasi pendukung</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="website">Website</Label>
                                            <Input
                                                id="website"
                                                type="url"
                                                value={formData.website}
                                                onChange={(e) => handleInputChange('website', e.target.value)}
                                                placeholder="https://example.ac.id"
                                                className={errors.website ? 'border-red-500' : ''}
                                            />
                                            {errors.website && <p className="text-sm text-red-500">{errors.website}</p>}
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="logo_url">URL Logo</Label>
                                            <Input
                                                id="logo_url"
                                                type="url"
                                                value={formData.logo_url}
                                                onChange={(e) => handleInputChange('logo_url', e.target.value)}
                                                placeholder="https://example.com/logo.png"
                                                className={errors.logo_url ? 'border-red-500' : ''}
                                            />
                                            {errors.logo_url && <p className="text-sm text-red-500">{errors.logo_url}</p>}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                        <div className="space-y-2">
                                            <Label htmlFor="established_year">Tahun Didirikan</Label>
                                            <Input
                                                id="established_year"
                                                type="number"
                                                value={formData.established_year}
                                                onChange={(e) => handleInputChange('established_year', e.target.value)}
                                                placeholder="1950"
                                                min="1800"
                                                max={new Date().getFullYear()}
                                                className={errors.established_year ? 'border-red-500' : ''}
                                            />
                                            {errors.established_year && <p className="text-sm text-red-500">{errors.established_year}</p>}
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="student_count">Jumlah Mahasiswa</Label>
                                            <Input
                                                id="student_count"
                                                type="number"
                                                value={formData.student_count}
                                                onChange={(e) => handleInputChange('student_count', e.target.value)}
                                                placeholder="25000"
                                                min="0"
                                                className={errors.student_count ? 'border-red-500' : ''}
                                            />
                                            {errors.student_count && <p className="text-sm text-red-500">{errors.student_count}</p>}
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="faculty_count">Jumlah Fakultas</Label>
                                            <Input
                                                id="faculty_count"
                                                type="number"
                                                value={formData.faculty_count}
                                                onChange={(e) => handleInputChange('faculty_count', e.target.value)}
                                                placeholder="12"
                                                min="0"
                                                className={errors.faculty_count ? 'border-red-500' : ''}
                                            />
                                            {errors.faculty_count && <p className="text-sm text-red-500">{errors.faculty_count}</p>}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="ranking_national">Peringkat Nasional</Label>
                                            <Input
                                                id="ranking_national"
                                                type="number"
                                                value={formData.ranking_national}
                                                onChange={(e) => handleInputChange('ranking_national', e.target.value)}
                                                placeholder="1"
                                                min="1"
                                                className={errors.ranking_national ? 'border-red-500' : ''}
                                            />
                                            {errors.ranking_national && <p className="text-sm text-red-500">{errors.ranking_national}</p>}
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="is_active">Status</Label>
                                            <div className="flex items-center space-x-2">
                                                <Switch
                                                    id="is_active"
                                                    checked={formData.is_active}
                                                    onCheckedChange={(checked) => handleInputChange('is_active', checked)}
                                                />
                                                <Label htmlFor="is_active" className="text-sm font-normal">
                                                    {formData.is_active ? 'Aktif' : 'Tidak Aktif'}
                                                </Label>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Submit Buttons */}
                            <div className="flex flex-col gap-3 sm:flex-row">
                                <Button
                                    type="submit"
                                    disabled={isLoading}
                                    className="flex items-center gap-2"
                                    onClick={() => setUpdateAndStay(false)}
                                >
                                    <Save className="h-4 w-4" />
                                    {isLoading ? 'Menyimpan...' : 'Perbarui'}
                                </Button>
                                <Button
                                    type="submit"
                                    variant="outline"
                                    disabled={isLoading}
                                    className="flex items-center gap-2"
                                    onClick={() => setUpdateAndStay(true)}
                                >
                                    <Save className="h-4 w-4" />
                                    Perbarui & Tetap
                                </Button>
                                <Button
                                    type="button"
                                    variant="destructive"
                                    disabled={isLoading}
                                    className="flex items-center gap-2"
                                    onClick={handleDelete}
                                >
                                    <Trash2 className="h-4 w-4" />
                                    Hapus
                                </Button>
                                <Link href={route('admin.ptns.index')}>
                                    <Button variant="ghost" disabled={isLoading}>
                                        Batal
                                    </Button>
                                </Link>
                            </div>
                        </form>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Current Data */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Building className="h-5 w-5" />
                                    Data Saat Ini
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="flex items-center gap-3">
                                    {ptn.logo_url ? (
                                        <img src={ptn.logo_url} alt={ptn.name} className="h-12 w-12 rounded-lg border bg-white object-contain p-1" />
                                    ) : (
                                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-200">
                                            <Building className="h-6 w-6 text-gray-400" />
                                        </div>
                                    )}
                                    <div>
                                        <p className="text-sm font-medium">{ptn.name}</p>
                                        <p className="text-xs text-gray-500">{ptn.short_name}</p>
                                        <p className="text-xs text-gray-500">{ptn.location}</p>
                                    </div>
                                </div>

                                <div className="space-y-1 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Jenis:</span>
                                        <span className="font-medium">{ptn.type}</span>
                                    </div>
                                    {ptn.accreditation && (
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Akreditasi:</span>
                                            <span className="font-medium">{ptn.accreditation}</span>
                                        </div>
                                    )}
                                    {ptn.ranking_national && (
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Peringkat:</span>
                                            <span className="font-medium">#{ptn.ranking_national}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Status:</span>
                                        <span className={`font-medium ${ptn.is_active ? 'text-green-600' : 'text-red-600'}`}>
                                            {ptn.is_active ? 'Aktif' : 'Tidak Aktif'}
                                        </span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Guidelines */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Info className="h-5 w-5" />
                                    Panduan
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <Alert>
                                    <CheckCircle className="h-4 w-4" />
                                    <AlertDescription>
                                        <strong>Tips:</strong> Pastikan data yang diperbarui akurat dan terbaru untuk memberikan informasi yang
                                        berguna bagi pengguna.
                                    </AlertDescription>
                                </Alert>

                                <div className="space-y-2 text-sm">
                                    <h4 className="font-medium">Field Wajib:</h4>
                                    <ul className="space-y-1 text-gray-600">
                                        <li>• Nama Lengkap PTN</li>
                                        <li>• Lokasi</li>
                                        <li>• Provinsi</li>
                                        <li>• Jenis (PTN/PTS)</li>
                                    </ul>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Preview */}
                        {formData.logo_url && formData.logo_url !== ptn.logo_url && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Preview Logo Baru</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex justify-center">
                                        <img
                                            src={formData.logo_url}
                                            alt="Logo Preview"
                                            className="h-24 w-24 rounded-lg border bg-white object-contain p-2"
                                            onError={(e) => {
                                                const target = e.target as HTMLImageElement;
                                                target.style.display = 'none';
                                            }}
                                        />
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
