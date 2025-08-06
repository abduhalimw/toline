import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ArrowLeft, Save, Plus, FileText, Calendar, Globe, Star, AlertCircle, CheckCircle, Info } from 'lucide-react';
import axios from 'axios';
import Swal from 'sweetalert2';

interface FormData {
    title: string;
    content: string;
    excerpt: string;
    type: string;
    category: string;
    thumbnail_url: string;
    external_link: string;
    publish_date: string;
    status: string;
    is_featured: boolean;
}

interface Errors {
    [key: string]: string;
}

interface Props {
    types: Record<string, string>;
    categories: Record<string, string>;
    statuses: Record<string, string>;
}

export default function CreateNewsEvent({ types, categories, statuses }: Props) {
    const [formData, setFormData] = useState<FormData>({
        title: '',
        content: '',
        excerpt: '',
        type: 'news',
        category: '',
        thumbnail_url: '',
        external_link: '',
        publish_date: '',
        status: 'draft',
        is_featured: false,
    });

    const [errors, setErrors] = useState<Errors>({});
    const [isLoading, setIsLoading] = useState(false);
    const [saveAndNew, setSaveAndNew] = useState(false);

    // Character limits
    const maxTitleLength = 255;
    const maxExcerptLength = 1000;
    const maxContentLength = 50000;

    // Current character counts
    const titleLength = formData.title.length;
    const excerptLength = formData.excerpt.length;
    const contentLength = formData.content.length;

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
        const newErrors: Errors = {};

        if (!formData.title.trim()) {
            newErrors.title = 'Judul wajib diisi';
        } else if (formData.title.length > maxTitleLength) {
            newErrors.title = `Judul maksimal ${maxTitleLength} karakter`;
        }

        if (!formData.content.trim()) {
            newErrors.content = 'Konten wajib diisi';
        } else if (formData.content.length > maxContentLength) {
            newErrors.content = `Konten maksimal ${maxContentLength} karakter`;
        }

        if (formData.excerpt && formData.excerpt.length > maxExcerptLength) {
            newErrors.excerpt = `Ringkasan maksimal ${maxExcerptLength} karakter`;
        }

        if (!formData.type) {
            newErrors.type = 'Tipe wajib dipilih';
        }

        if (formData.thumbnail_url && !isValidUrl(formData.thumbnail_url)) {
            newErrors.thumbnail_url = 'URL thumbnail tidak valid';
        }

        if (formData.external_link && !isValidUrl(formData.external_link)) {
            newErrors.external_link = 'URL eksternal tidak valid';
        }

        if (!formData.status) {
            newErrors.status = 'Status wajib dipilih';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Validate URL
    const isValidUrl = (string: string): boolean => {
        try {
            new URL(string);
            return true;
        } catch (_) {
            return false;
        }
    };

    // Handle submit
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) {
            Swal.fire({
                title: 'Validasi Error!',
                text: 'Mohon periksa kembali form Anda',
                icon: 'error'
            });
            return;
        }

        setIsLoading(true);

        try {
            const response = await axios.post(route('admin.news-events.store'), {
                ...formData,
                save_and_new: saveAndNew
            });

            if (response.data.success) {
                Swal.fire({
                    title: 'Berhasil!',
                    text: response.data.message,
                    icon: 'success',
                    timer: 2000,
                    showConfirmButton: false
                });

                if (saveAndNew) {
                    // Reset form for new entry
                    setFormData({
                        title: '',
                        content: '',
                        excerpt: '',
                        type: 'news',
                        category: '',
                        thumbnail_url: '',
                        external_link: '',
                        publish_date: '',
                        status: 'draft',
                        is_featured: false,
                    });
                    setErrors({});
                } else {
                    // Redirect to index
                    window.location.href = route('admin.news-events.index');
                }
            }
        } catch (error: any) {
            console.error('Submission error:', error);

            if (error.response?.status === 422) {
                // Validation errors from server
                setErrors(error.response.data.errors || {});
                Swal.fire({
                    title: 'Validasi Error!',
                    text: error.response.data.message || 'Terdapat kesalahan pada form',
                    icon: 'error'
                });
            } else {
                Swal.fire({
                    title: 'Error!',
                    text: error.response?.data?.message || 'Terjadi kesalahan saat menyimpan data',
                    icon: 'error'
                });
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <AppLayout>
            <Head title="Tambah News/Event" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href={route('admin.news-events.index')}>
                            <Button variant="outline" size="sm">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Kembali
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">Tambah News/Event</h1>
                            <p className="mt-1 text-gray-600">Buat konten baru untuk website</p>
                        </div>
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
                                        <FileText className="h-5 w-5" />
                                        Informasi Dasar
                                    </CardTitle>
                                    <CardDescription>Informasi dasar konten</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="title">
                                            Judul <span className="text-red-500">*</span>
                                        </Label>
                                        <Input
                                            id="title"
                                            type="text"
                                            placeholder="Masukkan judul..."
                                            value={formData.title}
                                            onChange={(e) => handleInputChange('title', e.target.value)}
                                            className={errors.title ? 'border-red-500' : ''}
                                            maxLength={maxTitleLength}
                                        />
                                        <div className="flex justify-between text-sm text-gray-500">
                                            <span>{errors.title && <span className="text-red-500">{errors.title}</span>}</span>
                                            <span>{titleLength}/{maxTitleLength}</span>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="excerpt">Ringkasan</Label>
                                        <Textarea
                                            id="excerpt"
                                            placeholder="Ringkasan singkat konten (opsional)..."
                                            value={formData.excerpt}
                                            onChange={(e) => handleInputChange('excerpt', e.target.value)}
                                            className={errors.excerpt ? 'border-red-500' : ''}
                                            rows={3}
                                            maxLength={maxExcerptLength}
                                        />
                                        <div className="flex justify-between text-sm text-gray-500">
                                            <span>{errors.excerpt && <span className="text-red-500">{errors.excerpt}</span>}</span>
                                            <span>{excerptLength}/{maxExcerptLength}</span>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="content">
                                            Konten <span className="text-red-500">*</span>
                                        </Label>
                                        <Textarea
                                            id="content"
                                            placeholder="Masukkan konten lengkap..."
                                            value={formData.content}
                                            onChange={(e) => handleInputChange('content', e.target.value)}
                                            className={errors.content ? 'border-red-500' : ''}
                                            rows={15}
                                            maxLength={maxContentLength}
                                        />
                                        <div className="flex justify-between text-sm text-gray-500">
                                            <span>{errors.content && <span className="text-red-500">{errors.content}</span>}</span>
                                            <span>{contentLength}/{maxContentLength}</span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Settings */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Globe className="h-5 w-5" />
                                        Pengaturan
                                    </CardTitle>
                                    <CardDescription>Konfigurasi tampilan dan publikasi</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="type">
                                                Tipe <span className="text-red-500">*</span>
                                            </Label>
                                            <Select value={formData.type} onValueChange={(value) => handleInputChange('type', value)}>
                                                <SelectTrigger className={errors.type ? 'border-red-500' : ''}>
                                                    <SelectValue placeholder="Pilih Tipe" />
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
                                            <Label htmlFor="category">Kategori</Label>
                                            <Select value={formData.category} onValueChange={(value) => handleInputChange('category', value)}>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Pilih Kategori" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="none">Tidak Ada</SelectItem>
                                                    {Object.entries(categories).map(([key, value]) => (
                                                        <SelectItem key={key} value={key}>
                                                            {value}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="status">
                                                Status <span className="text-red-500">*</span>
                                            </Label>
                                            <Select value={formData.status} onValueChange={(value) => handleInputChange('status', value)}>
                                                <SelectTrigger className={errors.status ? 'border-red-500' : ''}>
                                                    <SelectValue placeholder="Pilih Status" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {Object.entries(statuses).map(([key, value]) => (
                                                        <SelectItem key={key} value={key}>
                                                            {value}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            {errors.status && <p className="text-sm text-red-500">{errors.status}</p>}
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="publish_date">Tanggal Publikasi</Label>
                                            <Input
                                                id="publish_date"
                                                type="datetime-local"
                                                value={formData.publish_date}
                                                onChange={(e) => handleInputChange('publish_date', e.target.value)}
                                                className={errors.publish_date ? 'border-red-500' : ''}
                                            />
                                            {errors.publish_date && <p className="text-sm text-red-500">{errors.publish_date}</p>}
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="thumbnail_url">URL Thumbnail</Label>
                                        <Input
                                            id="thumbnail_url"
                                            type="url"
                                            placeholder="https://example.com/image.jpg"
                                            value={formData.thumbnail_url}
                                            onChange={(e) => handleInputChange('thumbnail_url', e.target.value)}
                                            className={errors.thumbnail_url ? 'border-red-500' : ''}
                                        />
                                        {errors.thumbnail_url && <p className="text-sm text-red-500">{errors.thumbnail_url}</p>}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="external_link">Link Eksternal</Label>
                                        <Input
                                            id="external_link"
                                            type="url"
                                            placeholder="https://example.com (opsional)"
                                            value={formData.external_link}
                                            onChange={(e) => handleInputChange('external_link', e.target.value)}
                                            className={errors.external_link ? 'border-red-500' : ''}
                                        />
                                        {errors.external_link && <p className="text-sm text-red-500">{errors.external_link}</p>}
                                    </div>

                                    <div className="flex items-center space-x-2">
                                        <Switch
                                            id="is_featured"
                                            checked={formData.is_featured}
                                            onCheckedChange={(checked) => handleInputChange('is_featured', checked)}
                                        />
                                        <Label htmlFor="is_featured" className="flex items-center gap-2">
                                            <Star className="h-4 w-4" />
                                            Jadikan Featured Content
                                        </Label>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Submit Buttons */}
                            <div className="flex flex-col gap-3 sm:flex-row">
                                <Button type="submit" disabled={isLoading} className="flex items-center gap-2" onClick={() => setSaveAndNew(false)}>
                                    <Save className="h-4 w-4" />
                                    {isLoading ? 'Menyimpan...' : 'Simpan'}
                                </Button>
                                <Button
                                    type="submit"
                                    variant="outline"
                                    disabled={isLoading}
                                    className="flex items-center gap-2"
                                    onClick={() => setSaveAndNew(true)}
                                >
                                    <Plus className="h-4 w-4" />
                                    Simpan & Tambah Baru
                                </Button>
                            </div>
                        </form>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        <Alert>
                            <CheckCircle className="h-4 w-4" />
                            <AlertDescription>
                                <strong>Tips:</strong> Pastikan judul menarik dan konten informatif untuk meningkatkan engagement pembaca.
                            </AlertDescription>
                        </Alert>

                        {/* Preview Thumbnail */}
                        {formData.thumbnail_url && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-sm">Preview Thumbnail</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <img
                                        src={formData.thumbnail_url}
                                        alt="Thumbnail Preview"
                                        className="w-full rounded-lg border object-cover"
                                        onError={(e) => {
                                            const target = e.target as HTMLImageElement;
                                            target.style.display = 'none';
                                        }}
                                    />
                                </CardContent>
                            </Card>
                        )}

                        {/* Quick Stats */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-sm">Statistik</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span>Karakter Judul:</span>
                                    <span className={titleLength > maxTitleLength * 0.8 ? 'text-orange-600' : 'text-gray-600'}>
                                        {titleLength}/{maxTitleLength}
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span>Karakter Konten:</span>
                                    <span className={contentLength > maxContentLength * 0.8 ? 'text-orange-600' : 'text-gray-600'}>
                                        {contentLength}/{maxContentLength}
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span>Est. Waktu Baca:</span>
                                    <span className="text-gray-600">
                                        {Math.max(1, Math.ceil(formData.content.split(' ').length / 200))} menit
                                    </span>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Guidelines */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-sm">Panduan Penulisan</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ul className="space-y-1 text-sm text-gray-600">
                                    <li>• Gunakan judul yang menarik dan deskriptif</li>
                                    <li>• Ringkasan membantu SEO dan preview</li>
                                    <li>• Konten harus informatif dan mudah dibaca</li>
                                    <li>• Gunakan gambar thumbnail yang relevan</li>
                                    <li>• Pilih kategori yang sesuai</li>
                                </ul>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
