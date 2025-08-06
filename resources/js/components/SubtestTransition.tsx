import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
    BookOpen,
    Clock,
    FileText,
    ArrowRight,
    CheckCircle,
    Target,
    AlertTriangle,
    Info,
    Trophy
} from 'lucide-react';
import { Progress } from '@/components/ui/progress';

interface Subtest {
    id: number;
    name: string;
    description?: string;
    instructions?: string;
    duration_minutes: number;
    total_questions: number;
}

interface SubtestProgress {
    answered: number;
    total: number;
    percentage: number;
}

interface SubtestTransitionProps {
    currentSubtest: Subtest;
    nextSubtest: Subtest | null;
    currentProgress: SubtestProgress;
    onContinue: () => void;
    onPause: () => void;
}

export default function SubtestTransition({
    currentSubtest,
    nextSubtest,
    currentProgress,
    onContinue,
    onPause
}: SubtestTransitionProps) {
    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
            <div className="max-w-2xl w-full space-y-6">
                {/* Progress Summary Card */}
                <Card className="border-green-200 bg-green-50 dark:bg-green-950/20">
                    <CardHeader className="text-center">
                        <div className="mx-auto w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mb-4">
                            <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400" />
                        </div>
                        <CardTitle className="text-2xl text-green-800 dark:text-green-200">
                            Subtest Selesai!
                        </CardTitle>
                        <p className="text-green-700 dark:text-green-300">
                            Anda telah menyelesaikan subtest "{currentSubtest.name}"
                        </p>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {/* Progress Stats */}
                        <div className="grid grid-cols-3 gap-4 text-center">
                            <div className="space-y-2">
                                <div className="text-2xl font-bold text-green-700 dark:text-green-300">
                                    {currentProgress.answered}
                                </div>
                                <div className="text-sm text-green-600 dark:text-green-400">
                                    Soal Terjawab
                                </div>
                            </div>
                            <div className="space-y-2">
                                <div className="text-2xl font-bold text-green-700 dark:text-green-300">
                                    {currentProgress.total}
                                </div>
                                <div className="text-sm text-green-600 dark:text-green-400">
                                    Total Soal
                                </div>
                            </div>
                            <div className="space-y-2">
                                <div className="text-2xl font-bold text-green-700 dark:text-green-300">
                                    {Math.round(currentProgress.percentage)}%
                                </div>
                                <div className="text-sm text-green-600 dark:text-green-400">
                                    Persentase
                                </div>
                            </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="space-y-2">
                            <div className="flex justify-between text-sm text-green-700 dark:text-green-300">
                                <span>Progress Subtest</span>
                                <span>{currentProgress.answered}/{currentProgress.total}</span>
                            </div>
                            <Progress
                                value={currentProgress.percentage}
                                className="h-3 bg-green-200 dark:bg-green-900/50"
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* Next Subtest Info */}
                {nextSubtest ? (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-xl">
                                <Trophy className="h-6 w-6 text-blue-600" />
                                Subtest Selanjutnya
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-3">
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                                        {nextSubtest.name}
                                    </h3>
                                    {nextSubtest.description && (
                                        <p className="text-gray-600 dark:text-gray-400 mt-1">
                                            {nextSubtest.description}
                                        </p>
                                    )}
                                </div>

                                {/* Subtest Details */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                                        <FileText className="h-4 w-4" />
                                        <span>{nextSubtest.total_questions} soal</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                                        <Clock className="h-4 w-4" />
                                        <span>{nextSubtest.duration_minutes} menit</span>
                                    </div>
                                </div>

                                {/* Instructions */}
                                {nextSubtest.instructions && (
                                    <div className="p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
                                        <h4 className="font-medium text-blue-900 dark:text-blue-200 mb-2">
                                            Petunjuk:
                                        </h4>
                                        <div
                                            className="text-sm text-blue-800 dark:text-blue-300"
                                            dangerouslySetInnerHTML={{ __html: nextSubtest.instructions }}
                                        />
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <Card className="border-yellow-200 bg-yellow-50 dark:bg-yellow-950/20">
                        <CardHeader className="text-center">
                            <div className="mx-auto w-16 h-16 bg-yellow-100 dark:bg-yellow-900/30 rounded-full flex items-center justify-center mb-4">
                                <Trophy className="h-8 w-8 text-yellow-600 dark:text-yellow-400" />
                            </div>
                            <CardTitle className="text-2xl text-yellow-800 dark:text-yellow-200">
                                Semua Subtest Selesai!
                            </CardTitle>
                            <p className="text-yellow-700 dark:text-yellow-300">
                                Anda telah menyelesaikan semua subtest dalam tryout ini
                            </p>
                        </CardHeader>
                    </Card>
                )}

                {/* Action Buttons */}
                <div className="flex justify-center gap-4">
                    <Button
                        onClick={onPause}
                        variant="outline"
                        className="px-6"
                    >
                        Istirahat Sebentar
                    </Button>

                    {nextSubtest ? (
                        <Button
                            onClick={onContinue}
                            className="px-6 bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2"
                        >
                            Lanjut ke {nextSubtest.name}
                            <ArrowRight className="h-4 w-4" />
                        </Button>
                    ) : (
                        <Button
                            onClick={onContinue}
                            className="px-6 bg-green-600 hover:bg-green-700 text-white flex items-center gap-2"
                        >
                            Selesaikan Tryout
                            <Trophy className="h-4 w-4" />
                        </Button>
                    )}
                </div>

                {/* Guest Mode Notice */}
                <Card className="border-gray-200 bg-gray-50 dark:bg-gray-800/50">
                    <CardContent className="pt-6">
                        <div className="text-center text-sm text-gray-600 dark:text-gray-400">
                            <Badge variant="outline" className="mb-2">
                                Mode Guest
                            </Badge>
                            <p>
                                Anda menggunakan mode guest dengan fitur terbatas.
                                Upgrade ke Premium untuk fitur lengkap.
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
