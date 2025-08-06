import { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { useFlashMessages, useCrudMessages } from '@/hooks/use-flash-messages';
import { ArrowLeft, Save, BookOpen, Target, Clock, Globe, Lock, Trash2 } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

interface Subject {
    id: number;
    name: string;
    code: string;
}

interface FilterOption {
    value: string;
    label: string;
}

interface QuestionBank {
    id: number;
    name: string;
    code: string;
    description: string;
    subject: Subject;
    difficulty_level: string;
    question_type: string;
    status: string;
    total_questions: number;
    time_limit: number;
    is_public: boolean;
    creator: {
        id: number;
        name: string;
    };
    created_at: string;
    updated_at: string;
}

interface Props {
    questionBank: QuestionBank;
    subjects: Subject[];
    statuses: FilterOption[];
    difficultyLevels: FilterOption[];
    questionTypes: FilterOption[];
}

interface QuestionBankFormData {
    name: string;
    code: string;
    description: string;
    subject_id: string;
    difficulty_level: string;
    question_type: string;
    status: string;
    time_limit: string;
    is_public: boolean;
    [key: string]: any;
}

export default function EditQuestionBank({
    questionBank,
    subjects,
    statuses,
    difficultyLevels,
    questionTypes
}: Props) {
    const [isGeneratingCode, setIsGeneratingCode] = useState(false);

    // Toast notifications
    useFlashMessages();
    const crudMessages = useCrudMessages();

    const { data, setData, put, processing, errors, delete: destroy } = useForm<QuestionBankFormData>({
        name: questionBank.name,
        code: questionBank.code,
        description: questionBank.description || '',
        subject_id: questionBank.subject.id.toString(),
        difficulty_level: questionBank.difficulty_level,
        question_type: questionBank.question_type,
        status: questionBank.status,
        time_limit: questionBank.time_limit ? questionBank.time_limit.toString() : '',
        is_public: questionBank.is_public,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const loadingToast = crudMessages.showLoadingUpdate();

        put(`/admin/question-banks/${questionBank.id}`, {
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

    const handleSaveAndStay = (e: React.FormEvent) => {
        e.preventDefault();

        const loadingToast = crudMessages.showLoadingUpdate();

        put(`/admin/question-banks/${questionBank.id}?update_and_stay=1`, {
            onSuccess: () => {
                crudMessages.toast.dismiss(loadingToast);
                crudMessages.showSuccessUpdate('Bank Soal');
            },
            onError: () => {
                crudMessages.toast.dismiss(loadingToast);
            },
            onFinish: () => {
                crudMessages.toast.dismiss(loadingToast);
            },
        });
    };

    const handleDelete = () => {
        const loadingToast = crudMessages.showLoadingDelete();

        destroy(`/admin/question-banks/${questionBank.id}`, {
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

    const generateCode = () => {
        if (!data.name || !data.subject_id) {
            crudMessages.toast.error('Nama dan mata pelajaran harus diisi terlebih dahulu');
            return;
        }

        setIsGeneratingCode(true);

        const selectedSubject = subjects.find(s => s.id.toString() === data.subject_id);
        if (selectedSubject) {
            // Generate code based on subject code and name
            const nameCode = data.name
                .replace(/[^A-Za-z0-9\s]/g, '')
                .split(' ')
                .map(word => word.slice(0, 3))
                .join('')
                .toUpperCase()
                .slice(0, 8);

            const generatedCode = `${selectedSubject.code}_${nameCode}`;
            setData('code', generatedCode);
        }

        setTimeout(() => {
            setIsGeneratingCode(false);
        }, 500);
    };

    const getDifficultyColor = (difficulty: string) => {
        switch (difficulty) {
            case 'easy':
                return 'bg-green-100 text-green-800 border-green-200';
            case 'medium':
                return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'hard':
                return 'bg-red-100 text-red-800 border-red-200';
            case 'mixed':
                return 'bg-blue-100 text-blue-800 border-blue-200';
            default:
                return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    const getQuestionTypeIcon = (type: string) => {
        switch (type) {
            case 'multiple_choice':
                return <Target className="h-4 w-4" />;
            case 'essay':
                return <BookOpen className="h-4 w-4" />;
            case 'mixed':
                return <BookOpen className="h-4 w-4" />;
            default:
                return <BookOpen className="h-4 w-4" />;
        }
    };

    const canDelete = questionBank.total_questions === 0;

    return (
        <AppLayout>
            <Head title={`Edit Bank Soal: ${questionBank.name}`} />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <Button variant="outline" size="sm" asChild>
                            <Link href="/admin/question-banks">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Kembali
                            </Link>
                        </Button>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">Edit Bank Soal</h1>
                            <p className="text-muted-foreground">
                                Update bank soal "{questionBank.name}"
                            </p>
                        </div>
                    </div>

                    {/* Delete Button */}
                    {canDelete && (
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button variant="destructive" size="sm">
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Hapus Bank Soal
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>Hapus Bank Soal</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        Apakah Anda yakin ingin menghapus bank soal "{questionBank.name}"?
                                        Tindakan ini tidak dapat dibatalkan.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>Batal</AlertDialogCancel>
                                    <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                                        Ya, Hapus
                                    </AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    )}
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Main Form */}
                    <div className="lg:col-span-2">
                        <Card className="p-6">
                            <form onSubmit={handleSubmit} className="space-y-6">
                                {/* Basic Information */}
                                <div className="space-y-4">
                                    <h3 className="text-lg font-medium">Informasi Dasar</h3>

                                    <div className="grid gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="name">Nama Bank Soal *</Label>
                                            <Input
                                                id="name"
                                                value={data.name}
                                                onChange={(e) => setData('name', e.target.value)}
                                                placeholder="Masukkan nama bank soal"
                                                className={errors.name ? 'border-red-500' : ''}
                                            />
                                            {errors.name && (
                                                <p className="text-sm text-red-600">{errors.name}</p>
                                            )}
                                        </div>

                                        <div className="grid gap-4 md:grid-cols-2">
                                            <div className="space-y-2">
                                                <Label htmlFor="subject_id">Mata Pelajaran *</Label>
                                                <Select value={data.subject_id} onValueChange={(value) => setData('subject_id', value)}>
                                                    <SelectTrigger className={errors.subject_id ? 'border-red-500' : ''}>
                                                        <SelectValue placeholder="Pilih mata pelajaran" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {subjects.map((subject) => (
                                                            <SelectItem key={subject.id} value={subject.id.toString()}>
                                                                <div className="flex items-center">
                                                                    <span className="font-medium">{subject.name}</span>
                                                                    <span className="ml-2 text-xs text-gray-500">({subject.code})</span>
                                                                </div>
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                {errors.subject_id && (
                                                    <p className="text-sm text-red-600">{errors.subject_id}</p>
                                                )}
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="code">Kode Bank Soal *</Label>
                                                <div className="flex gap-2">
                                                    <Input
                                                        id="code"
                                                        value={data.code}
                                                        onChange={(e) => setData('code', e.target.value.toUpperCase())}
                                                        placeholder="Kode unik bank soal"
                                                        className={errors.code ? 'border-red-500' : ''}
                                                    />
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        onClick={generateCode}
                                                        disabled={isGeneratingCode || !data.name || !data.subject_id}
                                                        size="sm"
                                                    >
                                                        {isGeneratingCode ? 'Generating...' : 'Generate'}
                                                    </Button>
                                                </div>
                                                {errors.code && (
                                                    <p className="text-sm text-red-600">{errors.code}</p>
                                                )}
                                                <p className="text-xs text-gray-500">
                                                    Kode akan otomatis diubah menjadi huruf besar
                                                </p>
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="description">Deskripsi</Label>
                                            <Textarea
                                                id="description"
                                                value={data.description}
                                                onChange={(e) => setData('description', e.target.value)}
                                                placeholder="Deskripsi bank soal (opsional)"
                                                rows={3}
                                                className={errors.description ? 'border-red-500' : ''}
                                            />
                                            {errors.description && (
                                                <p className="text-sm text-red-600">{errors.description}</p>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Configuration */}
                                <div className="space-y-4 border-t pt-6">
                                    <h3 className="text-lg font-medium">Konfigurasi</h3>

                                    <div className="grid gap-4 md:grid-cols-2">
                                        <div className="space-y-2">
                                            <Label htmlFor="difficulty_level">Tingkat Kesulitan *</Label>
                                            <Select value={data.difficulty_level} onValueChange={(value) => setData('difficulty_level', value)}>
                                                <SelectTrigger className={errors.difficulty_level ? 'border-red-500' : ''}>
                                                    <SelectValue placeholder="Pilih tingkat kesulitan" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {difficultyLevels.map((level) => (
                                                        <SelectItem key={level.value} value={level.value}>
                                                            <div className={`px-2 py-1 rounded text-xs font-medium ${getDifficultyColor(level.value)}`}>
                                                                {level.label}
                                                            </div>
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            {errors.difficulty_level && (
                                                <p className="text-sm text-red-600">{errors.difficulty_level}</p>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="question_type">Tipe Soal *</Label>
                                            <Select value={data.question_type} onValueChange={(value) => setData('question_type', value)}>
                                                <SelectTrigger className={errors.question_type ? 'border-red-500' : ''}>
                                                    <SelectValue placeholder="Pilih tipe soal" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {questionTypes.map((type) => (
                                                        <SelectItem key={type.value} value={type.value}>
                                                            <div className="flex items-center">
                                                                {getQuestionTypeIcon(type.value)}
                                                                <span className="ml-2">{type.label}</span>
                                                            </div>
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            {errors.question_type && (
                                                <p className="text-sm text-red-600">{errors.question_type}</p>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="status">Status *</Label>
                                            <Select value={data.status} onValueChange={(value) => setData('status', value)}>
                                                <SelectTrigger className={errors.status ? 'border-red-500' : ''}>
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
                                                <p className="text-sm text-red-600">{errors.status}</p>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="time_limit">Batas Waktu (menit)</Label>
                                            <div className="relative">
                                                <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                                <Input
                                                    id="time_limit"
                                                    type="number"
                                                    min="1"
                                                    max="999"
                                                    value={data.time_limit}
                                                    onChange={(e) => setData('time_limit', e.target.value)}
                                                    placeholder="Kosongkan jika tidak dibatasi"
                                                    className={`pl-10 ${errors.time_limit ? 'border-red-500' : ''}`}
                                                />
                                            </div>
                                            {errors.time_limit && (
                                                <p className="text-sm text-red-600">{errors.time_limit}</p>
                                            )}
                                            <p className="text-xs text-gray-500">
                                                Kosongkan jika tidak ingin membatasi waktu
                                            </p>
                                        </div>
                                    </div>

                                    {/* Public Access */}
                                    <div className="space-y-2">
                                        <div className="flex items-center space-x-2">
                                            <Checkbox
                                                id="is_public"
                                                checked={data.is_public}
                                                onCheckedChange={(checked) => setData('is_public', checked as boolean)}
                                            />
                                            <Label htmlFor="is_public" className="flex items-center cursor-pointer">
                                                {data.is_public ? (
                                                    <Globe className="h-4 w-4 mr-2 text-green-600" />
                                                ) : (
                                                    <Lock className="h-4 w-4 mr-2 text-gray-400" />
                                                )}
                                                Bank soal publik
                                            </Label>
                                        </div>
                                        <p className="text-sm text-gray-500 ml-6">
                                            Bank soal publik dapat digunakan oleh admin lain
                                        </p>
                                        {errors.is_public && (
                                            <p className="text-sm text-red-600 ml-6">{errors.is_public}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Submit Buttons */}
                                <div className="flex justify-between pt-6 border-t">
                                    <Button type="button" variant="outline" asChild>
                                        <Link href="/admin/question-banks">Batal</Link>
                                    </Button>
                                    <div className="flex space-x-4">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={handleSaveAndStay}
                                            disabled={processing}
                                        >
                                            <Save className="mr-2 h-4 w-4" />
                                            {processing ? 'Menyimpan...' : 'Simpan & Tetap Disini'}
                                        </Button>
                                        <Button type="submit" disabled={processing}>
                                            <Save className="mr-2 h-4 w-4" />
                                            {processing ? 'Menyimpan...' : 'Simpan & Tutup'}
                                        </Button>
                                    </div>
                                </div>
                            </form>
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Bank Information */}
                        <Card className="p-6">
                            <div className="flex items-center space-x-3 mb-4">
                                <BookOpen className="h-5 w-5 text-muted-foreground" />
                                <h3 className="font-medium">Informasi Bank Soal</h3>
                            </div>
                            <div className="space-y-3 text-sm">
                                <div>
                                    <span className="text-muted-foreground">ID:</span>
                                    <span className="ml-2 font-mono">{questionBank.id}</span>
                                </div>
                                <div>
                                    <span className="text-muted-foreground">Total Soal:</span>
                                    <span className="ml-2 font-medium">{questionBank.total_questions}</span>
                                </div>
                                <div>
                                    <span className="text-muted-foreground">Pembuat:</span>
                                    <span className="ml-2">{questionBank.creator.name}</span>
                                </div>
                                <div>
                                    <span className="text-muted-foreground">Dibuat:</span>
                                    <span className="ml-2">{new Date(questionBank.created_at).toLocaleDateString('id-ID')}</span>
                                </div>
                                <div>
                                    <span className="text-muted-foreground">Diupdate:</span>
                                    <span className="ml-2">{new Date(questionBank.updated_at).toLocaleDateString('id-ID')}</span>
                                </div>
                            </div>
                        </Card>

                        {/* Quick Actions */}
                        <Card className="p-6">
                            <h3 className="font-medium mb-3">Aksi Cepat</h3>
                            <div className="space-y-2">
                                <Button className="w-full" variant="outline" asChild>
                                    <Link href={`/admin/question-banks/${questionBank.id}`}>
                                        <BookOpen className="mr-2 h-4 w-4" />
                                        Lihat Detail
                                    </Link>
                                </Button>
                                <Button className="w-full" variant="outline" asChild>
                                    <Link href={`/admin/questions?question_bank_id=${questionBank.id}`}>
                                        <Target className="mr-2 h-4 w-4" />
                                        Kelola Soal
                                    </Link>
                                </Button>
                            </div>
                        </Card>

                        {/* Tips */}
                        <Card className="p-6">
                            <h3 className="font-medium mb-3">Tips Edit Bank Soal</h3>
                            <div className="space-y-2 text-sm text-muted-foreground">
                                <p>• Pastikan kode tetap unik setelah diubah</p>
                                <p>• Status "Aktif" memungkinkan bank soal digunakan dalam tryout</p>
                                <p>• Batas waktu dapat disesuaikan dengan jumlah soal</p>
                                <p>• Bank soal publik dapat digunakan oleh admin lain</p>
                            </div>
                        </Card>

                        {/* Warning for Banks with Questions */}
                        {questionBank.total_questions > 0 && (
                            <Card className="p-6 border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950">
                                <h3 className="font-medium mb-3 text-yellow-800 dark:text-yellow-200">
                                    ⚠️ Bank Soal Berisi Data
                                </h3>
                                <div className="space-y-2 text-sm text-yellow-700 dark:text-yellow-300">
                                    <p>Bank soal ini memiliki {questionBank.total_questions} soal.</p>
                                    <p>Hati-hati saat mengubah mata pelajaran atau tipe soal.</p>
                                </div>
                            </Card>
                        )}

                        {/* Delete Warning */}
                        {!canDelete && (
                            <Card className="p-6 border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950">
                                <h3 className="font-medium mb-3 text-red-800 dark:text-red-200">
                                    🚫 Tidak Dapat Dihapus
                                </h3>
                                <div className="space-y-2 text-sm text-red-700 dark:text-red-300">
                                    <p>Bank soal ini tidak dapat dihapus karena masih berisi soal.</p>
                                    <p>Hapus semua soal terlebih dahulu untuk dapat menghapus bank soal.</p>
                                </div>
                            </Card>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
