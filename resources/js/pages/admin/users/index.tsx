import { useState, useCallback } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { useFlashMessages, useCrudMessages } from '@/hooks/use-flash-messages';
import {
    Plus,
    MoreHorizontal,
    Edit,
    Trash2,
    Eye,
    Users,
    UserCheck,
    Crown,
    UserX,
    Calendar
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { DataTable, Column, Filter } from '@/components/ui/data-table';

interface User {
    id: number;
    name: string;
    email: string;
    status: 'active' | 'inactive' | 'suspended';
    roles: Array<{ name: string }>;
    created_at: string;
    last_login_at?: string;
    premium_until?: string;
    avatar_url?: string;
}

interface Statistics {
    total_users: number;
    active_users: number;
    premium_users: number;
    guest_users: number;
    new_users_this_month: number;
}

interface Role {
    id: number;
    name: string;
}

interface Props {
    users: {
        data: User[];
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
    roles: Role[];
    filters: {
        search?: string;
        role?: string;
        status?: string;
        date_from?: string;
        date_to?: string;
        sort?: string;
        order?: string;
    };
}

const statusColors = {
    active: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
    inactive: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300',
    suspended: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
};

const roleColors = {
    admin: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
    premium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
    guest: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
};

export default function UsersIndex({ users, statistics, roles, filters }: Props) {
    const [selectedUsers, setSelectedUsers] = useState<User[]>([]);

    // Toast notifications
    useFlashMessages();
    const crudMessages = useCrudMessages();

    const handleSearch = useCallback((value: string) => {
        router.get('/admin/users', { ...filters, search: value }, {
            preserveState: true,
            replace: true,
        });
    }, [filters]);

    const handleFilterChange = useCallback((key: string, value: string) => {
        router.get('/admin/users', { ...filters, [key]: value }, {
            preserveState: true,
            replace: true,
        });
    }, [filters]);

    const handleSort = useCallback((field: string, order: 'asc' | 'desc') => {
        router.get('/admin/users', { ...filters, sort: field, order }, {
            preserveState: true,
            replace: true,
        });
    }, [filters]);

    const handleRowSelect = useCallback((user: User) => {
        setSelectedUsers(prev =>
            prev.some(u => u.id === user.id)
                ? prev.filter(u => u.id !== user.id)
                : [...prev, user]
        );
    }, []);

    const handleSelectAll = useCallback(() => {
        if (selectedUsers.length === users.data.length) {
            setSelectedUsers([]);
        } else {
            setSelectedUsers(users.data);
        }
    }, [selectedUsers.length, users.data]);

    const handleExport = useCallback(() => {
        window.open('/admin/users/export');
    }, []);

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    const StatCard = ({ icon: Icon, title, value, color }: {
        icon: any;
        title: string;
        value: number;
        color: string;
    }) => (
        <Card className="p-6">
            <div className="flex items-center">
                <div className={`p-2 rounded-lg ${color}`}>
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
    const columns: Column<User>[] = [
        {
            key: 'avatar_url',
            title: 'Avatar',
            type: 'avatar',
            avatarFallbackKey: 'name',
            width: '60px',
            className: 'text-center',
        },
        {
            key: 'name',
            title: 'Nama',
            sortable: true,
            searchable: true,
            render: (value, record) => (
                <div className="font-medium">{record.name}</div>
            ),
        },
        {
            key: 'email',
            title: 'Email',
            sortable: true,
            searchable: true,
        },
        {
            key: 'roles',
            title: 'Role',
            render: (value, record) => {
                const role = record.roles[0]?.name || 'guest';
                return (
                    <Badge className={roleColors[role as keyof typeof roleColors] || roleColors.guest}>
                        {role.charAt(0).toUpperCase() + role.slice(1)}
                    </Badge>
                );
            },
        },
        {
            key: 'status',
            title: 'Status',
            render: (value, record) => (
                <Badge className={statusColors[record.status]}>
                    {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                </Badge>
            ),
        },
        {
            key: 'created_at',
            title: 'Bergabung',
            sortable: true,
            render: (value) => formatDate(value),
        },
        {
            key: 'last_login_at',
            title: 'Login Terakhir',
            render: (value) => value ? formatDate(value) : 'Belum pernah',
        },
        {
            key: 'actions',
            title: 'Aksi',
            className: 'text-right',
            width: '120px',
            render: (value, record) => (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                            <Link href={`/admin/users/${record.id}`}>
                                <Eye className="mr-2 h-4 w-4" />
                                Lihat Detail
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                            <Link href={`/admin/users/${record.id}/edit`}>
                                <Edit className="mr-2 h-4 w-4" />
                                Edit
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            className="text-red-600"
                            onClick={() => {
                                if (confirm('Apakah Anda yakin ingin menghapus user ini?')) {
                                    const loadingToast = crudMessages.showLoadingDelete();

                                    router.delete(`/admin/users/${record.id}`, {
                                        onFinish: () => {
                                            crudMessages.toast.dismiss(loadingToast);
                                        }
                                    });
                                }
                            }}
                        >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Hapus
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            ),
        },
    ];

    // Define filters
    const tableFilters: Filter[] = [
        {
            key: 'role',
            label: 'Role',
            value: filters.role,
            options: roles.map(role => ({
                value: role.name,
                label: role.name.charAt(0).toUpperCase() + role.name.slice(1)
            })),
        },
        {
            key: 'status',
            label: 'Status',
            value: filters.status,
            options: [
                { value: 'active', label: 'Active' },
                { value: 'inactive', label: 'Inactive' },
                { value: 'suspended', label: 'Suspended' },
            ],
        },
    ];

    // Define bulk actions
    const bulkActions = [
        {
            key: 'activate',
            label: 'Aktifkan',
            action: (selectedRows: User[]) => {
                const confirmed = window.confirm(`Apakah Anda yakin ingin mengaktifkan ${selectedRows.length} user?`);
                if (confirmed) {
                    const loadingToast = crudMessages.showLoadingBulkAction('mengaktifkan user');

                    router.post('/admin/users/bulk-action', {
                        action: 'activate',
                        user_ids: selectedRows.map(user => user.id),
                    }, {
                        onFinish: () => {
                            crudMessages.toast.dismiss(loadingToast);
                            setSelectedUsers([]);
                        }
                    });
                }
            },
        },
        {
            key: 'deactivate',
            label: 'Nonaktifkan',
            action: (selectedRows: User[]) => {
                const confirmed = window.confirm(`Apakah Anda yakin ingin menonaktifkan ${selectedRows.length} user?`);
                if (confirmed) {
                    const loadingToast = crudMessages.showLoadingBulkAction('menonaktifkan user');

                    router.post('/admin/users/bulk-action', {
                        action: 'deactivate',
                        user_ids: selectedRows.map(user => user.id),
                    }, {
                        onFinish: () => {
                            crudMessages.toast.dismiss(loadingToast);
                            setSelectedUsers([]);
                        }
                    });
                }
            },
        },
        {
            key: 'suspend',
            label: 'Suspend',
            action: (selectedRows: User[]) => {
                const confirmed = window.confirm(`Apakah Anda yakin ingin mensuspend ${selectedRows.length} user?`);
                if (confirmed) {
                    const loadingToast = crudMessages.showLoadingBulkAction('mensuspend user');

                    router.post('/admin/users/bulk-action', {
                        action: 'suspend',
                        user_ids: selectedRows.map(user => user.id),
                    }, {
                        onFinish: () => {
                            crudMessages.toast.dismiss(loadingToast);
                            setSelectedUsers([]);
                        }
                    });
                }
            },
        },
        {
            key: 'delete',
            label: 'Hapus',
            action: (selectedRows: User[]) => {
                const confirmed = window.confirm(`Apakah Anda yakin ingin menghapus ${selectedRows.length} user? Aksi ini tidak dapat dibatalkan.`);
                if (confirmed) {
                    const loadingToast = crudMessages.showLoadingBulkAction('menghapus user');

                    router.post('/admin/users/bulk-action', {
                        action: 'delete',
                        user_ids: selectedRows.map(user => user.id),
                    }, {
                        onFinish: () => {
                            crudMessages.toast.dismiss(loadingToast);
                            setSelectedUsers([]);
                        }
                    });
                }
            },
        },
    ];

    return (
        <AppLayout>
            <Head title="Manajemen User & Pengguna" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Manajemen User & Pengguna</h1>
                        <p className="text-muted-foreground">
                            Kelola semua user dan akses sistem TOAPP
                        </p>
                    </div>
                    <Button asChild>
                        <Link href="/admin/users/create">
                            <Plus className="mr-2 h-4 w-4" />
                            Tambah User
                        </Link>
                    </Button>
                </div>

                {/* Statistics Cards */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                    <StatCard
                        icon={Users}
                        title="Total Users"
                        value={statistics.total_users}
                        color="bg-blue-500"
                    />
                    <StatCard
                        icon={UserCheck}
                        title="Active Users"
                        value={statistics.active_users}
                        color="bg-green-500"
                    />
                    <StatCard
                        icon={Crown}
                        title="Premium Users"
                        value={statistics.premium_users}
                        color="bg-yellow-500"
                    />
                    <StatCard
                        icon={UserX}
                        title="Guest Users"
                        value={statistics.guest_users}
                        color="bg-gray-500"
                    />
                    <StatCard
                        icon={Calendar}
                        title="New This Month"
                        value={statistics.new_users_this_month}
                        color="bg-purple-500"
                    />
                </div>

                {/* DataTable */}
                <DataTable<User>
                    data={users.data}
                    columns={columns}
                    pagination={users}
                    searchable={true}
                    searchPlaceholder="Cari user berdasarkan nama atau email..."
                    searchValue={filters.search}
                    onSearch={handleSearch}
                    filters={tableFilters}
                    onFilterChange={handleFilterChange}
                    sortField={filters.sort}
                    sortOrder={filters.order as 'asc' | 'desc'}
                    onSort={handleSort}
                    selectable={true}
                    selectedRows={selectedUsers}
                    onRowSelect={handleRowSelect}
                    onSelectAll={handleSelectAll}
                    bulkActions={bulkActions}
                    exportable={true}
                    onExport={handleExport}
                    emptyState={
                        <div className="text-center py-8">
                            <Users className="mx-auto h-12 w-12 text-muted-foreground" />
                            <div className="mt-4 text-lg font-medium">Tidak ada user ditemukan</div>
                            <div className="text-sm text-muted-foreground">
                                Belum ada user yang terdaftar atau sesuai dengan filter yang dipilih
                            </div>
                        </div>
                    }
                />
            </div>
        </AppLayout>
    );
}
