import { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { useFlashMessages } from '@/hooks/use-flash-messages';
import {
    ArrowLeft,
    Edit,
    BookOpen,
    Target,
    Clock,
    Globe,
    Lock,
    Calendar,
    User,
    BarChart3,
    FileText,
    CheckCircle,
    XCircle,
    AlertTriangle,
    Plus
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface Subject {
    id: number;
    name: string;
    code: string;
}

interface Creator {
    id: number;
    name: string;
}

interface Question {
    id: number;
    question_text: string;
    type: string;
    difficulty_level: string;
    points: number;
    status: string;
    order_number: number;
    options?: any[];
}

interface QuestionBank {
    id: number;
    name: string;
    code: string;
    description: string;
    subject: Subject;
    difficulty_level: string;
    difficulty_label: string;
    question_type: string;
    question_type_label: string;
    status: string;
    status_label: string;
    status_color: string;
    total_questions: number;
    time_limit: number;
    formatted_time_limit: string;
    is_public: boolean;
    creator: Creator;
    created_at: string;
    updated_at: string;
    questions?: Question[];
}

interface QuestionStats {
    total: number;
    active: number;
    by_difficulty: {
        easy: number;
        medium: number;
        hard: number;
    };
    by_type: {
        multiple_choice: number;
        essay: number;
    };
}

interface Props {
    questionBank: QuestionBank;
    questionStats: QuestionStats;
}

export default function ShowQuestionBank({ questionBank, questionStats }: Props) {
    // Toast notifications
    useFlashMessages();

    const getStatusBadgeVariant = (status: string) => {
        switch (status) {
            case 'active':
                return 'default';
            case 'inactive':
                return 'secondary';
            case 'draft':
                return 'outline';
            default:
                return 'secondary';
        }
    };

    const getDifficultyColor = (difficulty: string) => {
        switch (difficulty) {
            case 'easy':
                return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
            case 'medium':
                return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
            case 'hard':
                return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
            case 'mixed':
                return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
            default:
                return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
        }
    };

    const getQuestionTypeIcon = (type: string) => {
        switch (type) {
            case 'multiple_choice':
                return <Target className="h-4 w-4" />;
            case 'essay':
                return <FileText className="h-4 w-4" />;
            default:
                return <BookOpen className="h-4 w-4" />;
        }
    };

    const StatCard = ({ icon: Icon, title, value, subtitle, color }: {
        icon: any;
        title: string;
        value: number | string;
        subtitle?: string;
        color: string;
    }) => (
        <Card>
            <CardContent className="p-4">
                <div className="flex items-center">
                    <div className={`p-2 rounded-lg ${color}`}>
                        <Icon className="h-5 w-5 text-white" />
                    </div>
                    <div className="ml-3">
                        <p className="text-sm font-medium text-muted-foreground">{title}</p>
                        <p className="text-xl font-bold">{value}</p>
                        {subtitle && (
                            <p className="text-xs text-muted-foreground">{subtitle}</p>
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    );

    return (
        <AppLayout>
            <Head title={`Bank Soal: ${questionBank.name}`} />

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
                            <div className="flex items-center space-x-3">
                                <h1 className="text-3xl font-bold tracking-tight">{questionBank.name}</h1>
                                <Badge variant={getStatusBadgeVariant(questionBank.status)}>
                                    {questionBank.status_label}
                                </Badge>
                                {questionBank.is_public ? (
                                    <Badge variant="outline" className="text-green-600 border-green-600">
                                        <Globe className="mr-1 h-3 w-3" />
                                        Publik
                                    </Badge>
                                ) : (
                                    <Badge variant="outline" className="text-gray-600 border-gray-600">
                                        <Lock className="mr-1 h-3 w-3" />
                                        Private
                                    </Badge>
                                )}
                            </div>
                            <p className="text-muted-foreground">
                                Detail lengkap bank soal dan statistik soal
                            </p>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center space-x-2">
                        <Button variant="outline" asChild>
                            <Link href={`/admin/question-banks/${questionBank.id}/questions`}>
                                <Target className="mr-2 h-4 w-4" />
                                Kelola Soal
                            </Link>
                        </Button>
                        <Button asChild>
                            <Link href={`/admin/question-banks/${questionBank.id}/edit`}>
                                <Edit className="mr-2 h-4 w-4" />
                                Edit Bank Soal
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Statistics Cards */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <StatCard
                        icon={Target}
                        title="Total Soal"
                        value={questionStats.total}
                        color="bg-blue-500"
                    />
                    <StatCard
                        icon={CheckCircle}
                        title="Soal Aktif"
                        value={questionStats.active}
                        subtitle={`${questionStats.total > 0 ? Math.round((questionStats.active / questionStats.total) * 100) : 0}% dari total`}
                        color="bg-green-500"
                    />
                    <StatCard
                        icon={BarChart3}
                        title="Tingkat Kesulitan"
                        value={questionBank.difficulty_label}
                        color="bg-purple-500"
                    />
                    <StatCard
                        icon={Clock}
                        title="Batas Waktu"
                        value={questionBank.formatted_time_limit}
                        color="bg-orange-500"
                    />
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Bank Overview */}
                        <Card>
                            <CardHeader>
                                <div className="flex items-center space-x-3">
                                    <BookOpen className="h-5 w-5 text-muted-foreground" />
                                    <CardTitle>Informasi Bank Soal</CardTitle>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="grid gap-6 sm:grid-cols-2">
                                    <div className="space-y-4">
                                        <div>
                                            <span className="text-sm text-muted-foreground">Nama Bank Soal</span>
                                            <p className="font-medium">{questionBank.name}</p>
                                        </div>
                                        <div>
                                            <span className="text-sm text-muted-foreground">Kode</span>
                                            <p className="font-mono text-sm bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded inline-block">
                                                {questionBank.code}
                                            </p>
                                        </div>
                                        <div>
                                            <span className="text-sm text-muted-foreground">Mata Pelajaran</span>
                                            <p className="font-medium">{questionBank.subject.name}</p>
                                            <p className="text-sm text-muted-foreground">({questionBank.subject.code})</p>
                                        </div>
                                        <div>
                                            <span className="text-sm text-muted-foreground">Tingkat Kesulitan</span>
                                            <div className="mt-1">
                                                <span className={`px-2 py-1 rounded text-xs font-medium ${getDifficultyColor(questionBank.difficulty_level)}`}>
                                                    {questionBank.difficulty_label}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <div>
                                            <span className="text-sm text-muted-foreground">Tipe Soal</span>
                                            <div className="flex items-center mt-1">
                                                {getQuestionTypeIcon(questionBank.question_type)}
                                                <span className="ml-2 font-medium">{questionBank.question_type_label}</span>
                                            </div>
                                        </div>
                                        <div>
                                            <span className="text-sm text-muted-foreground">Status</span>
                                            <div className="mt-1">
                                                <Badge variant={getStatusBadgeVariant(questionBank.status)}>
                                                    {questionBank.status_label}
                                                </Badge>
                                            </div>
                                        </div>
                                        <div>
                                            <span className="text-sm text-muted-foreground">Akses</span>
                                            <div className="flex items-center mt-1">
                                                {questionBank.is_public ? (
                                                    <>
                                                        <Globe className="h-4 w-4 mr-2 text-green-600" />
                                                        <span className="text-green-600 font-medium">Publik</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <Lock className="h-4 w-4 mr-2 text-gray-600" />
                                                        <span className="text-gray-600 font-medium">Private</span>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                        <div>
                                            <span className="text-sm text-muted-foreground">Batas Waktu</span>
                                            <div className="flex items-center mt-1">
                                                <Clock className="h-4 w-4 mr-2 text-muted-foreground" />
                                                <span className="font-medium">{questionBank.formatted_time_limit}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {questionBank.description && (
                                    <div className="mt-6 pt-6 border-t">
                                        <span className="text-sm text-muted-foreground">Deskripsi</span>
                                        <p className="mt-1 text-gray-700 dark:text-gray-300">{questionBank.description}</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Question Statistics */}
                        <Card>
                            <CardHeader>
                                <div className="flex items-center space-x-3">
                                    <BarChart3 className="h-5 w-5 text-muted-foreground" />
                                    <CardTitle>Statistik Soal</CardTitle>
                                </div>
                            </CardHeader>
                            <CardContent>
                                {questionStats.total === 0 ? (
                                    <div className="text-center py-8">
                                        <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                        <p className="text-muted-foreground mb-4">Bank soal ini belum memiliki soal</p>
                                        <Button asChild>
                                            <Link href={`/admin/question-banks/${questionBank.id}/questions/create`}>
                                                <Plus className="mr-2 h-4 w-4" />
                                                Tambah Soal
                                            </Link>
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="space-y-6">
                                        {/* Overall Stats */}
                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                                                <div className="text-2xl font-bold text-blue-600">{questionStats.total}</div>
                                                <div className="text-sm text-blue-600">Total Soal</div>
                                            </div>
                                            <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                                                <div className="text-2xl font-bold text-green-600">{questionStats.active}</div>
                                                <div className="text-sm text-green-600">Soal Aktif</div>
                                            </div>
                                        </div>

                                        {/* Difficulty Distribution */}
                                        <div>
                                            <h4 className="font-medium mb-3">Distribusi Tingkat Kesulitan</h4>
                                            <div className="space-y-2">
                                                <div className="flex justify-between items-center">
                                                    <div className="flex items-center">
                                                        <div className="w-3 h-3 bg-green-500 rounded mr-2"></div>
                                                        <span className="text-sm">Mudah</span>
                                                    </div>
                                                    <span className="text-sm font-medium">{questionStats.by_difficulty.easy}</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <div className="flex items-center">
                                                        <div className="w-3 h-3 bg-yellow-500 rounded mr-2"></div>
                                                        <span className="text-sm">Sedang</span>
                                                    </div>
                                                    <span className="text-sm font-medium">{questionStats.by_difficulty.medium}</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <div className="flex items-center">
                                                        <div className="w-3 h-3 bg-red-500 rounded mr-2"></div>
                                                        <span className="text-sm">Sulit</span>
                                                    </div>
                                                    <span className="text-sm font-medium">{questionStats.by_difficulty.hard}</span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Type Distribution */}
                                        <div>
                                            <h4 className="font-medium mb-3">Distribusi Tipe Soal</h4>
                                            <div className="space-y-2">
                                                <div className="flex justify-between items-center">
                                                    <div className="flex items-center">
                                                        <Target className="w-4 h-4 mr-2 text-blue-500" />
                                                        <span className="text-sm">Pilihan Ganda</span>
                                                    </div>
                                                    <span className="text-sm font-medium">{questionStats.by_type.multiple_choice}</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <div className="flex items-center">
                                                        <FileText className="w-4 h-4 mr-2 text-purple-500" />
                                                        <span className="text-sm">Essay</span>
                                                    </div>
                                                    <span className="text-sm font-medium">{questionStats.by_type.essay}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Recent Questions Preview */}
                        {questionBank.questions && questionBank.questions.length > 0 && (
                            <Card>
                                <CardHeader>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center space-x-3">
                                            <Target className="h-5 w-5 text-muted-foreground" />
                                            <CardTitle>Preview Soal</CardTitle>
                                        </div>
                                        <Button variant="outline" size="sm" asChild>
                                            <Link href={`/admin/question-banks/${questionBank.id}/questions`}>
                                                Lihat Semua
                                            </Link>
                                        </Button>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        {questionBank.questions.slice(0, 5).map((question, index) => (
                                            <div key={question.id} className="border rounded-lg p-4">
                                                <div className="flex items-start justify-between">
                                                    <div className="flex-1">
                                                        <div className="flex items-center space-x-2 mb-2">
                                                            <span className="text-sm font-medium text-gray-500">#{question.order_number}</span>
                                                            <div className="flex items-center text-xs text-gray-500">
                                                                {getQuestionTypeIcon(question.type)}
                                                                <span className="ml-1 capitalize">{question.type === 'multiple_choice' ? 'Pilihan Ganda' : question.type === 'essay' ? 'Essay' : question.type}</span>
                                                            </div>
                                                        </div>
                                                        <p className="text-sm text-gray-700 dark:text-gray-300 line-clamp-2">
                                                            {question.question_text}
                                                        </p>
                                                    </div>
                                                    <div className="ml-4 text-right">
                                                        <div className="text-sm font-medium">{question.points} poin</div>
                                                        <Badge variant={question.status === 'active' ? 'default' : 'secondary'} className="text-xs">
                                                            {question.status}
                                                        </Badge>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Quick Stats */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Statistik Cepat</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-muted-foreground">ID Bank Soal</span>
                                        <span className="font-mono text-sm">{questionBank.id}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-muted-foreground">Total Soal</span>
                                        <span className="font-medium">{questionStats.total}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-muted-foreground">Soal Aktif</span>
                                        <span className="font-medium text-green-600">{questionStats.active}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-muted-foreground">Pembuat</span>
                                        <span className="font-medium">{questionBank.creator.name}</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Timeline */}
                        <Card>
                            <CardHeader>
                                <div className="flex items-center space-x-3">
                                    <Calendar className="h-5 w-5 text-muted-foreground" />
                                    <CardTitle className="text-lg">Timeline</CardTitle>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3 text-sm">
                                    <div>
                                        <span className="text-muted-foreground">Dibuat:</span>
                                        <p className="font-medium">
                                            {new Date(questionBank.created_at).toLocaleDateString('id-ID', {
                                                year: 'numeric',
                                                month: 'long',
                                                day: 'numeric',
                                                hour: '2-digit',
                                                minute: '2-digit'
                                            })}
                                        </p>
                                    </div>
                                    <div>
                                        <span className="text-muted-foreground">Terakhir diupdate:</span>
                                        <p className="font-medium">
                                            {new Date(questionBank.updated_at).toLocaleDateString('id-ID', {
                                                year: 'numeric',
                                                month: 'long',
                                                day: 'numeric',
                                                hour: '2-digit',
                                                minute: '2-digit'
                                            })}
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Actions */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Aksi</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-2">
                                    <Button className="w-full" asChild>
                                        <Link href={`/admin/question-banks/${questionBank.id}/edit`}>
                                            <Edit className="mr-2 h-4 w-4" />
                                            Edit Bank Soal
                                        </Link>
                                    </Button>
                                    <Button variant="outline" className="w-full" asChild>
                                        <Link href={`/admin/question-banks/${questionBank.id}/questions`}>
                                            <Target className="mr-2 h-4 w-4" />
                                            Kelola Soal
                                        </Link>
                                    </Button>
                                    <Button variant="outline" className="w-full" asChild>
                                        <Link href={`/admin/question-banks/${questionBank.id}/questions/create`}>
                                            <Plus className="mr-2 h-4 w-4" />
                                            Tambah Soal
                                        </Link>
                                    </Button>
                                    <Button variant="outline" className="w-full" asChild>
                                        <Link href="/admin/question-banks/create">
                                            Buat Bank Soal Serupa
                                        </Link>
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Status Info */}
                        {questionBank.status === 'draft' && (
                            <Card className="border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950">
                                <CardHeader>
                                    <CardTitle className="text-lg text-yellow-800 dark:text-yellow-200">
                                        📝 Status Draft
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-2 text-sm text-yellow-700 dark:text-yellow-300">
                                        <p>Bank soal ini masih dalam tahap pengembangan.</p>
                                        <p>Ubah status menjadi "Aktif" untuk dapat digunakan dalam tryout.</p>
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {questionBank.status === 'inactive' && (
                            <Card className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950">
                                <CardHeader>
                                    <CardTitle className="text-lg text-red-800 dark:text-red-200">
                                        ⏸️ Status Tidak Aktif
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-2 text-sm text-red-700 dark:text-red-300">
                                        <p>Bank soal ini saat ini tidak aktif.</p>
                                        <p>Bank soal yang tidak aktif tidak dapat digunakan dalam tryout.</p>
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
