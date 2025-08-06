import React, { useState, useCallback, useEffect } from 'react';
import { router } from '@inertiajs/react';
import {
    Search,
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    ArrowUpDown,
    ArrowUp,
    ArrowDown,
    Filter,
    Download,
    User,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';

export interface Column<T = any> {
    key: string;
    title: string;
    sortable?: boolean;
    searchable?: boolean;
    render?: (value: any, record: T, index: number) => React.ReactNode;
    className?: string;
    width?: string;
    type?: 'text' | 'avatar' | 'badge' | 'actions' | 'date' | 'currency';
    avatarFallbackKey?: string; // Key untuk fallback text (e.g., 'name' for initials)
}

export interface Filter {
    key: string;
    label: string;
    options: Array<{ value: string; label: string }>;
    value?: string;
}

export interface PaginationData {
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
}

export interface DataTableProps<T = any> {
    data: T[];
    columns: Column<T>[];
    pagination?: PaginationData;
    loading?: boolean;
    searchable?: boolean;
    searchPlaceholder?: string;
    searchValue?: string;
    onSearch?: (value: string) => void;
    filters?: Filter[];
    onFilterChange?: (key: string, value: string) => void;
    sortField?: string;
    sortOrder?: 'asc' | 'desc';
    onSort?: (field: string, order: 'asc' | 'desc') => void;
    selectable?: boolean;
    selectedRows?: any[];
    onRowSelect?: (row: T) => void;
    onSelectAll?: () => void;
    bulkActions?: Array<{
        key: string;
        label: string;
        action: (selectedRows: any[]) => void;
        className?: string;
    }>;
    exportable?: boolean;
    onExport?: () => void;
    emptyState?: React.ReactNode;
    className?: string;
    tableClassName?: string;
    containerClassName?: string;
}

const PAGE_SIZE_OPTIONS = [
    { value: '10', label: '10' },
    { value: '25', label: '25' },
    { value: '50', label: '50' },
    { value: '100', label: '100' },
];

// Utility function to generate initials from name
const getInitials = (name: string): string => {
    if (!name) return 'U';
    return name
        .split(' ')
        .map(word => word.charAt(0).toUpperCase())
        .slice(0, 2)
        .join('');
};

// Utility function to render avatar
const renderAvatar = (
    src: string | null | undefined,
    fallbackText: string,
    size: 'sm' | 'md' | 'lg' = 'sm'
): React.ReactNode => {
    const sizeClasses = {
        sm: 'h-8 w-8',
        md: 'h-10 w-10',
        lg: 'h-12 w-12'
    };

    return (
        <Avatar className={sizeClasses[size]}>
            <AvatarImage src={src || undefined} alt={fallbackText} />
            <AvatarFallback className="text-xs font-medium">
                {getInitials(fallbackText)}
            </AvatarFallback>
        </Avatar>
    );
};

export function DataTable<T = any>({
    data,
    columns,
    pagination,
    loading = false,
    searchable = true,
    searchPlaceholder = 'Cari data...',
    searchValue = '',
    onSearch,
    filters = [],
    onFilterChange,
    sortField,
    sortOrder,
    onSort,
    selectable = false,
    selectedRows = [],
    onRowSelect,
    onSelectAll,
    bulkActions = [],
    exportable = false,
    onExport,
    emptyState,
    className = '',
    tableClassName = '',
    containerClassName = '',
}: DataTableProps<T>) {
    const [searchTerm, setSearchTerm] = useState(searchValue);
    const [bulkAction, setBulkAction] = useState('');

    // Debounced search
    useEffect(() => {
        const timer = setTimeout(() => {
            if (onSearch && searchTerm !== searchValue) {
                onSearch(searchTerm);
            }
        }, 300);

        return () => clearTimeout(timer);
    }, [searchTerm, onSearch, searchValue]);

    const handlePageSizeChange = useCallback((newSize: string) => {
        if (pagination) {
            const currentUrl = new URL(window.location.href);
            currentUrl.searchParams.set('per_page', newSize);
            currentUrl.searchParams.set('page', '1');
            router.get(currentUrl.toString(), {}, {
                preserveState: true,
                replace: true,
            });
        }
    }, [pagination]);

    const handleSort = useCallback((field: string) => {
        if (onSort) {
            const newOrder = sortField === field && sortOrder === 'asc' ? 'desc' : 'asc';
            onSort(field, newOrder);
        }
    }, [sortField, sortOrder, onSort]);

    const handleBulkAction = useCallback(() => {
        if (bulkAction && selectedRows.length > 0) {
            const action = bulkActions.find(a => a.key === bulkAction);
            if (action) {
                action.action(selectedRows);
                setBulkAction('');
            }
        }
    }, [bulkAction, selectedRows, bulkActions]);

    const renderSortIcon = (field: string) => {
        if (sortField !== field) {
            return <ArrowUpDown className="ml-2 h-4 w-4" />;
        }
        return sortOrder === 'asc'
            ? <ArrowUp className="ml-2 h-4 w-4" />
            : <ArrowDown className="ml-2 h-4 w-4" />;
    };

    return (
        <div className={`space-y-4 ${containerClassName}`}>
            {/* Toolbar */}
            {(searchable || filters.length > 0 || exportable) && (
                <Card className="p-4">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        {/* Search and Filters */}
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center flex-1">
                            {searchable && (
                                <div className="relative flex-1 max-w-sm">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                                    <Input
                                        placeholder={searchPlaceholder}
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="pl-10"
                                    />
                                </div>
                            )}

                            {filters.length > 0 && (
                                <div className="flex flex-wrap items-center gap-2">
                                    {filters.map((filter) => (
                                        <Select
                                            key={filter.key}
                                            value={filter.value || 'all'}
                                            onValueChange={(value) => onFilterChange?.(filter.key, value === 'all' ? '' : value)}
                                        >
                                            <SelectTrigger className="w-[180px]">
                                                <SelectValue placeholder={filter.label} />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {filter.options.map((option) => (
                                                    <SelectItem key={option.value} value={option.value}>
                                                        {option.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2">
                            {exportable && (
                                <Button variant="outline" size="sm" onClick={onExport}>
                                    <Download className="mr-2 h-4 w-4" />
                                    Export
                                </Button>
                            )}
                        </div>
                    </div>
                </Card>
            )}

            {/* Bulk Actions */}
            {selectable && selectedRows.length > 0 && bulkActions.length > 0 && (
                <Card className="p-4 border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-950">
                    <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">
                            {selectedRows.length} item dipilih
                        </span>
                        <div className="flex items-center gap-2">
                            <Select value={bulkAction} onValueChange={setBulkAction}>
                                <SelectTrigger className="w-[180px]">
                                    <SelectValue placeholder="Pilih Aksi" />
                                </SelectTrigger>
                                <SelectContent>
                                    {bulkActions.map((action) => (
                                        <SelectItem key={action.key} value={action.key}>
                                            {action.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Button
                                onClick={handleBulkAction}
                                disabled={!bulkAction}
                                size="sm"
                            >
                                Jalankan
                            </Button>
                        </div>
                    </div>
                </Card>
            )}

            {/* Table */}
            <Card className={className}>
                <div className="overflow-x-auto">
                    <Table className={tableClassName}>
                        <TableHeader>
                            <TableRow>
                                {selectable && (
                                    <TableHead className="w-12">
                                        <input
                                            type="checkbox"
                                            checked={selectedRows.length === data.length && data.length > 0}
                                            onChange={onSelectAll || (() => {})}
                                            className="rounded border-gray-300"
                                        />
                                    </TableHead>
                                )}
                                {columns.map((column) => (
                                    <TableHead
                                        key={column.key}
                                        className={`${column.className || ''} ${
                                            column.sortable ? 'cursor-pointer hover:bg-muted/50' : ''
                                        }`}
                                        style={{ width: column.width }}
                                        onClick={() => column.sortable && handleSort(column.key)}
                                    >
                                        <div className="flex items-center">
                                            {column.title}
                                            {column.sortable && renderSortIcon(column.key)}
                                        </div>
                                    </TableHead>
                                ))}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={columns.length + (selectable ? 1 : 0)}
                                        className="text-center py-8"
                                    >
                                        <div className="flex items-center justify-center">
                                            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                                            <span className="ml-2">Loading...</span>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : data.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={columns.length + (selectable ? 1 : 0)}
                                        className="text-center py-8"
                                    >
                                        {emptyState || (
                                            <div className="text-muted-foreground">
                                                <div className="text-lg font-medium">Tidak ada data</div>
                                                <div className="text-sm">Belum ada data untuk ditampilkan</div>
                                            </div>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ) : (
                                data.map((row, index) => (
                                    <TableRow key={index}>
                                        {selectable && (
                                            <TableCell>
                                                <input
                                                    type="checkbox"
                                                    checked={selectedRows.some(selected =>
                                                        selected === (row as any)?.id || JSON.stringify(selected) === JSON.stringify(row)
                                                    )}
                                                    onChange={onRowSelect ? () => onRowSelect(row) : () => {}}
                                                    className="rounded border-gray-300"
                                                />
                                            </TableCell>
                                        )}
                                        {columns.map((column) => (
                                            <TableCell key={column.key} className={column.className}>
                                                {column.render ? (
                                                    column.render((row as any)[column.key], row, index)
                                                ) : column.type === 'avatar' ? (
                                                    renderAvatar(
                                                        (row as any)[column.key],
                                                        column.avatarFallbackKey
                                                            ? (row as any)[column.avatarFallbackKey]
                                                            : 'User',
                                                        'sm'
                                                    )
                                                ) : (
                                                    String((row as any)[column.key] || '')
                                                )}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>

                {/* Pagination */}
                {pagination && (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 border-t bg-background">
                        <div className="flex flex-col sm:flex-row items-center gap-2 text-sm text-muted-foreground">
                            <div className="flex items-center gap-2">
                                <span>Menampilkan</span>
                                <Select
                                    value={pagination.per_page.toString()}
                                    onValueChange={handlePageSizeChange}
                                >
                                    <SelectTrigger className="h-8 w-16">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {PAGE_SIZE_OPTIONS.map(option => (
                                            <SelectItem key={option.value} value={option.value}>
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <span>dari {pagination.total.toLocaleString()} data</span>
                            </div>
                            {selectable && selectedRows.length > 0 && (
                                <div className="text-blue-600 dark:text-blue-400 font-medium">
                                    • {selectedRows.length} data dipilih
                                </div>
                            )}
                        </div>

                        {pagination.last_page > 1 && (
                            <div className="flex items-center gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => router.get(pagination.links[0].url || '')}
                                    disabled={pagination.current_page === 1}
                                    className="h-8 w-8 p-0"
                                >
                                    <ChevronsLeft className="h-4 w-4" />
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        const prevLink = pagination.links.find(link => link.label === '&laquo; Previous');
                                        if (prevLink?.url) router.get(prevLink.url);
                                    }}
                                    disabled={pagination.current_page === 1}
                                    className="h-8 w-8 p-0"
                                >
                                    <ChevronLeft className="h-4 w-4" />
                                </Button>

                                <div className="flex items-center gap-1">
                                    {pagination.links.slice(1, -1).map((link, index) => (
                                        <Button
                                            key={index}
                                            variant={link.active ? "default" : "outline"}
                                            size="sm"
                                            onClick={() => link.url && router.get(link.url)}
                                            disabled={!link.url}
                                            className="h-8 min-w-[32px]"
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                        />
                                    ))}
                                </div>

                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        const nextLink = pagination.links.find(link => link.label === 'Next &raquo;');
                                        if (nextLink?.url) router.get(nextLink.url);
                                    }}
                                    disabled={pagination.current_page === pagination.last_page}
                                    className="h-8 w-8 p-0"
                                >
                                    <ChevronRight className="h-4 w-4" />
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => router.get(pagination.links[pagination.links.length - 1].url || '')}
                                    disabled={pagination.current_page === pagination.last_page}
                                    className="h-8 w-8 p-0"
                                >
                                    <ChevronsRight className="h-4 w-4" />
                                </Button>
                            </div>
                        )}
                    </div>
                )}
            </Card>
        </div>
    );
}
