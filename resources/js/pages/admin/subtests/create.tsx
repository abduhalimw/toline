import React, { useState, useEffect } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import Swal from 'sweetalert2';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Save, Database, BookOpen, Info } from 'lucide-react';
import InputError from '@/components/input-error';

interface Tryout {
    id: number;
    title: string;
    type: string;
    status: string;
}

interface QuestionBank {
    id: number;
    name: string;
    code: string;
    description: string;
    subject: {
        id: number;
        name: string;
        color: string;
    };
    difficulty_level: string;
    question_type: string;
    total_questions: number;
    time_limit: number;
    status: string;
}

interface Subject {
    id: number;
    name: string;
    code: string;
    color: string;
}

interface QuestionSelectionType {
    value: string;
    label: string;
}

interface PageProps {
    tryout: Tryout;
    questionBanks: QuestionBank[];
    subjects: Subject[];
    questionSelectionTypes: QuestionSelectionType[];
    can: {
        create: boolean;
    };
    [key: string]: any;
}

export default function CreateSubtest() {
    const { tryout, questionBanks, subjects, questionSelectionTypes, can } = usePage<PageProps>().props;

    const [selectedQuestionBank, setSelectedQuestionBank] = useState<QuestionBank | null>(null);
    const [filteredQuestionBanks, setFilteredQuestionBanks] = useState<QuestionBank[]>(questionBanks);
    const [selectedSubject, setSelectedSubject] = useState<string>('');

    const { data, setData, post, processing, errors } = useForm<{
        tryout_id: number;
        name: string;
        description: string;
        duration_minutes: number;
        order_number: number;
        passing_score: number;
        question_bank_id: string;
        questions_count: string;
        question_selection_type: string;
        difficulty_distribution: Record<string, any>;
        shuffle_questions: boolean;
        shuffle_options: boolean;
    }>({
        tryout_id: tryout.id,
        name: '',
        description: '',
        duration_minutes: 60,
        order_number: 1,
        passing_score: 70,
        question_bank_id: '',
        questions_count: '',
        question_selection_type: 'random',
        difficulty_distribution: {},
        shuffle_questions: true,
        shuffle_options: true,
    });

    // Filter question banks by subject
    useEffect(() => {
        if (selectedSubject) {
            setFilteredQuestionBanks(
                questionBanks.filter(bank => bank.subject.id.toString() === selectedSubject)
            );
        } else {
            setFilteredQuestionBanks(questionBanks);
        }
    }, [selectedSubject, questionBanks]);

    // Update selected question bank when question_bank_id changes
    useEffect(() => {
        if (data.question_bank_id) {
            const bank = questionBanks.find(bank => bank.id.toString() === data.question_bank_id);
            setSelectedQuestionBank(bank || null);
        } else {
            setSelectedQuestionBank(null);
        }
    }, [data.question_bank_id, questionBanks]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!can.create) {
            Swal.fire({
                title: 'Tidak Diizinkan!',
                text: 'Anda tidak memiliki izin untuk membuat subtest.',
                icon: 'error',
                confirmButtonText: 'OK'
            });
            return;
        }

        // Show loading state
        Swal.fire({
            title: 'Menyimpan...',
            text: 'Sedang membuat subtest baru',
            icon: 'info',
            allowOutsideClick: false,
            showConfirmButton: false,
            willOpen: () => {
                Swal.showLoading();
            }
        });

        post(route('admin.subtests.store'), {
            onSuccess: () => {
                Swal.fire({
                    title: 'Berhasil!',
                    text: 'Subtest berhasil dibuat!',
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
                    text: 'Terjadi kesalahan saat membuat subtest. Silakan periksa form dan coba lagi.',
                    icon: 'error',
                    confirmButtonText: 'OK'
                });
            }
        });
    };

    return (
        <AppLayout>
            <Head title={`Buat Subtest - ${tryout.title}`} />

            <div className="space-y-6">
                {/* Page Header */}
                <div className="flex items-center gap-3 mb-6">
                    <Button variant="outline" asChild>
                        <Link href={route('admin.tryouts.show', tryout.id)}>
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Kembali ke Tryout
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                            Buat Subtest Baru
                        </h1>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            Buat subtest untuk tryout: <span className="font-medium">{tryout.title}</span>
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Basic Information */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Informasi Subtest</CardTitle>
                            <CardDescription>
                                Isi informasi dasar subtest yang akan dibuat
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
                        </CardContent>
                    </Card>

                    {/* Question Bank Configuration */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Database className="h-5 w-5" />
                                Konfigurasi Bank Soal
                            </CardTitle>
                            <CardDescription>
                                Pilih bank soal untuk subtest ini (opsional). Jika tidak dipilih, soal akan dibuat manual.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {/* Subject Filter */}
                            <div className="space-y-2">
                                <Label>Filter Mata Pelajaran</Label>
                                <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Semua mata pelajaran" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="">Semua mata pelajaran</SelectItem>
                                        {subjects.map((subject) => (
                                            <SelectItem key={subject.id} value={subject.id.toString()}>
                                                <div className="flex items-center gap-2">
                                                    <div
                                                        className="w-3 h-3 rounded-full"
                                                        style={{ backgroundColor: subject.color }}
                                                    ></div>
                                                    {subject.name}
                                                </div>
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Question Bank Selection */}
                            <div className="space-y-2">
                                <Label>Bank Soal</Label>
                                <Select value={data.question_bank_id} onValueChange={(value) => setData('question_bank_id', value)}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Pilih bank soal (opsional)" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="">Tidak menggunakan bank soal</SelectItem>
                                        {filteredQuestionBanks.map((bank) => (
                                            <SelectItem key={bank.id} value={bank.id.toString()}>
                                                <div className="flex items-center justify-between w-full">
                                                    <div className="flex items-center gap-2">
                                                        <BookOpen className="h-4 w-4" />
                                                        <div>
                                                            <div className="font-medium">{bank.name}</div>
                                                            <div className="text-xs text-gray-500">
                                                                {bank.subject.name} • {bank.total_questions} soal
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <Badge variant="secondary" className="text-xs">
                                                        {bank.difficulty_level}
                                                    </Badge>
                                                </div>
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError message={errors.question_bank_id} />
                            </div>

                            {/* Show question bank details if selected */}
                            {selectedQuestionBank && (
                                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                                    <div className="flex items-start gap-3">
                                        <Info className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5" />
                                        <div className="space-y-2">
                                            <h4 className="font-medium text-blue-900 dark:text-blue-100">
                                                {selectedQuestionBank.name}
                                            </h4>
                                            <p className="text-sm text-blue-700 dark:text-blue-300">
                                                {selectedQuestionBank.description}
                                            </p>
                                            <div className="flex items-center gap-4 text-sm text-blue-600 dark:text-blue-400">
                                                <span>Mata Pelajaran: {selectedQuestionBank.subject.name}</span>
                                                <span>Total Soal: {selectedQuestionBank.total_questions}</span>
                                                <span>Tingkat Kesulitan: {selectedQuestionBank.difficulty_level}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Question Selection Configuration */}
                            {data.question_bank_id && (
                                <div className="space-y-4 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                                    <h4 className="font-medium text-gray-900 dark:text-gray-100">
                                        Konfigurasi Pemilihan Soal
                                    </h4>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="questions_count">Jumlah Soal</Label>
                                            <Input
                                                id="questions_count"
                                                type="number"
                                                min="1"
                                                max={selectedQuestionBank?.total_questions || 100}
                                                value={data.questions_count}
                                                onChange={(e) => setData('questions_count', e.target.value)}
                                                placeholder="Jumlah soal yang akan diambil"
                                            />
                                            <InputError message={errors.questions_count} />
                                            {selectedQuestionBank && (
                                                <p className="text-xs text-gray-500">
                                                    Maksimal {selectedQuestionBank.total_questions} soal tersedia
                                                </p>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label>Metode Pemilihan Soal</Label>
                                            <Select value={data.question_selection_type} onValueChange={(value) => setData('question_selection_type', value)}>
                                                <SelectTrigger>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {questionSelectionTypes.map((type) => (
                                                        <SelectItem key={type.value} value={type.value}>
                                                            {type.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <InputError message={errors.question_selection_type} />
                                        </div>
                                    </div>

                                    {/* Shuffle Options */}
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between">
                                            <div className="space-y-0.5">
                                                <Label>Acak Urutan Soal</Label>
                                                <p className="text-sm text-gray-500">
                                                    Mengacak urutan soal untuk setiap peserta
                                                </p>
                                            </div>
                                            <Switch
                                                checked={data.shuffle_questions}
                                                onCheckedChange={(checked) => setData('shuffle_questions', checked)}
                                            />
                                        </div>

                                        <div className="flex items-center justify-between">
                                            <div className="space-y-0.5">
                                                <Label>Acak Urutan Opsi Jawaban</Label>
                                                <p className="text-sm text-gray-500">
                                                    Mengacak urutan opsi jawaban untuk setiap soal
                                                </p>
                                            </div>
                                            <Switch
                                                checked={data.shuffle_options}
                                                onCheckedChange={(checked) => setData('shuffle_options', checked)}
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Submit Buttons */}
                    <div className="flex items-center justify-end gap-3">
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
                                    Simpan Subtest
                                </>
                            )}
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
