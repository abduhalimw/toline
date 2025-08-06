import SubtestTransition from '@/components/SubtestTransition';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import TryoutWorkLayout from '@/layouts/TryoutWorkLayout';
import { router } from '@inertiajs/react';
import axios from 'axios';
import { AlertCircle, ChevronLeft, ChevronRight, Circle, Flag } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useIdleTimer } from 'react-idle-timer';
import Swal from 'sweetalert2';

interface Question {
    id: number;
    number: number;
    type: string;
    question_text: string;
    question_image_url?: string;
    points: number;
    time_limit_minutes?: number;
    difficulty: string;
    options: {
        id: number;
        option_text: string;
        option_value: string;
        option_label: string;
        original_label: string;
    }[];
    user_answer?: string;
    is_answered: boolean;
    is_marked: boolean;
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
    allow_back_navigation: boolean;
    show_question_numbers: boolean;
    subtests: Subtest[];
    total_questions: number;
    total_subtests: number;
}

interface SessionData {
    id: number;
    started_at: string;
    status: string;
    remaining_time: number;
    answered_count: number;
    unanswered_count: number;
    marked_count: number;
    progress_percentage: number;
    current_subtest_id?: number;
    current_question_id?: number;
}

interface Props {
    tryout: TryoutData;
    session: SessionData;
    premium_features: {
        auto_save: boolean;
        navigation_freedom: boolean;
        question_marking: boolean;
        time_tracking: boolean;
        question_review: boolean;
        subtest_navigation: boolean;
    };
}

export default function TryoutWork({ tryout, session, premium_features }: Props) {
    const [currentSubtestIndex, setCurrentSubtestIndex] = useState(0);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [selectedAnswer, setSelectedAnswer] = useState<string>('');
    const [isLoading, setIsLoading] = useState(false);
    const [showSubtestTransition, setShowSubtestTransition] = useState(false);
    const [answers, setAnswers] = useState<Record<number, string>>({});
    const [selectedOptions, setSelectedOptions] = useState<Record<number, number[]>>({});
    const [essayAnswers, setEssayAnswers] = useState<Record<number, string>>({});
    const [markedQuestions, setMarkedQuestions] = useState<Set<number>>(new Set());
    const [questionStartTime, setQuestionStartTime] = useState<number>(Date.now());
    const questionTimeRef = useRef<NodeJS.Timeout | null>(null);
    const autosaveTimeRef = useRef<NodeJS.Timeout | null>(null);

    // Add comprehensive safety checks for tryout data
    const safeSubtests = Array.isArray(tryout?.subtests) ? tryout.subtests : [];
    const currentSubtest = safeSubtests[currentSubtestIndex];
    const safeQuestions = Array.isArray(currentSubtest?.questions) ? currentSubtest.questions : [];
    const currentQuestion = safeQuestions[currentQuestionIndex];
    const totalQuestions =
        tryout?.total_questions || safeSubtests.reduce((sum, subtest) => sum + (Array.isArray(subtest?.questions) ? subtest.questions.length : 0), 0);

    const currentQuestionNumber =
        safeSubtests.slice(0, currentSubtestIndex).reduce((sum, subtest) => {
            const subtestQuestions = Array.isArray(subtest?.questions) ? subtest.questions : [];
            return sum + (subtest?.total_questions || subtestQuestions.length || 0);
        }, 0) +
        currentQuestionIndex +
        1;

    // Initialize answers and marked questions from existing data
    useEffect(() => {
        const initialAnswers: Record<number, string> = {};
        const initialSelectedOptions: Record<number, number[]> = {};
        const initialEssayAnswers: Record<number, string> = {};
        const initialMarked = new Set<number>();

        safeSubtests.forEach((subtest) => {
            const questions = Array.isArray(subtest?.questions) ? subtest.questions : [];
            questions.forEach((question) => {
                if (question?.user_answer) {
                    initialAnswers[question.id] = question.user_answer;

                    // For checkbox questions, parse selected options
                    if (question.type === 'checkbox' && question.user_answer) {
                        // user_answer contains comma-separated original labels from backend
                        const selectedOriginalLabels = question.user_answer.split(', ').map(label => label.trim());

                        // Find option IDs based on original labels
                        const selectedIds = question.options
                            .filter(opt => selectedOriginalLabels.includes(opt.original_label))
                            .map(opt => opt.id);

                        initialSelectedOptions[question.id] = selectedIds;

                        // Update display answer for UI (convert original labels to display labels)
                        const displayLabels = selectedIds
                            .map(id => {
                                const option = question.options.find(opt => opt.id === id);
                                return option?.option_label || '';
                            })
                            .filter(label => label)
                            .sort()
                            .join(', ');

                        if (displayLabels) {
                            initialAnswers[question.id] = displayLabels;
                        }
                    }

                    // For essay questions
                    if (question.type === 'essay') {
                        initialEssayAnswers[question.id] = question.user_answer;
                    }
                }
                if (question?.is_marked) {
                    initialMarked.add(question.id);
                }
            });
        });

        setAnswers(initialAnswers);
        setSelectedOptions(initialSelectedOptions);
        setEssayAnswers(initialEssayAnswers);
        setMarkedQuestions(initialMarked);

        // Update selectedAnswer for current question
        if (currentQuestion) {
            setSelectedAnswer(initialAnswers[currentQuestion.id] || '');
        }
    }, [tryout, currentQuestion?.id]);

    // Update selected answer when question changes
    useEffect(() => {
        if (currentQuestion) {
            setSelectedAnswer(answers[currentQuestion.id] || '');
            setQuestionStartTime(Date.now());
        }
    }, [currentQuestion, answers, selectedOptions, essayAnswers]);

    // Handle time expiration
    const handleTimeExpired = useCallback((type: 'question' | 'subtest' | 'tryout') => {
        if (type === 'question') {
            // Auto-advance to next question when time expires
            handleNextQuestion();
        } else if (type === 'subtest') {
            // Auto-advance to next subtest when time expires
            if (isLastQuestionOfTryout()) {
                handleSubmitTryout();
            } else {
                handleSaveAndNextSubtest();
            }
        } else if (type === 'tryout') {
            // Submit tryout when time expires
            handleSubmitTryout();
        }
    }, []);

    // Timer management functions
    const startQuestionTimer = useCallback(async (questionId: number) => {
        try {
            // Backend will handle starting the question timer
            // Frontend just needs to track when it started
            setQuestionStartTime(Date.now());
        } catch (error) {
            console.error('Failed to start question timer:', error);
        }
    }, []);

    // Smart save function that preserves existing selected_options for non-essay questions
    const saveAnswer = useCallback(
        async (answer: string, isMarked: boolean = false) => {
        if (!currentQuestion) return;

        const timeSpent = Math.floor((Date.now() - questionStartTime) / 1000);

        try {
            // For multiple choice and checkbox, preserve existing selected_options
            const requestData: any = {
                question_id: currentQuestion.id,
                answer: answer,
                is_marked: isMarked,
                time_spent: timeSpent,
            };

            // Only include selected_options for essay type or when we know it should be empty
            if (currentQuestion.type === 'essay') {
                requestData.selected_options = null;
            }
            // For multiple choice/checkbox, don't include selected_options to preserve existing data

                const response = await axios.post(
                    route('premium.tryouts.save-answer', {
                tryout: tryout.id,
                        session: session.id,
                    }),
                    requestData,
                );

                if (response.data.success) {
                    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: answer }));

                    if (premium_features.auto_save) {
                        Swal.fire({
                            toast: true,
                            position: 'top-end',
                            icon: 'success',
                            title: 'Jawaban tersimpan',
                            showConfirmButton: false,
                            timer: 1500,
                        });
                    }
                }
            } catch (error) {
                console.error('Failed to save answer:', error);
                Swal.fire({
                    icon: 'error',
                    title: 'Gagal menyimpan jawaban',
                    text: 'Terjadi kesalahan saat menyimpan jawaban',
                });
            }
        },
        [currentQuestion, questionStartTime, tryout.id, session.id, premium_features.auto_save],
    );

    // Enhanced save function with option selection
    const saveAnswerWithOption = useCallback(
        async (answer: string, optionId: number, isMarked: boolean = false) => {
        if (!currentQuestion) return;

        const timeSpent = Math.floor((Date.now() - questionStartTime) / 1000);

        try {
                const response = await axios.post(
                    route('premium.tryouts.save-answer', {
                tryout: tryout.id,
                        session: session.id,
                    }),
                    {
                question_id: currentQuestion.id,
                answer: answer,
                        selected_options: [optionId], // Store the selected option ID
                is_marked: isMarked,
                        time_spent: timeSpent,
                    },
                );

            if (response.data.success) {
                    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: answer }));

                if (premium_features.auto_save) {
                    Swal.fire({
                        toast: true,
                        position: 'top-end',
                        icon: 'success',
                        title: 'Jawaban tersimpan',
                        showConfirmButton: false,
                            timer: 1500,
                    });
                }
            }
        } catch (error) {
            console.error('Failed to save answer:', error);
            Swal.fire({
                icon: 'error',
                title: 'Gagal menyimpan jawaban',
                    text: 'Terjadi kesalahan saat menyimpan jawaban',
                });
            }
        },
        [currentQuestion, questionStartTime, tryout.id, session.id, premium_features.auto_save],
    );

    // Save function for multiple options (checkbox)
    const saveAnswerWithMultipleOptions = useCallback(
        async (answer: string, optionIds: number[], isMarked: boolean = false) => {
            if (!currentQuestion) return;

            const timeSpent = Math.floor((Date.now() - questionStartTime) / 1000);

            try {
                const response = await axios.post(
                    route('premium.tryouts.save-answer', {
                        tryout: tryout.id,
                        session: session.id,
                    }),
                    {
                        question_id: currentQuestion.id,
                        answer: answer,
                        selected_options: optionIds,
                        is_marked: isMarked,
                        time_spent: timeSpent,
                    },
                );

            if (response.data.success) {
                    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: answer }));

                if (premium_features.auto_save) {
                    Swal.fire({
                        toast: true,
                        position: 'top-end',
                        icon: 'success',
                        title: 'Jawaban tersimpan',
                        showConfirmButton: false,
                            timer: 1500,
                    });
                }
            }
        } catch (error) {
            console.error('Failed to save answer:', error);
            Swal.fire({
                icon: 'error',
                title: 'Gagal menyimpan jawaban',
                    text: 'Terjadi kesalahan saat menyimpan jawaban',
                });
            }
        },
        [currentQuestion, questionStartTime, tryout.id, session.id, premium_features.auto_save],
    );

    // Handle answer selection for multiple choice
    const handleAnswerSelect = (optionLabel: string, optionId: number, originalLabel: string) => {
        // Use display label for UI
        setAnswers((prev) => ({
            ...prev,
            [currentQuestion.id]: optionLabel
        }));

        setSelectedAnswer(optionLabel);

        // Auto-save with debounce - send display label for UI but option ID for validation
        if (autosaveTimeRef.current) {
            clearTimeout(autosaveTimeRef.current);
        }

        autosaveTimeRef.current = setTimeout(() => {
            saveAnswerWithOption(optionLabel, optionId); // Send display label and option ID
        }, 800);
    };

        // Handle checkbox selection (multiple answers)
    const handleCheckboxSelect = (optionId: number, optionLabel: string, originalLabel: string) => {
        const currentSelected = selectedOptions[currentQuestion.id] || [];
        let newSelected: number[];

        if (currentSelected.includes(optionId)) {
            // Remove if already selected
            newSelected = currentSelected.filter(id => id !== optionId);
        } else {
            // Add if not selected
            newSelected = [...currentSelected, optionId];
        }

        setSelectedOptions((prev) => ({
            ...prev,
            [currentQuestion.id]: newSelected
        }));

        // Build display labels by mapping selected option IDs to their display labels
        const selectedDisplayLabels = newSelected
            .map(id => {
                const option = currentQuestion.options.find(opt => opt.id === id);
                return option?.option_label || '';
            })
            .filter(label => label) // Remove empty labels
            .sort() // Sort alphabetically (A, B, C, D)
            .join(', ');

        // Build original labels for backend validation
        const selectedOriginalLabels = newSelected
            .map(id => {
                const option = currentQuestion.options.find(opt => opt.id === id);
                return option?.original_label || '';
            })
            .filter(label => label)
            .sort()
            .join(', ');

        // Update UI state with display labels
        setAnswers((prev) => ({
            ...prev,
            [currentQuestion.id]: selectedDisplayLabels
        }));

        // Auto-save with debounce using display labels for answer text
        if (autosaveTimeRef.current) {
            clearTimeout(autosaveTimeRef.current);
        }

        autosaveTimeRef.current = setTimeout(() => {
            saveAnswerWithMultipleOptions(selectedDisplayLabels, newSelected);
        }, 800);
    };

    // Handle essay answer
    const handleEssayChange = (value: string) => {
        setEssayAnswers((prev) => ({
            ...prev,
            [currentQuestion.id]: value
        }));

        setAnswers((prev) => ({
            ...prev,
            [currentQuestion.id]: value
        }));

        // Auto-save with debounce
        if (autosaveTimeRef.current) {
            clearTimeout(autosaveTimeRef.current);
        }

        autosaveTimeRef.current = setTimeout(() => {
            saveAnswer(value);
        }, 1500); // Longer debounce for essay
    };

    // Mark question for review
    const handleMarkQuestion = async () => {
        if (!currentQuestion) return;

        const isCurrentlyMarked = markedQuestions.has(currentQuestion.id);
        const newMarkedState = !isCurrentlyMarked;

        try {
            const response = await axios.post(
                route('premium.tryouts.mark-question', {
                tryout: tryout.id,
                    session: session.id,
                }),
                {
                question_id: currentQuestion.id,
                    is_marked: newMarkedState,
                },
            );

            if (response.data.success) {
                setMarkedQuestions((prev) => {
                    const newSet = new Set(prev);
                    if (newMarkedState) {
                        newSet.add(currentQuestion.id);
                    } else {
                        newSet.delete(currentQuestion.id);
                    }
                    return newSet;
                });

                Swal.fire({
                    toast: true,
                    position: 'top-end',
                    icon: 'success',
                    title: newMarkedState ? 'Soal ditandai untuk review' : 'Tanda review dihapus',
                    showConfirmButton: false,
                    timer: 1500,
                });
            }
        } catch (error) {
            console.error('Failed to mark question:', error);
        }
    };

    // Check if current question is answered or marked
    const isCurrentQuestionAnsweredOrMarked = () => {
        if (!currentQuestion) return false;
        const hasAnswer = answers[currentQuestion.id] && answers[currentQuestion.id] !== '';
        const isMarked = markedQuestions.has(currentQuestion.id);
        return hasAnswer || isMarked;
    };

    // Check if this is the last question of current subtest
    const isLastQuestionOfSubtest = () => {
        return currentQuestionIndex === safeQuestions.length - 1;
    };

    // Check if this is the last question of entire tryout
    const isLastQuestionOfTryout = () => {
        return currentSubtestIndex === safeSubtests.length - 1 && currentQuestionIndex === safeQuestions.length - 1;
    };

    // Navigation functions with improved safety checks
    const handlePreviousQuestion = () => {
        if (currentQuestionIndex > 0) {
            setCurrentQuestionIndex((prev) => prev - 1);
        } else if (currentSubtestIndex > 0) {
            setCurrentSubtestIndex((prev) => prev - 1);
            const prevSubtest = safeSubtests[currentSubtestIndex - 1];
            const prevSubtestQuestions = Array.isArray(prevSubtest?.questions) ? prevSubtest.questions : [];
            setCurrentQuestionIndex(Math.max(0, prevSubtestQuestions.length - 1));
        }
    };

    const handleNextQuestion = () => {
        // Check if current question is answered or marked
        if (!isCurrentQuestionAnsweredOrMarked()) {
            Swal.fire({
                icon: 'warning',
                title: 'Jawaban Diperlukan',
                text: 'Silakan jawab soal ini atau tandai untuk review sebelum melanjutkan.',
                confirmButtonColor: '#059669',
                confirmButtonText: 'OK',
            });
            return;
        }

        // Save current answer before moving
        if (selectedAnswer && currentQuestion) {
            saveAnswer(selectedAnswer, false);
        }

        if (currentQuestionIndex < safeQuestions.length - 1) {
            setCurrentQuestionIndex((prev) => prev + 1);
        } else if (currentSubtestIndex < safeSubtests.length - 1) {
            // Moving to next subtest - show transition
            setShowSubtestTransition(true);
        } else {
            // Last question, prompt to submit
            handleSubmitPrompt();
        }
    };

    const handleSaveAndNextSubtest = async () => {
        // Show confirmation dialog
        const result = await Swal.fire({
            title: 'Lanjut ke Subtest Berikutnya?',
            text: 'Anda telah menyelesaikan subtest ini. Lanjut ke subtest berikutnya?',
            icon: 'info',
            showCancelButton: true,
            confirmButtonColor: '#2563eb',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Ya, Lanjut Subtest',
            cancelButtonText: 'Batal',
        });

        if (result.isConfirmed) {
            // Save current answer if exists
            if (selectedAnswer && currentQuestion) {
                await saveAnswer(selectedAnswer, false);
            }

            // Show transition to next subtest
            setShowSubtestTransition(true);
        }
    };

    const handleSaveAndFinish = async () => {
        // Show confirmation dialog first
        const result = await Swal.fire({
            title: 'Selesaikan Tryout?',
            text: 'Apakah Anda yakin ingin menyelesaikan tryout ini? Pastikan semua jawaban sudah tersimpan.',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#dc2626',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Ya, Selesaikan Tryout',
            cancelButtonText: 'Batal',
        });

        if (result.isConfirmed) {
            // Save current answer if exists
            if (selectedAnswer && currentQuestion) {
                await saveAnswer(selectedAnswer, false);
            }

            // Submit tryout
            handleSubmitTryout();
        }
    };

    const handleSubtestTransition = () => {
        setCurrentSubtestIndex((prev) => prev + 1);
        setCurrentQuestionIndex(0);
        setShowSubtestTransition(false);
    };

    const handleQuestionJump = (questionIndex: number) => {
        // Only allow jumping within current subtest and only to answered/marked questions or previous questions
        if (questionIndex < currentQuestionIndex) {
            // Allow jumping to previous questions
        setCurrentQuestionIndex(questionIndex);
        } else if (questionIndex === currentQuestionIndex + 1) {
            // Allow jumping to next question only if current is answered/marked
            if (isCurrentQuestionAnsweredOrMarked()) {
                setCurrentQuestionIndex(questionIndex);
            } else {
                Swal.fire({
                    icon: 'warning',
                    title: 'Jawaban Diperlukan',
                    text: 'Silakan jawab soal ini atau tandai untuk review sebelum melanjutkan.',
                    confirmButtonColor: '#059669',
                    confirmButtonText: 'OK',
                });
            }
        } else {
            // Don't allow jumping ahead more than 1 question
            Swal.fire({
                icon: 'info',
                title: 'Navigasi Terbatas',
                text: 'Anda harus mengerjakan soal secara berurutan.',
                confirmButtonColor: '#059669',
                confirmButtonText: 'OK',
            });
        }
    };

    const handleSubmitPrompt = () => {
        Swal.fire({
            title: 'Selesaikan Tryout?',
            text: 'Apakah Anda yakin ingin menyelesaikan tryout ini?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#059669',
            cancelButtonColor: '#dc2626',
            confirmButtonText: 'Ya, Selesaikan',
            cancelButtonText: 'Batal',
        }).then((result) => {
            if (result.isConfirmed) {
                handleSubmitTryout();
            }
        });
    };

    const handleSubmitTryout = async () => {
        setIsLoading(true);

        try {
            const response = await axios.post(
                route('premium.tryouts.submit', {
                tryout: tryout.id,
                    session: session.id,
                }),
            );

            if (response.data.success) {
                Swal.fire({
                    icon: 'success',
                    title: 'Tryout Selesai!',
                    text: response.data.message,
                    showConfirmButton: false,
                    timer: 2000,
                }).then(() => {
                    router.visit(response.data.redirect_url);
                });
            }
        } catch (error) {
            console.error('Failed to submit tryout:', error);
            setIsLoading(false);
            Swal.fire({
                icon: 'error',
                title: 'Gagal menyelesaikan tryout',
                text: 'Terjadi kesalahan saat menyelesaikan tryout',
            });
        }
    };

    // Get question status for navigation
    const getQuestionStatus = (question: Question) => {
        const hasAnswer = answers[question.id] && answers[question.id] !== '';
        const isMarked = markedQuestions.has(question.id);

        if (hasAnswer) return 'answered';
        if (isMarked) return 'marked';
        return 'unanswered';
    };



    // Idle timer for auto-save and activity tracking
    useIdleTimer({
        timeout: 5 * 60 * 1000, // 5 minutes
        onIdle: () => {
            Swal.fire({
                title: 'Tidak ada aktivitas',
                text: 'Anda sudah tidak aktif selama 5 menit. Tryout akan disimpan otomatis.',
                icon: 'warning',
                timer: 3000,
                showConfirmButton: false,
            });
        },
    });

    // Early return if no data - moved after all hooks
    if (!tryout || !safeSubtests.length || !currentSubtest || !safeQuestions.length) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <div className="text-center">
                    <AlertCircle className="mx-auto mb-4 h-12 w-12 text-red-500" />
                    <h3 className="text-lg font-semibold text-gray-900">Data Tryout Tidak Ditemukan</h3>
                    <p className="mt-2 text-gray-600">Silakan kembali dan coba lagi.</p>
                    <Button onClick={() => router.visit(route('premium.tryouts.index'))} className="mt-4">
                        Kembali ke Daftar Tryout
                    </Button>
                </div>
            </div>
        );
    }

    if (showSubtestTransition) {
        const nextSubtest = safeSubtests[currentSubtestIndex + 1];
        const currentSubtestProgress = {
            answered: safeQuestions.filter((q) => answers[q.id]).length,
            total: safeQuestions.length,
            percentage: safeQuestions.length > 0 ? (safeQuestions.filter((q) => answers[q.id]).length / safeQuestions.length) * 100 : 0,
        };

        return (
            <SubtestTransition
                currentSubtest={currentSubtest}
                nextSubtest={nextSubtest || null}
                currentProgress={currentSubtestProgress}
                onContinue={handleSubtestTransition}
                onPause={() => {
                    setShowSubtestTransition(false);
                }}
            />
        );
    }

    return (
        <TryoutWorkLayout
            title={`${tryout.title} - Pengerjaan`}
            tryout={{
                id: tryout.id,
                title: tryout.title,
                type_name: 'Premium Tryout',
            }}
            session={{
                id: session.id,
                started_at: session.started_at,
                status: session.status,
                remaining_time: session.remaining_time,
                answered_count: session.answered_count,
                total_questions: totalQuestions,
                progress_percentage: totalQuestions > 0 ? (currentQuestionNumber / totalQuestions) * 100 : 0,
                current_subtest_id: session.current_subtest_id,
                current_question_id: session.current_question_id,
            }}
            currentQuestion={{
                number: currentQuestionNumber,
                time_limit_minutes: currentQuestion?.time_limit_minutes,
                subtest_name: currentSubtest?.name || 'Unknown Subtest',
            }}
            globalTimer={session.remaining_time}
            questionTimer={currentQuestion?.time_limit_minutes ? currentQuestion.time_limit_minutes * 60 : null}
            onSubmit={handleSubmitPrompt}
            onTimeExpired={handleTimeExpired}
        >
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
                {/* Question Navigation Panel */}
                <div className="lg:col-span-1">
                    <Card className="sticky top-24">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-medium text-slate-700">Navigasi Soal</CardTitle>
                            <CardDescription className="mt-1 text-xs text-slate-500">{safeQuestions.length} soal</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-3">
                                    <div className="grid grid-cols-5 gap-2">
                                        {safeQuestions.map((question, index) => {
                                            const status = getQuestionStatus(question);
                                            const isActive = index === currentQuestionIndex;
                                        const isAccessible = index <= currentQuestionIndex ||
                                            (index === currentQuestionIndex + 1 && isCurrentQuestionAnsweredOrMarked()) ||
                                            status === 'answered' || status === 'marked';

                                            return (
                                                <button
                                                key={`nav-${question.id}-${status}`} // Force re-render when status changes
                                                onClick={() => handleQuestionJump(index)}
                                                disabled={!isAccessible}
                                                className={`relative h-8 w-8 rounded text-xs font-medium transition-all ${
                                                    !isAccessible
                                                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                                        : isActive
                                                            ? 'bg-emerald-600 text-white ring-2 ring-emerald-300'
                                                            : status === 'answered'
                                                            ? 'bg-green-100 text-green-700 hover:bg-green-200'
                                                            : status === 'marked'
                                                            ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
                                                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                                    }`}
                                                >
                                                    {index + 1}
                                                {status === 'marked' && <Flag className="absolute -top-1 -right-1 h-2 w-2" />}
                                                </button>
                                            );
                                        })}
                                    </div>
                                            </div>

                            {/* Legend */}
                            <div className="space-y-2 text-xs">
                                <h5 className="font-medium text-slate-600">Keterangan:</h5>
                                <div className="space-y-1">
                                    <div className="flex items-center space-x-2">
                                        <div className="h-3 w-3 rounded bg-green-100"></div>
                                        <span>Terjawab</span>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <div className="h-3 w-3 rounded bg-yellow-100"></div>
                                        <span>Ditandai</span>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <div className="h-3 w-3 rounded bg-slate-100"></div>
                                        <span>Belum dijawab</span>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Main Question Area */}
                <div className="lg:col-span-3">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div className="space-y-1">
                                <CardTitle className="text-lg">Soal {currentQuestionNumber}</CardTitle>
                                <div className="flex items-center space-x-4 text-sm text-slate-500">
                                    <span>Subtest: {currentSubtest?.name || 'Unknown'}</span>
                                    <Badge variant="outline" className="text-xs">
                                        {currentQuestion?.points || 0} poin
                                    </Badge>
                                    {currentQuestion?.difficulty && (
                                        <Badge
                                            variant="outline"
                                            className={`text-xs ${
                                                currentQuestion.difficulty === 'easy'
                                                    ? 'border-green-600 text-green-600'
                                                    : currentQuestion.difficulty === 'medium'
                                                      ? 'border-yellow-600 text-yellow-600'
                                                      : 'border-red-600 text-red-600'
                                            }`}
                                        >
                                            {currentQuestion.difficulty}
                                        </Badge>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-center space-x-2">
                                <Button
                                    onClick={handleMarkQuestion}
                                    variant="outline"
                                    size="sm"
                                    className={
                                        markedQuestions.has(currentQuestion?.id || 0)
                                            ? 'border-yellow-600 bg-yellow-50 text-yellow-600'
                                        : 'text-slate-600'
                                    }
                                >
                                    <Flag className="mr-2 h-4 w-4" />
                                    {markedQuestions.has(currentQuestion?.id || 0) ? 'Batal Tandai' : 'Tandai'}
                                </Button>
                            </div>
                        </CardHeader>

                        <CardContent className="space-y-6">
                            {/* Question Content */}
                            <div className="space-y-4">
                                {currentQuestion?.question_image_url && (
                                    <div className="flex justify-center">
                                        <img
                                            src={currentQuestion.question_image_url}
                                            alt="Question"
                                            className="h-auto max-w-full rounded-lg shadow-sm"
                                        />
                                    </div>
                                )}

                                <div
                                    className="prose max-w-none text-slate-700"
                                    dangerouslySetInnerHTML={{ __html: currentQuestion?.question_text || '' }}
                                />
                            </div>

                            {/* Answer Options */}
                            {currentQuestion?.type === 'multiple_choice' && (
                                <div className="space-y-3">
                                    {(currentQuestion?.options || []).map((option) => {
                                        // Use display option_label for UI, original_label for backend
                                        const optionKey = option.option_label;
                                        const isSelected = answers[currentQuestion.id] === optionKey;



                                        return (
                                            <Button
                                                key={`option-${option.id}-${currentQuestion.id}`}
                                                onClick={() => handleAnswerSelect(optionKey, option.id, option.original_label)}
                                                variant="outline"
                                                style={{
                                                    borderColor: isSelected ? '#10B981' : '#E2E8F0',
                                                    backgroundColor: isSelected ? '#ECFDF5' : '#FFFFFF',
                                                    color: isSelected ? '#047857' : '#374151',
                                                }}
                                                className={`h-auto w-full justify-start border-2 p-4 text-left transition-all duration-200 ${
                                                    isSelected
                                                        ? 'border-green-500 bg-green-50 text-green-700 shadow-md hover:bg-green-100'
                                                        : 'border-gray-200 bg-white text-gray-700 hover:border-green-300 hover:bg-gray-50'
                                                }`}
                                            >
                                                <div className="flex w-full items-start space-x-3">
                                                    {/* Simple visual indicator */}
                                                    <div className="mt-0.5 text-lg">
                                                        {isSelected ? '✅' : '⚪'}
                                                    </div>

                                            <div className="flex-1">
                                                        <span
                                                            className={`min-w-6 font-semibold mr-2 ${isSelected ? 'text-green-700' : 'text-gray-700'}`}
                                                        >
                                                        {option.option_label}.
                                                    </span>
                                                        <span
                                                            className={`leading-relaxed ${isSelected ? 'text-green-700' : 'text-gray-700'}`}
                                                            dangerouslySetInnerHTML={{ __html: option.option_text }}
                                                        />
                                                    </div>
                                                </div>
                                            </Button>
                                        );
                                    })}
                                </div>
                            )}

                            {/* Checkbox Options (Multiple Selection) */}
                            {currentQuestion?.type === 'checkbox' && (
                                <div className="space-y-3">
                                    <div className="mb-4 text-sm text-slate-600">
                                        <strong>Petunjuk:</strong> Pilih satu atau lebih jawaban yang benar
                                    </div>

                                    {(currentQuestion?.options || []).map((option) => {
                                        const currentSelected = selectedOptions[currentQuestion.id] || [];
                                        const isSelected = currentSelected.includes(option.id);

                                        return (
                                            <div
                                                key={`checkbox-${option.id}-${currentQuestion.id}`}
                                                className={`flex items-start space-x-3 p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
                                                    isSelected
                                                        ? 'border-green-500 bg-green-50'
                                                        : 'border-gray-200 bg-white hover:border-green-300 hover:bg-gray-50'
                                                }`}
                                                onClick={() => handleCheckboxSelect(option.id, option.option_label, option.original_label)}
                                            >
                                                <Checkbox
                                                    checked={isSelected}
                                                    onChange={() => handleCheckboxSelect(option.id, option.option_label, option.original_label)}
                                                    className="mt-0.5"
                                                />

                                                <div className="flex-1">
                                                    <span
                                                        className={`font-semibold mr-2 ${isSelected ? 'text-green-700' : 'text-gray-700'}`}
                                                    >
                                                        {option.option_label}.
                                                    </span>
                                                    <span
                                                        className={`leading-relaxed ${isSelected ? 'text-green-700' : 'text-gray-700'}`}
                                                        dangerouslySetInnerHTML={{ __html: option.option_text }}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}

                                    {/* Selected summary */}
                                    {selectedOptions[currentQuestion.id]?.length > 0 && (
                                        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                                            <div className="text-sm text-blue-700">
                                                <strong>Jawaban terpilih:</strong> {answers[currentQuestion.id]}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Essay Answer */}
                            {currentQuestion?.type === 'essay' && (
                                <div className="space-y-3">
                                    <div className="mb-4 text-sm text-slate-600">
                                        <strong>Petunjuk:</strong> Tuliskan jawaban Anda dengan lengkap dan jelas
                                    </div>

                                    <Textarea
                                        value={essayAnswers[currentQuestion.id] || ''}
                                        onChange={(e) => handleEssayChange(e.target.value)}
                                        placeholder="Tuliskan jawaban Anda di sini..."
                                        className="min-h-[200px] w-full resize-none border-2 border-gray-200 p-4 text-gray-700 focus:border-green-500 focus:ring-green-500"
                                        maxLength={5000}
                                    />

                                    <div className="flex justify-between text-xs text-slate-500">
                                        <span>Karakter: {(essayAnswers[currentQuestion.id] || '').length}/5000</span>
                                        <span>Gunakan bahasa yang baik dan benar</span>
                                    </div>
                                </div>
                            )}

                            {/* Navigation */}
                            <div className="flex items-center justify-between border-t pt-6">
                                <Button
                                    onClick={handlePreviousQuestion}
                                    variant="outline"
                                    disabled={currentSubtestIndex === 0 && currentQuestionIndex === 0}
                                    className="flex items-center space-x-2"
                                >
                                    <ChevronLeft className="h-4 w-4" />
                                    <span>Sebelumnya</span>
                                </Button>

                                <div className="flex items-center space-x-2 text-sm text-slate-500">
                                    <Circle className="h-4 w-4" />
                                    <span>
                                        Soal {currentQuestionIndex + 1} dari {safeQuestions.length}
                                    </span>
                                </div>

                                {/* Dynamic next button based on position */}
                                {isLastQuestionOfTryout() ? (
                                <Button
                                        onClick={handleSaveAndFinish}
                                    disabled={isLoading}
                                        className="flex items-center space-x-2 bg-red-600 hover:bg-red-700 text-white font-medium"
                                    >
                                        <span>Simpan dan Akhiri Kuis</span>
                                        <Flag className="h-4 w-4" />
                                    </Button>
                                ) : isLastQuestionOfSubtest() ? (
                                    <Button
                                        onClick={handleSaveAndNextSubtest}
                                        disabled={isLoading || !isCurrentQuestionAnsweredOrMarked()}
                                        className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white font-medium"
                                    >
                                        <span>Simpan dan Lanjut Subtest</span>
                                        <ChevronRight className="h-4 w-4" />
                                    </Button>
                                ) : (
                                <Button
                                    onClick={handleNextQuestion}
                                        disabled={isLoading || !isCurrentQuestionAnsweredOrMarked()}
                                    className="flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium"
                                >
                                    <span>Selanjutnya</span>
                                        <ChevronRight className="h-4 w-4" />
                                </Button>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </TryoutWorkLayout>
    );
}
