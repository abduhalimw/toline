import { useState, useEffect } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    Plus, Search, Filter, Download, Eye, Edit, Trash2,
    Crown, Clock, Play, Users, TrendingUp, MoreHorizontal,
    CheckSquare, Square, ChevronDown
} from 'lucide-react';
import Swal from 'sweetalert2';
import axios from 'axios';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';

interface Video {
    id: number;
    title: string;
    description?: string;
    subject: string;
    topic?: string;
    grade_level?: string;
    video_url: string;
    thumbnail_url?: string;
    duration_seconds?: number;
    formatted_duration?: string;
    view_count: number;
    like_count: number;
    status: string;
    status_label: string;
    status_color: string;
    is_premium: boolean;
    is_published: boolean;
    published_at?: string;
    uploader?: {
        id: number;
        name: string;
    };
    progress_count: number;
    created_at: string;
    updated_at: string;
}

interface Statistics {
    total_videos: number;
    active_videos: number;
    premium_videos: number;
    total_views: number;
    published_videos: number;
}

interface PaginatedVideos {
    data: Video[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
    links: Array<{
        url?: string;
        label: string;
        active: boolean;
    }>;
}

interface Props {
    videos: PaginatedVideos;
    statistics: Statistics;
    subjects: string[];
    gradeLevels: string[];
    statuses: Record<string, string>;
    filters: {
        search?: string;
        subject?: string;
        status?: string;
        is_premium?: string;
        grade_level?: string;
        sort?: string;
        order?: string;
    };
}

export default function VideosIndex({
    videos: initialVideos,
    statistics,
    subjects,
    gradeLevels,
    statuses,
    filters
}: Props) {
    const [selectedVideos, setSelectedVideos] = useState<number[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isBulkActionLoading, setIsBulkActionLoading] = useState(false);
    const [videos, setVideos] = useState<PaginatedVideos>(initialVideos);
    const [localStatistics, setLocalStatistics] = useState<Statistics>(statistics);

    // Filter states
    const [searchTerm, setSearchTerm] = useState(filters.search || '');
    const [selectedSubject, setSelectedSubject] = useState(filters.subject || '');
    const [selectedStatus, setSelectedStatus] = useState(filters.status || '');
    const [selectedPremium, setSelectedPremium] = useState(filters.is_premium || '');
    const [selectedGradeLevel, setSelectedGradeLevel] = useState(filters.grade_level || '');
    const [sortField, setSortField] = useState(filters.sort || 'created_at');
    const [sortOrder, setSortOrder] = useState(filters.order || 'desc');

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
        if (selectedSubject) params.append('subject', selectedSubject);
        if (selectedStatus) params.append('status', selectedStatus);
        if (selectedPremium) params.append('is_premium', selectedPremium);
        if (selectedGradeLevel) params.append('grade_level', selectedGradeLevel);
        if (sortField) params.append('sort', sortField);
        if (sortOrder) params.append('order', sortOrder);

        router.get('/admin/videos', Object.fromEntries(params), {
            preserveState: true,
            preserveScroll: true,
            onStart: () => setIsLoading(true),
            onFinish: () => setIsLoading(false),
            onSuccess: (page) => {
                setVideos(page.props.videos as PaginatedVideos);
                setLocalStatistics(page.props.statistics as Statistics);
            }
        });
    };

    const handleSort = (field: string) => {
        const newOrder = sortField === field && sortOrder === 'asc' ? 'desc' : 'asc';
        setSortField(field);
        setSortOrder(newOrder);

        // Trigger filter with new sort
        const params = new URLSearchParams();
        if (searchTerm) params.append('search', searchTerm);
        if (selectedSubject) params.append('subject', selectedSubject);
        if (selectedStatus) params.append('status', selectedStatus);
        if (selectedPremium) params.append('is_premium', selectedPremium);
        if (selectedGradeLevel) params.append('grade_level', selectedGradeLevel);
        params.append('sort', field);
        params.append('order', newOrder);

        router.get('/admin/videos', Object.fromEntries(params), {
            preserveState: true,
            preserveScroll: true,
            onStart: () => setIsLoading(true),
            onFinish: () => setIsLoading(false),
            onSuccess: (page) => {
                setVideos(page.props.videos as PaginatedVideos);
                setLocalStatistics(page.props.statistics as Statistics);
            }
        });
    };

    const handleSelectAll = () => {
        if (selectedVideos.length === videos.data.length) {
            setSelectedVideos([]);
        } else {
            setSelectedVideos(videos.data.map(video => video.id));
        }
    };

    const handleSelectVideo = (videoId: number) => {
        setSelectedVideos(prev =>
            prev.includes(videoId)
                ? prev.filter(id => id !== videoId)
                : [...prev, videoId]
        );
    };

    const handleBulkAction = async (action: string) => {
        if (selectedVideos.length === 0) {
            await Swal.fire({
                title: 'Tidak Ada Video Dipilih',
                text: 'Silakan pilih video terlebih dahulu.',
                icon: 'warning'
            });
            return;
        }

        let title = '';
        let text = '';
        let confirmButtonText = '';

        switch (action) {
            case 'delete':
                title = 'Hapus Video';
                text = `Apakah Anda yakin ingin menghapus ${selectedVideos.length} video yang dipilih?`;
                confirmButtonText = 'Ya, Hapus!';
                break;
            case 'publish':
                title = 'Publikasikan Video';
                text = `Publikasikan ${selectedVideos.length} video yang dipilih?`;
                confirmButtonText = 'Ya, Publikasikan!';
                break;
            case 'unpublish':
                title = 'Unpublish Video';
                text = `Unpublish ${selectedVideos.length} video yang dipilih?`;
                confirmButtonText = 'Ya, Unpublish!';
                break;
            case 'archive':
                title = 'Arsipkan Video';
                text = `Arsipkan ${selectedVideos.length} video yang dipilih?`;
                confirmButtonText = 'Ya, Arsipkan!';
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
                const response = await axios.post('/admin/videos/bulk-action', {
                    action: action,
                    video_ids: selectedVideos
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
                    setSelectedVideos([]);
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

    const handleDeleteVideo = async (video: Video) => {
        const result = await Swal.fire({
            title: 'Hapus Video',
            html: `
                <div class="text-left">
                    <p class="mb-3">Apakah Anda yakin ingin menghapus video ini?</p>
                    <div class="bg-gray-50 p-3 rounded-lg">
                        <div class="font-medium">${video.title}</div>
                        <div class="text-sm text-gray-600 mt-1">${video.subject}${video.topic ? ` - ${video.topic}` : ''}</div>
                    </div>
                    <p class="mt-3 text-sm text-red-600">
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
                const response = await axios.delete(`/admin/videos/${video.id}`, {
                    headers: {
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content')
                    }
                });

                if (response.data.success) {
                    await Swal.fire({
                        title: 'Berhasil!',
                        text: 'Video berhasil dihapus.',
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
                    text: error.response?.data?.message || 'Gagal menghapus video',
                    icon: 'error'
                });
            }
        }
    };

    const handleExport = async () => {
        try {
            const params = new URLSearchParams();
            if (searchTerm) params.append('search', searchTerm);
            if (selectedSubject) params.append('subject', selectedSubject);
            if (selectedStatus) params.append('status', selectedStatus);

            const response = await axios.get(`/admin/videos/export?${params.toString()}`, {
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
                    text: 'Data video berhasil diekspor.',
                    icon: 'success',
                    timer: 2000,
                    showConfirmButton: false
                });
            }
        } catch (error: any) {
            console.error('Export error:', error);

            await Swal.fire({
                title: 'Error!',
                text: 'Gagal mengekspor data video',
                icon: 'error'
            });
        }
    };

    const clearFilters = () => {
        setSearchTerm('');
        setSelectedSubject('');
        setSelectedStatus('');
        setSelectedPremium('');
        setSelectedGradeLevel('');
        setSortField('created_at');
        setSortOrder('desc');

        router.get('/admin/videos', {}, {
            preserveState: true,
            preserveScroll: true,
            onStart: () => setIsLoading(true),
            onFinish: () => setIsLoading(false),
            onSuccess: (page) => {
                setVideos(page.props.videos as PaginatedVideos);
                setLocalStatistics(page.props.statistics as Statistics);
            }
        });
    };

    const formatNumber = (num: number): string => {
        if (num >= 1000000) {
            return (num / 1000000).toFixed(1) + 'M';
        } else if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'K';
        }
        return num.toString();
    };

    return (
        <AppLayout>
            <Head title="Manajemen Video" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Manajemen Video</h1>
                        <p className="text-muted-foreground">
                            Kelola konten video pembelajaran platform TOAPP
                        </p>
                    </div>
                    <Button asChild>
                        <Link href="/admin/videos/create">
                            <Plus className="mr-2 h-4 w-4" />
                            Tambah Video
                        </Link>
                    </Button>
                </div>

                {/* Statistics Cards */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center">
                                <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                                    <Play className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-muted-foreground">Total Video</p>
                                    <p className="text-2xl font-bold">{formatNumber(localStatistics.total_videos)}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center">
                                <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                                    <Eye className="h-4 w-4 text-green-600 dark:text-green-400" />
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-muted-foreground">Video Aktif</p>
                                    <p className="text-2xl font-bold">{formatNumber(localStatistics.active_videos)}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center">
                                <div className="p-2 bg-yellow-100 dark:bg-yellow-900 rounded-lg">
                                    <Crown className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-muted-foreground">Video Premium</p>
                                    <p className="text-2xl font-bold">{formatNumber(localStatistics.premium_videos)}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center">
                                <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                                    <TrendingUp className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-muted-foreground">Total Views</p>
                                    <p className="text-2xl font-bold">{formatNumber(localStatistics.total_views)}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center">
                                <div className="p-2 bg-indigo-100 dark:bg-indigo-900 rounded-lg">
                                    <Users className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-muted-foreground">Terpublikasi</p>
                                    <p className="text-2xl font-bold">{formatNumber(localStatistics.published_videos)}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Filters */}
                <Card className="p-6">
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
                        <div className="lg:col-span-2">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                                <Input
                                    placeholder="Cari video..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                        </div>

                        <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                            <SelectTrigger>
                                <SelectValue placeholder="Mata Pelajaran" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="">Semua Mata Pelajaran</SelectItem>
                                {subjects.map((subject) => (
                                    <SelectItem key={subject} value={subject}>
                                        {subject}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                            <SelectTrigger>
                                <SelectValue placeholder="Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="">Semua Status</SelectItem>
                                {Object.entries(statuses).map(([value, label]) => (
                                    <SelectItem key={value} value={value}>
                                        {label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <Select value={selectedPremium} onValueChange={setSelectedPremium}>
                            <SelectTrigger>
                                <SelectValue placeholder="Tipe" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="">Semua Tipe</SelectItem>
                                <SelectItem value="1">Premium</SelectItem>
                                <SelectItem value="0">Gratis</SelectItem>
                            </SelectContent>
                        </Select>

                        <div className="flex gap-2">
                            <Button variant="outline" onClick={clearFilters} className="flex-1">
                                <Filter className="mr-2 h-4 w-4" />
                                Reset
                            </Button>
                            <Button variant="outline" onClick={handleExport}>
                                <Download className="mr-2 h-4 w-4" />
                                Export
                            </Button>
                        </div>
                    </div>
                </Card>

                {/* Bulk Actions */}
                {selectedVideos.length > 0 && (
                    <Card className="p-4">
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-muted-foreground">
                                {selectedVideos.length} video dipilih
                            </span>
                            <div className="flex gap-2">
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleBulkAction('publish')}
                                    disabled={isBulkActionLoading}
                                >
                                    Publikasikan
                                </Button>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleBulkAction('unpublish')}
                                    disabled={isBulkActionLoading}
                                >
                                    Unpublish
                                </Button>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleBulkAction('archive')}
                                    disabled={isBulkActionLoading}
                                >
                                    Arsipkan
                                </Button>
                                <Button
                                    size="sm"
                                    variant="destructive"
                                    onClick={() => handleBulkAction('delete')}
                                    disabled={isBulkActionLoading}
                                >
                                    {isBulkActionLoading ? 'Processing...' : 'Hapus'}
                                </Button>
                            </div>
                        </div>
                    </Card>
                )}

                {/* Videos Table */}
                <Card>
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-12">
                                        <button
                                            onClick={handleSelectAll}
                                            className="flex items-center justify-center w-full"
                                        >
                                            {selectedVideos.length === videos.data.length && videos.data.length > 0 ? (
                                                <CheckSquare className="h-4 w-4" />
                                            ) : (
                                                <Square className="h-4 w-4" />
                                            )}
                                        </button>
                                    </TableHead>
                                    <TableHead>Video</TableHead>
                                    <TableHead
                                        className="cursor-pointer hover:bg-muted/50"
                                        onClick={() => handleSort('subject')}
                                    >
                                        Mata Pelajaran
                                        {sortField === 'subject' && (
                                            <ChevronDown className={`inline ml-1 h-4 w-4 ${sortOrder === 'asc' ? 'rotate-180' : ''}`} />
                                        )}
                                    </TableHead>
                                    <TableHead
                                        className="cursor-pointer hover:bg-muted/50"
                                        onClick={() => handleSort('status')}
                                    >
                                        Status
                                        {sortField === 'status' && (
                                            <ChevronDown className={`inline ml-1 h-4 w-4 ${sortOrder === 'asc' ? 'rotate-180' : ''}`} />
                                        )}
                                    </TableHead>
                                    <TableHead
                                        className="cursor-pointer hover:bg-muted/50"
                                        onClick={() => handleSort('view_count')}
                                    >
                                        Views
                                        {sortField === 'view_count' && (
                                            <ChevronDown className={`inline ml-1 h-4 w-4 ${sortOrder === 'asc' ? 'rotate-180' : ''}`} />
                                        )}
                                    </TableHead>
                                    <TableHead
                                        className="cursor-pointer hover:bg-muted/50"
                                        onClick={() => handleSort('created_at')}
                                    >
                                        Dibuat
                                        {sortField === 'created_at' && (
                                            <ChevronDown className={`inline ml-1 h-4 w-4 ${sortOrder === 'asc' ? 'rotate-180' : ''}`} />
                                        )}
                                    </TableHead>
                                    <TableHead className="w-20">Aksi</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {isLoading ? (
                                    // Loading skeleton
                                    Array.from({ length: 5 }).map((_, index) => (
                                        <TableRow key={index}>
                                            <TableCell><Skeleton className="h-4 w-4" /></TableCell>
                                            <TableCell>
                                                <div className="flex items-center space-x-3">
                                                    <Skeleton className="h-12 w-20 rounded" />
                                                    <div className="space-y-2">
                                                        <Skeleton className="h-4 w-48" />
                                                        <Skeleton className="h-3 w-32" />
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                                            <TableCell><Skeleton className="h-6 w-16" /></TableCell>
                                            <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                                            <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                                            <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                                        </TableRow>
                                    ))
                                ) : videos.data.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} className="text-center py-8">
                                            <div className="flex flex-col items-center space-y-3">
                                                <Play className="h-12 w-12 text-gray-400" />
                                                <div>
                                                    <p className="text-lg font-medium">Belum ada video</p>
                                                    <p className="text-muted-foreground">
                                                        Mulai dengan menambahkan video pembelajaran pertama
                                                    </p>
                                                </div>
                                                <Button asChild>
                                                    <Link href="/admin/videos/create">
                                                        <Plus className="mr-2 h-4 w-4" />
                                                        Tambah Video
                                                    </Link>
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    videos.data.map((video) => (
                                        <TableRow key={video.id}>
                                            <TableCell>
                                                <button
                                                    onClick={() => handleSelectVideo(video.id)}
                                                    className="flex items-center justify-center w-full"
                                                >
                                                    {selectedVideos.includes(video.id) ? (
                                                        <CheckSquare className="h-4 w-4 text-blue-600" />
                                                    ) : (
                                                        <Square className="h-4 w-4" />
                                                    )}
                                                </button>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center space-x-3">
                                                    <div className="relative w-20 h-12 bg-gray-100 dark:bg-gray-800 rounded overflow-hidden">
                                                        {video.thumbnail_url ? (
                                                            <img
                                                                src={video.thumbnail_url}
                                                                alt={video.title}
                                                                className="w-full h-full object-cover"
                                                            />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center">
                                                                <Play className="h-4 w-4 text-gray-400" />
                                                            </div>
                                                        )}
                                                        {video.formatted_duration && (
                                                            <div className="absolute bottom-1 right-1 bg-black/70 text-white text-xs px-1 rounded">
                                                                {video.formatted_duration}
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex items-center space-x-2">
                                                            <p className="text-sm font-medium truncate">
                                                                {video.title}
                                                            </p>
                                                            {video.is_premium && (
                                                                <Crown className="h-3 w-3 text-yellow-500 flex-shrink-0" />
                                                            )}
                                                        </div>
                                                        <div className="flex items-center space-x-2 mt-1">
                                                            {video.topic && (
                                                                <span className="text-xs text-muted-foreground">
                                                                    {video.topic}
                                                                </span>
                                                            )}
                                                            {video.grade_level && (
                                                                <>
                                                                    <span className="text-xs text-muted-foreground">•</span>
                                                                    <span className="text-xs text-muted-foreground">
                                                                        {video.grade_level}
                                                                    </span>
                                                                </>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <span className="text-sm">{video.subject}</span>
                                            </TableCell>
                                            <TableCell>
                                                <Badge
                                                    variant={
                                                        video.status === 'active' ? 'default' :
                                                        video.status === 'draft' ? 'secondary' :
                                                        video.status === 'inactive' ? 'destructive' :
                                                        'outline'
                                                    }
                                                >
                                                    {video.status_label}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center space-x-1">
                                                    <Eye className="h-3 w-3 text-gray-400" />
                                                    <span className="text-sm">{formatNumber(video.view_count)}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <span className="text-sm text-muted-foreground">
                                                    {new Date(video.created_at).toLocaleDateString('id-ID')}
                                                </span>
                                            </TableCell>
                                            <TableCell>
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
                                                            <Link href={`/admin/videos/${video.id}`}>
                                                                <Eye className="mr-2 h-4 w-4" />
                                                                Lihat Detail
                                                            </Link>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem asChild>
                                                            <Link href={`/admin/videos/${video.id}/edit`}>
                                                                <Edit className="mr-2 h-4 w-4" />
                                                                Edit
                                                            </Link>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem
                                                            onClick={() => handleDeleteVideo(video)}
                                                            className="text-red-600 focus:text-red-600"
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

                    {/* Pagination */}
                    {videos.last_page > 1 && (
                        <div className="px-6 py-4 border-t">
                            <div className="flex items-center justify-between">
                                <div className="text-sm text-muted-foreground">
                                    Menampilkan {videos.from || 0} sampai {videos.to || 0} dari {videos.total} video
                                </div>
                                <div className="flex items-center space-x-2">
                                    {videos.links.map((link, index) => (
                                        <Button
                                            key={index}
                                            variant={link.active ? "default" : "outline"}
                                            size="sm"
                                            disabled={!link.url || isLoading}
                                            onClick={() => {
                                                if (link.url) {
                                                    router.get(link.url, {}, {
                                                        preserveState: true,
                                                        preserveScroll: true,
                                                        onStart: () => setIsLoading(true),
                                                        onFinish: () => setIsLoading(false),
                                                        onSuccess: (page) => {
                                                            setVideos(page.props.videos as PaginatedVideos);
                                                            setLocalStatistics(page.props.statistics as Statistics);
                                                        }
                                                    });
                                                }
                                            }}
                                            dangerouslySetInnerHTML={{
                                                __html: link.label
                                            }}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </Card>
            </div>
        </AppLayout>
    );
}
