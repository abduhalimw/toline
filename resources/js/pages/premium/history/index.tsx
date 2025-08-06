import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import {
    Search,
    Clock,
    Trophy,
    TrendingUp,
    Calendar,
    Target,
    BookOpen,
    BarChart3,
    Filter,
    SortAsc,
    SortDesc,
    ArrowUpDown,
    Eye,
    Download,
    Star,
    Award,
    Timer,
    CheckCircle,
    XCircle,
    MinusCircle,
    Activity,
    Flame,
    ChevronRight,
    Grid,
    List
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from '@/components/ui/select';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { Progress } from '@/components/ui/progress';

interface Session {
    id: number;
    tryout: {
        id: number;
        title: string;
        description: string;
        duration_minutes: number;
    };
    completed_at: string;
    formatted_completed_at: string;
    duration_minutes: number;
    formatted_duration: string;
    status: string;
    result: {
        total_score: number;
        max_score: number;
        percentage: number;
        grade: string;
        grade_color: string;
        correct_answers: number;
        wrong_answers: number;
        unanswered: number;
    } | null;
    performance_category: string;
    relative_time: string;
}

interface Statistics {
    total_tests: number;
    average_score: number;
    best_score: number;
    total_time_hours: number;
    recent_streak: number;
    grade_distribution: Record<string, number>;
    monthly_progress: Array<{
        month: string;
        tests_count: number;
        average_score: number;
    }>;
}

interface FilterOptions {
    grades: string[];
    score_ranges: Record<string, string>;
    date_ranges: Record<string, string>;
}

interface PaginatedSessions {
    data: Session[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

interface Props {
    sessions: PaginatedSessions;
    statistics: Statistics;
    filterOptions: FilterOptions;
    filters: {
        search?: string;
        grade?: string;
        score_range?: string;
        date_range?: string;
        sort?: string;
        order?: string;
    };
}

export default function PremiumHistoryIndex({ sessions, statistics, filterOptions, filters }: Props) {
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [localFilters, setLocalFilters] = useState(filters);

    const handleFilterChange = (key: string, value: string | boolean) => {
        const newFilters = { ...localFilters, [key]: value };
        setLocalFilters(newFilters);

        // Remove empty filters and 'all' values
        const cleanFilters = Object.fromEntries(
            Object.entries(newFilters).filter(([, v]) => {
                if (typeof v === 'string') {
                    return v !== '' && v !== 'all';
                }
                if (typeof v === 'boolean') {
                    return v !== false;
                }
                return v !== null && v !== undefined;
            })
        );

        router.get(route('premium.history.index'), cleanFilters, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const handleSort = (field: string) => {
        const newOrder = filters.sort === field && filters.order === 'asc' ? 'desc' : 'asc';
        handleFilterChange('sort', field);
        handleFilterChange('order', newOrder);
    };

    const clearFilters = () => {
        setLocalFilters({});
        router.get(route('premium.history.index'));
    };

    const getPerformanceBadgeColor = (category: string) => {
        const colors = {
            'excellent': 'bg-green-100 text-green-800 border-green-200',
            'good': 'bg-blue-100 text-blue-800 border-blue-200',
            'average': 'bg-yellow-100 text-yellow-800 border-yellow-200',
            'poor': 'bg-red-100 text-red-800 border-red-200',
        };
        return colors[category as keyof typeof colors] || colors.poor;
    };

    const getPerformanceLabel = (category: string) => {
        const labels = {
            'excellent': 'Sangat Baik',
            'good': 'Baik',
            'average': 'Cukup',
            'poor': 'Perlu Perbaikan',
        };
        return labels[category as keyof typeof labels] || 'Unknown';
    };

    // Safe value function for Select components
    const getSafeSelectValue = (value?: string): string => {
        return value && value !== '' ? value : 'all';
    };

    const SessionCard = ({ session }: { session: Session }) => {
        // Handle null result
        if (!session.result) {
            return (
                <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border border-gray-200 dark:border-gray-700">
                    <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                            <div className="flex-1">
                                <h3 className="font-semibold text-lg text-gray-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors mb-2">
                                    {session.tryout.title}
                                </h3>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                                    {session.tryout.description}
                                </p>
                                <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
                                    <span className="flex items-center">
                                        <Calendar className="w-4 h-4 mr-1" />
                                        {session.relative_time}
                                    </span>
                                    <span className="flex items-center">
                                        <Timer className="w-4 h-4 mr-1" />
                                        {session.formatted_duration}
                                    </span>
                                </div>
                            </div>
                            <div className="flex flex-col items-end space-y-2">
                                <Badge variant="outline" className="text-gray-600 border-gray-200">
                                    Tidak Ada Hasil
                                </Badge>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                        <div className="text-center p-4 text-gray-500">
                            Data hasil tidak tersedia
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="text-xs text-gray-500">
                                {session.formatted_completed_at}
                            </div>
                            <div className="flex items-center space-x-2">
                                <Button variant="outline" size="sm" asChild>
                                    <Link href={route('premium.history.show', session.id)}>
                                        <Eye className="w-4 h-4 mr-1" />
                                        Detail
                                    </Link>
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            );
        }

        return (
            <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border border-gray-200 dark:border-gray-700">
                <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                        <div className="flex-1">
                            <h3 className="font-semibold text-lg text-gray-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors mb-2">
                                {session.tryout.title}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                                {session.tryout.description}
                            </p>
                            <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
                                <span className="flex items-center">
                                    <Calendar className="w-4 h-4 mr-1" />
                                    {session.relative_time}
                                </span>
                                <span className="flex items-center">
                                    <Timer className="w-4 h-4 mr-1" />
                                    {session.formatted_duration}
                                </span>
                            </div>
                        </div>
                        <div className="flex flex-col items-end space-y-2">
                            <Badge className={session.result.grade_color}>
                                Grade {session.result.grade}
                            </Badge>
                            <Badge 
                                variant="outline" 
                                className={getPerformanceBadgeColor(session.performance_category)}
                            >
                                {getPerformanceLabel(session.performance_category)}
                            </Badge>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="pt-0">
                    {/* Score Display */}
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 mb-4">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                Skor Total
                            </span>
                            <span className="text-2xl font-bold text-gray-900 dark:text-white">
                                {session.result.percentage}%
                            </span>
                        </div>
                        <Progress value={session.result.percentage} className="w-full h-2 mb-2" />
                        <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
                            <span>{session.result.total_score}/{session.result.max_score} poin</span>
                            <span>Grade {session.result.grade}</span>
                        </div>
                    </div>

                    {/* Answer Statistics */}
                    <div className="grid grid-cols-3 gap-3 mb-4">
                        <div className="text-center">
                            <div className="flex items-center justify-center mb-1">
                                <CheckCircle className="w-4 h-4 text-green-500 mr-1" />
                                <span className="text-sm font-medium text-green-600">
                                    {session.result.correct_answers}
                                </span>
                            </div>
                            <p className="text-xs text-gray-500">Benar</p>
                        </div>
                        <div className="text-center">
                            <div className="flex items-center justify-center mb-1">
                                <XCircle className="w-4 h-4 text-red-500 mr-1" />
                                <span className="text-sm font-medium text-red-600">
                                    {session.result.wrong_answers}
                                </span>
                            </div>
                            <p className="text-xs text-gray-500">Salah</p>
                        </div>
                        <div className="text-center">
                            <div className="flex items-center justify-center mb-1">
                                <MinusCircle className="w-4 h-4 text-gray-500 mr-1" />
                                <span className="text-sm font-medium text-gray-600">
                                    {session.result.unanswered}
                                </span>
                            </div>
                            <p className="text-xs text-gray-500">Kosong</p>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center justify-between">
                        <div className="text-xs text-gray-500">
                            {session.formatted_completed_at}
                        </div>
                        <div className="flex items-center space-x-2">
                            <Button variant="outline" size="sm" asChild>
                                <Link href={route('premium.history.show', session.id)}>
                                    <Eye className="w-4 h-4 mr-1" />
                                    Detail
                                </Link>
                            </Button>
                            <Button variant="outline" size="sm" asChild>
                                <Link href={route('premium.tryouts.result', [session.tryout.id, session.id])}>
                                    <BarChart3 className="w-4 h-4 mr-1" />
                                    Hasil
                                </Link>
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>
        );
    };

    const SessionListItem = ({ session }: { session: Session }) => {
        // Handle null result
        if (!session.result) {
            return (
                <Card className="group hover:shadow-md transition-all duration-300">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4 flex-1">
                                <div className="flex-shrink-0">
                                    <div className="w-16 h-16 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                                        <Trophy className="w-8 h-8 text-gray-400" />
                                    </div>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center space-x-3 mb-2">
                                        <h3 className="font-semibold text-lg text-gray-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-300 truncate">
                                            {session.tryout.title}
                                        </h3>
                                        <Badge variant="outline" className="text-gray-600 border-gray-200">
                                            Tidak Ada Hasil
                                        </Badge>
                                    </div>
                                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-1">
                                        {session.tryout.description}
                                    </p>
                                    <div className="flex items-center space-x-6 text-sm text-gray-500 dark:text-gray-400">
                                        <span className="flex items-center">
                                            <Calendar className="w-4 h-4 mr-1" />
                                            {session.relative_time}
                                        </span>
                                        <span className="flex items-center">
                                            <Timer className="w-4 h-4 mr-1" />
                                            {session.formatted_duration}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center space-x-3">
                                <div className="text-right">
                                    <div className="text-lg text-gray-500 mb-1">
                                        Tidak Ada Data
                                    </div>
                                </div>
                                <div className="flex flex-col space-y-2">
                                    <Button variant="outline" size="sm" asChild>
                                        <Link href={route('premium.history.show', session.id)}>
                                            <Eye className="w-4 h-4 mr-1" />
                                            Detail
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            );
        }

        return (
            <Card className="group hover:shadow-md transition-all duration-300">
                <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4 flex-1">
                            <div className="flex-shrink-0">
                                <div className="w-16 h-16 rounded-lg bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center">
                                    <Trophy className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
                                </div>
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center space-x-3 mb-2">
                                    <h3 className="font-semibold text-lg text-gray-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-300 truncate">
                                        {session.tryout.title}
                                    </h3>
                                    <Badge className={session.result.grade_color}>
                                        Grade {session.result.grade}
                                    </Badge>
                                    <Badge 
                                        variant="outline" 
                                        className={getPerformanceBadgeColor(session.performance_category)}
                                    >
                                        {getPerformanceLabel(session.performance_category)}
                                    </Badge>
                                </div>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-1">
                                    {session.tryout.description}
                                </p>
                                <div className="flex items-center space-x-6 text-sm text-gray-500 dark:text-gray-400">
                                    <span className="flex items-center">
                                        <Calendar className="w-4 h-4 mr-1" />
                                        {session.relative_time}
                                    </span>
                                    <span className="flex items-center">
                                        <Timer className="w-4 h-4 mr-1" />
                                        {session.formatted_duration}
                                    </span>
                                    <span className="flex items-center">
                                        <Target className="w-4 h-4 mr-1" />
                                        {session.result.percentage}%
                                    </span>
                                    <span className="flex items-center">
                                        <CheckCircle className="w-4 h-4 mr-1 text-green-500" />
                                        {session.result.correct_answers} benar
                                    </span>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center space-x-3">
                            <div className="text-right">
                                <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                                    {session.result.percentage}%
                                </div>
                                <div className="text-sm text-gray-500">
                                    {session.result.total_score}/{session.result.max_score} poin
                                </div>
                            </div>
                            <div className="flex flex-col space-y-2">
                                <Button variant="outline" size="sm" asChild>
                                    <Link href={route('premium.history.show', session.id)}>
                                        <Eye className="w-4 h-4 mr-1" />
                                        Detail
                                    </Link>
                                </Button>
                                <Button variant="outline" size="sm" asChild>
                                    <Link href={route('premium.tryouts.result', [session.tryout.id, session.id])}>
                                        <BarChart3 className="w-4 h-4 mr-1" />
                                        Hasil
                                    </Link>
                                </Button>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        );
    };

    return (
        <AppLayout>
            <Head title="History Test Premium - TOONLINE" />

            <div className="min-h-screen">
                {/* Header Section */}
                <div className="relative overflow-hidden mb-6">
                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-600/10 to-green-600/10 dark:from-emerald-400/5 dark:to-green-400/5 rounded-xl"></div>
                    <div className="relative max-w-9xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                        <div className="text-center mb-8">
                            <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-4">
                                📊 History Test Premium
                            </h1>
                            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
                                Analisis mendalam performa test kamu dengan insights premium untuk meningkatkan hasil belajar.
                            </p>
                        </div>

                        {/* Statistics Cards */}
                        <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mb-8">
                            <Card>
                                <CardContent className="p-4 text-center">
                                    <BookOpen className="h-8 w-8 mx-auto mb-2 text-emerald-500" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {statistics.total_tests}
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Total Test</div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent className="p-4 text-center">
                                    <Target className="h-8 w-8 mx-auto mb-2 text-blue-500" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {statistics.average_score}%
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Rata-rata</div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent className="p-4 text-center">
                                    <Trophy className="h-8 w-8 mx-auto mb-2 text-yellow-500" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {statistics.best_score}%
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Skor Terbaik</div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent className="p-4 text-center">
                                    <Clock className="h-8 w-8 mx-auto mb-2 text-purple-500" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {statistics.total_time_hours}h
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Total Waktu</div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent className="p-4 text-center">
                                    <Flame className="h-8 w-8 mx-auto mb-2 text-red-500" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {statistics.recent_streak}
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Streak</div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent className="p-4 text-center">
                                    <TrendingUp className="h-8 w-8 mx-auto mb-2 text-green-500" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {statistics.monthly_progress.slice(-1)[0]?.average_score || 0}%
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Bulan Ini</div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>

                {/* Filters & Controls */}
                <div className="max-w-9xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <Card className="mb-6">
                        <CardContent className="p-6">
                            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0 gap-4">
                                {/* Search */}
                                <div className="flex-1 max-w-md">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                        <Input
                                            type="text"
                                            placeholder="Cari nama test..."
                                            value={localFilters.search || ''}
                                            onChange={(e) => handleFilterChange('search', e.target.value)}
                                            className="pl-10"
                                        />
                                    </div>
                                </div>

                                {/* Filters */}
                                <div className="flex flex-wrap items-center gap-4">
                                    <Select
                                        value={getSafeSelectValue(localFilters.grade)}
                                        onValueChange={(value) => handleFilterChange('grade', value)}
                                    >
                                        <SelectTrigger className="w-[120px]">
                                            <SelectValue placeholder="Grade" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">Semua Grade</SelectItem>
                                            {filterOptions.grades.map((grade) => (
                                                <SelectItem key={grade} value={grade}>Grade {grade}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>

                                    <Select
                                        value={getSafeSelectValue(localFilters.score_range)}
                                        onValueChange={(value) => handleFilterChange('score_range', value)}
                                    >
                                        <SelectTrigger className="w-[140px]">
                                            <SelectValue placeholder="Skor" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">Semua Skor</SelectItem>
                                            {Object.entries(filterOptions.score_ranges).map(([key, label]) => (
                                                <SelectItem key={key} value={key}>{label}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>

                                    <Select
                                        value={getSafeSelectValue(localFilters.date_range)}
                                        onValueChange={(value) => handleFilterChange('date_range', value)}
                                    >
                                        <SelectTrigger className="w-[160px]">
                                            <SelectValue placeholder="Periode" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">Semua Waktu</SelectItem>
                                            {Object.entries(filterOptions.date_ranges).map(([key, label]) => (
                                                <SelectItem key={key} value={key}>{label}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>

                                    {/* Sort */}
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="outline" className="whitespace-nowrap">
                                                <ArrowUpDown className="w-4 h-4 mr-2" />
                                                Urutkan
                                                {filters.sort && (
                                                    filters.order === 'asc' ?
                                                    <SortAsc className="w-4 h-4 ml-2" /> :
                                                    <SortDesc className="w-4 h-4 ml-2" />
                                                )}
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent>
                                            <DropdownMenuItem onClick={() => handleSort('ended_at')}>
                                                Tanggal Test
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => handleSort('percentile')}>
                                                Skor (%)
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => handleSort('total_points')}>
                                                Total Poin
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => handleSort('time_taken_minutes')}>
                                                Durasi
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>

                                    {/* View Mode */}
                                    <div className="flex items-center border rounded-lg">
                                        <Button
                                            variant={viewMode === 'grid' ? 'default' : 'ghost'}
                                            size="sm"
                                            onClick={() => setViewMode('grid')}
                                            className="rounded-r-none"
                                        >
                                            <Grid className="w-4 h-4" />
                                        </Button>
                                        <Button
                                            variant={viewMode === 'list' ? 'default' : 'ghost'}
                                            size="sm"
                                            onClick={() => setViewMode('list')}
                                            className="rounded-l-none"
                                        >
                                            <List className="w-4 h-4" />
                                        </Button>
                                    </div>

                                    {/* Clear Filters */}
                                    {Object.keys(localFilters).length > 0 && (
                                        <Button variant="outline" onClick={clearFilters}>
                                            Reset Filter
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Results Info */}
                    <div className="flex items-center justify-between mb-6">
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            Menampilkan {sessions.from}-{sessions.to} dari {sessions.total} history test
                        </p>
                    </div>

                    {/* Sessions List/Grid */}
                    {sessions.data.length === 0 ? (
                        <Card>
                            <CardContent className="p-12 text-center">
                                <BookOpen className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                    Belum ada history test
                                </h3>
                                <p className="text-gray-600 dark:text-gray-400 mb-4">
                                    Mulai mengerjakan test untuk melihat history dan analisis performa
                                </p>
                                <Button asChild>
                                    <Link href={route('premium.tryouts.index')}>
                                        Mulai Test Sekarang
                                        <ChevronRight className="w-4 h-4 ml-2" />
                                    </Link>
                                </Button>
                            </CardContent>
                        </Card>
                    ) : (
                        <>
                            {viewMode === 'grid' ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                                    {sessions.data.map((session) => (
                                        <SessionCard key={session.id} session={session} />
                                    ))}
                                </div>
                            ) : (
                                <div className="space-y-4 mb-8">
                                    {sessions.data.map((session) => (
                                        <SessionListItem key={session.id} session={session} />
                                    ))}
                                </div>
                            )}

                            {/* Pagination */}
                            {sessions.last_page > 1 && (
                                <div className="flex items-center justify-center space-x-2">
                                    {Array.from({ length: sessions.last_page }, (_, i) => i + 1).map((page) => (
                                        <Button
                                            key={page}
                                            variant={page === sessions.current_page ? 'default' : 'outline'}
                                            size="sm"
                                            onClick={() => {
                                                router.get(route('premium.history.index'), {
                                                    ...localFilters,
                                                    page
                                                });
                                            }}
                                        >
                                            {page}
                                        </Button>
                                    ))}
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </AppLayout>
    );
} 