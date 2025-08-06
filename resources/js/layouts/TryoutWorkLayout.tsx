import React, { ReactNode, useEffect, useState, useRef, useCallback } from 'react';
import { Head } from '@inertiajs/react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import {
    Clock,
    Timer,
    User,
    FileText,
    Shield,
    Crown,
    AlertTriangle,
    Send,
    Menu,
    X
} from 'lucide-react';

interface TryoutWorkLayoutProps {
    children: ReactNode;
    title: string;
    tryout: {
        id: number;
        title: string;
        type_name: string;
    };
    session: {
        id: number;
        started_at: string;
        status: string;
        remaining_time: number;
        answered_count: number;
        total_questions: number;
        progress_percentage: number;
        current_subtest_id?: number;
        current_question_id?: number;
    };
    currentQuestion?: {
        number: number;
        time_limit_minutes?: number;
        subtest_name: string;
    };
    globalTimer?: number;
    questionTimer?: number | null;
    onSubmit?: () => void;
    onEmergencyExit?: () => void;
    onTimeExpired?: (type: 'question' | 'subtest' | 'tryout') => void;
}

export default function TryoutWorkLayout({
    children,
    title,
    tryout,
    session,
    currentQuestion,
    globalTimer,
    questionTimer,
    onSubmit,
    onEmergencyExit,
    onTimeExpired
}: TryoutWorkLayoutProps) {
    // Client-side timer states
    const [localRemainingTime, setLocalRemainingTime] = useState(globalTimer !== undefined ? globalTimer : session.remaining_time);
    const [localQuestionTime, setLocalQuestionTime] = useState(questionTimer !== undefined ? questionTimer : null);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [warningShown, setWarningShown] = useState(false);
    const [lastSyncTime, setLastSyncTime] = useState(Date.now());

    // Refs for intervals
    const timerInterval = useRef<NodeJS.Timeout | null>(null);
    const syncInterval = useRef<NodeJS.Timeout | null>(null);
    const startTimeRef = useRef<number>(Date.now());

    // Local storage keys
    const sessionKey = `tryout_session_${session.id}`;
    const questionKey = `question_timer_${session.current_question_id || 'none'}`;

    // Initialize timers from localStorage or props
    useEffect(() => {
        const savedSessionData = localStorage.getItem(sessionKey);
        const savedQuestionData = localStorage.getItem(questionKey);

        if (savedSessionData) {
            try {
                const parsed = JSON.parse(savedSessionData);
                const timeElapsed = Math.floor((Date.now() - parsed.timestamp) / 1000);
                const adjustedTime = Math.max(0, parsed.remainingTime - timeElapsed);
                setLocalRemainingTime(adjustedTime);
                setLastSyncTime(parsed.timestamp);
            } catch (e) {
                console.warn('Failed to parse saved session data');
            }
        }

        if (savedQuestionData && session.current_question_id) {
            try {
                const parsed = JSON.parse(savedQuestionData);
                const timeElapsed = Math.floor((Date.now() - parsed.timestamp) / 1000);
                const adjustedTime = Math.max(0, parsed.remainingTime - timeElapsed);
                setLocalQuestionTime(adjustedTime);
            } catch (e) {
                console.warn('Failed to parse saved question data');
            }
        }

        startTimeRef.current = Date.now();
    }, [session.id, session.current_question_id]);

    // Save to localStorage
    const saveToLocalStorage = useCallback(() => {
        const timestamp = Date.now();

        // Save session timer
        localStorage.setItem(sessionKey, JSON.stringify({
            remainingTime: localRemainingTime,
            timestamp: timestamp
        }));

        // Save question timer if exists
        if (localQuestionTime !== null && session.current_question_id) {
            localStorage.setItem(questionKey, JSON.stringify({
                remainingTime: localQuestionTime,
                timestamp: timestamp
            }));
        }

        setLastSyncTime(timestamp);
    }, [localRemainingTime, localQuestionTime, session.current_question_id, sessionKey, questionKey]);

    // Sync with server (every 15 seconds)
    const syncWithServer = useCallback(async () => {
        try {
                         const response = await fetch(`/premium/tryouts/${tryout.id}/work/${session.id}/update-timers`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                    'Accept': 'application/json',
                },
                body: JSON.stringify({
                    current_remaining_time: localRemainingTime,
                    current_question_time: localQuestionTime,
                    client_timestamp: Date.now()
                })
            });

            if (response.ok) {
                const data = await response.json();

                if (data.time_expired) {
                    onTimeExpired?.(data.type);
                    return;
                }

                // Update from server if there's significant difference
                if (data.subtest_time_remaining !== undefined) {
                    const serverTime = data.subtest_time_remaining;
                    const timeDiff = Math.abs(serverTime - localRemainingTime);

                    // Only update if difference is more than 3 seconds (avoid constant adjustments)
                    if (timeDiff > 3) {
                        setLocalRemainingTime(serverTime);
                    }
                }

                if (data.question_time_remaining !== undefined && data.question_time_remaining !== null) {
                    const serverQuestionTime = data.question_time_remaining;
                    const questionDiff = Math.abs(serverQuestionTime - (localQuestionTime || 0));

                    if (questionDiff > 3) {
                        setLocalQuestionTime(serverQuestionTime);
                    }
                }

                saveToLocalStorage();
            }
        } catch (error) {
            console.warn('Failed to sync with server:', error);
        }
    }, [tryout.id, session.id, localRemainingTime, localQuestionTime, onTimeExpired, saveToLocalStorage]);

    // Start client-side timers
    useEffect(() => {
        // Update every second for UI
        timerInterval.current = setInterval(() => {
            setLocalRemainingTime(prev => {
                const newTime = Math.max(0, prev - 1);
                if (newTime === 0 && prev > 0) {
                    onTimeExpired?.('subtest');
                }
                return newTime;
            });

            if (localQuestionTime !== null) {
                setLocalQuestionTime(prev => {
                    if (prev === null) return null;
                    const newTime = Math.max(0, prev - 1);
                    if (newTime === 0 && prev > 0) {
                        onTimeExpired?.('question');
                    }
                    return newTime;
                });
            }
        }, 1000);

        // Sync with server every 15 seconds
        syncInterval.current = setInterval(syncWithServer, 15000);

        // Initial sync after 3 seconds
        const initialSyncTimeout = setTimeout(syncWithServer, 3000);

        return () => {
            if (timerInterval.current) clearInterval(timerInterval.current);
            if (syncInterval.current) clearInterval(syncInterval.current);
            clearTimeout(initialSyncTimeout);
        };
    }, [syncWithServer, localQuestionTime, onTimeExpired]);

    // Save to localStorage periodically
    useEffect(() => {
        const saveInterval = setInterval(saveToLocalStorage, 5000); // Save every 5 seconds
        return () => clearInterval(saveInterval);
    }, [saveToLocalStorage]);

    // Cleanup localStorage when component unmounts or session changes
    useEffect(() => {
        return () => {
            // Don't clear localStorage on unmount, only when session actually ends
            // localStorage.removeItem(sessionKey);
            // localStorage.removeItem(questionKey);
        };
    }, []);

    // Handle page visibility change (pause/resume timers)
    useEffect(() => {
        const handleVisibilityChange = () => {
            if (document.hidden) {
                saveToLocalStorage();
            } else {
                // Page became visible, sync with server immediately
                setTimeout(syncWithServer, 500);
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);
        return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
    }, [saveToLocalStorage, syncWithServer]);

    // Format time display
    const formatTime = (seconds: number) => {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;

        if (hours > 0) {
            return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        }
        return `${minutes}:${secs.toString().padStart(2, '0')}`;
    };

    // Get timer color based on remaining time
    const getTimerColor = (time: number, isQuestion: boolean = false) => {
        if (isQuestion) {
            if (time <= 30) return 'text-red-600';
            if (time <= 60) return 'text-orange-600';
            return 'text-orange-600';
        } else {
            if (time <= 300) return 'text-red-600'; // 5 minutes
            if (time <= 600) return 'text-orange-600'; // 10 minutes
            return 'text-blue-600';
        }
    };

    return (
        <>
            <Head title={title} />

            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
                {/* Fixed Header */}
                <header className="bg-white/95 backdrop-blur-sm shadow-lg border-b border-slate-200 sticky top-0 z-50">
                    <div className="max-w-7xl mx-auto px-4 lg:px-6">
                        {/* Top Bar */}
                        <div className="flex items-center justify-between py-3">
                            {/* Left Section - Tryout Info */}
                            <div className="flex items-center space-x-4">
                                <div className="flex items-center space-x-2">
                                    <div className="flex items-center space-x-2 bg-emerald-50 px-3 py-1.5 rounded-lg">
                                        <Crown className="w-4 h-4 text-emerald-600" />
                                        <span className="text-sm font-medium text-emerald-700">Premium</span>
                                    </div>
                                    <Separator orientation="vertical" className="h-6" />
                                    <div className="flex items-center space-x-2">
                                        <Shield className="w-4 h-4 text-slate-500" />
                                        <span className="font-medium text-slate-700">{tryout.title}</span>
                                    </div>
                                </div>

                                {currentQuestion && (
                                    <>
                                        <Separator orientation="vertical" className="h-6" />
                                        <div className="flex items-center space-x-2">
                                            <FileText className="w-4 h-4 text-slate-500" />
                                            <span className="text-sm text-slate-600">
                                                Soal {currentQuestion.number} • {currentQuestion.subtest_name}
                                            </span>
                                        </div>
                                    </>
                                )}
                            </div>

                            {/* Right Section - Timers and Actions */}
                            <div className="flex items-center space-x-6">
                                {/* Question Timer */}
                                {localQuestionTime !== null && (
                                    <div className="flex items-center space-x-2">
                                        <Timer className="w-4 h-4 text-orange-600" />
                                        <div className="text-center">
                                            <div className={`font-mono text-sm font-semibold ${getTimerColor(localQuestionTime || 0, true)}`}>
                                                {formatTime(localQuestionTime || 0)}
                                            </div>
                                            <div className="text-xs text-slate-500">soal</div>
                                        </div>
                                    </div>
                                )}

                                {/* Global Timer */}
                                <div className="flex items-center space-x-2">
                                    <Clock className="w-5 h-5 text-red-600" />
                                    <div className="text-center">
                                        <div className={`font-mono text-lg font-bold ${getTimerColor(localRemainingTime)}`}>
                                            {formatTime(localRemainingTime)}
                                        </div>
                                        <div className="text-xs text-slate-500">sisa waktu</div>
                                    </div>
                                </div>

                                {/* Emergency Actions */}
                                <div className="flex items-center space-x-2">
                                    {onSubmit && (
                                        <Button
                                            onClick={onSubmit}
                                            size="sm"
                                            className="bg-emerald-600 hover:bg-emerald-700 text-white"
                                        >
                                            <Send className="w-4 h-4 mr-2" />
                                            Selesai
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="pb-3">
                            <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center space-x-4">
                                    <span className="text-sm font-medium text-slate-700">
                                        Progress: {Math.round(session.progress_percentage)}%
                                    </span>
                                    <span className="text-sm text-slate-500">
                                        {session.answered_count}/{session.total_questions} soal
                                    </span>
                                </div>
                            </div>

                            <Progress
                                value={session.progress_percentage}
                                className="h-2 bg-slate-100"
                            />
                        </div>
                    </div>
                </header>

                {/* Main Content Area */}
                <main className="flex-1 relative">
                    <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6">
                        {children}
                    </div>
                </main>

                {/* Status Indicators */}
                <div className="fixed bottom-4 right-4 space-y-2 z-40">
                    {/* Connection Status */}
                    <div className="bg-white rounded-full p-2 shadow-lg border">
                        <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                    </div>

                    {/* Auto-save Indicator */}
                    <div className="bg-white rounded-lg px-3 py-1 shadow-lg border text-xs text-slate-600">
                        Auto-save: ON
                    </div>
                </div>
            </div>
        </>
    );
}
