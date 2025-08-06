import { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { useFlashMessages, useCrudMessages } from '@/hooks/use-flash-messages';
import { ArrowLeft, Save, BookOpen, Target, Clock, Globe, Lock } from 'lucide-react';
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

interface Subject {
    id: number;
    name: string;
    code: string;
}

interface FilterOption {
    value: string;
    label: string;
}

interface Props {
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

export default function CreateQuestionBank({ subjects, statuses, difficultyLevels, questionTypes }: Props) {
    const [isGeneratingCode, setIsGeneratingCode] = useState(false);

    // Toast notifications
    useFlashMessages();
    const crudMessages = useCrudMessages();

    const { data, setData, post, processing, errors, reset } = useForm<QuestionBankFormData>({
        name: '',
        code: '',
        description: '',
        subject_id: '',
        difficulty_level: 'mixed',
        question_type: 'multiple_choice',
        status: 'draft',
        time_limit: '',
        is_public: false,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const loadingToast = crudMessages.showLoadingCreate();

        post('/admin/question-banks', {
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

    const handleSaveAndNew = (e: React.FormEvent) => {
        e.preventDefault();

        const loadingToast = crudMessages.showLoadingCreate();

        post('/admin/question-banks?save_and_new=1', {
            onSuccess: () => {
                crudMessages.toast.dismiss(loadingToast);
                crudMessages.showSuccessCreate('Bank Soal');
                reset();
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

    return (
        <AppLayout>
            <Head title="Tambah Bank Soal Baru" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center space-x-4">
                    <Button variant="outline" size="sm" asChild>
                        <Link href="/admin/question-banks">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Kembali
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Tambah Bank Soal Baru</h1>
                        <p className="text-muted-foreground">
                            Buat bank soal baru untuk mata pelajaran tertentu
                        </p>
                    </div>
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
                                <div className="flex justify-end space-x-4 pt-6 border-t">
                                    <Button type="button" variant="outline" asChild>
                                        <Link href="/admin/question-banks">Batal</Link>
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={handleSaveAndNew}
                                        disabled={processing}
                                    >
                                        <Save className="mr-2 h-4 w-4" />
                                        {processing ? 'Menyimpan...' : 'Simpan & Buat Lagi'}
                                    </Button>
                                    <Button type="submit" disabled={processing}>
                                        <Save className="mr-2 h-4 w-4" />
                                        {processing ? 'Menyimpan...' : 'Simpan & Tutup'}
                                    </Button>
                                </div>
                            </form>
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        <Card className="p-6">
                            <h3 className="text-lg font-medium mb-4">Panduan</h3>
                            <div className="space-y-3 text-sm text-muted-foreground">
                                <div>
                                    <strong>Nama Bank Soal:</strong>
                                    <p className="mt-1">
                                        Gunakan nama yang deskriptif seperti "Bank Soal Matematika Dasar" atau "Soal UTBK Fisika"
                                    </p>
                                </div>
                                <div>
                                    <strong>Kode Bank Soal:</strong>
                                    <p className="mt-1">
                                        Kode unik untuk identifikasi bank soal. Gunakan tombol "Generate" untuk membuat otomatis.
                                    </p>
                                </div>
                                <div>
                                    <strong>Tingkat Kesulitan:</strong>
                                    <ul className="mt-1 space-y-1 ml-4 list-disc">
                                        <li><strong>Mudah:</strong> Soal dasar dan fundamental</li>
                                        <li><strong>Sedang:</strong> Soal menengah dengan analisis</li>
                                        <li><strong>Sulit:</strong> Soal kompleks dan menantang</li>
                                        <li><strong>Campuran:</strong> Kombinasi berbagai tingkat</li>
                                    </ul>
                                </div>
                                <div>
                                    <strong>Tipe Soal:</strong>
                                    <ul className="mt-1 space-y-1 ml-4 list-disc">
                                        <li><strong>Pilihan Ganda:</strong> Soal dengan opsi jawaban</li>
                                        <li><strong>Essay:</strong> Soal uraian bebas</li>
                                        <li><strong>Campuran:</strong> Kombinasi berbagai tipe</li>
                                    </ul>
                                </div>
                            </div>
                        </Card>

                        <Card className="p-6">
                            <h3 className="text-lg font-medium mb-4">Tips</h3>
                            <div className="space-y-3 text-sm text-muted-foreground">
                                <p>
                                    • Mulai dengan status "Draft" untuk pengembangan awal
                                </p>
                                <p>
                                    • Gunakan batas waktu yang realistis sesuai jumlah soal
                                </p>
                                <p>
                                    • Bank soal publik dapat digunakan bersama tim
                                </p>
                                <p>
                                    • Pastikan mata pelajaran sesuai dengan konten soal
                                </p>
                            </div>
                        </Card>

                        {/* Preview */}
                        {data.name && (
                            <Card className="p-6">
                                <h3 className="text-lg font-medium mb-4">Preview</h3>
                                <div className="space-y-3 text-sm">
                                    <div>
                                        <span className="font-medium">Nama:</span>
                                        <p className="text-gray-600">{data.name}</p>
                                    </div>
                                    {data.code && (
                                        <div>
                                            <span className="font-medium">Kode:</span>
                                            <p className="text-gray-600 font-mono">{data.code}</p>
                                        </div>
                                    )}
                                    {data.subject_id && (
                                        <div>
                                            <span className="font-medium">Mata Pelajaran:</span>
                                            <p className="text-gray-600">
                                                {subjects.find(s => s.id.toString() === data.subject_id)?.name}
                                            </p>
                                        </div>
                                    )}
                                    <div>
                                        <span className="font-medium">Tingkat:</span>
                                        <div className={`inline-block px-2 py-1 rounded text-xs font-medium mt-1 ${getDifficultyColor(data.difficulty_level)}`}>
                                            {difficultyLevels.find(d => d.value === data.difficulty_level)?.label}
                                        </div>
                                    </div>
                                    <div>
                                        <span className="font-medium">Akses:</span>
                                        <div className="flex items-center mt-1">
                                            {data.is_public ? (
                                                <>
                                                    <Globe className="h-4 w-4 mr-1 text-green-600" />
                                                    <span className="text-green-600">Publik</span>
                                                </>
                                            ) : (
                                                <>
                                                    <Lock className="h-4 w-4 mr-1 text-gray-400" />
                                                    <span className="text-gray-600">Private</span>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
