import axios from '@/bootstrap';
import Swal from 'sweetalert2';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Column, DataTable, Filter } from '@/components/ui/data-table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useFlashMessages } from '@/hooks/use-flash-messages';
import AppLayout from '@/layouts/app-layout';
import type { SharedData } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { CheckCircle, Clock, Download, Edit, Eye, FileText, MoreHorizontal, Play, Plus, Target, Trash, Upload } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

interface Tryout {
    id: number;
    title: string;
    description: string;
    type: string;
    type_name: string;
    timer_type: string;
    timer_type_name: string;
    period_start: string;
    period_end: string;
    status: string;
    status_name: string;
    status_color: string;
    total_subtests: number;
    total_questions: number;
    total_participants: number;
    created_at: string;
    creator: {
        id: number;
        name: string;
        email: string;
    };
}

interface Statistics {
    total: number;
    published: number;
    draft: number;
    active: number;
    expired: number;
}

interface PageProps extends SharedData {
    tryouts: {
        data: Tryout[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number;
        to: number;
        links: Array<{
            url: string | null;
            label: string;
            active: boolean;
        }>;
    };
    statistics: Statistics;
    types: { [key: string]: string };
    statuses: { [key: string]: string };
    timer_types: { [key: string]: string };
    filters: {
        search?: string;
        type?: string;
        status?: string;
        timer_type?: string;
        creator_id?: string;
        date_from?: string;
        date_to?: string;
        sort?: string;
        order?: string;
    };
    can: {
        create: boolean;
        edit: boolean;
        delete: boolean;
        publish: boolean;
        export: boolean;
    };
}

export default function TryoutsIndex() {
    const { tryouts, statistics, types, statuses, timer_types, filters, can } = usePage<PageProps>().props;
    const [selectedTryouts, setSelectedTryouts] = useState<Tryout[]>([]);
    const [localTryouts, setLocalTryouts] = useState(tryouts.data);

    // Toast notifications
    useFlashMessages();

    // Sync localTryouts dengan tryouts.data saat ada perubahan
    useEffect(() => {
        setLocalTryouts(tryouts.data);
    }, [tryouts.data]);

    // Safe statistics with default values
    const safeStatistics = {
        total: statistics?.total || 0,
        published: statistics?.published || 0,
        draft: statistics?.draft || 0,
        active: statistics?.active || 0,
        expired: statistics?.expired || 0,
    };

    const handleSearch = useCallback(
        (value: string) => {
            router.get(
                route('admin.tryouts.index'),
                { ...filters, search: value },
                {
                    preserveState: true,
                    replace: true,
                },
            );
        },
        [filters],
    );

    const handleFilterChange = useCallback(
        (key: string, value: string) => {
            const newFilters = { ...filters, [key]: value === 'all' || value === '' || !value ? undefined : value };
            router.get(route('admin.tryouts.index'), newFilters, {
                preserveState: true,
                replace: true,
            });
        },
        [filters],
    );

    const handleSort = useCallback(
        (field: string, order: 'asc' | 'desc') => {
            router.get(
                route('admin.tryouts.index'),
                { ...filters, sort: field, order },
                {
                    preserveState: true,
                    replace: true,
                },
            );
        },
        [filters],
    );

    const handleRowSelect = useCallback((tryout: Tryout) => {
        setSelectedTryouts((prev) => (prev.some((t) => t.id === tryout.id) ? prev.filter((t) => t.id !== tryout.id) : [...prev, tryout]));
    }, []);

    const handleSelectAll = useCallback(() => {
        if (selectedTryouts.length === tryouts.data.length) {
            setSelectedTryouts([]);
        } else {
            setSelectedTryouts(tryouts.data);
        }
    }, [selectedTryouts.length, tryouts.data]);

    const handleExport = useCallback(() => {
        window.open(route('admin.tryouts.export', filters));
    }, [filters]);

    const handleDelete = async (id: number) => {
        const result = await Swal.fire({
            title: 'Konfirmasi Penghapusan',
            text: 'Apakah Anda yakin ingin menghapus tryout ini? Tindakan ini tidak dapat dibatalkan dan akan menghapus semua data terkait termasuk soal, jawaban peserta, dan hasil.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Ya, Hapus!',
            cancelButtonText: 'Batal',
            reverseButtons: true,
            showLoaderOnConfirm: true,
            preConfirm: async () => {
                try {
                    const deleteUrl = route('admin.tryouts.delete', id);
                    const response = await axios.get(deleteUrl);

                    if (!response.data.success) {
                        throw new Error(response.data.message || 'Gagal menghapus tryout');
                    }

                    return response.data;
                } catch (error) {
                    Swal.showValidationMessage(`Gagal menghapus: ${error}`);
                    return false;
                }
            },
            allowOutsideClick: () => !Swal.isLoading()
        });

        if (result.isConfirmed && result.value) {
            // Update local state untuk menghapus tryout yang sudah dihapus
            setLocalTryouts((prevTryouts) => prevTryouts.filter((tryout) => tryout.id !== id));

            // Tampilkan success message
            Swal.fire({
                title: 'Berhasil!',
                text: 'Tryout berhasil dihapus!',
                icon: 'success',
                timer: 2000,
                showConfirmButton: false
            });
        }
    };

    const handlePublish = (id: number) => {
        router.post(
            route('admin.tryouts.publish', id),
            {},
            {
                onError: (errors) => {
                    console.error('Publish failed:', errors);
                },
            },
        );
    };

    const formatDate = (dateString: string) => {
        return format(new Date(dateString), 'dd MMM yyyy', { locale: id });
    };

    const formatDateTime = (dateString: string) => {
        return format(new Date(dateString), 'dd MMM yyyy HH:mm', { locale: id });
    };

    const getStatusBadge = (status_name: string, statusColor: string) => {
        const colorMap: { [key: string]: string } = {
            success: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
            warning: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
            danger: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
            info: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
            secondary: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300',
        };

        return <Badge className={colorMap[statusColor] || colorMap.secondary}>{status_name || 'Unknown'}</Badge>;
    };

    const StatCard = ({ icon: Icon, title, value, color }: { icon: any; title: string; value: number; color: string }) => (
        <Card className="p-6">
            <div className="flex items-center">
                <div className={`rounded-lg p-2 ${color}`}>
                    <Icon className="h-6 w-6 text-white" />
                </div>
                <div className="ml-4">
                    <p className="text-sm font-medium text-muted-foreground">{title}</p>
                    <p className="text-2xl font-bold">{value.toLocaleString()}</p>
                </div>
            </div>
        </Card>
    );

    // Define table columns
    const columns: Column<Tryout>[] = [
        {
            key: 'title',
            title: 'Tryout',
            sortable: true,
            searchable: true,
            render: (value, record) => (
                <div className="flex flex-col">
                    <div className="font-medium text-gray-900 dark:text-gray-100">{record.title}</div>
                    <div className="line-clamp-2 text-sm text-gray-500 dark:text-gray-400">{record.description || 'Tanpa deskripsi'}</div>
                    <div className="mt-1 flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                            {record.type_name || record.type}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                            {record.timer_type_name || record.timer_type}
                        </Badge>
                    </div>
                </div>
            ),
        },
        {
            key: 'status',
            title: 'Status',
            sortable: true,
            render: (value, record) => getStatusBadge(record.status_name || record.status || 'unknown', record.status_color || 'secondary'),
        },
        {
            key: 'period',
            title: 'Periode',
            render: (value, record) => {
                if (!record.period_start || !record.period_end) {
                    return <div className="text-sm text-gray-500 dark:text-gray-400">Periode tidak tersedia</div>;
                }

                return (
                    <div className="text-sm">
                        <div className="text-gray-900 dark:text-gray-100">{formatDateTime(record.period_start)}</div>
                        <div className="text-gray-500 dark:text-gray-400">{formatDateTime(record.period_end)}</div>
                    </div>
                );
            },
        },
        {
            key: 'statistics',
            title: 'Statistik',
            render: (value, record) => (
                <div className="text-sm">
                    <div className="text-gray-900 dark:text-gray-100">
                        {record.total_subtests || 0} Subtest, {record.total_questions || 0} Soal
                    </div>
                    <div className="text-gray-500 dark:text-gray-400">{record.total_participants || 0} Peserta</div>
                </div>
            ),
        },
        {
            key: 'creator',
            title: 'Pembuat',
            render: (value, record) => (
                <div className="text-sm">
                    <div className="text-gray-900 dark:text-gray-100">{record.creator?.name || 'Unknown'}</div>
                    <div className="text-gray-500 dark:text-gray-400">{record.creator?.email || 'No email'}</div>
                </div>
            ),
        },
        {
            key: 'created_at',
            title: 'Dibuat',
            sortable: true,
            render: (value, record) => {
                if (!record.created_at) {
                    return <div className="text-sm text-gray-500 dark:text-gray-400">Tanggal tidak tersedia</div>;
                }

                return <div className="text-sm text-gray-500 dark:text-gray-400">{formatDate(record.created_at)}</div>;
            },
        },
        {
            key: 'actions',
            title: 'Aksi',
            className: 'text-right',
            width: '120px',
            render: (value, record) => (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                        <DropdownMenuItem asChild>
                            <Link href={route('admin.tryouts.show', record.id)}>
                                <Eye className="mr-2 h-4 w-4" />
                                Lihat Detail
                            </Link>
                        </DropdownMenuItem>
                        {can.edit && (
                            <DropdownMenuItem asChild>
                                <Link href={route('admin.tryouts.edit', record.id)}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Edit
                                </Link>
                            </DropdownMenuItem>
                        )}
                        {can.publish && record.status === 'draft' && (
                            <DropdownMenuItem onClick={() => handlePublish(record.id)}>
                                <Upload className="mr-2 h-4 w-4" />
                                Publikasikan
                            </DropdownMenuItem>
                        )}
                        {can.delete && (
                            <DropdownMenuItem
                                onClick={() => handleDelete(record.id)}
                                className="text-red-600 dark:text-red-400"
                            >
                                <Trash className="mr-2 h-4 w-4" />
                                Hapus
                            </DropdownMenuItem>
                        )}
                    </DropdownMenuContent>
                </DropdownMenu>
            ),
        },
    ];

    // Define filters
    const tableFilters: Filter[] = [
        {
            key: 'type',
            label: 'Tipe Tryout',
            value: filters.type || 'all',
            options: [
                { value: 'all', label: 'Semua Tipe' },
                ...Object.entries(types || {}).map(([key, label]) => ({
                    value: key,
                    label: label,
                })),
            ],
        },
        {
            key: 'status',
            label: 'Status',
            value: filters.status || 'all',
            options: [
                { value: 'all', label: 'Semua Status' },
                ...Object.entries(statuses || {}).map(([key, label]) => ({
                    value: key,
                    label: label,
                })),
            ],
        },
        {
            key: 'timer_type',
            label: 'Tipe Timer',
            value: filters.timer_type || 'all',
            options: [
                { value: 'all', label: 'Semua Timer' },
                ...Object.entries(timer_types || {}).map(([key, label]) => ({
                    value: key,
                    label: label,
                })),
            ],
        },
    ];

    // Define bulk actions
    const bulkActions = [
        ...(can.publish
            ? [
                  {
                      key: 'publish',
                      label: 'Publikasikan',
                      action: (selectedRows: Tryout[]) => {
                          const confirmed = window.confirm(`Apakah Anda yakin ingin mempublikasikan ${selectedRows.length} tryout?`);
                          if (confirmed) {
                              router.post(
                                  route('admin.tryouts.bulk-action'),
                                  {
                                      action: 'publish',
                                      ids: selectedRows.map((tryout) => tryout.id),
                                  },
                                  {
                                      onSuccess: () => {
                                          setSelectedTryouts([]);
                                      },
                                      onError: (errors) => {
                                          console.error('Bulk publish failed:', errors);
                                      },
                                  },
                              );
                          }
                      },
                  },
                  {
                      key: 'draft',
                      label: 'Ubah ke Draft',
                      action: (selectedRows: Tryout[]) => {
                          const confirmed = window.confirm(`Apakah Anda yakin ingin mengubah ${selectedRows.length} tryout ke draft?`);
                          if (confirmed) {
                              router.post(
                                  route('admin.tryouts.bulk-action'),
                                  {
                                      action: 'draft',
                                      ids: selectedRows.map((tryout) => tryout.id),
                                  },
                                  {
                                      onSuccess: () => {
                                          setSelectedTryouts([]);
                                      },
                                      onError: (errors) => {
                                          console.error('Bulk draft failed:', errors);
                                      },
                                  },
                              );
                          }
                      },
                  },
                  {
                      key: 'pause',
                      label: 'Jeda',
                      action: (selectedRows: Tryout[]) => {
                          const confirmed = window.confirm(`Apakah Anda yakin ingin menjeda ${selectedRows.length} tryout?`);
                          if (confirmed) {
                              router.post(
                                  route('admin.tryouts.bulk-action'),
                                  {
                                      action: 'pause',
                                      ids: selectedRows.map((tryout) => tryout.id),
                                  },
                                  {
                                      onSuccess: () => {
                                          setSelectedTryouts([]);
                                      },
                                      onError: (errors) => {
                                          console.error('Bulk pause failed:', errors);
                                      },
                                  },
                              );
                          }
                      },
                  },
                  {
                      key: 'archive',
                      label: 'Arsipkan',
                      action: (selectedRows: Tryout[]) => {
                          const confirmed = window.confirm(`Apakah Anda yakin ingin mengarsipkan ${selectedRows.length} tryout?`);
                          if (confirmed) {
                              router.post(
                                  route('admin.tryouts.bulk-action'),
                                  {
                                      action: 'archive',
                                      ids: selectedRows.map((tryout) => tryout.id),
                                  },
                                  {
                                      onSuccess: () => {
                                          setSelectedTryouts([]);
                                      },
                                      onError: (errors) => {
                                          console.error('Bulk archive failed:', errors);
                                      },
                                  },
                              );
                          }
                      },
                  },
              ]
            : []),
        ...(can.delete
            ? [
                  {
                      key: 'delete',
                      label: 'Hapus',
                      action: (selectedRows: Tryout[]) => {
                          const confirmed = window.confirm(
                              `Apakah Anda yakin ingin menghapus ${selectedRows.length} tryout? Tindakan ini tidak dapat dibatalkan!`,
                          );
                          if (confirmed) {
                              router.post(
                                  route('admin.tryouts.bulk-action'),
                                  {
                                      action: 'delete',
                                      ids: selectedRows.map((tryout) => tryout.id),
                                  },
                                  {
                                      onSuccess: () => {
                                          setSelectedTryouts([]);
                                      },
                                      onError: (errors) => {
                                          console.error('Bulk delete failed:', errors);
                                      },
                                  },
                              );
                          }
                      },
                      className: 'text-red-600',
                  },
              ]
            : []),
    ];

    return (
        <AppLayout>
            <Head title="Manajemen Tryout" />

            <div className="space-y-6">
                {/* Page Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Manajemen Tryout</h1>
                        <p className="mt-1 text-muted-foreground">Kelola tryout dan ujian online untuk peserta</p>
                    </div>
                    <div className="flex items-center gap-3">
                        {can.export && (
                            <Button variant="outline" onClick={handleExport} className="flex items-center gap-2">
                                <Download className="h-4 w-4" />
                                Export
                            </Button>
                        )}
                        {can.create && (
                            <Button asChild>
                                <Link href={route('admin.tryouts.create')}>
                                    <Plus className="mr-2 h-4 w-4" />
                                    Buat Tryout
                                </Link>
                            </Button>
                        )}
                    </div>
                </div>

                {/* Statistics Cards */}
                <div className="grid gap-4 md:grid-cols-5">
                    <StatCard icon={FileText} title="Total Tryout" value={safeStatistics.total} color="bg-blue-500" />
                    <StatCard icon={CheckCircle} title="Dipublikasi" value={safeStatistics.published} color="bg-green-500" />
                    <StatCard icon={Edit} title="Draft" value={safeStatistics.draft} color="bg-yellow-500" />
                    <StatCard icon={Play} title="Aktif" value={safeStatistics.active} color="bg-blue-500" />
                    <StatCard icon={Clock} title="Berakhir" value={safeStatistics.expired} color="bg-gray-500" />
                </div>

                {/* DataTable */}
                <DataTable<Tryout>
                    data={localTryouts}
                    columns={columns}
                    pagination={tryouts}
                    searchable={true}
                    searchPlaceholder="Cari judul atau deskripsi..."
                    searchValue={filters.search}
                    onSearch={handleSearch}
                    filters={tableFilters}
                    onFilterChange={handleFilterChange}
                    sortField={filters.sort}
                    sortOrder={filters.order as 'asc' | 'desc'}
                    onSort={handleSort}
                    selectable={can.delete || can.publish}
                    selectedRows={selectedTryouts}
                    onRowSelect={handleRowSelect}
                    onSelectAll={handleSelectAll}
                    bulkActions={bulkActions}
                    exportable={can.export}
                    onExport={handleExport}
                    emptyState={
                        <div className="py-8 text-center">
                            <Target className="mx-auto h-12 w-12 text-muted-foreground" />
                            <div className="mt-4 text-lg font-medium">Tidak ada tryout ditemukan</div>
                            <div className="text-sm text-muted-foreground">
                                Belum ada tryout yang terdaftar atau sesuai dengan filter yang dipilih
                            </div>
                        </div>
                    }
                />
            </div>

        </AppLayout>
    );
}
