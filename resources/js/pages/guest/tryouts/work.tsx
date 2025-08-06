import { useState, useEffect, useRef, useCallback } from 'react';
import { Head, usePage, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import {
    Clock,
    FileText,
    CheckCircle,
    AlertCircle,
    Send,
    ArrowLeft,
    ArrowRight,
    Trophy,
    Lock,
    Crown,
    Timer
} from 'lucide-react';
import Swal from 'sweetalert2';
import SubtestTransition from '@/components/SubtestTransition';

interface Question {
    id: number;
    number: number;
    type: string;
    question_text: string;
    question_image_url?: string;
    points: number;
    time_limit_minutes?: number;
    difficulty: string;
    options: Array<{
        id: number;
        option_text: string;
        option_value: string;
        option_label: string;
    }>;
    user_answer?: string;
    selected_options?: number[];
    is_answered: boolean;
    time_spent: number;
    answered_at?: string;
}

interface Subtest {
    id: number;
    name: string;
    description?: string;
    instructions?: string;
    duration_minutes: number;
    order: number;
    total_questions: number;
    questions: Question[];
}

interface TryoutData {
    id: number;
    title: string;
    description?: string;
    instructions?: string;
    timer_type: string;
    duration_minutes: number;
    session_id: number;
    started_at: string;
    shuffle_questions: boolean;
    subtests: Subtest[];
    total_questions: number;
    total_subtests: number;
    // Current position
    current_subtest_index: number;
    current_question_index: number;
    // Subtest timer information
    current_subtest_duration: number;
    subtest_elapsed_seconds: number;
    subtest_remaining_seconds: number;
    subtest_is_time_up: boolean;
}

interface SessionData {
    id: number;
    started_at: string;
    status: string;
    answered_count: number;
    unanswered_count: number;
    progress_percentage: number;
    // Timer information
    elapsed_seconds?: number;
    total_duration_seconds?: number;
    remaining_seconds?: number;
}

interface GuestLimitations {
    message: string;
    restrictions: string[];
    premium_benefits: string[];
}

interface PageProps {
    tryout: TryoutData;
    session: SessionData;
    guest_limitations: GuestLimitations;
    [key: string]: any; // Index signature untuk TypeScript
}

export default function GuestTryoutWork() {
    const { tryout, session, guest_limitations } = usePage<PageProps>().props;

    const [currentSubtestIndex, setCurrentSubtestIndex] = useState(tryout.current_subtest_index);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(tryout.current_question_index);
    const [answers, setAnswers] = useState<Record<number, { answer?: string; selected_options?: number[] }>>({});
    const [timeRemaining, setTimeRemaining] = useState<number>(0);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [autoSaveStatus, setAutoSaveStatus] = useState<'saved' | 'saving' | 'error'>('saved');
    const [answeredCount, setAnsweredCount] = useState(session.answered_count);
    const [showSubtestTransition, setShowSubtestTransition] = useState(false);

    const autoSaveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const startTimeRef = useRef<Date>(new Date());

    const currentSubtest = tryout.subtests[currentSubtestIndex];
    const currentQuestion = currentSubtest?.questions[currentQuestionIndex];

    // Initialize answers from existing data
    useEffect(() => {
        const initialAnswers: Record<number, { answer?: string; selected_options?: number[] }> = {};
        let initialAnsweredCount = 0;

        tryout.subtests.forEach(subtest => {
            subtest.questions.forEach(question => {
                if (question.is_answered || question.user_answer || question.selected_options?.length) {
                    initialAnswers[question.id] = {
                        answer: question.user_answer,
                        selected_options: question.selected_options
                    };
                    initialAnsweredCount++;
                }
            });
        });

        setAnswers(initialAnswers);
        setAnsweredCount(initialAnsweredCount);
    }, [tryout.subtests]);

    // Initialize timer for current subtest
    useEffect(() => {
        // Use subtest remaining seconds from backend
        setTimeRemaining(Math.max(0, tryout.subtest_remaining_seconds));
    }, [tryout.subtest_remaining_seconds]);

    // Timer countdown
    useEffect(() => {
        if (timeRemaining <= 0) return;

        const timer = setInterval(() => {
            setTimeRemaining(prev => {
                if (prev <= 1) {
                    handleAutoSubmit();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [timeRemaining]);

    // Format time display
    const formatTime = (seconds: number) => {
        // Ensure we're working with whole seconds
        const totalSeconds = Math.floor(Math.max(0, seconds));

        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const secs = totalSeconds % 60;

        if (hours > 0) {
            return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        }
        return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    // Get time color based on remaining time
    const getTimeColor = () => {
        if (timeRemaining <= 300) return 'text-red-600 dark:text-red-400'; // 5 minutes or less
        if (timeRemaining <= 900) return 'text-orange-600 dark:text-orange-400'; // 15 minutes or less
        return 'text-green-600 dark:text-green-400';
    };

    // Auto-save answer with debouncing
    const autoSaveAnswer = useCallback((questionId: number, answerData: any) => {
        if (autoSaveTimeoutRef.current) {
            clearTimeout(autoSaveTimeoutRef.current);
        }

        setAutoSaveStatus('saving');

        autoSaveTimeoutRef.current = setTimeout(async () => {
            try {
                const response = await fetch(`/guest/tryouts/${tryout.id}/work/${session.id}/save-answer`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-TOKEN': document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content || '',
                    },
                    body: JSON.stringify({
                        question_id: questionId,
                        ...answerData,
                        time_spent: Math.floor((Date.now() - startTimeRef.current.getTime()) / 1000)
                    })
                });

                if (response.ok) {
                    setAutoSaveStatus('saved');
                } else {
                    setAutoSaveStatus('error');
                }
            } catch (error) {
                console.error('Auto-save failed:', error);
                setAutoSaveStatus('error');
            }
        }, 1000); // 1 second debounce
    }, [tryout.id, session.id]);

    // Handle answer change
    const handleAnswerChange = (questionId: number, answerData: { answer?: string; selected_options?: number[] }) => {
        const wasAnswered = answers[questionId] && (
            answers[questionId].answer ||
            (answers[questionId].selected_options && answers[questionId].selected_options!.length > 0)
        );

        const isNowAnswered = answerData.answer || (answerData.selected_options && answerData.selected_options.length > 0);

        setAnswers(prev => ({
            ...prev,
            [questionId]: answerData
        }));

        // Update answered count
        if (!wasAnswered && isNowAnswered) {
            setAnsweredCount(prev => prev + 1);
        } else if (wasAnswered && !isNowAnswered) {
            setAnsweredCount(prev => prev - 1);
        }

        // Auto-save for guest (limited)
        autoSaveAnswer(questionId, answerData);
    };

    // Navigation functions (limited for guest)
    const canGoToNext = () => {
        if (currentQuestionIndex < currentSubtest.questions.length - 1) {
            return true;
        }
        if (currentSubtestIndex < tryout.subtests.length - 1) {
            return true;
        }
        return false;
    };

    const canGoToPrevious = () => {
        return currentQuestionIndex > 0 || currentSubtestIndex > 0;
    };

    const goToNext = () => {
        if (currentQuestionIndex < currentSubtest.questions.length - 1) {
            setCurrentQuestionIndex(prev => prev + 1);
        } else if (currentSubtestIndex < tryout.subtests.length - 1) {
            // Show subtest transition
            setShowSubtestTransition(true);
        }
        startTimeRef.current = new Date();
    };

    const handleSubtestTransition = () => {
        setCurrentSubtestIndex(prev => prev + 1);
        setCurrentQuestionIndex(0);
        setShowSubtestTransition(false);
        // Reset timer for new subtest
        setTimeRemaining(tryout.subtests[currentSubtestIndex + 1]?.duration_minutes * 60 || 0);
    };

    const goToPrevious = () => {
        if (currentQuestionIndex > 0) {
            setCurrentQuestionIndex(prev => prev - 1);
        } else if (currentSubtestIndex > 0) {
            setCurrentSubtestIndex(prev => prev - 1);
            const prevSubtest = tryout.subtests[currentSubtestIndex - 1];
            setCurrentQuestionIndex(prevSubtest.questions.length - 1);
        }
        startTimeRef.current = new Date();
    };

    // Handle auto-submit when time runs out
    const handleAutoSubmit = async () => {
        await handleSubmit(true);
    };

    // Handle manual submit
    const handleSubmit = async (isAutoSubmit = false) => {
        if (isSubmitting) return;

        const result = await Swal.fire({
            title: isAutoSubmit ? 'Waktu Habis!' : 'Selesaikan Tryout?',
            text: isAutoSubmit
                ? 'Waktu tryout telah habis. Tryout akan diselesaikan otomatis.'
                : 'Apakah Anda yakin ingin menyelesaikan tryout ini? Jawaban tidak dapat diubah setelah diselesaikan.',
            icon: isAutoSubmit ? 'warning' : 'question',
            showCancelButton: !isAutoSubmit,
            confirmButtonText: 'Ya, Selesaikan',
            cancelButtonText: 'Batal',
            confirmButtonColor: '#3b82f6',
            cancelButtonColor: '#6b7280',
        });

        if (!result.isConfirmed && !isAutoSubmit) return;

        setIsSubmitting(true);

        try {
            const response = await fetch(`/guest/tryouts/${tryout.id}/work/${session.id}/submit`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content || '',
                }
            });

            const data = await response.json();

            if (response.ok) {
                Swal.fire({
                    title: 'Berhasil!',
                    text: 'Tryout telah diselesaikan. Anda akan diarahkan ke halaman hasil.',
                    icon: 'success',
                    confirmButtonText: 'Lihat Hasil',
                    confirmButtonColor: '#10b981',
                }).then(() => {
                    router.visit(data.redirect_url);
                });
            } else {
                throw new Error(data.error || 'Gagal menyelesaikan tryout');
            }
        } catch (error) {
            console.error('Submit failed:', error);
            Swal.fire({
                title: 'Error!',
                text: error instanceof Error ? error.message : 'Gagal menyelesaikan tryout',
                icon: 'error',
                confirmButtonText: 'OK',
                confirmButtonColor: '#ef4444',
            });
            setIsSubmitting(false);
        }
    };

    // Calculate progress percentage
    const progressPercentage = tryout.total_questions > 0 ? Math.round((answeredCount / tryout.total_questions) * 100) : 0;
    const unansweredCount = tryout.total_questions - answeredCount;

    // Calculate current subtest progress for transition
    const getCurrentSubtestProgress = () => {
        const currentSubtestQuestions = currentSubtest?.questions || [];
        const answeredInCurrentSubtest = currentSubtestQuestions.filter(q =>
            answers[q.id] && (answers[q.id].answer || (answers[q.id].selected_options && answers[q.id].selected_options!.length > 0))
        ).length;

        return {
            answered: answeredInCurrentSubtest,
            total: currentSubtestQuestions.length,
            percentage: currentSubtestQuestions.length > 0 ? (answeredInCurrentSubtest / currentSubtestQuestions.length) * 100 : 0
        };
    };

    // Render question content
    const renderQuestion = () => {
        if (!currentQuestion) return null;

        const currentAnswer = answers[currentQuestion.id] || {
            answer: currentQuestion.user_answer,
            selected_options: currentQuestion.selected_options
        };

        return (
            <div className="space-y-6">
                {/* Question Header */}
                <div className="flex items-start justify-between">
                    <div className="flex-1">
                        <div className="flex items-center gap-3 mb-4">
                            <Badge variant="outline" className="text-sm">
                                Soal {currentQuestion.number}
                            </Badge>
                            <Badge variant="secondary">
                                {currentQuestion.points} Poin
                            </Badge>
                            <Badge
                                variant={currentQuestion.difficulty === 'easy' ? 'default' :
                                        currentQuestion.difficulty === 'medium' ? 'secondary' : 'destructive'}
                            >
                                {currentQuestion.difficulty === 'easy' ? 'Mudah' :
                                 currentQuestion.difficulty === 'medium' ? 'Sedang' : 'Sulit'}
                            </Badge>
                        </div>

                        <div className="prose max-w-none">
                            <div
                                className="text-lg leading-relaxed"
                                dangerouslySetInnerHTML={{ __html: currentQuestion.question_text }}
                            />
                            {currentQuestion.question_image_url && (
                                <img
                                    src={currentQuestion.question_image_url}
                                    alt="Question Image"
                                    className="max-w-full h-auto mt-4 rounded-lg shadow-sm"
                                />
                            )}
                        </div>
                    </div>
                </div>

                {/* Answer Options */}
                <div className="space-y-3">
                    {currentQuestion.type === 'multiple_choice' && (
                        <div className="space-y-3">
                            {currentQuestion.options.map((option) => (
                                <label
                                    key={option.id}
                                    className="flex items-start gap-3 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors"
                                >
                                    <input
                                        type="radio"
                                        name={`question_${currentQuestion.id}`}
                                        value={option.id}
                                        checked={currentAnswer.selected_options?.includes(option.id) || false}
                                        onChange={(e) => {
                                            if (e.target.checked) {
                                                handleAnswerChange(currentQuestion.id, {
                                                    selected_options: [option.id]
                                                });
                                            }
                                        }}
                                        className="mt-1"
                                    />
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="font-medium text-sm bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                                                {option.option_label}
                                            </span>
                                        </div>
                                        <div
                                            className="text-sm text-gray-700 dark:text-gray-300"
                                            dangerouslySetInnerHTML={{ __html: option.option_text }}
                                        />
                                    </div>
                                </label>
                            ))}
                        </div>
                    )}

                    {currentQuestion.type === 'checkbox' && (
                        <div className="space-y-3">
                            {currentQuestion.options.map((option) => (
                                <label
                                    key={option.id}
                                    className="flex items-start gap-3 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors"
                                >
                                    <input
                                        type="checkbox"
                                        value={option.id}
                                        checked={currentAnswer.selected_options?.includes(option.id) || false}
                                        onChange={(e) => {
                                            const currentSelected = currentAnswer.selected_options || [];
                                            let newSelected;

                                            if (e.target.checked) {
                                                newSelected = [...currentSelected, option.id];
                                            } else {
                                                newSelected = currentSelected.filter(id => id !== option.id);
                                            }

                                            handleAnswerChange(currentQuestion.id, {
                                                selected_options: newSelected
                                            });
                                        }}
                                        className="mt-1"
                                    />
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="font-medium text-sm bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                                                {option.option_label}
                                            </span>
                                        </div>
                                        <div
                                            className="text-sm text-gray-700 dark:text-gray-300"
                                            dangerouslySetInnerHTML={{ __html: option.option_text }}
                                        />
                                    </div>
                                </label>
                            ))}
                        </div>
                    )}

                    {currentQuestion.type === 'essay' && (
                        <div>
                            <textarea
                                value={currentAnswer.answer || ''}
                                onChange={(e) => {
                                    handleAnswerChange(currentQuestion.id, {
                                        answer: e.target.value
                                    });
                                }}
                                placeholder="Ketikkan jawaban Anda di sini..."
                                className="w-full h-32 p-4 border rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>
                    )}
                </div>
            </div>
        );
    };

    // Show subtest transition if needed
    if (showSubtestTransition) {
        const nextSubtest = tryout.subtests[currentSubtestIndex + 1] || null;
        const currentProgress = getCurrentSubtestProgress();

        return (
            <SubtestTransition
                currentSubtest={currentSubtest}
                nextSubtest={nextSubtest}
                currentProgress={currentProgress}
                onContinue={nextSubtest ? handleSubtestTransition : () => handleSubmit()}
                onPause={() => setShowSubtestTransition(false)}
            />
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            <Head title={`${tryout.title} - Guest Mode`} />

            {/* Header */}
            <div className="bg-white dark:bg-gray-800 border-b sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <Trophy className="h-6 w-6 text-blue-600" />
                            <div>
                                <h1 className="text-lg font-semibold">{tryout.title}</h1>
                                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                                    <Badge variant="outline" className="gap-1">
                                        <Lock className="h-3 w-3" />
                                        Guest Mode
                                    </Badge>
                                    <span>•</span>
                                    <span>{currentSubtest?.name}</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            {/* Auto-save status */}
                            <div className="flex items-center gap-2 text-sm">
                                {autoSaveStatus === 'saving' && (
                                    <div className="flex items-center gap-1 text-yellow-600">
                                        <div className="w-2 h-2 bg-yellow-600 rounded-full animate-pulse"></div>
                                        <span>Menyimpan...</span>
                                    </div>
                                )}
                                {autoSaveStatus === 'saved' && (
                                    <div className="flex items-center gap-1 text-green-600">
                                        <CheckCircle className="w-4 h-4" />
                                        <span>Tersimpan</span>
                                    </div>
                                )}
                                {autoSaveStatus === 'error' && (
                                    <div className="flex items-center gap-1 text-red-600">
                                        <AlertCircle className="w-4 h-4" />
                                        <span>Error</span>
                                    </div>
                                )}
                            </div>

                            {/* Timer */}
                            <div className="flex items-center gap-3">
                                <div className="text-sm text-gray-600 dark:text-gray-400">
                                    Sisa Waktu:
                                </div>
                                <div className={`flex items-center gap-2 px-3 py-1 rounded-lg border font-mono text-lg font-semibold ${getTimeColor()} ${
                                    timeRemaining <= 300 ? 'bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-800' :
                                    timeRemaining <= 900 ? 'bg-orange-50 border-orange-200 dark:bg-orange-950/20 dark:border-orange-800' :
                                    'bg-green-50 border-green-200 dark:bg-green-950/20 dark:border-green-800'
                                }`}>
                                    <Timer className="h-4 w-4" />
                                    {formatTime(timeRemaining)}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 py-6">
                <div className="grid lg:grid-cols-4 gap-6">
                    {/* Main Content */}
                    <div className="lg:col-span-3 space-y-6">
                        {/* Guest Limitations Alert */}
                        <Alert className="border-yellow-200 bg-yellow-50 dark:bg-yellow-950/20">
                            <Lock className="h-4 w-4 text-yellow-600" />
                            <AlertDescription className="text-yellow-800 dark:text-yellow-200">
                                <strong>{guest_limitations.message}</strong>
                                <ul className="mt-2 text-sm space-y-1">
                                    {guest_limitations.restrictions.map((restriction, index) => (
                                        <li key={index}>• {restriction}</li>
                                    ))}
                                </ul>
                            </AlertDescription>
                        </Alert>

                        {/* Question Card */}
                        <Card>
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <CardTitle className="flex items-center gap-2">
                                        <FileText className="h-5 w-5" />
                                        {currentSubtest?.name}
                                    </CardTitle>
                                    <Badge variant="outline">
                                        {currentQuestionIndex + 1} / {currentSubtest?.questions.length}
                                    </Badge>
                                </div>
                            </CardHeader>
                            <CardContent>
                                {renderQuestion()}
                            </CardContent>
                        </Card>

                        {/* Navigation */}
                        <div className="flex items-center justify-between">
                            <Button
                                variant="outline"
                                onClick={goToPrevious}
                                disabled={!canGoToPrevious()}
                                className="flex items-center gap-2"
                            >
                                <ArrowLeft className="h-4 w-4" />
                                Sebelumnya
                            </Button>

                            <div className="flex items-center gap-3">
                                {canGoToNext() ? (
                                    <Button
                                        onClick={goToNext}
                                        className="flex items-center gap-2"
                                    >
                                        Selanjutnya
                                        <ArrowRight className="h-4 w-4" />
                                    </Button>
                                ) : (
                                    <Button
                                        onClick={() => handleSubmit()}
                                        disabled={isSubmitting}
                                        className="flex items-center gap-2 bg-green-600 hover:bg-green-700"
                                    >
                                        <Send className="h-4 w-4" />
                                        {isSubmitting ? 'Mengirim...' : 'Selesaikan Tryout'}
                                    </Button>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Progress Card */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-sm">Progress Pengerjaan</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <div className="flex justify-between text-sm mb-2">
                                        <span>Terjawab</span>
                                        <span>{answeredCount} / {tryout.total_questions}</span>
                                    </div>
                                    <Progress value={progressPercentage} className="h-2" />
                                </div>

                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div className="flex items-center gap-2">
                                        <CheckCircle className="h-4 w-4 text-green-600" />
                                        <span>{answeredCount} Terjawab</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <AlertCircle className="h-4 w-4 text-orange-600" />
                                        <span>{unansweredCount} Kosong</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Premium Upgrade CTA */}
                        <Card className="border-purple-200 bg-gradient-to-br from-purple-50 to-indigo-50 dark:from-purple-950/20 dark:to-indigo-950/20">
                            <CardHeader>
                                <CardTitle className="text-sm flex items-center gap-2 text-purple-800 dark:text-purple-200">
                                    <Crown className="h-4 w-4" />
                                    Upgrade ke Premium
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <p className="text-sm text-purple-700 dark:text-purple-300">
                                    Dapatkan fitur lengkap:
                                </p>
                                <ul className="text-xs space-y-1 text-purple-600 dark:text-purple-400">
                                    {guest_limitations.premium_benefits.map((benefit, index) => (
                                        <li key={index}>✓ {benefit}</li>
                                    ))}
                                </ul>
                                <Button size="sm" className="w-full bg-purple-600 hover:bg-purple-700">
                                    Upgrade Sekarang
                                </Button>
                            </CardContent>
                        </Card>

                        {/* Subtest Overview */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-sm">Daftar Subtest</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2">
                                {tryout.subtests.map((subtest, index) => (
                                    <div
                                        key={subtest.id}
                                        className={`p-3 rounded-lg text-sm ${
                                            index === currentSubtestIndex
                                                ? 'bg-blue-50 border border-blue-200 dark:bg-blue-950/20'
                                                : 'bg-gray-50 dark:bg-gray-800'
                                        }`}
                                    >
                                        <div className="font-medium">{subtest.name}</div>
                                        <div className="text-xs text-gray-600 dark:text-gray-400">
                                            {subtest.total_questions} soal • {subtest.duration_minutes} menit
                                        </div>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}

