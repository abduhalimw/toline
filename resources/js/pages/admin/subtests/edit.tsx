import React from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import Swal from 'sweetalert2';
import axios from 'axios';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Save, Eye, FileText } from 'lucide-react';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';

interface Subtest {
    id: number;
    name: string;
    description?: string;
    instructions?: string;
    duration_minutes: number;
    order_number: number;
    passing_score: number;
    created_at: string;
    updated_at: string;
}

interface Tryout {
    id: number;
    title: string;
    description?: string;
    type: string;
    status: string;
}

interface PageProps {
    tryout: Tryout;
    subtest: Subtest;
    can: {
        edit: boolean;
        delete: boolean;
    };
    [key: string]: any;
}

export default function EditSubtest() {
    const { tryout, subtest, can } = usePage<PageProps>().props;

    const { data, setData, put, processing, errors } = useForm({
        name: subtest.name,
        description: subtest.description || '',
        instructions: subtest.instructions || '',
        duration_minutes: subtest.duration_minutes,
        order_number: subtest.order_number,
        passing_score: subtest.passing_score,
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!can.edit) {
            Swal.fire({
                title: 'Tidak Diizinkan!',
                text: 'Anda tidak memiliki izin untuk mengedit subtest.',
                icon: 'error',
                confirmButtonText: 'OK'
            });
            return;
        }

        // Show loading state
        Swal.fire({
            title: 'Menyimpan...',
            text: 'Sedang memperbarui subtest',
            icon: 'info',
            allowOutsideClick: false,
            showConfirmButton: false,
            willOpen: () => {
                Swal.showLoading();
            }
        });

        put(route('admin.subtests.update', subtest.id), {
            onSuccess: () => {
                Swal.fire({
                    title: 'Berhasil!',
                    text: 'Subtest berhasil diperbarui!',
                    icon: 'success',
                    timer: 2000,
                    showConfirmButton: false
                }).then(() => {
                    // Redirect back to tryout show page
                    window.location.href = route('admin.tryouts.show', tryout.id);
                });
            },
            onError: (errors) => {
                console.error('Form submission errors:', errors);
                Swal.fire({
                    title: 'Gagal!',
                    text: 'Terjadi kesalahan saat memperbarui subtest. Silakan periksa form dan coba lagi.',
                    icon: 'error',
                    confirmButtonText: 'OK'
                });
            }
        });
    };

    const handleDelete = () => {
        if (!can.delete) {
            Swal.fire({
                title: 'Tidak Diizinkan!',
                text: 'Anda tidak memiliki izin untuk menghapus subtest.',
                icon: 'error',
                confirmButtonText: 'OK'
            });
            return;
        }

        Swal.fire({
            title: 'Konfirmasi Hapus',
            text: `Apakah Anda yakin ingin menghapus subtest "${subtest.name}"? Semua soal dalam subtest ini juga akan terhapus.`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#dc3545',
            cancelButtonColor: '#6c757d',
            confirmButtonText: 'Ya, Hapus!',
            cancelButtonText: 'Batal'
        }).then((result) => {
            if (result.isConfirmed) {
                // Show loading
                Swal.fire({
                    title: 'Menghapus...',
                    text: 'Sedang menghapus subtest',
                    icon: 'info',
                    allowOutsideClick: false,
                    showConfirmButton: false,
                    willOpen: () => {
                        Swal.showLoading();
                    }
                });

                // Send delete request using axios
                axios.delete(route('admin.subtests.destroy', subtest.id))
                    .then(response => {
                        if (response.data.success) {
                            Swal.fire({
                                title: 'Berhasil!',
                                text: response.data.message || 'Subtest berhasil dihapus!',
                                icon: 'success',
                                timer: 2000,
                                showConfirmButton: false
                            }).then(() => {
                                window.location.href = route('admin.tryouts.show', tryout.id);
                            });
                        } else {
                            throw new Error(response.data.message || 'Gagal menghapus subtest');
                        }
                    })
                    .catch(error => {
                        console.error('Delete error:', error);
                        const message = error.response?.data?.message || error.message || 'Terjadi kesalahan saat menghapus subtest.';
                        Swal.fire({
                            title: 'Gagal!',
                            text: message,
                            icon: 'error',
                            confirmButtonText: 'OK'
                        });
                    });
            }
        });
    };

    return (
        <AppLayout>
            <Head title={`Edit Subtest - ${subtest.name}`} />

            <div className="space-y-6">
                {/* Page Header */}
                <div className="flex items-center gap-3 mb-6">
                    <Button variant="outline" asChild>
                        <Link href={route('admin.tryouts.show', tryout.id)}>
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Kembali ke Tryout
                        </Link>
                    </Button>
                    <div className="flex-1">
                        <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                            Edit Subtest
                        </h1>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            Edit subtest dalam tryout: <span className="font-medium">{tryout.title}</span>
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button variant="outline" asChild>
                            <Link href={route('admin.subtests.show', subtest.id)}>
                                <Eye className="h-4 w-4 mr-2" />
                                Lihat Detail
                            </Link>
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Form */}
                    <div className="lg:col-span-2">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Basic Information */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Informasi Subtest</CardTitle>
                                    <CardDescription>
                                        Edit informasi dasar subtest
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <Label htmlFor="name">Nama Subtest *</Label>
                                            <Input
                                                id="name"
                                                value={data.name}
                                                onChange={(e) => setData('name', e.target.value)}
                                                placeholder="Masukkan nama subtest"
                                                className={errors.name ? 'border-red-500' : ''}
                                            />
                                            <InputError message={errors.name} />
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="duration_minutes">Durasi (Menit) *</Label>
                                            <Input
                                                id="duration_minutes"
                                                type="number"
                                                min="1"
                                                value={data.duration_minutes}
                                                onChange={(e) => setData('duration_minutes', parseInt(e.target.value) || 0)}
                                                className={errors.duration_minutes ? 'border-red-500' : ''}
                                            />
                                            <InputError message={errors.duration_minutes} />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <Label htmlFor="order_number">Urutan Subtest *</Label>
                                            <Input
                                                id="order_number"
                                                type="number"
                                                min="1"
                                                value={data.order_number}
                                                onChange={(e) => setData('order_number', parseInt(e.target.value) || 1)}
                                                className={errors.order_number ? 'border-red-500' : ''}
                                            />
                                            <InputError message={errors.order_number} />
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="passing_score">Nilai Lulus (%) *</Label>
                                            <Input
                                                id="passing_score"
                                                type="number"
                                                min="0"
                                                max="100"
                                                value={data.passing_score}
                                                onChange={(e) => setData('passing_score', parseInt(e.target.value) || 0)}
                                                className={errors.passing_score ? 'border-red-500' : ''}
                                            />
                                            <InputError message={errors.passing_score} />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="description">Deskripsi</Label>
                                        <Textarea
                                            id="description"
                                            value={data.description}
                                            onChange={(e) => setData('description', e.target.value)}
                                            placeholder="Deskripsi subtest (opsional)"
                                            rows={3}
                                        />
                                        <InputError message={errors.description} />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="instructions">Instruksi</Label>
                                        <Textarea
                                            id="instructions"
                                            value={data.instructions}
                                            onChange={(e) => setData('instructions', e.target.value)}
                                            placeholder="Instruksi khusus untuk subtest ini (opsional)"
                                            rows={4}
                                        />
                                        <InputError message={errors.instructions} />
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Submit Buttons */}
                            <div className="flex items-center justify-between">
                                <div>
                                    {can.delete && (
                                        <Button
                                            type="button"
                                            variant="destructive"
                                            onClick={handleDelete}
                                        >
                                            Hapus Subtest
                                        </Button>
                                    )}
                                </div>
                                <div className="flex items-center gap-3">
                                    <Button variant="outline" asChild>
                                        <Link href={route('admin.tryouts.show', tryout.id)}>
                                            Batal
                                        </Link>
                                    </Button>
                                    <Button
                                        type="submit"
                                        disabled={processing || !data.name || !data.duration_minutes}
                                    >
                                        {processing ? (
                                            <>
                                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                                Menyimpan...
                                            </>
                                        ) : (
                                            <>
                                                <Save className="h-4 w-4 mr-2" />
                                                Simpan Perubahan
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </div>
                        </form>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Subtest Info */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Info Subtest</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <Label className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                        ID Subtest
                                    </Label>
                                    <p className="text-sm font-mono">{subtest.id}</p>
                                </div>
                                <div>
                                    <Label className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                        Dibuat
                                    </Label>
                                    <p className="text-sm">
                                        {new Date(subtest.created_at).toLocaleDateString('id-ID', {
                                            day: 'numeric',
                                            month: 'long',
                                            year: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit'
                                        })}
                                    </p>
                                </div>
                                <div>
                                    <Label className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                        Terakhir Diupdate
                                    </Label>
                                    <p className="text-sm">
                                        {new Date(subtest.updated_at).toLocaleDateString('id-ID', {
                                            day: 'numeric',
                                            month: 'long',
                                            year: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit'
                                        })}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Help Guide */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Panduan</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="text-sm space-y-2">
                                    <p><strong>Nama Subtest:</strong> Berikan nama yang jelas dan deskriptif</p>
                                    <p><strong>Durasi:</strong> Waktu dalam menit untuk mengerjakan subtest</p>
                                    <p><strong>Urutan:</strong> Menentukan urutan subtest dalam tryout</p>
                                    <p><strong>Nilai Lulus:</strong> Persentase minimum untuk lulus subtest</p>
                                    <p><strong>Instruksi:</strong> Petunjuk khusus yang akan ditampilkan sebelum subtest dimulai</p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
