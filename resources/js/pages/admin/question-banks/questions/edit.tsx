import React, { useState, useCallback } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import axios from 'axios';
import Swal from 'sweetalert2';
import {
    ArrowLeft,
    Plus,
    Trash2,
    HelpCircle,
    BookOpen,
    Clock,
    Hash,
    FileText,
    CheckCircle,
    AlertCircle,
    Info,
    Lightbulb,
    Save,
    Edit,
    Eye,
    TrendingUp
} from 'lucide-react';

interface QuestionOption {
    option_text: string;
    is_correct: boolean;
}

interface FormData {
    type: string;
    question_text: string;
    explanation: string;
    difficulty_level: string;
    points: number;
    time_limit_minutes: number | null;
    order_number: number;
    status: string;
    options: QuestionOption[];
}

interface QuestionBank {
    id: number;
    name: string;
    code: string;
    description: string;
    subject: {
        id: number;
        name: string;
        code: string;
    };
    question_type: string;
    status: string;
}

interface Question {
    id: number;
    type: string;
    question_text: string;
    explanation: string | null;
    difficulty_level: string;
    points: number;
    time_limit_minutes: number | null;
    order_number: number;
    status: string;
    options: Array<{
        id: number;
        option_label: string;
        option_text: string;
        is_correct: boolean;
        order_number: number;
    }>;
}

interface PageProps {
    questionBank: QuestionBank;
    question: Question;
    question_types: Record<string, string>;
    difficulty_levels: Record<string, string>;
    statuses: Record<string, string>;
}

export default function EditQuestion({
    questionBank,
    question,
    question_types,
    difficulty_levels,
    statuses
}: PageProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState<FormData>({
        type: question.type,
        question_text: question.question_text,
        explanation: question.explanation || '',
        difficulty_level: question.difficulty_level || 'medium',
        points: question.points,
        time_limit_minutes: question.time_limit_minutes,
        order_number: question.order_number,
        status: question.status,
        options: question.options.length > 0
            ? question.options.map(opt => ({
                option_text: opt.option_text,
                is_correct: opt.is_correct
            }))
            : [
                { option_text: '', is_correct: false },
                { option_text: '', is_correct: false },
            ]
    });

    const [errors, setErrors] = useState<Record<string, string[]>>({});

    // Handle form field changes
    const handleInputChange = useCallback((field: keyof FormData, value: any) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));

        // Clear field error when user starts typing
        if (errors[field]) {
            setErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[field];
                return newErrors;
            });
        }
    }, [errors]);

    // Handle option changes
    const handleOptionChange = useCallback((index: number, field: keyof QuestionOption, value: any) => {
        setFormData(prev => ({
            ...prev,
            options: prev.options.map((option, i) =>
                i === index ? { ...option, [field]: value } : option
            )
        }));

        // Clear options error
        if (errors.options) {
            setErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors.options;
                return newErrors;
            });
        }
    }, [errors]);

    // Add new option
    const addOption = useCallback(() => {
        if (formData.options.length < 5) {
            setFormData(prev => ({
                ...prev,
                options: [...prev.options, { option_text: '', is_correct: false }]
            }));
        }
    }, [formData.options.length]);

    // Remove option
    const removeOption = useCallback((index: number) => {
        if (formData.options.length > 2) {
            setFormData(prev => ({
                ...prev,
                options: prev.options.filter((_, i) => i !== index)
            }));
        }
    }, [formData.options.length]);

    // Handle correct answer selection for multiple choice
    const handleCorrectAnswerChange = useCallback((index: number, isCorrect: boolean) => {
        if (formData.type === 'multiple_choice' && isCorrect) {
            // For multiple choice, only one option can be correct
            setFormData(prev => ({
                ...prev,
                options: prev.options.map((option, i) => ({
                    ...option,
                    is_correct: i === index
                }))
            }));
        } else {
            // For checkbox, multiple options can be correct
            handleOptionChange(index, 'is_correct', isCorrect);
        }
    }, [formData.type, handleOptionChange]);

    // Handle type change
    const handleTypeChange = useCallback((newType: string) => {
        setFormData(prev => {
            const newData = { ...prev, type: newType };

            // Reset options for essay type
            if (newType === 'essay' || newType === 'short_answer') {
                newData.options = [];
            } else if (prev.type === 'essay' || prev.type === 'short_answer') {
                // Add default options when switching from essay/short_answer
                newData.options = [
                    { option_text: '', is_correct: false },
                    { option_text: '', is_correct: false },
                ];
            }

            return newData;
        });
    }, []);

    // Validate form
    const validateForm = useCallback(() => {
        const newErrors: Record<string, string[]> = {};

        if (!formData.question_text.trim()) {
            newErrors.question_text = ['Teks pertanyaan harus diisi'];
        }

        if (!formData.difficulty_level) {
            newErrors.difficulty_level = ['Tingkat kesulitan harus dipilih'];
        }

        if (formData.points < 1 || formData.points > 100) {
            newErrors.points = ['Poin harus antara 1-100'];
        }

        if (formData.time_limit_minutes && (formData.time_limit_minutes < 1 || formData.time_limit_minutes > 120)) {
            newErrors.time_limit_minutes = ['Batas waktu harus antara 1-120 menit'];
        }

        // Validate options for multiple choice and checkbox
        if (['multiple_choice', 'checkbox'].includes(formData.type)) {
            if (formData.options.length < 2) {
                newErrors.options = ['Minimal harus ada 2 opsi'];
            } else {
                const emptyOptions = formData.options.filter(opt => !opt.option_text.trim());
                if (emptyOptions.length > 0) {
                    newErrors.options = ['Semua opsi harus diisi'];
                }

                const correctOptions = formData.options.filter(opt => opt.is_correct);
                if (correctOptions.length === 0) {
                    newErrors.options = ['Minimal satu opsi harus benar'];
                }

                if (formData.type === 'multiple_choice' && correctOptions.length > 1) {
                    newErrors.options = ['Untuk pilihan ganda, hanya satu opsi yang boleh benar'];
                }
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }, [formData]);

    // Handle form submission
    const handleSubmit = useCallback(async (e: React.FormEvent, stayOnPage = false) => {
        e.preventDefault();

        if (!validateForm()) {
            Swal.fire({
                title: 'Validasi Gagal',
                text: 'Silakan periksa kembali form Anda',
                icon: 'error',
                confirmButtonText: 'OK'
            });
            return;
        }

        setIsSubmitting(true);

        try {
            // Show loading
            Swal.fire({
                title: 'Memperbarui Pertanyaan...',
                text: 'Sedang menyimpan perubahan',
                allowOutsideClick: false,
                didOpen: () => {
                    Swal.showLoading();
                }
            });

            const response = await axios.put(
                `/admin/question-banks/${questionBank.id}/questions/${question.id}`,
                formData,
                {
                    headers: {
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                        'Content-Type': 'application/json',
                        'Accept': 'application/json',
                    }
                }
            );

            if (response.data.success) {
                await Swal.fire({
                    title: 'Berhasil!',
                    text: response.data.message,
                    icon: 'success',
                    confirmButtonText: 'OK'
                });

                if (!stayOnPage) {
                    // Redirect to questions list
                    router.visit(`/admin/question-banks/${questionBank.id}/questions`);
                }
            }
        } catch (error: any) {
            console.error('Error updating question:', error);

            let errorMessage = 'Terjadi kesalahan saat memperbarui pertanyaan';
            let validationErrors: Record<string, string[]> = {};

            if (error.response?.data) {
                if (error.response.data.message) {
                    errorMessage = error.response.data.message;
                }
                if (error.response.data.errors) {
                    validationErrors = error.response.data.errors;
                    setErrors(validationErrors);
                }
            }

            Swal.fire({
                title: 'Error!',
                text: errorMessage,
                icon: 'error',
                confirmButtonText: 'OK'
            });
        } finally {
            setIsSubmitting(false);
        }
    }, [formData, validateForm, questionBank.id, question.id]);

    // Handle delete question
    const handleDelete = useCallback(async () => {
        const result = await Swal.fire({
            title: 'Konfirmasi Hapus',
            text: 'Apakah Anda yakin ingin menghapus pertanyaan ini?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Ya, Hapus',
            cancelButtonText: 'Batal',
            confirmButtonColor: '#dc2626'
        });

        if (!result.isConfirmed) return;

        setIsSubmitting(true);
        try {
            const response = await axios.delete(
                `/admin/question-banks/${questionBank.id}/questions/${question.id}`
            );

            if (response.data.success) {
                await Swal.fire({
                    title: 'Berhasil!',
                    text: response.data.message,
                    icon: 'success',
                    confirmButtonText: 'OK'
                });

                router.visit(`/admin/question-banks/${questionBank.id}/questions`);
            }
        } catch (error: any) {
            console.error('Delete failed:', error);
            Swal.fire({
                title: 'Error!',
                text: error.response?.data?.message || 'Terjadi kesalahan saat menghapus',
                icon: 'error',
                confirmButtonText: 'OK'
            });
        } finally {
            setIsSubmitting(false);
        }
    }, [questionBank.id, question.id]);

    // Get status color
    const getStatusColor = (status: string) => {
        switch (status) {
            case 'active': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
            case 'inactive': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
            case 'draft': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
            default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
        }
    };

    return (
        <AppLayout>
            <Head title={`Edit Soal #${question.order_number} - ${questionBank.name}`} />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link
                            href={`/admin/question-banks/${questionBank.id}/questions`}
                            className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            Kembali ke Daftar Soal
                        </Link>
                    </div>
                </div>

                {/* Breadcrumb Info */}
                <div className="bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-950 dark:to-red-950 border border-orange-200 dark:border-orange-800 rounded-lg p-4">
                    <div className="flex items-center gap-2 text-sm text-orange-800 dark:text-orange-200">
                        <BookOpen className="h-4 w-4" />
                        <span className="font-medium">{questionBank.name}</span>
                        <span>({questionBank.code})</span>
                        <span>›</span>
                        <span className="font-medium">{questionBank.subject.name}</span>
                        <span>›</span>
                        <span>Edit Soal #{question.order_number}</span>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Form */}
                    <div className="lg:col-span-2 space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Edit className="h-5 w-5" />
                                    Edit Soal #{question.order_number}
                                </CardTitle>
                                <CardDescription>
                                    Perbarui soal pada bank soal {questionBank.name}
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <form onSubmit={(e) => handleSubmit(e, false)} className="space-y-6">
                                    {/* Question Type */}
                                    <div className="space-y-2">
                                        <Label htmlFor="type" className="flex items-center gap-2">
                                            <FileText className="h-4 w-4" />
                                            Tipe Pertanyaan
                                        </Label>
                                        <Select
                                            value={formData.type}
                                            onValueChange={handleTypeChange}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Pilih tipe pertanyaan" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {Object.entries(question_types).map(([key, value]) => (
                                                    <SelectItem key={key} value={key}>
                                                        {value}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {errors.type && (
                                            <p className="text-sm text-red-600 dark:text-red-400">{errors.type[0]}</p>
                                        )}
                                    </div>

                                    {/* Question Text */}
                                    <div className="space-y-2">
                                        <Label htmlFor="question_text" className="flex items-center gap-2">
                                            <HelpCircle className="h-4 w-4" />
                                            Teks Pertanyaan *
                                        </Label>
                                        <Textarea
                                            id="question_text"
                                            placeholder="Masukkan teks pertanyaan di sini..."
                                            value={formData.question_text}
                                            onChange={(e) => handleInputChange('question_text', e.target.value)}
                                            rows={4}
                                            className={errors.question_text ? 'border-red-500' : ''}
                                        />
                                        {errors.question_text && (
                                            <p className="text-sm text-red-600 dark:text-red-400">{errors.question_text[0]}</p>
                                        )}
                                        <p className="text-xs text-gray-500 dark:text-gray-400">
                                            Maksimal 5000 karakter
                                        </p>
                                    </div>

                                    {/* Difficulty Level */}
                                    <div className="space-y-2">
                                        <Label htmlFor="difficulty_level" className="flex items-center gap-2">
                                            <TrendingUp className="h-4 w-4" />
                                            Tingkat Kesulitan *
                                        </Label>
                                        <Select
                                            value={formData.difficulty_level}
                                            onValueChange={(value) => handleInputChange('difficulty_level', value)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Pilih tingkat kesulitan" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {Object.entries(difficulty_levels).map(([key, value]) => (
                                                    <SelectItem key={key} value={key}>
                                                        <div className="flex items-center gap-2">
                                                            <Badge className={
                                                                key === 'easy' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' :
                                                                key === 'medium' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300' :
                                                                'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
                                                            }>
                                                                {value}
                                                            </Badge>
                                                        </div>
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {errors.difficulty_level && (
                                            <p className="text-sm text-red-600 dark:text-red-400">{errors.difficulty_level[0]}</p>
                                        )}
                                    </div>

                                    {/* Options (for multiple choice and checkbox) */}
                                    {['multiple_choice', 'checkbox'].includes(formData.type) && (
                                        <div className="space-y-4">
                                            <div className="flex items-center justify-between">
                                                <Label className="flex items-center gap-2">
                                                    <CheckCircle className="h-4 w-4" />
                                                    Opsi Jawaban
                                                </Label>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={addOption}
                                                    disabled={formData.options.length >= 5}
                                                    className="text-xs"
                                                >
                                                    <Plus className="h-3 w-3 mr-1" />
                                                    Tambah Opsi
                                                </Button>
                                            </div>

                                            <div className="space-y-3">
                                                {formData.options.map((option, index) => (
                                                    <div key={index} className="flex items-center gap-3 p-4 border rounded-lg bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900">
                                                        <div className="flex items-center justify-center w-8 h-8 bg-orange-500 text-white rounded-full text-sm font-medium">
                                                            {String.fromCharCode(65 + index)}
                                                        </div>
                                                        <div className="flex-1">
                                                            <Input
                                                                placeholder={`Opsi ${String.fromCharCode(65 + index)}`}
                                                                value={option.option_text}
                                                                onChange={(e) => handleOptionChange(index, 'option_text', e.target.value)}
                                                            />
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <Label htmlFor={`correct-${index}`} className="text-xs">
                                                                Benar
                                                            </Label>
                                                            <Switch
                                                                id={`correct-${index}`}
                                                                checked={option.is_correct}
                                                                onCheckedChange={(checked) => handleCorrectAnswerChange(index, checked)}
                                                            />
                                                        </div>
                                                        {formData.options.length > 2 && (
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={() => removeOption(index)}
                                                                className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950"
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </Button>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>

                                            {errors.options && (
                                                <Alert variant="destructive">
                                                    <AlertCircle className="h-4 w-4" />
                                                    <AlertDescription>{errors.options[0]}</AlertDescription>
                                                </Alert>
                                            )}

                                            <div className="text-xs text-gray-500 dark:text-gray-400 space-y-1 bg-orange-50 dark:bg-orange-950 p-3 rounded-lg">
                                                {formData.type === 'multiple_choice' && (
                                                    <p>• Untuk pilihan ganda, hanya satu opsi yang boleh benar</p>
                                                )}
                                                {formData.type === 'checkbox' && (
                                                    <p>• Untuk checkbox, bisa memilih lebih dari satu opsi yang benar</p>
                                                )}
                                                <p>• Minimal 2 opsi, maksimal 5 opsi</p>
                                            </div>
                                        </div>
                                    )}

                                    {/* Explanation */}
                                    <div className="space-y-2">
                                        <Label htmlFor="explanation" className="flex items-center gap-2">
                                            <Lightbulb className="h-4 w-4" />
                                            Penjelasan (Opsional)
                                        </Label>
                                        <Textarea
                                            id="explanation"
                                            placeholder="Masukkan penjelasan jawaban di sini..."
                                            value={formData.explanation}
                                            onChange={(e) => handleInputChange('explanation', e.target.value)}
                                            rows={3}
                                        />
                                        <p className="text-xs text-gray-500 dark:text-gray-400">
                                            Penjelasan akan membantu siswa memahami jawaban yang benar
                                        </p>
                                    </div>

                                    <Separator />

                                    {/* Question Settings */}
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        {/* Points */}
                                        <div className="space-y-2">
                                            <Label htmlFor="points" className="flex items-center gap-2">
                                                <Hash className="h-4 w-4" />
                                                Poin *
                                            </Label>
                                            <Input
                                                id="points"
                                                type="number"
                                                min="1"
                                                max="100"
                                                value={formData.points}
                                                onChange={(e) => handleInputChange('points', parseInt(e.target.value))}
                                                className={errors.points ? 'border-red-500' : ''}
                                            />
                                            {errors.points && (
                                                <p className="text-sm text-red-600 dark:text-red-400">{errors.points[0]}</p>
                                            )}
                                        </div>

                                        {/* Time Limit */}
                                        <div className="space-y-2">
                                            <Label htmlFor="time_limit_minutes" className="flex items-center gap-2">
                                                <Clock className="h-4 w-4" />
                                                Batas Waktu (menit)
                                            </Label>
                                            <Input
                                                id="time_limit_minutes"
                                                type="number"
                                                min="1"
                                                max="120"
                                                value={formData.time_limit_minutes || ''}
                                                onChange={(e) => handleInputChange('time_limit_minutes', e.target.value ? parseInt(e.target.value) : null)}
                                                placeholder="Opsional"
                                                className={errors.time_limit_minutes ? 'border-red-500' : ''}
                                            />
                                            {errors.time_limit_minutes && (
                                                <p className="text-sm text-red-600 dark:text-red-400">{errors.time_limit_minutes[0]}</p>
                                            )}
                                        </div>

                                        {/* Status */}
                                        <div className="space-y-2">
                                            <Label className="flex items-center gap-2">
                                                <Eye className="h-4 w-4" />
                                                Status
                                            </Label>
                                            <Select
                                                value={formData.status}
                                                onValueChange={(value) => handleInputChange('status', value)}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {Object.entries(statuses).map(([key, value]) => (
                                                        <SelectItem key={key} value={key}>
                                                            <div className="flex items-center gap-2">
                                                                <Badge className={getStatusColor(key)}>
                                                                    {value}
                                                                </Badge>
                                                            </div>
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>

                                    {/* Order Number */}
                                    <div className="space-y-2">
                                        <Label htmlFor="order_number" className="flex items-center gap-2">
                                            <Hash className="h-4 w-4" />
                                            Urutan Soal
                                        </Label>
                                        <Input
                                            id="order_number"
                                            type="number"
                                            min="1"
                                            value={formData.order_number}
                                            onChange={(e) => handleInputChange('order_number', parseInt(e.target.value))}
                                            className="w-32"
                                        />
                                        <p className="text-xs text-gray-500 dark:text-gray-400">
                                            Urutan soal dalam bank soal
                                        </p>
                                    </div>

                                    {/* Submit Buttons */}
                                    <div className="flex items-center gap-4 pt-4">
                                        <Button
                                            type="submit"
                                            disabled={isSubmitting}
                                            className="flex items-center gap-2"
                                        >
                                            {isSubmitting ? (
                                                <>
                                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                                    Menyimpan...
                                                </>
                                            ) : (
                                                <>
                                                    <Save className="h-4 w-4" />
                                                    Simpan & Tutup
                                                </>
                                            )}
                                        </Button>
                                        {/* <Button
                                            type="button"
                                            variant="outline"
                                            onClick={(e) => handleSubmit(e, true)}
                                            disabled={isSubmitting}
                                            className="flex items-center gap-2"
                                        >
                                            <Save className="h-4 w-4" />
                                            Simpan & Tetap di Sini
                                        </Button> */}
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            onClick={() => router.visit(`/admin/question-banks/${questionBank.id}/questions`)}
                                            disabled={isSubmitting}
                                        >
                                            Batal
                                        </Button>
                                    </div>
                                </form>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar Info */}
                    <div className="space-y-6">
                        {/* Question Info */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Info Soal</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">ID Soal</p>
                                    <p className="font-mono text-sm">#{question.id}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Tipe Saat Ini</p>
                                    <Badge>{question_types[question.type]}</Badge>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Urutan</p>
                                    <p className="font-medium">#{question.order_number}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Poin</p>
                                    <Badge variant="outline">{question.points}</Badge>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Question Bank Info */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Info Bank Soal</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Nama Bank Soal</p>
                                    <p className="font-medium">{questionBank.name}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Kode</p>
                                    <p className="font-mono text-sm">{questionBank.code}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Mata Pelajaran</p>
                                    <p className="font-medium">{questionBank.subject.name}</p>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Actions */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Aksi</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2">
                                <Button
                                    variant="outline"
                                    className="w-full"
                                    asChild
                                >
                                    <Link href={`/admin/question-banks/${questionBank.id}/questions/${question.id}`}>
                                        <Eye className="mr-2 h-4 w-4" />
                                        Lihat Detail
                                    </Link>
                                </Button>
                                <Button
                                    variant="outline"
                                    className="w-full"
                                    asChild
                                >
                                    <Link href={`/admin/question-banks/${questionBank.id}/questions/create`}>
                                        <Plus className="mr-2 h-4 w-4" />
                                        Buat Soal Baru
                                    </Link>
                                </Button>
                                <Button
                                    variant="destructive"
                                    className="w-full"
                                    onClick={handleDelete}
                                    disabled={isSubmitting}
                                >
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Hapus Soal
                                </Button>
                            </CardContent>
                        </Card>

                        {/* Live Preview */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Preview Perubahan</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-600 dark:text-gray-400">Urutan:</span>
                                    <Badge variant="outline">#{formData.order_number}</Badge>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-600 dark:text-gray-400">Tipe:</span>
                                    <Badge>{question_types[formData.type]}</Badge>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-600 dark:text-gray-400">Kesulitan:</span>
                                    <Badge className={
                                        formData.difficulty_level === 'easy' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' :
                                        formData.difficulty_level === 'medium' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300' :
                                        'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
                                    }>
                                        {difficulty_levels[formData.difficulty_level]}
                                    </Badge>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-600 dark:text-gray-400">Poin:</span>
                                    <Badge variant="outline">{formData.points}</Badge>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-600 dark:text-gray-400">Status:</span>
                                    <Badge className={getStatusColor(formData.status)}>
                                        {statuses[formData.status]}
                                    </Badge>
                                </div>
                                {formData.time_limit_minutes && (
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600 dark:text-gray-400">Batas Waktu:</span>
                                        <Badge variant="outline">{formData.time_limit_minutes} menit</Badge>
                                    </div>
                                )}
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-600 dark:text-gray-400">Opsi:</span>
                                    <Badge variant="outline">{formData.options.length}</Badge>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
