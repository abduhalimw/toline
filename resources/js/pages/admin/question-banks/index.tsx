import { Head, Link, router } from '@inertiajs/react';
import {
    BookOpen,
    Plus,
    Search,
    Filter,
    Download,
    Trash2,
    Eye,
    Edit,
    MoreHorizontal,
    CheckCircle,
    XCircle,
    AlertTriangle,
    BarChart3,
    Users,
    FileText,
    Settings,
    ChevronUp,
    ChevronDown,
    Clock,
    Target,
    Globe,
    Lock
} from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

interface Subject {
    id: number;
    name: string;
    code: string;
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
    questions_count: number;
    active_questions_count: number;
    time_limit: number;
    is_public: boolean;
    creator: {
        id: number;
        name: string;
    };
    created_at: string;
    updated_at: string;
}

interface Statistics {
    total_banks: number;
    active_banks: number;
    draft_banks: number;
    inactive_banks: number;
    total_questions: number;
    public_banks: number;
}

interface FilterOption {
    value: string;
    label: string;
}

interface Props {
    questionBanks: {
        data: QuestionBank[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        links: any[];
    };
    statistics: Statistics;
    subjects: Subject[];
    statuses: FilterOption[];
    difficultyLevels: FilterOption[];
    questionTypes: FilterOption[];
    filters: {
        search?: string;
        subject_id?: string;
        status?: string;
        difficulty_level?: string;
        question_type?: string;
        is_public?: string;
        sort?: string;
        order?: string;
    };
}

export default function QuestionBanksIndex({
    questionBanks,
    statistics,
    subjects,
    statuses,
    difficultyLevels,
    questionTypes,
    filters
}: Props) {
    const [selectedBanks, setSelectedBanks] = useState<number[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState(filters.search || '');
    const [subjectFilter, setSubjectFilter] = useState(filters.subject_id || 'all');
    const [statusFilter, setStatusFilter] = useState(filters.status && filters.status !== '' ? filters.status : 'all');
    const [difficultyFilter, setDifficultyFilter] = useState(filters.difficulty_level || 'all');
    const [questionTypeFilter, setQuestionTypeFilter] = useState(filters.question_type || 'all');
    const [publicFilter, setPublicFilter] = useState(filters.is_public || 'all');

    const handleSearch = (immediate = false) => {
        const params: Record<string, string> = {};

        if (searchTerm.trim()) {
            params.search = searchTerm.trim();
        }
        if (subjectFilter !== 'all') {
            params.subject_id = subjectFilter;
        }
        if (statusFilter !== 'all') {
            params.status = statusFilter;
        }
        if (difficultyFilter !== 'all') {
            params.difficulty_level = difficultyFilter;
        }
        if (questionTypeFilter !== 'all') {
            params.question_type = questionTypeFilter;
        }
        if (publicFilter !== 'all') {
            params.is_public = publicFilter;
        }
        if (filters.sort) {
            params.sort = filters.sort;
        }
        if (filters.order) {
            params.order = filters.order;
        }

        router.get(route('admin.question-banks.index'), params, {
            preserveState: true,
            preserveScroll: true,
            replace: immediate,
        });
    };

    const handleSort = (field: string) => {
        const order = filters.sort === field && filters.order === 'asc' ? 'desc' : 'asc';
        const params: Record<string, string> = {};

        if (searchTerm.trim()) {
            params.search = searchTerm.trim();
        }
        if (subjectFilter !== 'all') {
            params.subject_id = subjectFilter;
        }
        if (statusFilter !== 'all') {
            params.status = statusFilter;
        }
        if (difficultyFilter !== 'all') {
            params.difficulty_level = difficultyFilter;
        }
        if (questionTypeFilter !== 'all') {
            params.question_type = questionTypeFilter;
        }
        if (publicFilter !== 'all') {
            params.is_public = publicFilter;
        }
        params.sort = field;
        params.order = order;

        router.get(route('admin.question-banks.index'), params, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const handleFilterChange = (filterType: string, value: string) => {
        switch (filterType) {
            case 'subject':
                setSubjectFilter(value);
                break;
            case 'status':
                setStatusFilter(value);
                break;
            case 'difficulty':
                setDifficultyFilter(value);
                break;
            case 'questionType':
                setQuestionTypeFilter(value);
                break;
            case 'public':
                setPublicFilter(value);
                break;
        }

        // Trigger search immediately when filter changes
        setTimeout(() => {
            const params: Record<string, string> = {};

            if (searchTerm.trim()) {
                params.search = searchTerm.trim();
            }
            if (filterType === 'subject' ? value !== 'all' : subjectFilter !== 'all') {
                params.subject_id = filterType === 'subject' ? value : subjectFilter;
            }
            if (filterType === 'status' ? value !== 'all' : statusFilter !== 'all') {
                params.status = filterType === 'status' ? value : statusFilter;
            }
            if (filterType === 'difficulty' ? value !== 'all' : difficultyFilter !== 'all') {
                params.difficulty_level = filterType === 'difficulty' ? value : difficultyFilter;
            }
            if (filterType === 'questionType' ? value !== 'all' : questionTypeFilter !== 'all') {
                params.question_type = filterType === 'questionType' ? value : questionTypeFilter;
            }
            if (filterType === 'public' ? value !== 'all' : publicFilter !== 'all') {
                params.is_public = filterType === 'public' ? value : publicFilter;
            }
            if (filters.sort) {
                params.sort = filters.sort;
            }
            if (filters.order) {
                params.order = filters.order;
            }

            router.get(route('admin.question-banks.index'), params, {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            });
        }, 100);
    };

    const handleResetFilters = () => {
        setSearchTerm('');
        setSubjectFilter('all');
        setStatusFilter('all');
        setDifficultyFilter('all');
        setQuestionTypeFilter('all');
        setPublicFilter('all');
        router.get(route('admin.question-banks.index'), {}, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    };

    const handleSearchClick = () => {
        handleSearch();
    };

    const handleSelectAll = (checked: boolean) => {
        if (checked) {
            setSelectedBanks(questionBanks.data.map(bank => bank.id));
        } else {
            setSelectedBanks([]);
        }
    };

    const handleSelectBank = (bankId: number, checked: boolean) => {
        if (checked) {
            setSelectedBanks([...selectedBanks, bankId]);
        } else {
            setSelectedBanks(selectedBanks.filter(id => id !== bankId));
        }
    };

    const handleBulkAction = async (action: string) => {
        if (selectedBanks.length === 0) {
            Swal.fire({
                icon: 'warning',
                title: 'Tidak ada data yang dipilih',
                text: 'Silakan pilih bank soal terlebih dahulu.',
            });
            return;
        }

        const actionText = action === 'delete' ? 'menghapus' :
                          action === 'activate' ? 'mengaktifkan' :
                          action === 'deactivate' ? 'menonaktifkan' : 'mengubah ke draft';

        const result = await Swal.fire({
            title: `Konfirmasi ${actionText}`,
            text: `Apakah Anda yakin ingin ${actionText} ${selectedBanks.length} bank soal?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: action === 'delete' ? '#dc2626' : '#059669',
            cancelButtonColor: '#6b7280',
            confirmButtonText: `Ya, ${actionText}!`,
            cancelButtonText: 'Batal'
        });

        if (result.isConfirmed) {
            setIsLoading(true);
            try {
                const response = await axios.post(route('admin.question-banks.bulk-action'), {
                    action: action,
                    question_bank_ids: selectedBanks
                });

                if (response.data.success) {
                    Swal.fire({
                        icon: 'success',
                        title: 'Berhasil!',
                        text: response.data.message,
                        timer: 2000,
                        showConfirmButton: false
                    });
                    setSelectedBanks([]);
                    router.reload();
                }
            } catch (error: any) {
                Swal.fire({
                    icon: 'error',
                    title: 'Gagal!',
                    text: error.response?.data?.message || 'Terjadi kesalahan.',
                });
            } finally {
                setIsLoading(false);
            }
        }
    };

    const handleDelete = async (bank: QuestionBank) => {
        const result = await Swal.fire({
            title: 'Konfirmasi Hapus',
            text: `Apakah Anda yakin ingin menghapus bank soal "${bank.name}"?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#dc2626',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Ya, Hapus!',
            cancelButtonText: 'Batal'
        });

        if (result.isConfirmed) {
            setIsLoading(true);
            try {
                const response = await axios.delete(route('admin.question-banks.destroy', bank.id));

                if (response.data.success) {
                    Swal.fire({
                        icon: 'success',
                        title: 'Berhasil!',
                        text: response.data.message,
                        timer: 2000,
                        showConfirmButton: false
                    });
                    router.reload();
                }
            } catch (error: any) {
                Swal.fire({
                    icon: 'error',
                    title: 'Gagal!',
                    text: error.response?.data?.message || 'Terjadi kesalahan.',
                });
            } finally {
                setIsLoading(false);
            }
        }
    };

    const handleExport = async () => {
        try {
            const response = await axios.get(route('admin.question-banks.export'), {
                params: filters
            });

            if (response.data.success) {
                const blob = new Blob([JSON.stringify(response.data.data, null, 2)], {
                    type: 'application/json'
                });
                const url = window.URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = response.data.filename;
                link.click();
                window.URL.revokeObjectURL(url);

                Swal.fire({
                    icon: 'success',
                    title: 'Berhasil!',
                    text: 'Data berhasil diekspor.',
                    timer: 2000,
                    showConfirmButton: false
                });
            }
        } catch (error: any) {
            Swal.fire({
                icon: 'error',
                title: 'Gagal!',
                text: 'Gagal mengekspor data.',
            });
        }
    };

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

    const getSortIcon = (field: string) => {
        if (filters.sort !== field) {
            return null;
        }
        return filters.order === 'asc' ?
            <ChevronUp className="h-4 w-4 inline ml-1" /> :
            <ChevronDown className="h-4 w-4 inline ml-1" />;
    };

    const hasActiveFilters = () => {
        return searchTerm.trim() !== '' ||
               subjectFilter !== 'all' ||
               statusFilter !== 'all' ||
               difficultyFilter !== 'all' ||
               questionTypeFilter !== 'all' ||
               publicFilter !== 'all';
    };

    // console.log(questionBanks.data);

    return (
        <AppLayout>
            <Head title="Manajemen Bank Soal - TOONLINE" />

            <div className="min-h-screen">
                {/* Header Section */}
                <div className="relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-purple-600/10 dark:from-blue-400/5 dark:to-purple-400/5 rounded-lg"></div>
                    <div className="relative max-w-9xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8">
                            <div className="mb-4 lg:mb-0">
                                <div className="flex items-center mb-2">
                                    <BookOpen className="h-8 w-8 text-blue-600 mr-3" />
                                    <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white">
                                        Manajemen Bank Soal
                                    </h1>
                                </div>
                                <p className="text-lg text-gray-600 dark:text-gray-300">
                                    Kelola bank soal untuk berbagai mata pelajaran
                                </p>
                            </div>

                            <div className="flex flex-col sm:flex-row gap-3">
                                <Button
                                    onClick={handleExport}
                                    variant="outline"
                                    className="bg-white/80 dark:bg-gray-800/80"
                                >
                                    <Download className="h-4 w-4 mr-2" />
                                    Export
                                </Button>
                                <Link href={route('admin.question-banks.create')}>
                                    <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                                        <Plus className="h-4 w-4 mr-2" />
                                        Tambah Bank Soal
                                    </Button>
                                </Link>
                            </div>
                        </div>

                        {/* Statistics Cards */}
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
                            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
                                <CardContent className="p-4 text-center">
                                    <BookOpen className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {statistics.total_banks}
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Total Bank</div>
                                </CardContent>
                            </Card>

                            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
                                <CardContent className="p-4 text-center">
                                    <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-600" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {statistics.active_banks}
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Aktif</div>
                                </CardContent>
                            </Card>

                            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
                                <CardContent className="p-4 text-center">
                                    <FileText className="h-8 w-8 mx-auto mb-2 text-yellow-600" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {statistics.draft_banks}
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Draft</div>
                                </CardContent>
                            </Card>

                            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
                                <CardContent className="p-4 text-center">
                                    <XCircle className="h-8 w-8 mx-auto mb-2 text-red-600" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {statistics.inactive_banks}
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Tidak Aktif</div>
                                </CardContent>
                            </Card>

                            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
                                <CardContent className="p-4 text-center">
                                    <Target className="h-8 w-8 mx-auto mb-2 text-purple-600" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {statistics.total_questions}
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Total Soal</div>
                                </CardContent>
                            </Card>

                            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
                                <CardContent className="p-4 text-center">
                                    <Globe className="h-8 w-8 mx-auto mb-2 text-indigo-600" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {statistics.public_banks}
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Publik</div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="max-w-9xl mx-auto px-0 pb-8 rounded-lg mt-4">
                    <Card className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm shadow-xl border-0">
                        <CardHeader className="border-b border-gray-200 dark:border-gray-700 p-6">
                            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                                <CardTitle className="text-xl font-semibold text-gray-900 dark:text-white">
                                    Daftar Bank Soal
                                </CardTitle>

                                {/* Search and Filters */}
                                <div className="flex flex-col lg:flex-row gap-3 w-full lg:w-auto">
                                    <div className="flex gap-2">
                                        <Input
                                            placeholder="Cari bank soal..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            onKeyPress={handleKeyPress}
                                            className="w-full sm:w-64"
                                        />
                                        <Button onClick={handleSearchClick} variant="outline">
                                            <Search className="h-4 w-4" />
                                        </Button>
                                    </div>

                                    <div className="flex flex-wrap gap-2">
                                        <Select value={subjectFilter} onValueChange={(value) => handleFilterChange('subject', value)}>
                                            <SelectTrigger className="w-full sm:w-32">
                                                <SelectValue placeholder="Mata Pelajaran" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">Semua Mata Pelajaran</SelectItem>
                                                {subjects.map((subject) => (
                                                    <SelectItem key={subject.id} value={subject.id.toString()}>
                                                        {subject.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>

                                        <Select value={statusFilter} onValueChange={(value) => handleFilterChange('status', value)}>
                                            <SelectTrigger className="w-full sm:w-32">
                                                <SelectValue placeholder="Status" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">All Status</SelectItem>
                                                {statuses.map((status) => (
                                                    <SelectItem key={status.value} value={status.value}>
                                                        {status.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>

                                        <Select value={difficultyFilter} onValueChange={(value) => handleFilterChange('difficulty', value)}>
                                            <SelectTrigger className="w-full sm:w-32">
                                                <SelectValue placeholder="Tingkat Kesulitan" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">Semua Tingkat</SelectItem>
                                                {difficultyLevels.map((level) => (
                                                    <SelectItem key={level.value} value={level.value}>
                                                        {level.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>

                                        <Select value={questionTypeFilter} onValueChange={(value) => handleFilterChange('questionType', value)}>
                                            <SelectTrigger className="w-full sm:w-32">
                                                <SelectValue placeholder="Tipe Soal" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">Semua Tipe</SelectItem>
                                                {questionTypes.map((type) => (
                                                    <SelectItem key={type.value} value={type.value}>
                                                        {type.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>

                                        <Select value={publicFilter} onValueChange={(value) => handleFilterChange('public', value)}>
                                            <SelectTrigger className="w-full sm:w-32">
                                                <SelectValue placeholder="Akses" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">Semua Akses</SelectItem>
                                                <SelectItem value="true">Publik</SelectItem>
                                                <SelectItem value="false">Private</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    {/* Reset Filter Button */}
                                    {hasActiveFilters() && (
                                        <Button
                                            onClick={handleResetFilters}
                                            variant="outline"
                                            size="sm"
                                            className="text-gray-600 hover:text-gray-800"
                                        >
                                            <XCircle className="h-4 w-4 mr-1" />
                                            Reset
                                        </Button>
                                    )}
                                </div>
                            </div>

                            {/* Active Filters Indicator */}
                            {hasActiveFilters() && (
                                <div className="flex flex-wrap gap-2 mt-4">
                                    <span className="text-sm text-gray-600 dark:text-gray-400">Filter aktif:</span>
                                    {searchTerm.trim() !== '' && (
                                        <Badge variant="secondary" className="text-xs">
                                            Pencarian: "{searchTerm.trim()}"
                                        </Badge>
                                    )}
                                    {subjectFilter !== 'all' && (
                                        <Badge variant="secondary" className="text-xs">
                                            Mata Pelajaran: {subjects.find(s => s.id.toString() === subjectFilter)?.name}
                                        </Badge>
                                    )}
                                    {statusFilter !== 'all' && (
                                        <Badge variant="secondary" className="text-xs">
                                            Status: {statuses.find(s => s.value === statusFilter)?.label}
                                        </Badge>
                                    )}
                                    {difficultyFilter !== 'all' && (
                                        <Badge variant="secondary" className="text-xs">
                                            Kesulitan: {difficultyLevels.find(d => d.value === difficultyFilter)?.label}
                                        </Badge>
                                    )}
                                    {questionTypeFilter !== 'all' && (
                                        <Badge variant="secondary" className="text-xs">
                                            Tipe: {questionTypes.find(t => t.value === questionTypeFilter)?.label}
                                        </Badge>
                                    )}
                                    {publicFilter !== 'all' && (
                                        <Badge variant="secondary" className="text-xs">
                                            Akses: {publicFilter === 'true' ? 'Publik' : 'Private'}
                                        </Badge>
                                    )}
                                </div>
                            )}

                            {/* Bulk Actions */}
                            {selectedBanks.length > 0 && (
                                <div className="flex flex-wrap gap-2 mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                                    <span className="text-sm text-blue-700 dark:text-blue-300 mr-3">
                                        {selectedBanks.length} item dipilih
                                    </span>
                                    <Button
                                        onClick={() => handleBulkAction('activate')}
                                        size="sm"
                                        variant="outline"
                                        className="text-green-600 border-green-600 hover:bg-green-50"
                                        disabled={isLoading}
                                    >
                                        <CheckCircle className="h-4 w-4 mr-1" />
                                        Aktifkan
                                    </Button>
                                    <Button
                                        onClick={() => handleBulkAction('deactivate')}
                                        size="sm"
                                        variant="outline"
                                        className="text-orange-600 border-orange-600 hover:bg-orange-50"
                                        disabled={isLoading}
                                    >
                                        <XCircle className="h-4 w-4 mr-1" />
                                        Nonaktifkan
                                    </Button>
                                    <Button
                                        onClick={() => handleBulkAction('draft')}
                                        size="sm"
                                        variant="outline"
                                        className="text-yellow-600 border-yellow-600 hover:bg-yellow-50"
                                        disabled={isLoading}
                                    >
                                        <FileText className="h-4 w-4 mr-1" />
                                        Draft
                                    </Button>
                                    <Button
                                        onClick={() => handleBulkAction('delete')}
                                        size="sm"
                                        variant="outline"
                                        className="text-red-600 border-red-600 hover:bg-red-50"
                                        disabled={isLoading}
                                    >
                                        <Trash2 className="h-4 w-4 mr-1" />
                                        Hapus
                                    </Button>
                                </div>
                            )}
                        </CardHeader>

                        <CardContent className="p-0">
                            {/* Table */}
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-gray-50 dark:bg-gray-800/50">
                                        <tr>
                                            <th className="px-6 py-3 text-left">
                                                <Checkbox
                                                    checked={selectedBanks.length === questionBanks.data.length && questionBanks.data.length > 0}
                                                    onCheckedChange={handleSelectAll}
                                                />
                                            </th>
                                            <th
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer hover:text-gray-700 dark:hover:text-gray-300"
                                                onClick={() => handleSort('name')}
                                            >
                                                <div className="flex items-center">
                                                    Bank Soal
                                                    {getSortIcon('name')}
                                                </div>
                                            </th>
                                            <th
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer hover:text-gray-700 dark:hover:text-gray-300"
                                                onClick={() => handleSort('code')}
                                            >
                                                <div className="flex items-center">
                                                    Kode
                                                    {getSortIcon('code')}
                                                </div>
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                                Mata Pelajaran
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                                Tingkat Kesulitan
                                            </th>
                                            <th
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer hover:text-gray-700 dark:hover:text-gray-300"
                                                onClick={() => handleSort('total_questions')}
                                            >
                                                <div className="flex items-center">
                                                    Total Soal
                                                    {getSortIcon('total_questions')}
                                                </div>
                                            </th>
                                            <th
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer hover:text-gray-700 dark:hover:text-gray-300"
                                                onClick={() => handleSort('status')}
                                            >
                                                <div className="flex items-center">
                                                    Status
                                                    {getSortIcon('status')}
                                                </div>
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                                Akses
                                            </th>
                                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                                Aksi
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                        {questionBanks.data.map((bank) => (
                                            <tr key={bank.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <Checkbox
                                                        checked={selectedBanks.includes(bank.id)}
                                                        onCheckedChange={(checked) => handleSelectBank(bank.id, checked as boolean)}
                                                    />
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                                                        <div>
                                                            <div className="text-sm font-medium text-gray-900 dark:text-white">
                                                                {bank.name}
                                                            </div>
                                                            {bank.description && (
                                                                <div className="text-sm text-gray-500 dark:text-gray-400 truncate max-w-xs">
                                                                    {bank.description}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300 rounded-md">
                                                        {bank.code}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-900 dark:text-white">
                                                        {bank.subject.name}
                                                    </div>
                                                    <div className="text-xs text-gray-500 dark:text-gray-400">
                                                        {bank.subject.code}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`px-2 py-1 text-xs capitalize font-medium rounded-md ${getDifficultyColor(bank.difficulty_level)}`}>
                                                        {bank.difficulty_level}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center">
                                                        <Target className="h-4 w-4 text-gray-400 mr-1" />
                                                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                                                            {bank.total_questions}
                                                        </span>
                                                        {bank.time_limit && (
                                                            <div className="ml-2 flex items-center text-xs text-gray-500">
                                                                <Clock className="h-3 w-3 mr-1" />
                                                                {bank.time_limit}m
                                                            </div>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap capitalize">
                                                    <Badge variant={getStatusBadgeVariant(bank.status)}>
                                                        {bank.status}
                                                    </Badge>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center">
                                                        {bank.is_public ? (
                                                            <Globe className="h-4 w-4 text-green-500" />
                                                        ) : (
                                                            <Lock className="h-4 w-4 text-gray-400" />
                                                        )}
                                                        <span className="ml-1 text-xs text-gray-500">
                                                            {bank.is_public ? 'Publik' : 'Private'}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right">
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button variant="ghost" size="sm">
                                                                <MoreHorizontal className="h-4 w-4" />
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end">
                                                            <DropdownMenuItem asChild>
                                                                <Link href={route('admin.question-banks.show', bank.id)}>
                                                                    <Eye className="h-4 w-4 mr-2" />
                                                                    Lihat
                                                                </Link>
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem asChild>
                                                                <Link href={route('admin.question-banks.edit', bank.id)}>
                                                                    <Edit className="h-4 w-4 mr-2" />
                                                                    Edit
                                                                </Link>
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem
                                                                onClick={() => handleDelete(bank)}
                                                                className="text-red-600 focus:text-red-600"
                                                            >
                                                                <Trash2 className="h-4 w-4 mr-2" />
                                                                Hapus
                                                            </DropdownMenuItem>
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Empty State */}
                            {questionBanks.data.length === 0 && (
                                <div className="text-center py-12">
                                    <BookOpen className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                                        Belum ada bank soal
                                    </h3>
                                    <p className="text-gray-500 dark:text-gray-400 mb-6">
                                        Mulai dengan membuat bank soal pertama Anda.
                                    </p>
                                    <Link href={route('admin.question-banks.create')}>
                                        <Button>
                                            <Plus className="h-4 w-4 mr-2" />
                                            Tambah Bank Soal
                                        </Button>
                                    </Link>
                                </div>
                            )}

                            {/* Pagination */}
                            {questionBanks.data.length > 0 && (
                                <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700">
                                    <div className="flex items-center justify-between">
                                        <div className="text-sm text-gray-700 dark:text-gray-300">
                                            Menampilkan {questionBanks.data.length} dari {questionBanks.total} data
                                        </div>
                                        <div className="flex gap-2">
                                            {questionBanks.links.map((link, index) => (
                                                <Button
                                                    key={index}
                                                    variant={link.active ? "default" : "outline"}
                                                    size="sm"
                                                    onClick={() => link.url && router.visit(link.url)}
                                                    disabled={!link.url}
                                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
