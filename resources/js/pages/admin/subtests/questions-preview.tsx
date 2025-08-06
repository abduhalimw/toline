import React, { useState, useCallback } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { useFlashMessages } from '@/hooks/use-flash-messages';
import { cn } from '@/lib/utils';
import {
    ArrowLeft,
    ArrowRight,
    BookOpen,
    Clock,
    Target,
    Hash,
    CheckCircle,
    XCircle,
    FileText,
    HelpCircle,
    BarChart3,
    Eye,
    ChevronLeft,
    ChevronRight,
    List,
    Lightbulb,
    Trophy,
    Timer,
    Users,
    Brain
} from 'lucide-react';

interface QuestionOption {
    id: number;
    option_label: string;
    option_text: string;
    is_correct: boolean;
    order_number: number;
}

interface Question {
    id: number;
    type: string;
    type_name: string;
    question_text: string;
    explanation?: string;
    difficulty_level: string;
    difficulty_name: string;
    difficulty_color: string;
    points: number;
    time_limit_minutes?: number;
    order_number: number;
    options: QuestionOption[];
    correct_answers: string[];
    created_at: string;
    updated_at: string;
}

interface Subtest {
    id: number;
    name: string;
    description?: string;
    instructions?: string;
    duration_minutes: number;
    passing_score: number;
    order_number: number;
    created_at: string;
    updated_at: string;
}

interface Tryout {
    id: number;
    title: string;
    description: string;
    type: string;
    type_name: string;
}

interface Statistics {
    total_questions: number;
    total_points: number;
    average_points: number;
    difficulty_distribution: {
        easy: number;
        medium: number;
        hard: number;
    };
    type_distribution: {
        multiple_choice: number;
        checkbox: number;
        essay: number;
        short_answer: number;
    };
}

interface Questions {
    subtest: Subtest;
    tryout: Tryout;
    questions: Question[];
    statistics: Statistics;
    can: {
        create_question: boolean;
        edit: boolean;
        delete: boolean;
    };
}

export default function QuestionsPreview() {
    const { subtest, tryout, questions, statistics, can } = usePage<Questions>().props;
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [showQuestionList, setShowQuestionList] = useState(false);

    useFlashMessages();

    const currentQuestion = questions[currentQuestionIndex];
    const hasQuestions = questions.length > 0;

    // Navigation handlers
    const goToNextQuestion = useCallback(() => {
        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(currentQuestionIndex + 1);
        }
    }, [currentQuestionIndex, questions.length]);

    const goToPreviousQuestion = useCallback(() => {
        if (currentQuestionIndex > 0) {
            setCurrentQuestionIndex(currentQuestionIndex - 1);
        }
    }, [currentQuestionIndex]);

    const goToQuestion = useCallback((index: number) => {
        setCurrentQuestionIndex(index);
        setShowQuestionList(false);
    }, []);

    // Get difficulty color
    const getDifficultyColor = (level: string) => {
        switch (level) {
            case 'easy': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
            case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
            case 'hard': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
            default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
        }
    };

    // Get type icon
    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'multiple_choice': return <CheckCircle className="h-4 w-4" />;
            case 'checkbox': return <CheckCircle className="h-4 w-4" />;
            case 'essay': return <FileText className="h-4 w-4" />;
            case 'short_answer': return <HelpCircle className="h-4 w-4" />;
            default: return <HelpCircle className="h-4 w-4" />;
        }
    };

    return (
        <AppLayout>
            <Head title={`Preview Soal - ${subtest.name}`} />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                            <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                                Preview Soal: {subtest.name}
                            </h1>
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                            <div className="flex items-center gap-2">
                                <BookOpen className="h-4 w-4" />
                                <span className="font-medium">{tryout.title}</span>
                                <span>›</span>
                                <span>{subtest.name}</span>
                            </div>
                            {hasQuestions && (
                                <div className="flex items-center gap-4">
                                    <div className="flex items-center gap-1">
                                        <Hash className="h-4 w-4" />
                                        <span>Soal {currentQuestionIndex + 1} dari {questions.length}</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <Target className="h-4 w-4" />
                                        <span>{statistics.total_points} poin total</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        {hasQuestions && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setShowQuestionList(!showQuestionList)}
                            >
                                <List className="h-4 w-4 mr-2" />
                                Daftar Soal
                            </Button>
                        )}
                        <Button variant="outline" asChild>
                            <Link href={route('admin.tryouts.show', tryout.id)}>
                                <ArrowLeft className="h-4 w-4 mr-2" />
                                Kembali
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Statistics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <Card className="p-4">
                        <div className="flex items-center">
                            <div className="flex-1">
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                    Total Soal
                                </p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                                    {statistics.total_questions}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                    {statistics.total_points} poin total
                                </p>
                            </div>
                            <div className="flex-shrink-0">
                                <HelpCircle className="h-8 w-8 text-blue-600 dark:text-blue-400" />
                            </div>
                        </div>
                    </Card>

                    <Card className="p-4">
                        <div className="flex items-center">
                            <div className="flex-1">
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                    Rata-rata Poin
                                </p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                                    {statistics.average_points}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                    Per soal
                                </p>
                            </div>
                            <div className="flex-shrink-0">
                                <BarChart3 className="h-8 w-8 text-green-600 dark:text-green-400" />
                            </div>
                        </div>
                    </Card>

                    <Card className="p-4">
                        <div className="flex items-center">
                            <div className="flex-1">
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                    Durasi
                                </p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                                    {subtest.duration_minutes}m
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                    Total waktu
                                </p>
                            </div>
                            <div className="flex-shrink-0">
                                <Clock className="h-8 w-8 text-orange-600 dark:text-orange-400" />
                            </div>
                        </div>
                    </Card>

                    <Card className="p-4">
                        <div className="flex items-center">
                            <div className="flex-1">
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                    Nilai Lulus
                                </p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                                    {subtest.passing_score}%
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                    Minimum
                                </p>
                            </div>
                            <div className="flex-shrink-0">
                                <Trophy className="h-8 w-8 text-purple-600 dark:text-purple-400" />
                            </div>
                        </div>
                    </Card>
                </div>

                {!hasQuestions ? (
                    // Empty State
                    <Card>
                        <CardContent className="p-12">
                            <div className="text-center">
                                <HelpCircle className="h-16 w-16 mx-auto text-gray-400 mb-4" />
                                <h3 className="text-xl font-medium text-gray-900 dark:text-gray-100 mb-2">
                                    Belum Ada Soal
                                </h3>
                                <p className="text-gray-600 dark:text-gray-400 mb-6">
                                    Subtest ini belum memiliki soal. Mulai dengan menambahkan soal pertama.
                                </p>
                                {can.create_question && (
                                    <Button asChild>
                                        <Link href={route('admin.questions.create', { subtest_id: subtest.id, tryout_id: tryout.id })}>
                                            <HelpCircle className="h-4 w-4 mr-2" />
                                            Buat Soal Pertama
                                        </Link>
                                    </Button>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                        {/* Main Question Area */}
                        <div className="lg:col-span-3 space-y-6">
                            {/* Question Navigation */}
                            <Card className="p-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="text-sm text-gray-600 dark:text-gray-400">
                                            Soal {currentQuestionIndex + 1} dari {questions.length}
                                        </div>
                                        <Progress
                                            value={((currentQuestionIndex + 1) / questions.length) * 100}
                                            className="w-32"
                                        />
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={goToPreviousQuestion}
                                            disabled={currentQuestionIndex === 0}
                                        >
                                            <ChevronLeft className="h-4 w-4" />
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={goToNextQuestion}
                                            disabled={currentQuestionIndex === questions.length - 1}
                                        >
                                            <ChevronRight className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            </Card>

                            {/* Current Question */}
                            <Card>
                                <CardHeader className="pb-4">
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2">
                                                <div className="flex items-center justify-center w-8 h-8 bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400 rounded-full text-sm font-medium">
                                                    {currentQuestion.order_number}
                                                </div>
                                                <CardTitle className="text-lg">
                                                    Soal {currentQuestionIndex + 1}
                                                </CardTitle>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <Badge className={getDifficultyColor(currentQuestion.difficulty_level)}>
                                                    {currentQuestion.difficulty_name}
                                                </Badge>
                                                <Badge variant="outline" className="flex items-center gap-1">
                                                    {getTypeIcon(currentQuestion.type)}
                                                    {currentQuestion.type_name}
                                                </Badge>
                                                <Badge variant="outline">
                                                    {currentQuestion.points} poin
                                                </Badge>
                                                {currentQuestion.time_limit_minutes && (
                                                    <Badge variant="outline" className="flex items-center gap-1">
                                                        <Timer className="h-3 w-3" />
                                                        {currentQuestion.time_limit_minutes}m
                                                    </Badge>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    {/* Question Text */}
                                    <div className="prose prose-sm dark:prose-invert max-w-none">
                                        <div className="text-gray-900 dark:text-gray-100 whitespace-pre-wrap">
                                            {currentQuestion.question_text}
                                        </div>
                                    </div>

                                    {/* Options (for multiple choice and checkbox) */}
                                    {['multiple_choice', 'checkbox'].includes(currentQuestion.type) && (
                                        <div className="space-y-3">
                                            <h4 className="font-medium text-gray-900 dark:text-gray-100">
                                                Pilihan Jawaban:
                                            </h4>
                                            <div className="space-y-2">
                                                {currentQuestion.options.map((option) => (
                                                    <div
                                                        key={option.id}
                                                        className={cn(
                                                            "flex items-start gap-3 p-3 rounded-lg border",
                                                            option.is_correct
                                                                ? "bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800"
                                                                : "bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                                                        )}
                                                    >
                                                        <div className={cn(
                                                            "flex items-center justify-center w-6 h-6 rounded-full text-sm font-medium",
                                                            option.is_correct
                                                                ? "bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-400"
                                                                : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
                                                        )}>
                                                            {option.option_label}
                                                        </div>
                                                        <div className="flex-1">
                                                            <div className="text-gray-900 dark:text-gray-100">
                                                                {option.option_text}
                                                            </div>
                                                        </div>
                                                        {option.is_correct && (
                                                            <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                            <div className="text-sm text-gray-600 dark:text-gray-400">
                                                <strong>Jawaban Benar:</strong> {currentQuestion.correct_answers.join(', ')}
                                            </div>
                                        </div>
                                    )}

                                    {/* Essay/Short Answer Info */}
                                    {['essay', 'short_answer'].includes(currentQuestion.type) && (
                                        <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                                            <div className="flex items-center gap-2 text-blue-800 dark:text-blue-200">
                                                <FileText className="h-4 w-4" />
                                                <span className="font-medium">
                                                    {currentQuestion.type === 'essay' ? 'Soal Essay' : 'Jawaban Singkat'}
                                                </span>
                                            </div>
                                            <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                                                {currentQuestion.type === 'essay'
                                                    ? 'Siswa akan menjawab dengan teks panjang yang akan dinilai secara manual.'
                                                    : 'Siswa akan menjawab dengan teks singkat yang akan dinilai secara manual.'
                                                }
                                            </p>
                                        </div>
                                    )}

                                    {/* Explanation */}
                                    {currentQuestion.explanation && (
                                        <div className="space-y-2">
                                            <div className="flex items-center gap-2">
                                                <Lightbulb className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
                                                <h4 className="font-medium text-gray-900 dark:text-gray-100">
                                                    Penjelasan:
                                                </h4>
                                            </div>
                                            <div className="bg-yellow-50 dark:bg-yellow-950 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                                                <div className="prose prose-sm dark:prose-invert max-w-none">
                                                    <div className="text-yellow-800 dark:text-yellow-200 whitespace-pre-wrap">
                                                        {currentQuestion.explanation}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>

                        {/* Sidebar */}
                        <div className="space-y-6">
                            {/* Question List (Collapsible) */}
                            {showQuestionList && (
                                <Card>
                                    <CardHeader className="pb-3">
                                        <CardTitle className="text-lg">Daftar Soal</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-2">
                                        {questions.map((question, index) => (
                                            <button
                                                key={question.id}
                                                onClick={() => goToQuestion(index)}
                                                className={cn(
                                                    "w-full flex items-center justify-between p-2 rounded-lg text-left transition-colors",
                                                    index === currentQuestionIndex
                                                        ? "bg-blue-100 dark:bg-blue-900 text-blue-900 dark:text-blue-100"
                                                        : "hover:bg-gray-100 dark:hover:bg-gray-800"
                                                )}
                                            >
                                                <div className="flex items-center gap-2">
                                                    <div className={cn(
                                                        "w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium",
                                                        index === currentQuestionIndex
                                                            ? "bg-blue-600 text-white"
                                                            : "bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
                                                    )}>
                                                        {question.order_number}
                                                    </div>
                                                    <span className="text-sm">Soal {index + 1}</span>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <Badge variant="outline" className="text-xs">
                                                        {question.points}p
                                                    </Badge>
                                                </div>
                                            </button>
                                        ))}
                                    </CardContent>
                                </Card>
                            )}

                            {/* Statistics */}
                            <Card>
                                <CardHeader className="pb-3">
                                    <CardTitle className="text-lg">Statistik</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div>
                                        <h4 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
                                            Distribusi Kesulitan
                                        </h4>
                                        <div className="space-y-2">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                                                    <span className="text-sm">Mudah</span>
                                                </div>
                                                <span className="text-sm font-medium">{statistics.difficulty_distribution.easy}</span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                                                    <span className="text-sm">Sedang</span>
                                                </div>
                                                <span className="text-sm font-medium">{statistics.difficulty_distribution.medium}</span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                                                    <span className="text-sm">Sulit</span>
                                                </div>
                                                <span className="text-sm font-medium">{statistics.difficulty_distribution.hard}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <Separator />

                                    <div>
                                        <h4 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
                                            Tipe Soal
                                        </h4>
                                        <div className="space-y-2">
                                            {statistics.type_distribution.multiple_choice > 0 && (
                                                <div className="flex items-center justify-between">
                                                    <span className="text-sm">Pilihan Ganda</span>
                                                    <span className="text-sm font-medium">{statistics.type_distribution.multiple_choice}</span>
                                                </div>
                                            )}
                                            {statistics.type_distribution.checkbox > 0 && (
                                                <div className="flex items-center justify-between">
                                                    <span className="text-sm">Checkbox</span>
                                                    <span className="text-sm font-medium">{statistics.type_distribution.checkbox}</span>
                                                </div>
                                            )}
                                            {statistics.type_distribution.essay > 0 && (
                                                <div className="flex items-center justify-between">
                                                    <span className="text-sm">Essay</span>
                                                    <span className="text-sm font-medium">{statistics.type_distribution.essay}</span>
                                                </div>
                                            )}
                                            {statistics.type_distribution.short_answer > 0 && (
                                                <div className="flex items-center justify-between">
                                                    <span className="text-sm">Jawaban Singkat</span>
                                                    <span className="text-sm font-medium">{statistics.type_distribution.short_answer}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Actions */}
                            <Card>
                                <CardHeader className="pb-3">
                                    <CardTitle className="text-lg">Aksi</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    {can.create_question && (
                                        <Button className="w-full" asChild>
                                            <Link href={route('admin.subtests.edit', subtest.id)}>
                                                <HelpCircle className="h-4 w-4 mr-2" />
                                                Pilih Bank Soal
                                            </Link>
                                        </Button>
                                    )}
                                    <Button variant="outline" className="w-full" asChild>
                                        <Link href={route('admin.subtests.show', subtest.id)}>
                                            <Eye className="h-4 w-4 mr-2" />
                                            Detail Subtest
                                        </Link>
                                    </Button>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
