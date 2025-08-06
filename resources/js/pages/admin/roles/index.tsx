import { useState, useCallback } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { useFlashMessages, useCrudMessages } from '@/hooks/use-flash-messages';
import {
    Plus,
    MoreHorizontal,
    Edit,
    Trash2,
    Eye,
    Shield,
    Users,
    Key,
    Settings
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

interface Role {
    id: number;
    name: string;
    guard_name: string;
    created_at: string;
    permissions_count: number;
    users_count: number;
}

interface Statistics {
    total_roles: number;
    total_permissions: number;
    roles_with_permissions: number;
    custom_roles: number;
}

interface Props {
    roles: {
        data: Role[];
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
    guards: string[];
    filters: {
        search?: string;
        guard_name?: string;
        sort?: string;
        order?: string;
    };
}

const systemRoles = ['admin', 'premium', 'guest'];

const roleColors = {
    admin: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
    premium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
    guest: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
    default: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300',
};

export default function RolesIndex({ roles, statistics, guards, filters }: Props) {
    const [selectedRoles, setSelectedRoles] = useState<Role[]>([]);

    // Toast notifications
    useFlashMessages();
    const crudMessages = useCrudMessages();

    const handleSearch = useCallback((value: string) => {
        router.get('/admin/roles', { ...filters, search: value }, {
            preserveState: true,
            replace: true,
        });
    }, [filters]);

    const handleFilterChange = useCallback((key: string, value: string) => {
        router.get('/admin/roles', { ...filters, [key]: value }, {
            preserveState: true,
            replace: true,
        });
    }, [filters]);

    const handleSort = useCallback((field: string, order: 'asc' | 'desc') => {
        router.get('/admin/roles', { ...filters, sort: field, order }, {
            preserveState: true,
            replace: true,
        });
    }, [filters]);

    const handleRowSelect = useCallback((role: Role) => {
        setSelectedRoles(prev =>
            prev.some(r => r.id === role.id)
                ? prev.filter(r => r.id !== role.id)
                : [...prev, role]
        );
    }, []);

    const handleSelectAll = useCallback(() => {
        if (selectedRoles.length === roles.data.length) {
            setSelectedRoles([]);
        } else {
            setSelectedRoles(roles.data);
        }
    }, [selectedRoles.length, roles.data]);

    const handleExport = useCallback(() => {
        window.open('/admin/roles/export');
    }, []);

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    const getRoleColor = (roleName: string) => {
        if (systemRoles.includes(roleName)) {
            return roleColors[roleName as keyof typeof roleColors] || roleColors.default;
        }
        return roleColors.default;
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
    const columns: Column<Role>[] = [
        {
            key: 'name',
            title: 'Nama Role',
            sortable: true,
            searchable: true,
            render: (value, record) => (
                <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-muted-foreground" />
                    <div>
                        <div className="font-medium">{record.name}</div>
                        <Badge className={getRoleColor(record.name)}>
                            {systemRoles.includes(record.name) ? 'System Role' : 'Custom Role'}
                        </Badge>
                    </div>
                </div>
            ),
        },
        {
            key: 'guard_name',
            title: 'Guard',
            sortable: true,
            render: (value) => (
                <Badge variant="outline">{value}</Badge>
            ),
        },
        {
            key: 'permissions_count',
            title: 'Permissions',
            sortable: true,
            className: 'text-center',
            render: (value, record) => (
                <div className="flex items-center justify-center gap-1">
                    <Key className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">{record.permissions_count}</span>
                </div>
            ),
        },
        {
            key: 'users_count',
            title: 'Users',
            sortable: true,
            className: 'text-center',
            render: (value, record) => (
                <div className="flex items-center justify-center gap-1">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">{record.users_count}</span>
                </div>
            ),
        },
        {
            key: 'created_at',
            title: 'Dibuat',
            sortable: true,
            render: (value) => formatDate(value),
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
                            <Link href={`/admin/roles/${record.id}`}>
                                <Eye className="mr-2 h-4 w-4" />
                                Lihat Detail
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                            <Link href={`/admin/roles/${record.id}/edit`}>
                                <Edit className="mr-2 h-4 w-4" />
                                Edit
                            </Link>
                        </DropdownMenuItem>
                        {!systemRoles.includes(record.name) && (
                            <DropdownMenuItem
                                className="text-red-600"
                                onClick={() => {
                                    if (record.users_count > 0) {
                                        alert('Tidak dapat menghapus role yang masih memiliki user!');
                                        return;
                                    }
                                    if (confirm('Apakah Anda yakin ingin menghapus role ini?')) {
                                        const loadingToast = crudMessages.showLoadingDelete();

                                        router.delete(`/admin/roles/${record.id}`, {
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
                        )}
                    </DropdownMenuContent>
                </DropdownMenu>
            ),
        },
    ];

    // Define filters
    const tableFilters: Filter[] = [
        {
            key: 'guard_name',
            label: 'Guard',
            value: filters.guard_name,
            options: guards.map(guard => ({
                value: guard,
                label: guard
            })),
        },
    ];

    // Define bulk actions
    const bulkActions = [
        {
            key: 'delete',
            label: 'Hapus',
            action: (selectedRows: Role[]) => {
                // Check for system roles
                const systemRolesSelected = selectedRows.filter(role => systemRoles.includes(role.name));
                if (systemRolesSelected.length > 0) {
                    alert(`Tidak dapat menghapus role sistem: ${systemRolesSelected.map(r => r.name).join(', ')}`);
                    return;
                }

                // Check for roles with users
                const rolesWithUsers = selectedRows.filter(role => role.users_count > 0);
                if (rolesWithUsers.length > 0) {
                    alert(`Tidak dapat menghapus role yang memiliki user: ${rolesWithUsers.map(r => r.name).join(', ')}`);
                    return;
                }

                const confirmed = window.confirm(`Apakah Anda yakin ingin menghapus ${selectedRows.length} role?`);
                if (confirmed) {
                    const loadingToast = crudMessages.showLoadingBulkAction('menghapus role');

                    router.post('/admin/roles/bulk-action', {
                        action: 'delete',
                        role_ids: selectedRows.map(role => role.id),
                    }, {
                        onFinish: () => {
                            crudMessages.toast.dismiss(loadingToast);
                            setSelectedRoles([]);
                        }
                    });
                }
            },
        },
    ];

    return (
        <AppLayout>
            <Head title="Manajemen Role & Permission" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Manajemen Role & Permission</h1>
                        <p className="text-muted-foreground">
                            Kelola role dan permission sistem TOAPP
                        </p>
                    </div>
                    <Button asChild>
                        <Link href="/admin/roles/create">
                            <Plus className="mr-2 h-4 w-4" />
                            Tambah Role
                        </Link>
                    </Button>
                </div>

                {/* Statistics Cards */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <StatCard
                        icon={Shield}
                        title="Total Roles"
                        value={statistics.total_roles}
                        color="bg-blue-500"
                    />
                    <StatCard
                        icon={Key}
                        title="Total Permissions"
                        value={statistics.total_permissions}
                        color="bg-green-500"
                    />
                    <StatCard
                        icon={Settings}
                        title="Roles with Permissions"
                        value={statistics.roles_with_permissions}
                        color="bg-yellow-500"
                    />
                    <StatCard
                        icon={Users}
                        title="Custom Roles"
                        value={statistics.custom_roles}
                        color="bg-purple-500"
                    />
                </div>

                {/* DataTable */}
                <DataTable<Role>
                    data={roles.data}
                    columns={columns}
                    pagination={roles}
                    searchable={true}
                    searchPlaceholder="Cari role berdasarkan nama..."
                    searchValue={filters.search}
                    onSearch={handleSearch}
                    filters={tableFilters}
                    onFilterChange={handleFilterChange}
                    sortField={filters.sort}
                    sortOrder={filters.order as 'asc' | 'desc'}
                    onSort={handleSort}
                    selectable={true}
                    selectedRows={selectedRoles}
                    onRowSelect={handleRowSelect}
                    onSelectAll={handleSelectAll}
                    bulkActions={bulkActions}
                    exportable={true}
                    onExport={handleExport}
                    emptyState={
                        <div className="text-center py-8">
                            <Shield className="mx-auto h-12 w-12 text-muted-foreground" />
                            <div className="mt-4 text-lg font-medium">Tidak ada role ditemukan</div>
                            <div className="text-sm text-muted-foreground">
                                Belum ada role yang terdaftar atau sesuai dengan filter yang dipilih
                            </div>
                        </div>
                    }
                />
            </div>
        </AppLayout>
    );
}
