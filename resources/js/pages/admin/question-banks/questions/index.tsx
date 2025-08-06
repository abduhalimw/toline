import { useState, useCallback } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { useFlashMessages } from '@/hooks/use-flash-messages';
import {
    ArrowLeft,
    Plus,
    Search,
    Filter,
    MoreVertical,
    Edit,
    Trash2,
    Eye,
    Target,
    BookOpen,
    Clock,
    Hash,
    CheckCircle,
    XCircle,
    FileText,
    BarChart3,
    Download,
    ChevronDown,
    ChevronUp,
    RotateCcw
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from '@/components/ui/table';
import Swal from 'sweetalert2';
import axios from 'axios';

interface Question {
    id: number;
    type: string;
    type_name: string;
    question_text: string;
    points: number;
    status: string;
    status_name: string;
    status_color: string;
    order_number: number;
    total_options: number;
    correct_options: string[];
    can_delete: boolean;
    created_at: string;
}

interface QuestionBank {
    id: number;
    name: string;
    code: string;
    description: string;
    subject: {
        id: number;
        name: string;
        code: string;
    };
    question_type: string;
    question_type_label: string;
    status: string;
    status_label: string;
    status_color: string;
    total_questions: number;
    is_public: boolean;
}

interface Stats {
    total: number;
    active: number;
    draft: number;
    inactive: number;
    by_type: Record<string, number>;
}

interface Filters {
    search: string;
    type: string;
    status: string;
    sort: string;
    direction: string;
}

interface Props {
    questionBank: QuestionBank;
    questions: {
        data: Question[];
        links: any[];
        meta: any;
        last_page: number;
    };
    stats: Stats;
    filters: Filters;
    question_types: Record<string, string>;
    statuses: Record<string, string>;
}

export default function QuestionBankQuestions({
    questionBank,
    questions,
    stats,
    filters,
    question_types = {},
    statuses = {}
}: Props) {
    // Toast notifications
    useFlashMessages();

    // State
    const [selectedQuestions, setSelectedQuestions] = useState<number[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState(filters.search || '');

    // Handle search
    const handleSearch = useCallback((e?: React.FormEvent) => {
        e?.preventDefault();
        router.get(route('admin.question-banks.questions.index', questionBank.id), {
            ...filters,
            search: searchTerm,
        }, {
            preserveState: true,
            preserveScroll: true,
        });
    }, [searchTerm, filters, questionBank.id]);

    // Handle filter change
    const handleFilterChange = useCallback((key: string, value: string) => {
        router.get(route('admin.question-banks.questions.index', questionBank.id), {
            ...filters,
            [key]: value,
        }, {
            preserveState: true,
            preserveScroll: true,
        });
    }, [filters, questionBank.id]);

    // Handle sorting
    const handleSort = useCallback((field: string) => {
        const direction = filters.sort === field && filters.direction === 'asc' ? 'desc' : 'asc';
        router.get(route('admin.question-banks.questions.index', questionBank.id), {
            ...filters,
            sort: field,
            direction,
        }, {
            preserveState: true,
            preserveScroll: true,
        });
    }, [filters, questionBank.id]);

    // Handle reset filters
    const handleResetFilters = useCallback(() => {
        setSearchTerm('');
        router.get(route('admin.question-banks.questions.index', questionBank.id), {}, {
            preserveState: true,
            preserveScroll: true,
        });
    }, [questionBank.id]);

    // Handle select all
    const handleSelectAll = useCallback((checked: boolean) => {
        if (checked) {
            setSelectedQuestions(questions.data.map(q => q.id));
        } else {
            setSelectedQuestions([]);
        }
    }, [questions.data]);

    // Handle select question
    const handleSelectQuestion = useCallback((questionId: number, checked: boolean) => {
        if (checked) {
            setSelectedQuestions(prev => [...prev, questionId]);
        } else {
            setSelectedQuestions(prev => prev.filter(id => id !== questionId));
        }
    }, []);

    // Handle bulk action
    const handleBulkAction = useCallback(async (action: string) => {
        if (selectedQuestions.length === 0) {
            Swal.fire({
                title: 'Peringatan',
                text: 'Pilih minimal satu pertanyaan',
                icon: 'warning',
                confirmButtonText: 'OK'
            });
            return;
        }

        const actionTexts = {
            delete: 'menghapus',
            activate: 'mengaktifkan',
            deactivate: 'menonaktifkan',
            draft: 'menjadikan draft'
        };

        const result = await Swal.fire({
            title: 'Konfirmasi',
            text: `Apakah Anda yakin ingin ${actionTexts[action as keyof typeof actionTexts]} ${selectedQuestions.length} pertanyaan?`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Ya',
            cancelButtonText: 'Batal'
        });

        if (!result.isConfirmed) return;

        setIsLoading(true);
        try {
            const response = await axios.post(
                route('admin.question-banks.questions.bulk-action', questionBank.id),
                {
                    action,
                    question_ids: selectedQuestions
                }
            );

            if (response.data.success) {
                await Swal.fire({
                    title: 'Berhasil!',
                    text: response.data.message,
                    icon: 'success',
                    confirmButtonText: 'OK'
                });

                setSelectedQuestions([]);
                router.reload();
            }
        } catch (error: any) {
            console.error('Bulk action failed:', error);
            Swal.fire({
                title: 'Error!',
                text: error.response?.data?.message || 'Terjadi kesalahan',
                icon: 'error',
                confirmButtonText: 'OK'
            });
        } finally {
            setIsLoading(false);
        }
    }, [selectedQuestions, questionBank.id]);

    // Handle delete question
    const handleDeleteQuestion = useCallback(async (question: Question) => {
        if (!question.can_delete) {
            Swal.fire({
                title: 'Tidak Dapat Dihapus',
                text: 'Pertanyaan ini tidak dapat dihapus karena sudah digunakan dalam tryout',
                icon: 'warning',
                confirmButtonText: 'OK'
            });
            return;
        }

        const result = await Swal.fire({
            title: 'Konfirmasi Hapus',
            text: 'Apakah Anda yakin ingin menghapus pertanyaan ini?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Ya, Hapus',
            cancelButtonText: 'Batal',
            confirmButtonColor: '#dc2626'
        });

        if (!result.isConfirmed) return;

        setIsLoading(true);
        try {
            const response = await axios.delete(
                route('admin.question-banks.questions.destroy', [questionBank.id, question.id])
            );

            if (response.data.success) {
                await Swal.fire({
                    title: 'Berhasil!',
                    text: response.data.message,
                    icon: 'success',
                    confirmButtonText: 'OK'
                });

                router.reload();
            }
        } catch (error: any) {
            console.error('Delete failed:', error);
            Swal.fire({
                title: 'Error!',
                text: error.response?.data?.message || 'Terjadi kesalahan saat menghapus',
                icon: 'error',
                confirmButtonText: 'OK'
            });
        } finally {
            setIsLoading(false);
        }
    }, [questionBank.id]);


    // Get status badge variant
    const getStatusBadgeVariant = (status: string) => {
        switch (status) {
            case 'active': return 'default';
            case 'inactive': return 'secondary';
            case 'draft': return 'outline';
            default: return 'secondary';
        }
    };

    // Get type icon
    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'multiple_choice': return <Target className="h-4 w-4" />;
            case 'essay': return <FileText className="h-4 w-4" />;
            case 'checkbox': return <CheckCircle className="h-4 w-4" />;
            case 'short_answer': return <Edit className="h-4 w-4" />;
            default: return <BookOpen className="h-4 w-4" />;
        }
    };

    // Check if has active filters
    const hasActiveFilters = () => {
        return filters.search ||
               (filters.type && filters.type !== 'all') ||
               (filters.status && filters.status !== 'all');
    };

    console.log(questions);

    return (
        <AppLayout>
            <Head title={`Soal - ${questionBank.name}`} />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <Button variant="outline" size="sm" asChild>
                            <Link href="/admin/question-banks">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Kembali ke Bank Soal
                            </Link>
                        </Button>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">Kelola Soal</h1>
                            <p className="text-muted-foreground">
                                {questionBank.name} ({questionBank.code})
                            </p>
                        </div>
                    </div>

                    <Button asChild>
                        <Link href={route('admin.question-banks.questions.create', questionBank.id)}>
                            <Plus className="mr-2 h-4 w-4" />
                            Tambah Soal
                        </Link>
                    </Button>
                </div>

                {/* Statistics Cards */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardContent className="p-4">
                            <div className="flex items-center">
                                <div className="p-2 rounded-lg bg-blue-500">
                                    <Target className="h-5 w-5 text-white" />
                                </div>
                                <div className="ml-3">
                                    <p className="text-sm font-medium text-muted-foreground">Total Soal</p>
                                    <p className="text-xl font-bold">{stats.total}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-4">
                            <div className="flex items-center">
                                <div className="p-2 rounded-lg bg-green-500">
                                    <CheckCircle className="h-5 w-5 text-white" />
                                </div>
                                <div className="ml-3">
                                    <p className="text-sm font-medium text-muted-foreground">Aktif</p>
                                    <p className="text-xl font-bold">{stats.active}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-4">
                            <div className="flex items-center">
                                <div className="p-2 rounded-lg bg-yellow-500">
                                    <FileText className="h-5 w-5 text-white" />
                                </div>
                                <div className="ml-3">
                                    <p className="text-sm font-medium text-muted-foreground">Draft</p>
                                    <p className="text-xl font-bold">{stats.draft}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-4">
                            <div className="flex items-center">
                                <div className="p-2 rounded-lg bg-red-500">
                                    <XCircle className="h-5 w-5 text-white" />
                                </div>
                                <div className="ml-3">
                                    <p className="text-sm font-medium text-muted-foreground">Tidak Aktif</p>
                                    <p className="text-xl font-bold">{stats.inactive}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Filters */}
                <Card>
                    <CardContent className="p-6">
                        <div className="flex flex-col lg:flex-row gap-4">
                            {/* Search */}
                            <form onSubmit={handleSearch} className="flex-1">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                                    <Input
                                        placeholder="Cari pertanyaan..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="pl-10"
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                handleSearch(e);
                                            }
                                        }}
                                    />
                                </div>
                            </form>

                            {/* Filters */}
                            <div className="flex flex-wrap gap-2">
                                <Select
                                    value={filters.type || 'all'}
                                    onValueChange={(value) => handleFilterChange('type', value)}
                                >
                                    <SelectTrigger className="w-40">
                                        <SelectValue placeholder="Tipe" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Semua Tipe</SelectItem>
                                        {Object.entries(question_types).map(([key, value]) => (
                                            <SelectItem key={key} value={key}>{value}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>

                                <Select
                                    value={filters.status || 'all'}
                                    onValueChange={(value) => handleFilterChange('status', value)}
                                >
                                    <SelectTrigger className="w-40">
                                        <SelectValue placeholder="Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Semua Status</SelectItem>
                                        {Object.entries(statuses).map(([key, value]) => (
                                            <SelectItem key={key} value={key}>{value}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>

                                {hasActiveFilters() && (
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={handleResetFilters}
                                        className="flex items-center gap-2"
                                    >
                                        <RotateCcw className="h-4 w-4" />
                                        Reset
                                    </Button>
                                )}
                            </div>
                        </div>

                        {/* Bulk Actions */}
                        {selectedQuestions.length > 0 && (
                            <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-800">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-blue-800 dark:text-blue-200">
                                        {selectedQuestions.length} pertanyaan dipilih
                                    </span>
                                    <div className="flex gap-2">
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => handleBulkAction('activate')}
                                            disabled={isLoading}
                                        >
                                            <CheckCircle className="mr-1 h-3 w-3" />
                                            Aktifkan
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => handleBulkAction('deactivate')}
                                            disabled={isLoading}
                                        >
                                            <XCircle className="mr-1 h-3 w-3" />
                                            Nonaktifkan
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => handleBulkAction('draft')}
                                            disabled={isLoading}
                                        >
                                            <FileText className="mr-1 h-3 w-3" />
                                            Draft
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="destructive"
                                            onClick={() => handleBulkAction('delete')}
                                            disabled={isLoading}
                                        >
                                            <Trash2 className="mr-1 h-3 w-3" />
                                            Hapus
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Questions Table */}
                <Card>
                    <CardContent className="p-0">
                        {questions.data.length === 0 ? (
                            <div className="text-center py-12">
                                <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                <h3 className="text-lg font-medium text-muted-foreground mb-2">
                                    {hasActiveFilters() ? 'Tidak ada pertanyaan yang sesuai' : 'Belum ada pertanyaan'}
                                </h3>
                                <p className="text-muted-foreground mb-4">
                                    {hasActiveFilters()
                                        ? 'Coba ubah filter pencarian Anda'
                                        : 'Mulai dengan menambahkan pertanyaan pertama'
                                    }
                                </p>
                                {!hasActiveFilters() && (
                                    <Button asChild>
                                        <Link href={route('admin.question-banks.questions.create', questionBank.id)}>
                                            <Plus className="mr-2 h-4 w-4" />
                                            Tambah Pertanyaan Pertama
                                        </Link>
                                    </Button>
                                )}
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead className="w-12">
                                                <Checkbox
                                                    checked={selectedQuestions.length === questions.data.length}
                                                    onCheckedChange={handleSelectAll}
                                                />
                                            </TableHead>
                                            <TableHead
                                                className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800"
                                                onClick={() => handleSort('order_number')}
                                            >
                                                <div className="flex items-center gap-2">
                                                    <Hash className="h-4 w-4" />
                                                    Urutan
                                                    {filters.sort === 'order_number' && (
                                                        filters.direction === 'asc' ?
                                                        <ChevronUp className="h-4 w-4" /> :
                                                        <ChevronDown className="h-4 w-4" />
                                                    )}
                                                </div>
                                            </TableHead>
                                            <TableHead
                                                className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800"
                                                onClick={() => handleSort('type')}
                                            >
                                                <div className="flex items-center gap-2">
                                                    Tipe
                                                    {filters.sort === 'type' && (
                                                        filters.direction === 'asc' ?
                                                        <ChevronUp className="h-4 w-4" /> :
                                                        <ChevronDown className="h-4 w-4" />
                                                    )}
                                                </div>
                                            </TableHead>
                                            <TableHead>Pertanyaan</TableHead>
                                            <TableHead
                                                className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800"
                                                onClick={() => handleSort('points')}
                                            >
                                                <div className="flex items-center gap-2">
                                                    Poin
                                                    {filters.sort === 'points' && (
                                                        filters.direction === 'asc' ?
                                                        <ChevronUp className="h-4 w-4" /> :
                                                        <ChevronDown className="h-4 w-4" />
                                                    )}
                                                </div>
                                            </TableHead>
                                            <TableHead
                                                className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800"
                                                onClick={() => handleSort('status')}
                                            >
                                                <div className="flex items-center gap-2">
                                                    Status
                                                    {filters.sort === 'status' && (
                                                        filters.direction === 'asc' ?
                                                        <ChevronUp className="h-4 w-4" /> :
                                                        <ChevronDown className="h-4 w-4" />
                                                    )}
                                                </div>
                                            </TableHead>
                                            <TableHead className="w-16">Aksi</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {questions.data.map((question) => (
                                            <TableRow key={question.id}>
                                                <TableCell>
                                                    <Checkbox
                                                        checked={selectedQuestions.includes(question.id)}
                                                        onCheckedChange={(checked) =>
                                                            handleSelectQuestion(question.id, checked as boolean)
                                                        }
                                                    />
                                                </TableCell>
                                                <TableCell>
                                                    <span className="font-mono text-sm">#{question.order_number}</span>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        {getTypeIcon(question.type)}
                                                        <span className="text-sm">{question.type_name}</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="max-w-md">
                                                        <p className="text-sm line-clamp-2">
                                                            {question.question_text}
                                                        </p>
                                                        {question.total_options > 0 && (
                                                            <p className="text-xs text-muted-foreground mt-1">
                                                                {question.total_options} opsi •
                                                                Benar: {question.correct_options.join(', ')}
                                                            </p>
                                                        )}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant="outline">{question.points}</Badge>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant={getStatusBadgeVariant(question.status)}>
                                                        {question.status_name}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button variant="ghost" size="sm">
                                                                <MoreVertical className="h-4 w-4" />
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end">
                                                            {/* <DropdownMenuItem asChild>
                                                                <Link href={route('admin.question-banks.questions.show', [questionBank.id, question.id])}>
                                                                    <Eye className="mr-2 h-4 w-4" />
                                                                    Lihat
                                                                </Link>
                                                            </DropdownMenuItem> */}
                                                            <DropdownMenuItem asChild>
                                                                <Link href={route('admin.question-banks.questions.edit', [questionBank.id, question.id])}>
                                                                    <Edit className="mr-2 h-4 w-4" />
                                                                    Edit
                                                                </Link>
                                                            </DropdownMenuItem>
                                                            <DropdownMenuSeparator />
                                                            <DropdownMenuItem
                                                                onClick={() => handleDeleteQuestion(question)}
                                                                disabled={!question.can_delete || isLoading}
                                                                className="text-red-600 focus:text-red-600"
                                                            >
                                                                <Trash2 className="mr-2 h-4 w-4" />
                                                                Hapus
                                                            </DropdownMenuItem>
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Pagination */}
                {questions.last_page > 1 && (
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-muted-foreground">
                            Menampilkan {questions.meta.from} - {questions.meta.to} dari {questions.meta.total} pertanyaan
                        </p>
                        <div className="flex items-center space-x-2">
                            {questions.links.map((link, index) => (
                                <Button
                                    key={index}
                                    variant={link.active ? "default" : "outline"}
                                    size="sm"
                                    disabled={!link.url}
                                    onClick={() => {
                                        if (link.url) {
                                            router.visit(link.url, {
                                                preserveState: true,
                                                preserveScroll: true,
                                            });
                                        }
                                    }}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
