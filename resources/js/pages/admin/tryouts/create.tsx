import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import Swal from 'sweetalert2';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { AlertCircle, ArrowLeft, Save } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import InputError from '@/components/input-error';
interface CreateTryoutProps {
    types: Record<string, string>;
    timer_types: Record<string, string>;
    question_types: Record<string, string>;
    difficulty_levels: Record<string, string>;
}

export default function CreateTryout({ types, timer_types }: CreateTryoutProps) {

    const { data, setData, post, processing, errors } = useForm<{
        title: string;
        description: string;
        instructions: string;
        type: string;
        timer_type: string;
        period_start: string;
        period_end: string;
        status: string;
        duration_minutes: number;
        passing_score: number;
        max_attempts: number;
        shuffle_questions: boolean;
        show_result_immediately: boolean;
        allow_review: boolean;
    }>({
        title: '',
        description: '',
        instructions: '',
        type: '',
        timer_type: '',
        period_start: '',
        period_end: '',
        status: 'draft',
        duration_minutes: 120,
        passing_score: 70,
        max_attempts: 3,
        shuffle_questions: false,
        show_result_immediately: false,
        allow_review: true,
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Show loading state
        Swal.fire({
            title: 'Menyimpan...',
            text: 'Sedang membuat tryout baru',
            icon: 'info',
            allowOutsideClick: false,
            showConfirmButton: false,
            willOpen: () => {
                Swal.showLoading();
            }
        });

        post(route('admin.tryouts.store'), {
            onSuccess: () => {
                Swal.fire({
                    title: 'Berhasil!',
                    text: 'Tryout berhasil dibuat!',
                    icon: 'success',
                    timer: 2000,
                    showConfirmButton: false
                }).then(() => {
                    router.visit(route('admin.tryouts.index'));
                });
            },
            onError: (errors) => {
                console.error('Form submission errors:', errors);
                Swal.fire({
                    title: 'Gagal!',
                    text: 'Terjadi kesalahan saat membuat tryout. Silakan periksa form dan coba lagi.',
                    icon: 'error',
                    confirmButtonText: 'OK'
                });
            }
        });
    };

    const handleBack = () => {
        router.visit(route('admin.tryouts.index'));
    };

    return (
        <AppLayout>
            <Head title="Buat Tryout Baru" />

            <div className="space-y-6">
                {/* Page Header */}
                <div className="flex items-center gap-3 mb-6">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleBack}
                    >
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                    <div>
                        <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                            Buat Tryout Baru
                        </h1>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            Buat tryout baru dengan informasi dasar. Setelah dibuat, Anda dapat menambahkan subtest dan soal.
                        </p>
                    </div>
                </div>
                <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                        Pada tahap ini, Anda hanya perlu mengisi informasi dasar tryout.
                        Setelah tryout dibuat, Anda dapat menambahkan subtest dan soal-soal secara terpisah.
                    </AlertDescription>
                </Alert>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Basic Information */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Informasi Dasar</CardTitle>
                            <CardDescription>
                                Isi informasi dasar tentang tryout yang akan dibuat
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label htmlFor="title">Judul Tryout *</Label>
                                    <Input
                                        id="title"
                                        value={data.title}
                                        onChange={(e) => setData('title', e.target.value)}
                                        placeholder="Masukkan judul tryout"
                                        className={errors.title ? 'border-red-500' : ''}
                                    />
                                    <InputError message={errors.title} />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="type">Jenis Tryout *</Label>
                                    <Select value={data.type} onValueChange={(value) => setData('type', value)}>
                                        <SelectTrigger className={errors.type ? 'border-red-500' : ''}>
                                            <SelectValue placeholder="Pilih jenis tryout" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {Object.entries(types).map(([key, label]) => (
                                                <SelectItem key={key} value={key}>
                                                    {label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <InputError message={errors.type} />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="description">Deskripsi</Label>
                                <Textarea
                                    id="description"
                                    value={data.description}
                                    onChange={(e) => setData('description', e.target.value)}
                                    placeholder="Deskripsi singkat tentang tryout ini"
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
                                    placeholder="Instruksi untuk peserta tryout"
                                    rows={4}
                                />
                                <InputError message={errors.instructions} />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Timer & Schedule Settings */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Pengaturan Waktu & Jadwal</CardTitle>
                            <CardDescription>
                                Atur waktu dan jadwal pelaksanaan tryout
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label htmlFor="timer_type">Jenis Timer *</Label>
                                    <Select value={data.timer_type} onValueChange={(value) => setData('timer_type', value)}>
                                        <SelectTrigger className={errors.timer_type ? 'border-red-500' : ''}>
                                            <SelectValue placeholder="Pilih jenis timer" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {Object.entries(timer_types).map(([key, label]) => (
                                                <SelectItem key={key} value={key}>
                                                    {label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <InputError message={errors.timer_type} />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="duration_minutes">Durasi Total (Menit) *</Label>
                                    <Input
                                        id="duration_minutes"
                                        type="number"
                                        value={data.duration_minutes}
                                        onChange={(e) => setData('duration_minutes', parseInt(e.target.value) || 0)}
                                        min="1"
                                        className={errors.duration_minutes ? 'border-red-500' : ''}
                                    />
                                    <InputError message={errors.duration_minutes} />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label htmlFor="period_start">Tanggal Mulai *</Label>
                                    <Input
                                        id="period_start"
                                        type="datetime-local"
                                        value={data.period_start}
                                        onChange={(e) => setData('period_start', e.target.value)}
                                        className={errors.period_start ? 'border-red-500' : ''}
                                    />
                                    <InputError message={errors.period_start} />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="period_end">Tanggal Selesai *</Label>
                                    <Input
                                        id="period_end"
                                        type="datetime-local"
                                        value={data.period_end}
                                        onChange={(e) => setData('period_end', e.target.value)}
                                        className={errors.period_end ? 'border-red-500' : ''}
                                    />
                                    <InputError message={errors.period_end} />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Configuration Settings */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Pengaturan Konfigurasi</CardTitle>
                            <CardDescription>
                                Atur konfigurasi dan aturan tryout
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label htmlFor="passing_score">Nilai Kelulusan (%) *</Label>
                                    <Input
                                        id="passing_score"
                                        type="number"
                                        value={data.passing_score}
                                        onChange={(e) => setData('passing_score', parseInt(e.target.value) || 0)}
                                        min="0"
                                        max="100"
                                        className={errors.passing_score ? 'border-red-500' : ''}
                                    />
                                    <InputError message={errors.passing_score} />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="max_attempts">Maksimal Percobaan *</Label>
                                    <Input
                                        id="max_attempts"
                                        type="number"
                                        value={data.max_attempts}
                                        onChange={(e) => setData('max_attempts', parseInt(e.target.value) || 0)}
                                        min="1"
                                        className={errors.max_attempts ? 'border-red-500' : ''}
                                    />
                                    <InputError message={errors.max_attempts} />
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <div className="space-y-0.5">
                                        <Label htmlFor="shuffle_questions">Acak Urutan Soal</Label>
                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                            Soal akan ditampilkan dalam urutan acak untuk setiap peserta
                                        </p>
                                    </div>
                                    <Switch
                                        id="shuffle_questions"
                                        checked={data.shuffle_questions}
                                        onCheckedChange={(checked) => setData('shuffle_questions', checked)}
                                    />
                                </div>

                                <div className="flex items-center justify-between">
                                    <div className="space-y-0.5">
                                        <Label htmlFor="show_result_immediately">Tampilkan Hasil Langsung</Label>
                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                            Peserta dapat melihat hasil segera setelah menyelesaikan tryout
                                        </p>
                                    </div>
                                    <Switch
                                        id="show_result_immediately"
                                        checked={data.show_result_immediately}
                                        onCheckedChange={(checked) => setData('show_result_immediately', checked)}
                                    />
                                </div>

                                <div className="flex items-center justify-between">
                                    <div className="space-y-0.5">
                                        <Label htmlFor="allow_review">Izinkan Review Jawaban</Label>
                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                            Peserta dapat mereview jawaban setelah selesai tryout
                                        </p>
                                    </div>
                                    <Switch
                                        id="allow_review"
                                        checked={data.allow_review}
                                        onCheckedChange={(checked) => setData('allow_review', checked)}
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Status */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Status</CardTitle>
                            <CardDescription>
                                Tentukan status awal tryout
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                <Label htmlFor="status">Status Tryout *</Label>
                                <Select value={data.status} onValueChange={(value) => setData('status', value)}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="draft">Draft</SelectItem>
                                        <SelectItem value="published">Published</SelectItem>
                                    </SelectContent>
                                </Select>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                    Disarankan untuk mulai dengan status "Draft" hingga semua subtest dan soal selesai dibuat
                                </p>
                                <InputError message={errors.status} />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Submit Buttons */}
                    <div className="flex items-center justify-end gap-3">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => window.history.back()}
                        >
                            Batal
                        </Button>
                        <Button type="submit" disabled={processing}>
                            <Save className="w-4 h-4 mr-2" />
                            {processing ? 'Menyimpan...' : 'Simpan Tryout'}
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
