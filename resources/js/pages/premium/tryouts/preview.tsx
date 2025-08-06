import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import {
    ArrowLeft,
    BarChart3,
    BookOpen,
    CheckCircle2,
    Clock,
    Crown,
    Download,
    Eye,
    FileText,
    Flag,
    HelpCircle,
    Medal,
    PieChart,
    Target,
    Timer,
    Trophy,
    Users,
    XCircle,
} from 'lucide-react';
import { useMemo, useState } from 'react';

interface Tryout {
    id: number;
    title: string;
    description: string;
    type_name: string;
    timer_type_name: string;
    duration_minutes: number;
    passing_score: number;
}

interface Session {
    id: number;
    started_at: string;
    finished_at: string;
    duration_minutes: number;
    status: string;
    attempt_number: number;
}

interface Option {
    id: number;
    option_text: string;
    option_value: string;
    option_label: string;
    is_correct: boolean;
    is_selected: boolean;
    status: 'correct_selected' | 'wrong_selected' | 'correct_not_selected' | 'not_selected';
}

interface Question {
    id: number;
    type: string;
    question_text: string;
    question_image_url: string | null;
    points: number;
    difficulty: string | null;
    explanation: string | null;
    options: Option[];
    correct_options: string[] | null;
    selected_options: string[] | null;
    user_answer_text: string | null;
    is_correct: boolean;
    points_earned: number;
    time_spent_seconds: number;
    is_marked_for_review: boolean;
    answered_at: string | null;
}

interface SubtestStatistics {
    total_questions: number;
    correct_answers: number;
    wrong_answers: number;
    unanswered: number;
    total_score: number;
    total_possible_score: number;
    percentage: number;
    accuracy: number;
}

interface Subtest {
    id: number;
    name: string;
    description: string;
    subject_name: string;
    duration_minutes: number;
    questions: Question[];
    statistics: SubtestStatistics;
}

interface OverallStats {
    total_questions: number;
    correct_answers: number;
    wrong_answers: number;
    unanswered: number;
    marked_for_review: number;
    total_score: number;
    max_score: number;
    percentage: number;
    accuracy: number;
    time_efficiency: number;
}

interface TryoutResult {
    grade: string;
    scaled_score: number;
    percentile: number;
    rank_position: number;
    total_participants: number;
    passed: boolean;
}

interface PremiumFeatures {
    detailed_preview: boolean;
    question_analysis: boolean;
    time_tracking: boolean;
    answer_explanation: boolean;
    performance_insights: boolean;
}

interface Props {
    tryout: Tryout;
    session: Session;
    subtests: Subtest[];
    overall_stats: OverallStats;
    tryout_result: TryoutResult | null;
    premium_features: PremiumFeatures;
}

export default function TryoutPreview({
    tryout,
    session,
    subtests,
    overall_stats,
    tryout_result,
    premium_features,
}: Props) {
    const [selectedSubtest, setSelectedSubtest] = useState<string>(subtests[0]?.id.toString() || '');
    const [selectedQuestion, setSelectedQuestion] = useState<number | null>(null);

    // Format duration
    const formatDuration = (minutes: number) => {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        if (hours > 0) {
            return `${hours}h ${mins}m`;
        }
        return `${mins}m`;
    };

    // Format time spent
    const formatTimeSpent = (seconds: number) => {
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;
        if (minutes > 0) {
            return `${minutes}m ${secs}s`;
        }
        return `${secs}s`;
    };

    // Format date
    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    // Get option status styling
    const getOptionStatusStyling = (status: string) => {
        switch (status) {
            case 'correct_selected':
                return 'border-green-500 bg-green-50 text-green-800 ring-green-200';
            case 'wrong_selected':
                return 'border-red-500 bg-red-50 text-red-800 ring-red-200';
            case 'correct_not_selected':
                return 'border-orange-500 bg-orange-50 text-orange-800 ring-orange-200';
            default:
                return 'border-gray-200 bg-gray-50 text-gray-600';
        }
    };

    // Get difficulty badge color
    const getDifficultyColor = (difficulty: string | null | undefined) => {
        if (!difficulty) {
            return 'bg-gray-100 text-gray-800';
        }
        
        switch (difficulty.toLowerCase()) {
            case 'easy':
                return 'bg-green-100 text-green-800';
            case 'medium':
                return 'bg-yellow-100 text-yellow-800';
            case 'hard':
                return 'bg-red-100 text-red-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    // Get grade color
    const getGradeColor = (grade: string) => {
        switch (grade) {
            case 'A':
                return 'text-purple-600 bg-purple-50 border-purple-200';
            case 'B':
                return 'text-blue-600 bg-blue-50 border-blue-200';
            case 'C':
                return 'text-green-600 bg-green-50 border-green-200';
            case 'D':
                return 'text-yellow-600 bg-yellow-50 border-yellow-200';
            case 'E':
                return 'text-red-600 bg-red-50 border-red-200';
            default:
                return 'text-gray-600 bg-gray-50 border-gray-200';
        }
    };

    const selectedSubtestData = subtests.find(s => s.id.toString() === selectedSubtest);
    const selectedQuestionData = selectedQuestion ? 
        selectedSubtestData?.questions.find(q => q.id === selectedQuestion) : null;

    return (
        <AppLayout>
            <Head title={`Preview ${tryout.title}`} />

            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
                <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                    {/* Header Section */}
                    <div className="mb-8">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <div className="flex items-center gap-2 text-sm text-slate-600">
                                    <Crown className="h-4 w-4 text-yellow-500" />
                                    <span>Premium Question Preview</span>
                                </div>
                                <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
                                    {tryout.title}
                                </h1>
                                <p className="mt-1 text-slate-600">
                                    Session #{session.attempt_number} • Completed on {formatDate(session.finished_at)}
                                </p>
                            </div>
                            <div className="flex gap-3">
                                <Button
                                    variant="outline"
                                    onClick={() => router.visit(route('premium.tryouts.result', [tryout.id, session.id]))}
                                    className="flex items-center gap-2"
                                >
                                    <ArrowLeft className="h-4 w-4" />
                                    Back to Result
                                </Button>
                                <Button
                                    onClick={() => router.post(route('premium.tryouts.download-report', [tryout.id, session.id]))}
                                    className="flex items-center gap-2"
                                >
                                    <Download className="h-4 w-4" />
                                    Download Report
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Main Content */}
                    <div className="grid gap-6 lg:grid-cols-12">
                        {/* Left Sidebar - Overall Stats & Navigation */}
                        <div className="space-y-6 lg:col-span-4">
                            {/* Overall Performance Card */}
                            <Card className="border-0 shadow-lg">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Trophy className="h-5 w-5 text-yellow-600" />
                                        Overall Performance
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    {/* Score Overview */}
                                    <div className="grid gap-3 sm:grid-cols-2">
                                        <div className="rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-600 p-3 text-white">
                                            <div className="text-center">
                                                <p className="text-emerald-100 text-sm">Score</p>
                                                <p className="text-xl font-bold">{overall_stats.percentage}%</p>
                                                <p className="text-xs text-emerald-100">{overall_stats.total_score}/{overall_stats.max_score} pts</p>
                                            </div>
                                        </div>
                                        
                                        {tryout_result?.grade && (
                                            <div className={`rounded-lg border-2 p-3 text-center ${getGradeColor(tryout_result.grade)}`}>
                                                <p className="text-sm opacity-80">Grade</p>
                                                <p className="text-xl font-bold">{tryout_result.grade}</p>
                                                <p className="text-xs opacity-80">Rank #{tryout_result.rank_position}</p>
                                            </div>
                                        )}
                                    </div>

                                    {/* Quick Stats */}
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-600">Correct</span>
                                            <span className="font-medium text-green-600">{overall_stats.correct_answers}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-600">Wrong</span>
                                            <span className="font-medium text-red-600">{overall_stats.wrong_answers}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-600">Unanswered</span>
                                            <span className="font-medium text-gray-600">{overall_stats.unanswered}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-600">Marked for Review</span>
                                            <span className="font-medium text-blue-600">{overall_stats.marked_for_review}</span>
                                        </div>
                                    </div>

                                    <Separator />

                                    {/* Time Stats */}
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-600">Duration</span>
                                            <span className="font-medium">{formatDuration(session.duration_minutes)}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-600">Efficiency</span>
                                            <span className="font-medium">{overall_stats.time_efficiency} correct/hour</span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Subtest Navigation */}
                            <Card className="border-0 shadow-lg">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <BookOpen className="h-5 w-5" />
                                        Subtests
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    {subtests.map((subtest) => (
                                        <button
                                            key={subtest.id}
                                            onClick={() => {
                                                setSelectedSubtest(subtest.id.toString());
                                                setSelectedQuestion(null);
                                            }}
                                            className={`w-full text-left rounded-lg border p-3 transition-colors ${
                                                selectedSubtest === subtest.id.toString()
                                                    ? 'border-blue-500 bg-blue-50 text-blue-900'
                                                    : 'border-gray-200 hover:bg-gray-50'
                                            }`}
                                        >
                                            <div className="flex items-center justify-between">
                                                <div className="flex-1">
                                                    <h4 className="font-medium">{subtest.name}</h4>
                                                    <p className="text-sm opacity-70">{subtest.subject_name}</p>
                                                </div>
                                                <div className="text-right">
                                                    <Badge variant="secondary" className="text-xs">
                                                        {subtest.statistics.percentage}%
                                                    </Badge>
                                                    <p className="text-xs opacity-70 mt-1">
                                                        {subtest.statistics.correct_answers}/{subtest.statistics.total_questions}
                                                    </p>
                                                </div>
                                            </div>
                                        </button>
                                    ))}
                                </CardContent>
                            </Card>
                        </div>

                        {/* Main Content Area */}
                        <div className="space-y-6 lg:col-span-8">
                            {selectedSubtestData && (
                                <>
                                    {/* Subtest Header */}
                                    <Card className="border-0 shadow-lg">
                                        <CardHeader>
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <CardTitle className="text-xl">{selectedSubtestData.name}</CardTitle>
                                                    <CardDescription>
                                                        {selectedSubtestData.subject_name} • {selectedSubtestData.statistics.total_questions} Questions
                                                    </CardDescription>
                                                </div>
                                                <Badge className={`${
                                                    selectedSubtestData.statistics.percentage >= 70 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                                }`}>
                                                    {selectedSubtestData.statistics.percentage}%
                                                </Badge>
                                            </div>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="grid gap-4 sm:grid-cols-4">
                                                <div className="text-center">
                                                    <div className="text-2xl font-bold text-green-600">
                                                        {selectedSubtestData.statistics.correct_answers}
                                                    </div>
                                                    <div className="text-xs text-slate-600">Correct</div>
                                                </div>
                                                <div className="text-center">
                                                    <div className="text-2xl font-bold text-red-600">
                                                        {selectedSubtestData.statistics.wrong_answers}
                                                    </div>
                                                    <div className="text-xs text-slate-600">Wrong</div>
                                                </div>
                                                <div className="text-center">
                                                    <div className="text-2xl font-bold text-gray-600">
                                                        {selectedSubtestData.statistics.unanswered}
                                                    </div>
                                                    <div className="text-xs text-slate-600">Unanswered</div>
                                                </div>
                                                <div className="text-center">
                                                    <div className="text-2xl font-bold text-slate-900">
                                                        {selectedSubtestData.statistics.total_score}
                                                    </div>
                                                    <div className="text-xs text-slate-600">Score</div>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>

                                    {/* Questions List - Full Display */}
                                    <Card className="border-0 shadow-lg">
                                        <CardHeader>
                                            <CardTitle className="flex items-center gap-2">
                                                <HelpCircle className="h-5 w-5" />
                                                Questions ({selectedSubtestData.statistics.total_questions})
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="space-y-6">
                                                {selectedSubtestData.questions.map((question, index) => (
                                                    <div key={question.id} className="border rounded-lg p-6 bg-white">
                                                        {/* Question Header */}
                                                        <div className="flex items-start justify-between mb-4">
                                                            <div className="flex items-center gap-3">
                                                                <div className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold text-white ${
                                                                    question.is_correct ? 'bg-green-600' : 
                                                                    question.user_answer_text ? 'bg-red-600' : 'bg-gray-400'
                                                                }`}>
                                                                    {index + 1}
                                                                </div>
                                                                <div>
                                                                    <h3 className="text-lg font-semibold text-slate-900">
                                                                        Question {index + 1}
                                                                    </h3>
                                                                    <div className="flex items-center gap-2 mt-1">
                                                                        <Badge className={getDifficultyColor(question.difficulty)}>
                                                                            {question.difficulty || 'Unknown'}
                                                                        </Badge>
                                                                        <Badge variant="outline">
                                                                            {question.points} pts
                                                                        </Badge>
                                                                        {question.is_marked_for_review && (
                                                                            <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                                                                                <Flag className="h-3 w-3 mr-1" />
                                                                                Marked for Review
                                                                            </Badge>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            <div className="text-right">
                                                                <div className={`text-sm font-medium ${
                                                                    question.is_correct ? 'text-green-600' : 
                                                                    question.user_answer_text ? 'text-red-600' : 'text-gray-500'
                                                                }`}>
                                                                    {question.is_correct ? '✓ Correct' : 
                                                                     question.user_answer_text ? '✗ Wrong' : '- Not Answered'}
                                                                </div>
                                                                <div className="text-xs text-slate-500 mt-1">
                                                                    {question.points_earned}/{question.points} points
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {/* Question Text */}
                                                        <div className="mb-4">
                                                            <div 
                                                                className="prose prose-sm max-w-none text-slate-800"
                                                                dangerouslySetInnerHTML={{ __html: question.question_text }}
                                                            />
                                                            {question.question_image_url && (
                                                                <img 
                                                                    src={question.question_image_url} 
                                                                    alt="Question"
                                                                    className="mt-3 max-w-full rounded-lg border"
                                                                />
                                                            )}
                                                        </div>

                                                        {/* Options */}
                                                        {question.options && question.options.length > 0 && (
                                                            <div className="mb-4">
                                                                <h4 className="font-medium text-slate-900 mb-3">Options:</h4>
                                                                <div className="space-y-2">
                                                                    {question.options.map((option) => (
                                                                        <div
                                                                            key={option.id}
                                                                            className={`rounded-lg border p-3 transition-colors ${getOptionStatusStyling(option.status)}`}
                                                                        >
                                                                            <div className="flex items-start gap-3">
                                                                                <div className="flex-shrink-0">
                                                                                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-sm font-medium border">
                                                                                        {option.option_label}
                                                                                    </div>
                                                                                </div>
                                                                                <div className="flex-1">
                                                                                    <div 
                                                                                        className="prose prose-sm"
                                                                                        dangerouslySetInnerHTML={{ __html: option.option_text }}
                                                                                    />
                                                                                </div>
                                                                                <div className="flex-shrink-0 flex items-center gap-1">
                                                                                    {option.is_selected && (
                                                                                        <Badge variant="secondary" className="text-xs">
                                                                                            <Eye className="h-3 w-3 mr-1" />
                                                                                            Your Choice
                                                                                        </Badge>
                                                                                    )}
                                                                                    {option.is_correct && (
                                                                                        <Badge className="bg-green-600 text-white text-xs">
                                                                                            <CheckCircle2 className="h-3 w-3 mr-1" />
                                                                                            Correct
                                                                                        </Badge>
                                                                                    )}
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        )}

                                                        {/* Answer Summary */}
                                                        <div className="grid gap-4 sm:grid-cols-2 mb-4 p-4 bg-slate-50 rounded-lg">
                                                            <div>
                                                                <h4 className="font-medium text-slate-900 mb-2">Your Answer:</h4>
                                                                <div className="text-sm">
                                                                    {question.selected_options && question.selected_options.length > 0 ? (
                                                                        <div className={`font-medium ${question.is_correct ? 'text-green-600' : 'text-red-600'}`}>
                                                                            {question.selected_options.join(', ')}
                                                                        </div>
                                                                    ) : (
                                                                        <div className="text-gray-500 italic">Not answered</div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                            <div>
                                                                <h4 className="font-medium text-slate-900 mb-2">Correct Answer:</h4>
                                                                <div className="text-sm font-medium text-green-600">
                                                                    {question.correct_options && question.correct_options.length > 0 ? 
                                                                        question.correct_options.join(', ') : 'No correct answer defined'
                                                                    }
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {/* Question Stats */}
                                                        <div className="grid gap-4 sm:grid-cols-3 border-t pt-4">
                                                            <div className="text-center">
                                                                <div className="text-lg font-bold text-slate-900">
                                                                    {question.points_earned}/{question.points}
                                                                </div>
                                                                <div className="text-xs text-slate-600">Points Earned</div>
                                                            </div>
                                                            <div className="text-center">
                                                                <div className="text-lg font-bold text-slate-900">
                                                                    {formatTimeSpent(question.time_spent_seconds)}
                                                                </div>
                                                                <div className="text-xs text-slate-600">Time Spent</div>
                                                            </div>
                                                            <div className="text-center">
                                                                <div className="text-lg font-bold text-slate-900">
                                                                    {question.answered_at ? 
                                                                        new Date(question.answered_at).toLocaleTimeString('id-ID', {
                                                                            hour: '2-digit',
                                                                            minute: '2-digit'
                                                                        }) : 'N/A'
                                                                    }
                                                                </div>
                                                                <div className="text-xs text-slate-600">Answered At</div>
                                                            </div>
                                                        </div>

                                                        {/* Explanation */}
                                                        {question.explanation && (
                                                            <div className="border-t pt-4 mt-4">
                                                                <h4 className="font-medium text-slate-900 mb-2 flex items-center gap-2">
                                                                    <BookOpen className="h-4 w-4" />
                                                                    Explanation:
                                                                </h4>
                                                                <div 
                                                                    className="prose prose-sm text-slate-700 bg-blue-50 p-3 rounded-lg"
                                                                    dangerouslySetInnerHTML={{ __html: question.explanation }}
                                                                />
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        </CardContent>
                                    </Card>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
} 