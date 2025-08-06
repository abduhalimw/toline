import { useState, useEffect } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    Plus, Eye, Edit, Trash2,
    Users, School, TrendingUp, MoreHorizontal,
    Archive, Play, Pause
} from 'lucide-react';
import Swal from 'sweetalert2';
import axios from 'axios';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { DataTable, Column, Filter as DataTableFilter, PaginationData } from '@/components/ui/data-table';

interface ClassData {
    id: string;
    name: string;
    code: string;
    description?: string;
    max_students: number;
    current_students: number;
    available_slots: number;
    occupancy_percentage: number;
    status: string;
    status_label: string;
    status_color: string;
    is_full: boolean;
    creator?: {
        id: number;
        name: string;
    };
    active_members_count: number;
    created_at: string;
    updated_at: string;
}

interface Statistics {
    total_classes: number;
    active_classes: number;
    total_students: number;
    full_classes: number;
    empty_classes: number;
    average_occupancy: number;
}

interface PaginatedClasses {
    data: ClassData[];
    links: Array<{
        url?: string;
        label: string;
        active: boolean;
    }>;
    meta: {
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number;
        to: number;
    };
}

interface Props {
    classes?: PaginatedClasses;
    statistics?: Statistics;
    statuses?: Record<string, string>;
    filters?: {
        search?: string;
        status?: string;
        capacity_filter?: string;
        sort?: string;
        order?: string;
    };
}

export default function ClassesIndex({
    classes: initialClasses,
    statistics,
    statuses = {},
    filters = {}
}: Props) {
    const [selectedClasses, setSelectedClasses] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isBulkActionLoading, setIsBulkActionLoading] = useState(false);

    // Safe initialization with proper null checks
    const [classes, setClasses] = useState<PaginatedClasses>(() => {
        if (!initialClasses) {
            return {
                data: [],
                links: [],
                meta: {
                    current_page: 1,
                    last_page: 1,
                    per_page: 10,
                    total: 0,
                    from: 0,
                    to: 0
                }
            };
        }
        return initialClasses;
    });

    const [localStatistics, setLocalStatistics] = useState<Statistics>(() => {
        if (!statistics) {
            return {
                total_classes: 0,
                active_classes: 0,
                total_students: 0,
                full_classes: 0,
                empty_classes: 0,
                average_occupancy: 0
            };
        }
        return statistics;
    });

    // Filter states dengan default values dan safe initialization
    const [searchTerm, setSearchTerm] = useState(() => {
        return (filters && typeof filters.search === 'string') ? filters.search : '';
    });
    const [selectedStatus, setSelectedStatus] = useState(() => {
        return (filters && typeof filters.status === 'string') ? filters.status : '';
    });
    const [selectedCapacityFilter, setSelectedCapacityFilter] = useState(() => {
        return (filters && typeof filters.capacity_filter === 'string') ? filters.capacity_filter : '';
    });
    const [sortField, setSortField] = useState(() => {
        return (filters && typeof filters.sort === 'string') ? filters.sort : 'created_at';
    });
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>(() => {
        const order = filters?.order;
        return (order === 'asc' || order === 'desc') ? order : 'desc';
    });

    // Debounced search
    useEffect(() => {
        const timer = setTimeout(() => {
            handleFilter();
        }, 500);

        return () => clearTimeout(timer);
    }, [searchTerm]);

    const handleFilter = () => {
        const params = new URLSearchParams();

        if (searchTerm) params.append('search', searchTerm);
        if (selectedStatus) params.append('status', selectedStatus);
        if (selectedCapacityFilter) params.append('capacity_filter', selectedCapacityFilter);
        if (sortField) params.append('sort', sortField);
        if (sortOrder) params.append('order', sortOrder);

        // Convert URLSearchParams to object safely
        const paramsObject: Record<string, string> = {};
        for (const [key, value] of params.entries()) {
            paramsObject[key] = value;
        }

        router.get('/admin/classes', paramsObject, {
            preserveState: true,
            preserveScroll: true,
            onStart: () => setIsLoading(true),
            onFinish: () => setIsLoading(false),
            onSuccess: (page) => {
                if (page.props.classes) {
                    setClasses(page.props.classes as PaginatedClasses);
                }
                if (page.props.statistics) {
                    setLocalStatistics(page.props.statistics as Statistics);
                }
            }
        });
    };

    const handleSort = (field: string, order: 'asc' | 'desc') => {
        setSortField(field);
        setSortOrder(order);

        // Trigger filter with new sort
        const params = new URLSearchParams();
        if (searchTerm) params.append('search', searchTerm);
        if (selectedStatus) params.append('status', selectedStatus);
        if (selectedCapacityFilter) params.append('capacity_filter', selectedCapacityFilter);
        params.append('sort', field);
        params.append('order', order);

        // Convert URLSearchParams to object safely
        const paramsObject: Record<string, string> = {};
        for (const [key, value] of params.entries()) {
            paramsObject[key] = value;
        }

        router.get('/admin/classes', paramsObject, {
            preserveState: true,
            preserveScroll: true,
            onStart: () => setIsLoading(true),
            onFinish: () => setIsLoading(false),
            onSuccess: (page) => {
                if (page.props.classes) {
                    setClasses(page.props.classes as PaginatedClasses);
                }
                if (page.props.statistics) {
                    setLocalStatistics(page.props.statistics as Statistics);
                }
            }
        });
    };

    const handleSelectAll = () => {
        if (!classes?.data || classes.data.length === 0) {
            setSelectedClasses([]);
            return;
        }

        if (selectedClasses.length === classes.data.length) {
            setSelectedClasses([]);
        } else {
            setSelectedClasses(classes.data.map(classItem => classItem.id));
        }
    };

    const handleSelectClass = (classItem: ClassData) => {
        setSelectedClasses(prev =>
            prev.includes(classItem.id)
                ? prev.filter(id => id !== classItem.id)
                : [...prev, classItem.id]
        );
    };

    const handleBulkAction = async (action: string) => {
        if (selectedClasses.length === 0) {
            await Swal.fire({
                title: 'Tidak Ada Kelas Dipilih',
                text: 'Silakan pilih kelas terlebih dahulu.',
                icon: 'warning'
            });
            return;
        }

        let title = '';
        let text = '';
        let confirmButtonText = '';

        switch (action) {
            case 'delete':
                title = 'Hapus Kelas';
                text = `Apakah Anda yakin ingin menghapus ${selectedClasses.length} kelas yang dipilih?`;
                confirmButtonText = 'Ya, Hapus!';
                break;
            case 'archive':
                title = 'Arsipkan Kelas';
                text = `Arsipkan ${selectedClasses.length} kelas yang dipilih?`;
                confirmButtonText = 'Ya, Arsipkan!';
                break;
            case 'activate':
                title = 'Aktifkan Kelas';
                text = `Aktifkan ${selectedClasses.length} kelas yang dipilih?`;
                confirmButtonText = 'Ya, Aktifkan!';
                break;
            case 'deactivate':
                title = 'Nonaktifkan Kelas';
                text = `Nonaktifkan ${selectedClasses.length} kelas yang dipilih?`;
                confirmButtonText = 'Ya, Nonaktifkan!';
                break;
        }

        const result = await Swal.fire({
            title: title,
            text: text,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: action === 'delete' ? '#ef4444' : '#3b82f6',
            cancelButtonColor: '#6b7280',
            confirmButtonText: confirmButtonText,
            cancelButtonText: 'Batal',
            reverseButtons: true
        });

        if (result.isConfirmed) {
            setIsBulkActionLoading(true);

            try {
                const response = await axios.post('/admin/classes/bulk-action', {
                    action: action,
                    class_ids: selectedClasses
                }, {
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content')
                    }
                });

                if (response.data.success) {
                    await Swal.fire({
                        title: 'Berhasil!',
                        text: response.data.message,
                        icon: 'success',
                        timer: 2000,
                        showConfirmButton: false
                    });

                    // Reset selection and refresh data
                    setSelectedClasses([]);
                    handleFilter();
                }
            } catch (error: any) {
                console.error('Bulk action error:', error);

                await Swal.fire({
                    title: 'Error!',
                    text: error.response?.data?.message || 'Gagal melakukan bulk action',
                    icon: 'error'
                });
            } finally {
                setIsBulkActionLoading(false);
            }
        }
    };

    const handleDeleteClass = async (classItem: ClassData) => {
        const result = await Swal.fire({
            title: 'Hapus Kelas',
            html: `
                <div className="text-left">
                    <p className="mb-3">Apakah Anda yakin ingin menghapus kelas ini?</p>
                    <div className="bg-gray-50 p-3 rounded-lg">
                        <div className="font-medium">${classItem.name}</div>
                        <div className="text-sm text-gray-600 mt-1">Kode: ${classItem.code}</div>
                        <div className="text-sm text-gray-600">Anggota: ${classItem.current_students}/${classItem.max_students}</div>
                    </div>
                    <p className="mt-3 text-sm text-red-600">
                        <strong>Peringatan:</strong> Tindakan ini tidak dapat dibatalkan.
                    </p>
                </div>
            `,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Ya, Hapus!',
            cancelButtonText: 'Batal',
            reverseButtons: true
        });

        if (result.isConfirmed) {
            try {
                const response = await axios.delete(`/admin/classes/${classItem.id}`, {
                    headers: {
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content')
                    }
                });

                if (response.data.success) {
                    await Swal.fire({
                        title: 'Berhasil!',
                        text: 'Kelas berhasil dihapus.',
                        icon: 'success',
                        timer: 2000,
                        showConfirmButton: false
                    });

                    // Refresh data
                    handleFilter();
                }
            } catch (error: any) {
                console.error('Delete error:', error);

                await Swal.fire({
                    title: 'Error!',
                    text: error.response?.data?.message || 'Gagal menghapus kelas',
                    icon: 'error'
                });
            }
        }
    };

    const handleExport = async () => {
        try {
            const params = new URLSearchParams();
            if (searchTerm) params.append('search', searchTerm);
            if (selectedStatus) params.append('status', selectedStatus);
            if (selectedCapacityFilter) params.append('capacity_filter', selectedCapacityFilter);

            const response = await axios.get(`/admin/classes/export?${params.toString()}`, {
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content')
                }
            });

            if (response.data.success) {
                // Create and download file
                const blob = new Blob([JSON.stringify(response.data.data, null, 2)], {
                    type: 'application/json'
                });
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = response.data.filename;
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);

                await Swal.fire({
                    title: 'Berhasil!',
                    text: 'Data kelas berhasil diekspor.',
                    icon: 'success',
                    timer: 2000,
                    showConfirmButton: false
                });
            }
        } catch (error: any) {
            console.error('Export error:', error);

            await Swal.fire({
                title: 'Error!',
                text: 'Gagal mengekspor data kelas',
                icon: 'error'
            });
        }
    };

    const clearFilters = () => {
        setSearchTerm('');
        setSelectedStatus('');
        setSelectedCapacityFilter('');
        setSortField('created_at');
        setSortOrder('desc');

        router.get('/admin/classes', {}, {
            preserveState: true,
            preserveScroll: true,
            onStart: () => setIsLoading(true),
            onFinish: () => setIsLoading(false),
            onSuccess: (page) => {
                if (page.props.classes) {
                    setClasses(page.props.classes as PaginatedClasses);
                }
                if (page.props.statistics) {
                    setLocalStatistics(page.props.statistics as Statistics);
                }
            }
        });
    };

    const formatNumber = (num: number | string | null | undefined): string => {
        const numValue = Number(num || 0);
        if (numValue >= 1000000) {
            return (numValue / 1000000).toFixed(1) + 'M';
        } else if (numValue >= 1000) {
            return (numValue / 1000).toFixed(1) + 'K';
        }
        return numValue.toString();
    };

    const getOccupancyColor = (percentage: number | string | null | undefined): string => {
        const numValue = Number(percentage || 0);
        if (numValue >= 90) return 'text-red-600';
        if (numValue >= 75) return 'text-yellow-600';
        if (numValue >= 50) return 'text-blue-600';
        return 'text-green-600';
    };

    // Define columns for DataTable
    const columns: Column<ClassData>[] = [
        {
            key: 'name',
            title: 'Kelas',
            sortable: true,
            render: (_, record) => (
                <div className="min-w-0 flex-1">
                    <div className="flex items-center space-x-2">
                        <p className="text-sm font-medium truncate">
                            {record.name}
                        </p>
                        {record.is_full && (
                            <Badge variant="destructive" className="text-xs">
                                Penuh
                            </Badge>
                        )}
                    </div>
                    {record.description && (
                        <p className="text-xs text-muted-foreground truncate mt-1">
                            {record.description}
                        </p>
                    )}
                    {record.creator && (
                        <p className="text-xs text-muted-foreground mt-1">
                            Dibuat oleh: {record.creator.name}
                        </p>
                    )}
                </div>
            ),
        },
        {
            key: 'code',
            title: 'Kode',
            sortable: true,
            render: (value) => (
                <span className="text-sm font-mono">{value}</span>
            ),
        },
        {
            key: 'capacity',
            title: 'Kapasitas',
            render: (_, record) => (
                <div className="text-sm">
                    <div className="font-medium">
                        {record.current_students}/{record.max_students}
                    </div>
                    <div className="text-xs text-muted-foreground">
                        {record.available_slots} slot tersisa
                    </div>
                </div>
            ),
        },
        {
            key: 'occupancy',
            title: 'Okupansi',
            render: (_, record) => (
                <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                        <Progress
                            value={record.occupancy_percentage}
                            className="flex-1 h-2 w-20"
                        />
                        <span className={`text-xs font-medium ${getOccupancyColor(record.occupancy_percentage)}`}>
                            {Number(record.occupancy_percentage || 0).toFixed(0)}%
                        </span>
                    </div>
                </div>
            ),
        },
        {
            key: 'status',
            title: 'Status',
            sortable: true,
            render: (_, record) => (
                <Badge
                    variant={
                        record.status === 'active' ? 'default' :
                        record.status === 'inactive' ? 'secondary' :
                        record.status === 'archived' ? 'outline' :
                        'outline'
                    }
                >
                    {record.status_label}
                </Badge>
            ),
        },
        {
            key: 'created_at',
            title: 'Dibuat',
            sortable: true,
            render: (value) => (
                <span className="text-sm text-muted-foreground">
                    {new Date(value).toLocaleDateString('id-ID')}
                </span>
            ),
        },
        {
            key: 'actions',
            title: 'Aksi',
            width: '80px',
            render: (_, record) => (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                        <DropdownMenuLabel>Aksi</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                            <Link href={`/admin/classes/${record.id}`}>
                                <Eye className="mr-2 h-4 w-4" />
                                Lihat Detail
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                            <Link href={`/admin/classes/${record.id}/edit`}>
                                <Edit className="mr-2 h-4 w-4" />
                                Edit
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            onClick={() => handleDeleteClass(record)}
                            className="text-red-600 focus:text-red-600"
                        >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Hapus
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            ),
        },
    ];

    // Define filters for DataTable
    const tableFilters: DataTableFilter[] = [
        {
            key: 'status',
            label: 'Status',
            value: selectedStatus,
            options: [
                { value: 'all', label: 'Semua Status' },
                ...Object.entries(statuses).map(([value, label]) => ({
                    value,
                    label: label as string
                }))
            ],
        },
        {
            key: 'capacity_filter',
            label: 'Kapasitas',
            value: selectedCapacityFilter,
            options: [
                { value: 'all', label: 'Semua Kapasitas' },
                { value: 'full', label: 'Kelas Penuh' },
                { value: 'available', label: 'Masih Tersedia' },
                { value: 'empty', label: 'Kelas Kosong' },
            ],
        },
    ];

    // Define bulk actions
    const bulkActions = [
        {
            key: 'activate',
            label: 'Aktifkan',
            action: () => handleBulkAction('activate'),
        },
        {
            key: 'deactivate',
            label: 'Nonaktifkan',
            action: () => handleBulkAction('deactivate'),
        },
        {
            key: 'archive',
            label: 'Arsipkan',
            action: () => handleBulkAction('archive'),
        },
        {
            key: 'delete',
            label: 'Hapus',
            action: () => handleBulkAction('delete'),
            className: 'text-red-600',
        },
    ];

    // Convert pagination data to DataTable format
    const paginationData: PaginationData = {
        current_page: classes?.meta?.current_page || 1,
        last_page: classes?.meta?.last_page || 1,
        per_page: classes?.meta?.per_page || 10,
        total: classes?.meta?.total || 0,
        from: classes?.meta?.from || 0,
        to: classes?.meta?.to || 0,
        links: classes?.links?.map(link => ({
            url: link.url || null,
            label: link.label,
            active: link.active,
        })) || [],
    };

    // Empty state component
    const emptyState = (
        <div className="flex flex-col items-center space-y-3">
            <School className="h-12 w-12 text-gray-400" />
            <div>
                <p className="text-lg font-medium">Belum ada kelas</p>
                <p className="text-muted-foreground">
                    Mulai dengan menambahkan kelas pertama
                </p>
            </div>
            <Button asChild>
                <Link href="/admin/classes/create">
                    <Plus className="mr-2 h-4 w-4" />
                    Tambah Kelas
                </Link>
            </Button>
        </div>
    );

    return (
        <AppLayout>
            <Head title="Manajemen Kelas" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Manajemen Kelas</h1>
                        <p className="text-muted-foreground">
                            Kelola kelas dan siswa dalam platform TOAPP
                        </p>
                    </div>
                    <Button asChild>
                        <Link href="/admin/classes/create">
                            <Plus className="mr-2 h-4 w-4" />
                            Tambah Kelas
                        </Link>
                    </Button>
                </div>

                {/* Statistics Cards */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center">
                                <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                                    <School className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-muted-foreground">Total Kelas</p>
                                    <p className="text-2xl font-bold">{formatNumber(localStatistics?.total_classes || 0)}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center">
                                <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                                    <Play className="h-4 w-4 text-green-600 dark:text-green-400" />
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-muted-foreground">Kelas Aktif</p>
                                    <p className="text-2xl font-bold">{formatNumber(localStatistics?.active_classes || 0)}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center">
                                <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                                    <Users className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-muted-foreground">Total Siswa</p>
                                    <p className="text-2xl font-bold">{formatNumber(localStatistics?.total_students || 0)}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center">
                                <div className="p-2 bg-red-100 dark:bg-red-900 rounded-lg">
                                    <Archive className="h-4 w-4 text-red-600 dark:text-red-400" />
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-muted-foreground">Kelas Penuh</p>
                                    <p className="text-2xl font-bold">{formatNumber(localStatistics?.full_classes || 0)}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center">
                                <div className="p-2 bg-gray-100 dark:bg-gray-900 rounded-lg">
                                    <Pause className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-muted-foreground">Kelas Kosong</p>
                                    <p className="text-2xl font-bold">{formatNumber(localStatistics?.empty_classes || 0)}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center">
                                <div className="p-2 bg-indigo-100 dark:bg-indigo-900 rounded-lg">
                                    <TrendingUp className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-muted-foreground">Rata-rata Okupansi</p>
                                    <p className="text-2xl font-bold">{Number(localStatistics?.average_occupancy || 0).toFixed(1)}%</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* DataTable */}
                <DataTable<ClassData>
                    data={classes?.data || []}
                    columns={columns}
                    pagination={paginationData}
                    loading={isLoading}
                    searchable={true}
                    searchPlaceholder="Cari kelas..."
                    searchValue={searchTerm}
                    onSearch={setSearchTerm}
                    filters={tableFilters}
                    onFilterChange={(key, value) => {
                        if (key === 'status') {
                            setSelectedStatus(value);
                        } else if (key === 'capacity_filter') {
                            setSelectedCapacityFilter(value);
                        }
                        // Trigger filter after state update
                        setTimeout(handleFilter, 0);
                    }}
                    sortField={sortField}
                    sortOrder={sortOrder}
                    onSort={handleSort}
                    selectable={true}
                    selectedRows={selectedClasses}
                    onRowSelect={handleSelectClass}
                    onSelectAll={handleSelectAll}
                    bulkActions={bulkActions}
                    exportable={true}
                    onExport={handleExport}
                    emptyState={emptyState}
                />
            </div>
        </AppLayout>
    );
}
 