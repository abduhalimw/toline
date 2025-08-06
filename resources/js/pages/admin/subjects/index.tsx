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
    ChevronDown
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
    description: string;
    status: string;
    creator: {
        id: number;
        name: string;
    };
    created_at: string;
    updated_at: string;
}

interface Statistics {
    total_subjects: number;
    active_subjects: number;
    inactive_subjects: number;
}

interface Category {
    value: string;
    label: string;
}

interface Status {
    value: string;
    label: string;
}

interface Props {
    subjects: {
        data: Subject[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        links: any[];
    };
    statistics: Statistics;
    statuses?: Status[];
    filters: {
        search?: string;
        status?: string;
        sort?: string;
        order?: string;
    };
}

export default function SubjectsIndex({ subjects, statistics, statuses = [], filters }: Props) {
    const [selectedSubjects, setSelectedSubjects] = useState<number[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status && filters.status !== '' ? filters.status : 'all');

    const handleSearch = (immediate = false) => {
        const params: Record<string, string> = {};

        if (searchTerm.trim()) {
            params.search = searchTerm.trim();
        }
        if (statusFilter !== 'all') {
            params.status = statusFilter;
        }
        if (filters.sort) {
            params.sort = filters.sort;
        }
        if (filters.order) {
            params.order = filters.order;
        }

        router.get(route('admin.subjects.index'), params, {
            preserveState: true,
            preserveScroll: true,
            replace: immediate, // Use replace for immediate searches to avoid history pollution
        });
    };

    const handleSort = (field: string) => {
        const order = filters.sort === field && filters.order === 'asc' ? 'desc' : 'asc';
        const params: Record<string, string> = {};

        if (searchTerm.trim()) {
            params.search = searchTerm.trim();
        }
        if (statusFilter !== 'all') {
            params.status = statusFilter;
        }
        params.sort = field;
        params.order = order;

        router.get(route('admin.subjects.index'), params, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const handleStatusChange = (value: string) => {
        setStatusFilter(value);
        // Trigger search immediately when status changes
        setTimeout(() => {
            const params: Record<string, string> = {};

            if (searchTerm.trim()) {
                params.search = searchTerm.trim();
            }
            if (value !== 'all') {
                params.status = value;
            }
            if (filters.sort) {
                params.sort = filters.sort;
            }
            if (filters.order) {
                params.order = filters.order;
            }

            router.get(route('admin.subjects.index'), params, {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            });
        }, 100);
    };

    const handleResetFilters = () => {
        setSearchTerm('');
        setStatusFilter('all');
        router.get(route('admin.subjects.index'), {}, {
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
            setSelectedSubjects(subjects.data.map(subject => subject.id));
        } else {
            setSelectedSubjects([]);
        }
    };

    const handleSelectSubject = (subjectId: number, checked: boolean) => {
        if (checked) {
            setSelectedSubjects([...selectedSubjects, subjectId]);
        } else {
            setSelectedSubjects(selectedSubjects.filter(id => id !== subjectId));
        }
    };

    const handleBulkAction = async (action: string) => {
        if (selectedSubjects.length === 0) {
            Swal.fire({
                icon: 'warning',
                title: 'Tidak ada data yang dipilih',
                text: 'Silakan pilih mata pelajaran terlebih dahulu.',
            });
            return;
        }

        const actionText = action === 'delete' ? 'menghapus' :
                          action === 'activate' ? 'mengaktifkan' : 'menonaktifkan';

        const result = await Swal.fire({
            title: `Konfirmasi ${actionText}`,
            text: `Apakah Anda yakin ingin ${actionText} ${selectedSubjects.length} mata pelajaran?`,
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
                const response = await axios.post(route('admin.subjects.bulk-action'), {
                    action: action,
                    subject_ids: selectedSubjects
                });

                if (response.data.success) {
                    Swal.fire({
                        icon: 'success',
                        title: 'Berhasil!',
                        text: response.data.message,
                        timer: 2000,
                        showConfirmButton: false
                    });
                    setSelectedSubjects([]);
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

    const handleDelete = async (subject: Subject) => {
        const result = await Swal.fire({
            title: 'Konfirmasi Hapus',
            text: `Apakah Anda yakin ingin menghapus mata pelajaran "${subject.name}"?`,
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
                const response = await axios.delete(route('admin.subjects.destroy', subject.id));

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
            const response = await axios.get(route('admin.subjects.export'), {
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
        return status === 'active' ? 'default' : 'secondary';
    };

    const getSortIcon = (field: string) => {
        if (filters.sort !== field) {
            return null;
        }
        return filters.order === 'asc' ?
            <ChevronUp className="h-4 w-4 inline ml-1" /> :
            <ChevronDown className="h-4 w-4 inline ml-1" />;
    };

    return (
        <AppLayout>
            <Head title="Manajemen Mata Pelajaran - TOONLINE" />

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
                                        Manajemen Mata Pelajaran
                                    </h1>
                                </div>
                                <p className="text-lg text-gray-600 dark:text-gray-300">
                                    Kelola mata pelajaran untuk bank soal dan tryout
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
                                <Link href={route('admin.subjects.create')}>
                                    <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                                        <Plus className="h-4 w-4 mr-2" />
                                        Tambah Mata Pelajaran
                                    </Button>
                                </Link>
                            </div>
                        </div>

                        {/* Statistics Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-3 gap-4 mb-8">
                            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
                                <CardContent className="p-4 text-center">
                                    <BookOpen className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {statistics.total_subjects}
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Total</div>
                                </CardContent>
                            </Card>

                            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
                                <CardContent className="p-4 text-center">
                                    <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-600" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {statistics.active_subjects}
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Aktif</div>
                                </CardContent>
                            </Card>

                            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
                                <CardContent className="p-4 text-center">
                                    <XCircle className="h-8 w-8 mx-auto mb-2 text-red-600" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {statistics.inactive_subjects}
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Tidak Aktif</div>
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
                                    Daftar Mata Pelajaran
                                </CardTitle>

                                {/* Search and Filters */}
                                <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
                                    <div className="flex gap-2">
                                        <Input
                                            placeholder="Cari mata pelajaran..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            onKeyPress={handleKeyPress}
                                            className="w-full sm:w-64"
                                        />
                                        <Button onClick={handleSearchClick} variant="outline">
                                            <Search className="h-4 w-4" />
                                        </Button>
                                    </div>

                                    <Select value={statusFilter} onValueChange={handleStatusChange}>
                                        <SelectTrigger className="w-full sm:w-32">
                                            <SelectValue placeholder="Status" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All Status</SelectItem>
                                            {statuses && Array.isArray(statuses) && statuses.length > 0 && statuses
                                                .filter(status => status && typeof status === 'object' && status.value && typeof status.value === 'string' && status.value.trim() !== '')
                                                .map((status) => (
                                                    <SelectItem key={status.value} value={status.value}>
                                                        {status.label || status.value}
                                                    </SelectItem>
                                                ))}
                                        </SelectContent>
                                    </Select>

                                    {/* Reset Filter Button - only show if filters are active */}
                                    {(searchTerm.trim() !== '' || statusFilter !== 'all') && (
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

                                {/* Active Filters Indicator */}
                                {(searchTerm.trim() !== '' || statusFilter !== 'all') && (
                                    <div className="flex flex-wrap gap-2 mt-2">
                                        <span className="text-sm text-gray-600 dark:text-gray-400">Filter aktif:</span>
                                        {searchTerm.trim() !== '' && (
                                            <Badge variant="secondary" className="text-xs">
                                                Pencarian: "{searchTerm.trim()}"
                                            </Badge>
                                        )}
                                        {statusFilter !== 'all' && (
                                            <Badge variant="secondary" className="text-xs">
                                                Status: {statuses?.find(s => s.value === statusFilter)?.label || statusFilter}
                                            </Badge>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Bulk Actions */}
                            {selectedSubjects.length > 0 && (
                                <div className="flex flex-wrap gap-2 mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                                    <span className="text-sm text-blue-700 dark:text-blue-300 mr-3">
                                        {selectedSubjects.length} item dipilih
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
                                                    checked={selectedSubjects.length === subjects.data.length && subjects.data.length > 0}
                                                    onCheckedChange={handleSelectAll}
                                                />
                                            </th>
                                            <th
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer hover:text-gray-700 dark:hover:text-gray-300"
                                                onClick={() => handleSort('name')}
                                            >
                                                <div className="flex items-center">
                                                    Mata Pelajaran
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
                                                Dibuat Oleh
                                            </th>
                                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                                Aksi
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                        {subjects.data.map((subject) => (
                                            <tr key={subject.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <Checkbox
                                                        checked={selectedSubjects.includes(subject.id)}
                                                        onCheckedChange={(checked) => handleSelectSubject(subject.id, checked as boolean)}
                                                    />
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                                                        <div>
                                                            <div className="text-sm font-medium text-gray-900 dark:text-white">
                                                                {subject.name}
                                                            </div>
                                                            {subject.description && (
                                                                <div className="text-sm text-gray-500 dark:text-gray-400 truncate max-w-xs">
                                                                    {subject.description}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300 rounded-md">
                                                        {subject.code}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <Badge variant={getStatusBadgeVariant(subject.status)}>
                                                        {subject.status === 'active' ? 'Aktif' : 'Tidak Aktif'}
                                                    </Badge>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm text-gray-900 dark:text-white">
                                                        {subject.creator.name}
                                                    </div>
                                                    <div className="text-sm text-gray-500 dark:text-gray-400">
                                                        {new Date(subject.created_at).toLocaleDateString('id-ID')}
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
                                                                <Link href={route('admin.subjects.show', subject.id)}>
                                                                    <Eye className="h-4 w-4 mr-2" />
                                                                    Lihat
                                                                </Link>
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem asChild>
                                                                <Link href={route('admin.subjects.edit', subject.id)}>
                                                                    <Edit className="h-4 w-4 mr-2" />
                                                                    Edit
                                                                </Link>
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem
                                                                onClick={() => handleDelete(subject)}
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
                            {subjects.data.length === 0 && (
                                <div className="text-center py-12">
                                    <BookOpen className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                                        Belum ada mata pelajaran
                                    </h3>
                                    <p className="text-gray-500 dark:text-gray-400 mb-6">
                                        Mulai dengan membuat mata pelajaran pertama Anda.
                                    </p>
                                    <Link href={route('admin.subjects.create')}>
                                        <Button>
                                            <Plus className="h-4 w-4 mr-2" />
                                            Tambah Mata Pelajaran
                                        </Button>
                                    </Link>
                                </div>
                            )}

                            {/* Pagination */}
                            {subjects.data.length > 0 && (
                                <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700">
                                    <div className="flex items-center justify-between">
                                        <div className="text-sm text-gray-700 dark:text-gray-300">
                                            Menampilkan {subjects.data.length} dari {subjects.total} data
                                        </div>
                                        <div className="flex gap-2">
                                            {subjects.links.map((link, index) => (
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
