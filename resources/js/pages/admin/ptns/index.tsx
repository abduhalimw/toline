import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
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
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Plus,
    Search,
    Download,
    MoreHorizontal,
    Eye,
    Edit,
    Trash2,
    ExternalLink,
    MapPin,
    Users,
    Award,
    Building,
    CheckCircle,
    ChevronUp,
    ChevronDown,
} from 'lucide-react';
import axios from 'axios';
import Swal from 'sweetalert2';

interface Ptn {
    id: number;
    name: string;
    short_name: string;
    location: string;
    province: string;
    type: string;
    type_label: string;
    website: string;
    logo_url: string;
    description: string;
    accreditation: string;
    accreditation_label: string;
    accreditation_color: string;
    established_year: number;
    age: number;
    student_count: number;
    formatted_student_count: string;
    faculty_count: number;
    ranking_national: number;
    is_top_ranked: boolean;
    is_active: boolean;
    status_label: string;
    status_color: string;
    created_at: string;
    updated_at: string;
}

interface PageProps {
    ptns: {
        data: Ptn[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        links: Array<{
            url: string | null;
            label: string;
            active: boolean;
        }>;
    };
    statistics: {
        total_ptns: number;
        active_ptns: number;
        ptn_count: number;
        pts_count: number;
        top_ranked_count: number;
    };
    provinces: string[];
    accreditations: string[];
    types: Record<string, string>;
    filters: {
        search?: string;
        type?: string;
        province?: string;
        accreditation?: string;
        is_active?: string;
        sort?: string;
        order?: string;
    };
}

export default function Index({ ptns, statistics, provinces, accreditations, types, filters }: PageProps) {
    const [selectedItems, setSelectedItems] = useState<number[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState(filters.search || '');
    const [currentFilters, setCurrentFilters] = useState(filters);

    // Handle search
    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        applyFilters({ search: searchTerm });
    };

    // Apply filters
    const applyFilters = (newFilters: Partial<typeof filters>) => {
        const updatedFilters = { ...currentFilters, ...newFilters };
        setCurrentFilters(updatedFilters);

        router.get(route('admin.ptns.index'), updatedFilters, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    // Handle sorting
    const handleSort = (field: string) => {
        const currentSort = currentFilters.sort;
        const currentOrder = currentFilters.order || 'asc';

        let newOrder = 'asc';
        if (currentSort === field && currentOrder === 'asc') {
            newOrder = 'desc';
        }

        applyFilters({ sort: field, order: newOrder });
    };

    // Get sort icon
    const getSortIcon = (field: string) => {
        if (currentFilters.sort !== field) return null;
        return currentFilters.order === 'asc' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />;
    };

    // Handle select all
    const handleSelectAll = (checked: boolean) => {
        if (checked) {
            setSelectedItems(ptns.data.map(ptn => ptn.id));
        } else {
            setSelectedItems([]);
        }
    };

    // Handle individual select
    const handleSelectItem = (id: number, checked: boolean) => {
        if (checked) {
            setSelectedItems(prev => [...prev, id]);
        } else {
            setSelectedItems(prev => prev.filter(item => item !== id));
        }
    };

    // Handle bulk actions
    const handleBulkAction = async (action: string) => {
        if (selectedItems.length === 0) {
            Swal.fire({
                title: 'Peringatan',
                text: 'Pilih minimal satu PTN untuk melakukan aksi ini',
                icon: 'warning',
            });
            return;
        }

        const actionText = {
            delete: 'menghapus',
            activate: 'mengaktifkan',
            deactivate: 'menonaktifkan',
        }[action];

        const result = await Swal.fire({
            title: 'Konfirmasi',
            text: `Apakah Anda yakin ingin ${actionText} ${selectedItems.length} PTN yang dipilih?`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Ya',
            cancelButtonText: 'Batal',
        });

        if (result.isConfirmed) {
            setIsLoading(true);
            try {
                const response = await axios.post(route('admin.ptns.bulk-action'), {
                    action,
                    ptn_ids: selectedItems,
                });

                if (response.data.success) {
                    Swal.fire({
                        title: 'Berhasil',
                        text: response.data.message,
                        icon: 'success',
                    });
                    setSelectedItems([]);
                    router.reload();
                }
            } catch (error: any) {
                Swal.fire({
                    title: 'Error',
                    text: error.response?.data?.message || 'Terjadi kesalahan',
                    icon: 'error',
                });
            } finally {
                setIsLoading(false);
            }
        }
    };

    // Handle delete individual
    const handleDelete = async (ptn: Ptn) => {
        const result = await Swal.fire({
            title: 'Konfirmasi Hapus',
            html: `
                <div class="text-left">
                    <p>Apakah Anda yakin ingin menghapus PTN ini?</p>
                    <div class="mt-4 p-4 bg-gray-50 rounded-lg">
                        <div class="flex items-center space-x-3">
                            ${ptn.logo_url ? `<img src="${ptn.logo_url}" alt="${ptn.name}" class="w-12 h-12 object-contain rounded-lg bg-white p-1">` : '<div class="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center"><span class="text-gray-500 text-xs">No Logo</span></div>'}
                            <div>
                                <p class="font-semibold text-gray-900">${ptn.name}</p>
                                <p class="text-sm text-gray-600">${ptn.location}</p>
                                <p class="text-xs text-gray-500">${ptn.type_label}</p>
                            </div>
                        </div>
                    </div>
                </div>
            `,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Ya, Hapus',
            cancelButtonText: 'Batal',
            confirmButtonColor: '#dc2626',
        });

        if (result.isConfirmed) {
            setIsLoading(true);
            try {
                const response = await axios.delete(route('admin.ptns.destroy', ptn.id));

                if (response.data.success) {
                    Swal.fire({
                        title: 'Berhasil',
                        text: response.data.message,
                        icon: 'success',
                    });
                    router.reload();
                }
            } catch (error: any) {
                Swal.fire({
                    title: 'Error',
                    text: error.response?.data?.message || 'Terjadi kesalahan',
                    icon: 'error',
                });
            } finally {
                setIsLoading(false);
            }
        }
    };

    // Handle export
    const handleExport = async () => {
        setIsLoading(true);
        try {
            const response = await axios.get(route('admin.ptns.export'), {
                params: currentFilters,
            });

            if (response.data.success) {
                const blob = new Blob([JSON.stringify(response.data.data, null, 2)], {
                    type: 'application/json',
                });
                const url = window.URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = response.data.filename;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                window.URL.revokeObjectURL(url);

                Swal.fire({
                    title: 'Berhasil',
                    text: 'Data PTN berhasil diekspor',
                    icon: 'success',
                });
            }
        } catch (error: any) {
            Swal.fire({
                title: 'Error',
                text: error.response?.data?.message || 'Terjadi kesalahan saat mengekspor data',
                icon: 'error',
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <AppLayout>
            <Head title="Manajemen PTN" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Manajemen PTN</h1>
                        <p className="text-gray-600 mt-1">Kelola informasi Perguruan Tinggi Negeri dan Swasta</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Button
                            variant="outline"
                            onClick={handleExport}
                            disabled={isLoading}
                            className="flex items-center gap-2"
                        >
                            <Download className="h-4 w-4" />
                            Export
                        </Button>
                        <Link href={route('admin.ptns.create')}>
                            <Button className="flex items-center gap-2">
                                <Plus className="h-4 w-4" />
                                Tambah PTN
                            </Button>
                        </Link>
                    </div>
                </div>

                {/* Statistics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total PTN</CardTitle>
                            <Building className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{statistics.total_ptns}</div>
                            <p className="text-xs text-muted-foreground">
                                Semua perguruan tinggi
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">PTN Aktif</CardTitle>
                            <CheckCircle className="h-4 w-4 text-green-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-600">{statistics.active_ptns}</div>
                            <p className="text-xs text-muted-foreground">
                                Status aktif
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">PTN</CardTitle>
                            <Building className="h-4 w-4 text-blue-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-blue-600">{statistics.ptn_count}</div>
                            <p className="text-xs text-muted-foreground">
                                Perguruan Tinggi Negeri
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">PTS</CardTitle>
                            <Building className="h-4 w-4 text-purple-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-purple-600">{statistics.pts_count}</div>
                            <p className="text-xs text-muted-foreground">
                                Perguruan Tinggi Swasta
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Top Ranking</CardTitle>
                            <Award className="h-4 w-4 text-yellow-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-yellow-600">{statistics.top_ranked_count}</div>
                            <p className="text-xs text-muted-foreground">
                                Peringkat 1-50
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Filters */}
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex flex-col lg:flex-row gap-4">
                            {/* Search */}
                            <form onSubmit={handleSearch} className="flex-1">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                    <Input
                                        placeholder="Cari nama PTN, lokasi, atau provinsi..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="pl-10"
                                    />
                                </div>
                            </form>

                            {/* Filters */}
                            <div className="flex flex-wrap gap-3">
                                <Select
                                    value={currentFilters.type || 'all'}
                                    onValueChange={(value) => applyFilters({ type: value === 'all' ? undefined : value })}
                                >
                                    <SelectTrigger className="w-[180px]">
                                        <SelectValue placeholder="Semua Jenis" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Semua Jenis</SelectItem>
                                        {Object.entries(types).map(([key, value]) => (
                                            <SelectItem key={key} value={key}>{value}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>

                                <Select
                                    value={currentFilters.province || 'all'}
                                    onValueChange={(value) => applyFilters({ province: value === 'all' ? undefined : value })}
                                >
                                    <SelectTrigger className="w-[180px]">
                                        <SelectValue placeholder="Semua Provinsi" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Semua Provinsi</SelectItem>
                                        {provinces.map((province) => (
                                            <SelectItem key={province} value={province}>{province}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>

                                <Select
                                    value={currentFilters.accreditation || 'all'}
                                    onValueChange={(value) => applyFilters({ accreditation: value === 'all' ? undefined : value })}
                                >
                                    <SelectTrigger className="w-[180px]">
                                        <SelectValue placeholder="Semua Akreditasi" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Semua Akreditasi</SelectItem>
                                        {accreditations.map((accreditation) => (
                                            <SelectItem key={accreditation} value={accreditation}>{accreditation}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>

                                <Select
                                    value={currentFilters.is_active || 'all'}
                                    onValueChange={(value) => applyFilters({ is_active: value === 'all' ? undefined : value })}
                                >
                                    <SelectTrigger className="w-[150px]">
                                        <SelectValue placeholder="Semua Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Semua Status</SelectItem>
                                        <SelectItem value="1">Aktif</SelectItem>
                                        <SelectItem value="0">Tidak Aktif</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        {/* Bulk Actions */}
                        {selectedItems.length > 0 && (
                            <div className="flex items-center gap-3 mt-4 p-3 bg-blue-50 rounded-lg">
                                <span className="text-sm text-blue-700">
                                    {selectedItems.length} PTN dipilih
                                </span>
                                <div className="flex gap-2">
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => handleBulkAction('activate')}
                                        disabled={isLoading}
                                    >
                                        Aktifkan
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => handleBulkAction('deactivate')}
                                        disabled={isLoading}
                                    >
                                        Nonaktifkan
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="destructive"
                                        onClick={() => handleBulkAction('delete')}
                                        disabled={isLoading}
                                    >
                                        Hapus
                                    </Button>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Table */}
                <Card>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-12">
                                            <Checkbox
                                                checked={selectedItems.length === ptns.data.length && ptns.data.length > 0}
                                                onCheckedChange={handleSelectAll}
                                            />
                                        </TableHead>
                                        <TableHead
                                            className="cursor-pointer hover:bg-gray-50"
                                            onClick={() => handleSort('name')}
                                        >
                                            <div className="flex items-center gap-1">
                                                Nama PTN
                                                {getSortIcon('name')}
                                            </div>
                                        </TableHead>
                                        <TableHead
                                            className="cursor-pointer hover:bg-gray-50"
                                            onClick={() => handleSort('type')}
                                        >
                                            <div className="flex items-center gap-1">
                                                Jenis
                                                {getSortIcon('type')}
                                            </div>
                                        </TableHead>
                                        <TableHead
                                            className="cursor-pointer hover:bg-gray-50"
                                            onClick={() => handleSort('province')}
                                        >
                                            <div className="flex items-center gap-1">
                                                Provinsi
                                                {getSortIcon('province')}
                                            </div>
                                        </TableHead>
                                        <TableHead
                                            className="cursor-pointer hover:bg-gray-50"
                                            onClick={() => handleSort('accreditation')}
                                        >
                                            <div className="flex items-center gap-1">
                                                Akreditasi
                                                {getSortIcon('accreditation')}
                                            </div>
                                        </TableHead>
                                        <TableHead
                                            className="cursor-pointer hover:bg-gray-50"
                                            onClick={() => handleSort('ranking_national')}
                                        >
                                            <div className="flex items-center gap-1">
                                                Peringkat
                                                {getSortIcon('ranking_national')}
                                            </div>
                                        </TableHead>
                                        <TableHead>Mahasiswa</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="w-16">Aksi</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {ptns.data.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={9} className="text-center py-8 text-gray-500">
                                                Tidak ada data PTN ditemukan
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        ptns.data.map((ptn) => (
                                            <TableRow key={ptn.id} className="hover:bg-gray-50">
                                                <TableCell>
                                                    <Checkbox
                                                        checked={selectedItems.includes(ptn.id)}
                                                        onCheckedChange={(checked) => handleSelectItem(ptn.id, checked as boolean)}
                                                    />
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-3">
                                                        {ptn.logo_url ? (
                                                            <img
                                                                src={ptn.logo_url}
                                                                alt={ptn.name}
                                                                className="w-10 h-10 object-contain rounded-lg bg-white p-1 border"
                                                            />
                                                        ) : (
                                                            <div className="w-10 h-10 bg-gray-200 rounded-lg flex items-center justify-center">
                                                                <Building className="h-5 w-5 text-gray-400" />
                                                            </div>
                                                        )}
                                                        <div>
                                                            <div className="font-medium text-gray-900">
                                                                {ptn.name}
                                                            </div>
                                                            <div className="text-sm text-gray-500">
                                                                {ptn.short_name} • {ptn.location}
                                                            </div>
                                                            {ptn.established_year && (
                                                                <div className="text-xs text-gray-400">
                                                                    Didirikan {ptn.established_year} ({ptn.age} tahun)
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge
                                                        variant={ptn.type === 'PTN' ? 'default' : 'secondary'}
                                                        className={ptn.type === 'PTN' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'}
                                                    >
                                                        {ptn.type_label}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-1">
                                                        <MapPin className="h-3 w-3 text-gray-400" />
                                                        <span className="text-sm">{ptn.province}</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    {ptn.accreditation ? (
                                                        <Badge
                                                            variant="outline"
                                                            className={`border-${ptn.accreditation_color}-300 text-${ptn.accreditation_color}-700`}
                                                        >
                                                            {ptn.accreditation_label}
                                                        </Badge>
                                                    ) : (
                                                        <span className="text-gray-400 text-sm">-</span>
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    {ptn.ranking_national ? (
                                                        <div className="flex items-center gap-1">
                                                            {ptn.is_top_ranked && <Award className="h-3 w-3 text-yellow-500" />}
                                                            <span className={`text-sm font-medium ${ptn.is_top_ranked ? 'text-yellow-700' : ''}`}>
                                                                #{ptn.ranking_national}
                                                            </span>
                                                        </div>
                                                    ) : (
                                                        <span className="text-gray-400 text-sm">-</span>
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-1">
                                                        <Users className="h-3 w-3 text-gray-400" />
                                                        <span className="text-sm">{ptn.formatted_student_count}</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge
                                                        variant={ptn.is_active ? 'default' : 'secondary'}
                                                        className={ptn.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}
                                                    >
                                                        {ptn.status_label}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button variant="ghost" className="h-8 w-8 p-0">
                                                                <MoreHorizontal className="h-4 w-4" />
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end">
                                                            <DropdownMenuLabel>Aksi</DropdownMenuLabel>
                                                            <DropdownMenuSeparator />
                                                            <DropdownMenuItem asChild>
                                                                <Link href={route('admin.ptns.show', ptn.id)}>
                                                                    <Eye className="mr-2 h-4 w-4" />
                                                                    Lihat
                                                                </Link>
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem asChild>
                                                                <Link href={route('admin.ptns.edit', ptn.id)}>
                                                                    <Edit className="mr-2 h-4 w-4" />
                                                                    Edit
                                                                </Link>
                                                            </DropdownMenuItem>
                                                            {ptn.website && (
                                                                <DropdownMenuItem asChild>
                                                                    <a href={ptn.website} target="_blank" rel="noopener noreferrer">
                                                                        <ExternalLink className="mr-2 h-4 w-4" />
                                                                        Website
                                                                    </a>
                                                                </DropdownMenuItem>
                                                            )}
                                                            <DropdownMenuSeparator />
                                                            <DropdownMenuItem
                                                                className="text-red-600"
                                                                onClick={() => handleDelete(ptn)}
                                                            >
                                                                <Trash2 className="mr-2 h-4 w-4" />
                                                                Hapus
                                                            </DropdownMenuItem>
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>

                {/* Pagination */}
                {ptns.last_page > 1 && (
                    <div className="flex items-center justify-between">
                        <div className="text-sm text-gray-500">
                            Menampilkan {ptns.data.length} dari {ptns.total} PTN
                        </div>
                        <div className="flex items-center gap-2">
                            {ptns.links.map((link, index) => (
                                <Button
                                    key={index}
                                    variant={link.active ? 'default' : 'outline'}
                                    size="sm"
                                    onClick={() => link.url && router.get(link.url)}
                                    disabled={!link.url}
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
