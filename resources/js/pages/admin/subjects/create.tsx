import { Head, Link, router } from '@inertiajs/react';
import { BookOpen, ArrowLeft, Save, Plus } from 'lucide-react';
import { useState } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';


interface Status {
    value: string;
    label: string;
}

interface Props {
    statuses: Status[];
}

interface FormData {
    name: string;
    code: string;
    description: string;
    status: string;
}

export default function SubjectsCreate({ statuses }: Props) {
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState<FormData>({
        name: '',
        code: '',
        description: '',
        status: 'active',
    });
    const [errors, setErrors] = useState<Record<string, string>>({});

    const handleInputChange = (field: keyof FormData, value: string | number) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));

        // Clear error when user starts typing
        if (errors[field]) {
            setErrors(prev => ({
                ...prev,
                [field]: ''
            }));
        }
    };

    const generateCodeFromName = (name: string) => {
        // Generate code from name (take first 3 characters of each word)
        const words = name.trim().split(' ');
        let code = '';

        if (words.length === 1) {
            code = words[0].substring(0, 3).toUpperCase();
        } else {
            code = words.map(word => word.charAt(0)).join('').substring(0, 3).toUpperCase();
        }

        return code;
    };

    const handleNameChange = (value: string) => {
        handleInputChange('name', value);

        // Auto-generate code if code is empty
        if (!formData.code) {
            const generatedCode = generateCodeFromName(value);
            handleInputChange('code', generatedCode);
        }
    };

    const validateForm = () => {
        const newErrors: Record<string, string> = {};

        if (!formData.name.trim()) {
            newErrors.name = 'Nama mata pelajaran harus diisi';
        }

        if (!formData.code.trim()) {
            newErrors.code = 'Kode mata pelajaran harus diisi';
        } else if (formData.code.length > 10) {
            newErrors.code = 'Kode mata pelajaran maksimal 10 karakter';
        }

        if (!formData.status) {
            newErrors.status = 'Status harus dipilih';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (saveAndNew = false) => {
        if (!validateForm()) {
            return;
        }

        setIsLoading(true);
        try {
            const response = await axios.post(route('admin.subjects.store'), formData);

            if (response.data.success) {
                Swal.fire({
                    icon: 'success',
                    title: 'Berhasil!',
                    text: response.data.message,
                    timer: 2000,
                    showConfirmButton: false
                });

                if (saveAndNew) {
                    // Reset form for new entry
                    setFormData({
                        name: '',
                        code: '',
                        description: '',
                        status: 'active',
                    });
                    setErrors({});
                } else {
                    router.visit(route('admin.subjects.index'));
                }
            }
        } catch (error: any) {
            if (error.response?.status === 422) {
                setErrors(error.response.data.errors || {});
                Swal.fire({
                    icon: 'error',
                    title: 'Validasi Gagal!',
                    text: error.response.data.message || 'Periksa kembali data yang diinput.',
                });
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Gagal!',
                    text: error.response?.data?.message || 'Terjadi kesalahan saat menyimpan data.',
                });
            }
        } finally {
            setIsLoading(false);
        }
    };

    const predefinedColors = [
        '#3B82F6', // Blue
        '#10B981', // Green
        '#8B5CF6', // Purple
        '#F59E0B', // Orange
        '#EF4444', // Red
        '#06B6D4', // Cyan
        '#84CC16', // Lime
        '#F97316', // Orange
        '#EC4899', // Pink
        '#6366F1', // Indigo
    ];

    return (
        <AppLayout>
            <Head title="Tambah Mata Pelajaran - TOONLINE" />

            <div className="min-h-screen bg-white dark:bg-gray-900">

                {/* Main Content */}
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
                    <Card className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm shadow-xl border-0">
                        <CardHeader className="border-b border-gray-200 dark:border-gray-700 p-4">
                            <CardTitle className="text-xl font-semibold text-gray-900 dark:text-white">
                                Form Mata Pelajaran
                            </CardTitle>
                        </CardHeader>

                        <CardContent className="p-6">
                            <form className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Nama Mata Pelajaran */}
                                    <div className="md:col-span-2">
                                        <Label htmlFor="name" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Nama Mata Pelajaran *
                                        </Label>
                                        <Input
                                            id="name"
                                            type="text"
                                            value={formData.name}
                                            onChange={(e) => handleNameChange(e.target.value)}
                                            placeholder="Contoh: Matematika, Fisika, Bahasa Indonesia"
                                            className={`mt-1 ${errors.name ? 'border-red-500' : ''}`}
                                        />
                                        {errors.name && (
                                            <p className="mt-1 text-sm text-red-600">{errors.name}</p>
                                        )}
                                    </div>

                                    {/* Kode Mata Pelajaran */}
                                    <div>
                                        <Label htmlFor="code" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Kode Mata Pelajaran *
                                        </Label>
                                        <Input
                                            id="code"
                                            type="text"
                                            value={formData.code}
                                            onChange={(e) => handleInputChange('code', e.target.value.toUpperCase())}
                                            placeholder="Contoh: MAT, FIS, BIN"
                                            maxLength={10}
                                            className={`mt-1 ${errors.code ? 'border-red-500' : ''}`}
                                        />
                                        {errors.code && (
                                            <p className="mt-1 text-sm text-red-600">{errors.code}</p>
                                        )}
                                    </div>

                                    {/* Status */}
                                    <div>
                                        <Label htmlFor="status" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Status *
                                        </Label>
                                        <Select value={formData.status} onValueChange={(value) => handleInputChange('status', value)}>
                                            <SelectTrigger className={`mt-1 ${errors.status ? 'border-red-500' : ''}`}>
                                                <SelectValue placeholder="Pilih status" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {statuses.map((status) => (
                                                    <SelectItem key={status.value} value={status.value}>
                                                        {status.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {errors.status && (
                                            <p className="mt-1 text-sm text-red-600">{errors.status}</p>
                                        )}
                                    </div>

                                    {/* Deskripsi */}
                                    <div className="md:col-span-2">
                                        <Label htmlFor="description" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Deskripsi (Opsional)
                                        </Label>
                                        <Textarea
                                            id="description"
                                            value={formData.description}
                                            onChange={(e) => handleInputChange('description', e.target.value)}
                                            placeholder="Deskripsi singkat tentang mata pelajaran ini..."
                                            rows={3}
                                            className="mt-1"
                                        />
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-gray-200 dark:border-gray-700">
                                    <Button
                                        type="button"
                                        onClick={() => handleSubmit(false)}
                                        disabled={isLoading}
                                        className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                                    >
                                        <Save className="h-4 w-4 mr-2" />
                                        {isLoading ? 'Menyimpan...' : 'Simpan'}
                                    </Button>

                                    <Link href={route('admin.subjects.index')}>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            disabled={isLoading}
                                            className="w-full sm:w-auto"
                                        >
                                            Batal
                                        </Button>
                                    </Link>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
