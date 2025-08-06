import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import Swal from 'sweetalert2';
import axios from 'axios';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import {
    ArrowLeft,
    Edit2,
    Trash2,
    Plus,
    Eye,
    Clock,
    Target,
    FileText,
    BarChart3,
    TrendingUp,
    Users,
    Calendar
} from 'lucide-react';
import { useFlashMessages } from '@/hooks/use-flash-messages';
import { Label } from '@/components/ui/label';

interface Question {
    id: number;
    type: string;
    type_name: string;
    question_text: string;
    difficulty_level: string;
    difficulty_name: string;
    difficulty_color: string;
    points: number;
    time_limit_minutes: number;
    order_number: number;
    options_count: number;
    created_at: string;
    updated_at: string;
}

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

interface Statistics {
    total_questions: number;
    total_points: number;
    average_points: number;
    difficulty_distribution: Record<string, number>;
}

interface PageProps {
    tryout: Tryout;
    subtest: Subtest;
    questionBank: any;
    questions: Question[];
    statistics: Statistics;
    can: {
        create_question: boolean;
        edit: boolean;
        delete: boolean;
    };
    [key: string]: any;
}

export default function SubtestShow() {
    const { tryout, subtest, questionBank, questions, statistics, can } = usePage<PageProps>().props;
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);

    useFlashMessages();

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
                        router.visit(route('admin.tryouts.show', tryout.id));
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
    };

    const handleDeleteQuestion = (question: Question) => {
        Swal.fire({
            title: 'Konfirmasi Hapus Pertanyaan',
            html: `
                <p>Apakah Anda yakin ingin menghapus pertanyaan ini?</p>
                <div class="mt-3 p-3 bg-gray-100 rounded-lg text-left">
                    <p class="text-sm font-medium text-gray-900">Pertanyaan #${question.order_number}</p>
                    <p class="text-sm text-gray-600 mt-1">${question.question_text.substring(0, 100)}${question.question_text.length > 100 ? '...' : ''}</p>
                </div>
                <p class="mt-3 text-red-600 font-medium">Tindakan ini tidak dapat dibatalkan!</p>
            `,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#dc2626',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Ya, Hapus!',
            cancelButtonText: 'Batal',
            reverseButtons: true
        }).then((result) => {
            if (result.isConfirmed) {
                // Show loading
                Swal.fire({
                    title: 'Menghapus Pertanyaan...',
                    text: 'Sedang memproses permintaan',
                    icon: 'info',
                    allowOutsideClick: false,
                    showConfirmButton: false,
                    didOpen: () => {
                        Swal.showLoading();
                    }
                });

                // Send delete request
                axios.delete(route('admin.question-banks.questions.destroy', [questionBank?.id, question.id]), {
                    headers: {
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                        'Accept': 'application/json',
                    }
                })
                .then(response => {
                    if (response.data.success) {
                        Swal.fire({
                            title: 'Berhasil!',
                            text: response.data.message || 'Pertanyaan berhasil dihapus!',
                            icon: 'success',
                            timer: 2000,
                            showConfirmButton: false
                        }).then(() => {
                            // Refresh page to show updated data
                            router.reload();
                        });
                    } else {
                        throw new Error(response.data.message || 'Gagal menghapus pertanyaan');
                    }
                })
                .catch(error => {
                    console.error('Delete question error:', error);
                    const message = error.response?.data?.message || error.message || 'Terjadi kesalahan saat menghapus pertanyaan.';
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

    const getDifficultyBadgeColor = (difficulty: string) => {
        switch (difficulty) {
            case 'easy': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
            case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
            case 'hard': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
            default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
        }
    };

    const getTypeBadgeColor = (type: string) => {
        switch (type) {
            case 'multiple_choice': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
            case 'checkbox': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
            case 'essay': return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300';
            case 'short_answer': return 'bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-300';
            default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
        }
    };

    return (
        <AppLayout>
            <Head title={`${subtest.name} - ${tryout.title}`} />

            <div className="space-y-6">
                {/* Page Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Button variant="outline" asChild>
                            <Link href={route('admin.tryouts.show', tryout.id)}>
                                <ArrowLeft className="h-4 w-4 mr-2" />
                                Kembali ke Tryout
                            </Link>
                        </Button>
                        <div>
                            <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                                {subtest.name}
                            </h1>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                Subtest dalam tryout: <span className="font-medium">{tryout.title}</span>
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        {can.create_question && !questionBank && (
                            <Button asChild>
                                <Link href={route('admin.subtests.edit', subtest.id)}>
                                    <Plus className="h-4 w-4 mr-2" />
                                    Pilih Bank Soal
                                </Link>
                            </Button>
                        )}
                        {can.create_question && questionBank && (
                            <Button asChild>
                                <Link href={route('admin.question-banks.questions.create', questionBank.id)}>
                                    <Plus className="h-4 w-4 mr-2" />
                                    Tambah Soal
                                </Link>
                            </Button>
                        )}
                        {can.edit && (
                            <Button variant="outline" asChild>
                                <Link href={route('admin.subtests.edit', subtest.id)}>
                                    <Edit2 className="h-4 w-4 mr-2" />
                                    Edit
                                </Link>
                            </Button>
                        )}
                        {can.delete && (
                            <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                                <AlertDialogTrigger asChild>
                                    <Button variant="destructive">
                                        <Trash2 className="h-4 w-4 mr-2" />
                                        Hapus
                                    </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>Konfirmasi Hapus Subtest</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            Apakah Anda yakin ingin menghapus subtest "{subtest.name}"?
                                            Tindakan ini akan menghapus semua soal dalam subtest ini dan tidak dapat dibatalkan.
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>Batal</AlertDialogCancel>
                                        <AlertDialogAction
                                            onClick={handleDelete}
                                            className="bg-red-600 hover:bg-red-700"
                                        >
                                            Ya, Hapus
                                        </AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        )}
                    </div>
                </div>

                {/* Subtest Overview */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Subtest Information */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Informasi Subtest</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                                        <Clock className="h-8 w-8 mx-auto text-blue-600 dark:text-blue-400 mb-2" />
                                        <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                                            {subtest.duration_minutes}
                                        </p>
                                        <p className="text-sm text-gray-600 dark:text-gray-400">Menit</p>
                                    </div>
                                    <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                                        <Target className="h-8 w-8 mx-auto text-green-600 dark:text-green-400 mb-2" />
                                        <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                                            {subtest.passing_score}%
                                        </p>
                                        <p className="text-sm text-gray-600 dark:text-gray-400">Nilai Lulus</p>
                                    </div>
                                    <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                                        <FileText className="h-8 w-8 mx-auto text-purple-600 dark:text-purple-400 mb-2" />
                                        <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                                            {statistics.total_questions}
                                        </p>
                                        <p className="text-sm text-gray-600 dark:text-gray-400">Soal</p>
                                    </div>
                                    <div className="text-center p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                                        <BarChart3 className="h-8 w-8 mx-auto text-orange-600 dark:text-orange-400 mb-2" />
                                        <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                                            {statistics.total_points}
                                        </p>
                                        <p className="text-sm text-gray-600 dark:text-gray-400">Total Poin</p>
                                    </div>
                                </div>

                                {subtest.description && (
                                    <>
                                        <Separator />
                                        <div>
                                            <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-2">
                                                Deskripsi
                                            </h4>
                                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                                {subtest.description}
                                            </p>
                                        </div>
                                    </>
                                )}

                                {subtest.instructions && (
                                    <>
                                        <Separator />
                                        <div>
                                            <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-2">
                                                Instruksi
                                            </h4>
                                            <p className="text-sm text-gray-600 dark:text-gray-400 whitespace-pre-wrap">
                                                {subtest.instructions}
                                            </p>
                                        </div>
                                    </>
                                )}

                                {questionBank && (
                                    <>
                                        <Separator />
                                        <div>
                                            <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-2">
                                                Bank Soal
                                            </h4>
                                            <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                                                <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                                                    {questionBank.name}
                                                </p>
                                                {questionBank.description && (
                                                    <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
                                                        {questionBank.description}
                                                    </p>
                                                )}
                                                <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                                                    Total soal tersedia: {questionBank.total_questions}
                                                </p>
                                            </div>
                                        </div>
                                    </>
                                )}
                            </CardContent>
                        </Card>

                        {/* Questions Table */}
                        <Card>
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <CardTitle>Daftar Soal</CardTitle>
                                        <CardDescription>
                                            Kelola soal-soal dalam subtest ini
                                        </CardDescription>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Button variant="outline" size="sm" asChild>
                                            <Link href={route('admin.subtests.questions', subtest.id)}>
                                                <Eye className="h-4 w-4 mr-2" />
                                                Preview Soal
                                            </Link>
                                        </Button>
                                        {can.create_question && questionBank && (
                                            <Button size="sm" asChild>
                                                <Link href={route('admin.question-banks.questions.create', questionBank.id)}>
                                                    <Plus className="h-4 w-4 mr-2" />
                                                    Tambah Soal
                                                </Link>
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent>
                                {questions.length === 0 ? (
                                    <div className="text-center py-8">
                                        <FileText className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                                        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                                            Belum Ada Soal
                                        </h3>
                                        <p className="text-gray-600 dark:text-gray-400 mb-4">
                                            {!questionBank
                                                ? "Pilih bank soal terlebih dahulu untuk menambahkan soal ke subtest ini."
                                                : "Mulai dengan menambahkan soal pertama untuk subtest ini."
                                            }
                                        </p>
                                        {can.create_question && (
                                            <Button asChild>
                                                <Link href={!questionBank
                                                    ? route('admin.subtests.edit', subtest.id)
                                                    : route('admin.question-banks.questions.create', questionBank.id)
                                                }>
                                                    <Plus className="h-4 w-4 mr-2" />
                                                    {!questionBank ? "Pilih Bank Soal" : "Tambah Soal"}
                                                </Link>
                                            </Button>
                                        )}
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        {questions.map((question, index) => (
                                            <div key={question.id} className="border rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                                                <div className="flex items-start justify-between">
                                                    <div className="flex items-start gap-4 flex-1">
                                                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400 text-sm font-medium">
                                                            {question.order_number}
                                                        </div>
                                                        <div className="flex-1">
                                                            <p className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-2 line-clamp-2">
                                                                {question.question_text}
                                                            </p>
                                                            <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                                                                <Badge className={getTypeBadgeColor(question.type)}>
                                                                    {question.type_name}
                                                                </Badge>
                                                                <Badge className={getDifficultyBadgeColor(question.difficulty_level)}>
                                                                    {question.difficulty_name}
                                                                </Badge>
                                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200">
                                                                    {question.points} poin
                                                                </span>
                                                                <span className="flex items-center gap-1">
                                                                    <Clock className="h-4 w-4" />
                                                                    {question.time_limit_minutes}m
                                                                </span>
                                                                {(question.type === 'multiple_choice' || question.type === 'checkbox') && (
                                                                    <span className="text-xs">
                                                                        {question.options_count} opsi
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-1">
                                                        {questionBank && (
                                                            <Button variant="ghost" size="sm" asChild>
                                                                <Link href={route('admin.question-banks.questions.edit', [questionBank.id, question.id])}>
                                                                    <Edit2 className="h-4 w-4" />
                                                                </Link>
                                                            </Button>
                                                        )}
                                                        {can.delete && (
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={() => handleDeleteQuestion(question)}
                                                                className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </Button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Statistics */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Statistik</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-gray-600 dark:text-gray-400">Total Soal</span>
                                        <span className="font-medium">{statistics.total_questions}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-gray-600 dark:text-gray-400">Total Poin</span>
                                        <span className="font-medium">{statistics.total_points}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-gray-600 dark:text-gray-400">Rata-rata Poin</span>
                                        <span className="font-medium">
                                            {statistics.average_points ? Math.round(statistics.average_points * 100) / 100 : 0}
                                        </span>
                                    </div>
                                </div>

                                {Object.keys(statistics.difficulty_distribution).length > 0 && (
                                    <>
                                        <Separator />
                                        <div>
                                            <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-3">
                                                Distribusi Kesulitan
                                            </h4>
                                            <div className="space-y-2">
                                                {Object.entries(statistics.difficulty_distribution).map(([level, count]) => (
                                                    <div key={level} className="flex justify-between items-center">
                                                        <Badge className={getDifficultyBadgeColor(level)} variant="secondary">
                                                            {level === 'easy' ? 'Mudah' : level === 'medium' ? 'Sedang' : 'Sulit'}
                                                        </Badge>
                                                        <span className="text-sm font-medium">{count}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </>
                                )}
                            </CardContent>
                        </Card>

                        {/* Meta Information */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Informasi Meta</CardTitle>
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
                                        Urutan
                                    </Label>
                                    <p className="text-sm">#{subtest.order_number}</p>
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

                        {/* Quick Actions */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Aksi Cepat</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <Button variant="outline" size="sm" asChild className="w-full justify-start">
                                    <Link href={route('admin.subtests.questions', subtest.id)}>
                                        <Eye className="h-4 w-4 mr-2" />
                                        Preview Semua Soal
                                    </Link>
                                </Button>
                                {can.create_question && questionBank && (
                                    <Button variant="outline" size="sm" asChild className="w-full justify-start">
                                        <Link href={route('admin.question-banks.questions.create', questionBank.id)}>
                                            <Plus className="h-4 w-4 mr-2" />
                                            Tambah Soal Baru
                                        </Link>
                                    </Button>
                                )}
                                {can.create_question && !questionBank && (
                                    <Button variant="outline" size="sm" asChild className="w-full justify-start">
                                        <Link href={route('admin.subtests.edit', subtest.id)}>
                                            <Plus className="h-4 w-4 mr-2" />
                                            Pilih Bank Soal
                                        </Link>
                                    </Button>
                                )}
                                {can.edit && (
                                    <Button variant="outline" size="sm" asChild className="w-full justify-start">
                                        <Link href={route('admin.subtests.edit', subtest.id)}>
                                            <Edit2 className="h-4 w-4 mr-2" />
                                            Edit Subtest
                                        </Link>
                                    </Button>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
