import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import AppLayout from '@/layouts/app-layout';
import { cn } from '@/lib/utils';
import { Head, Link, router } from '@inertiajs/react';
import axios from 'axios';
import {
    BookOpen,
    Calendar,
    Clock,
    Edit,
    Eye,
    FileText,
    Filter,
    Globe,
    Megaphone,
    MoreHorizontal,
    Plus,
    Search,
    Star,
    Trash2,
    TrendingUp,
    Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import Swal from 'sweetalert2';

interface NewsEvent {
    id: number;
    title: string;
    excerpt: string;
    type: string;
    type_label: string;
    type_color: string;
    category: string;
    category_label: string;
    thumbnail_url?: string;
    external_link?: string;
    publish_date: string;
    formatted_publish_date: string;
    status: string;
    status_label: string;
    status_color: string;
    is_featured: boolean;
    is_published: boolean;
    view_count: number;
    formatted_view_count: string;
    reading_time: number;
    creator: {
        id: number;
        name: string;
    };
    created_at: string;
    updated_at: string;
}

interface Statistics {
    total_news_events: number;
    active_news_events: number;
    featured_news_events: number;
    draft_news_events: number;
    total_views: number;
}

interface Props {
    newsEvents: {
        data: NewsEvent[];
        links: any;
        meta: any;
    };
    statistics: Statistics;
    types: string[];
    categories: string[];
    typeOptions: Record<string, string>;
    statusOptions: Record<string, string>;
    categoryOptions: Record<string, string>;
    filters: {
        search?: string;
        type?: string;
        status?: string;
        category?: string;
        is_featured?: string;
        sort?: string;
        order?: string;
    };
}

const typeIcons = {
    news: FileText,
    event: Calendar,
    announcement: Megaphone,
    tutorial: BookOpen,
};

export default function NewsEventsIndex({ newsEvents, statistics, types, categories, typeOptions, statusOptions, categoryOptions, filters }: Props) {
    const [searchTerm, setSearchTerm] = useState(filters.search || '');
    const [selectedType, setSelectedType] = useState(filters.type || 'all');
    const [selectedStatus, setSelectedStatus] = useState(filters.status || 'all');
    const [selectedCategory, setSelectedCategory] = useState(filters.category || 'all');
    const [isFeaturedFilter, setIsFeaturedFilter] = useState(filters.is_featured === 'true');
    const [isLoading, setIsLoading] = useState(false);
    const [selectedItems, setSelectedItems] = useState<number[]>([]);
    const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; item?: NewsEvent }>({ open: false });
    const [bulkActionDialog, setBulkActionDialog] = useState<{ open: boolean; action?: string }>({ open: false });



        // Build filter parameters
    const buildFilterParams = (preservePage = false) => {
        const params: Record<string, any> = {};

        if (searchTerm) params.search = searchTerm;
        if (selectedType !== 'all') params.type = selectedType;
        if (selectedStatus !== 'all') params.status = selectedStatus;
        if (selectedCategory !== 'all') params.category = selectedCategory;
        if (isFeaturedFilter) params.is_featured = 'true';

        // Preserve current page if requested
        if (preservePage) {
            const currentUrl = new URL(window.location.href);
            const currentPage = currentUrl.searchParams.get('page');
            if (currentPage) params.page = currentPage;
        }

        return params;
    };

    // Handle search/filter (reset to page 1)
    const handleFilter = () => {
        const params = buildFilterParams(false); // Don't preserve page

        router.get('/admin/news-events', params, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    // Handle filter while preserving page
    const handleFilterWithPage = () => {
        const params = buildFilterParams(true); // Preserve page

        router.get('/admin/news-events', params, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    // Auto-trigger filter when dropdown/switch changes (preserve page)
    useEffect(() => {
        // Skip if this is initial render (values same as filters)
        if (
            selectedType === (filters.type || 'all') &&
            selectedStatus === (filters.status || 'all') &&
            selectedCategory === (filters.category || 'all') &&
            isFeaturedFilter === (filters.is_featured === 'true')
        ) {
            return; // Skip initial render
        }

        handleFilterWithPage();
    }, [selectedType, selectedStatus, selectedCategory, isFeaturedFilter]);

    // Debounce search input (reset to page 1 for new search)
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (searchTerm !== (filters.search || '')) {
                handleFilter(); // Reset to page 1 for new search
            }
        }, 500); // 500ms delay

        return () => clearTimeout(timeoutId);
    }, [searchTerm]);

    // Handle search button click
    const handleSearch = () => {
        handleFilter();
    };

    // Handle clear filters
    const handleClearFilters = () => {
        setSearchTerm('');
        setSelectedType('all');
        setSelectedStatus('all');
        setSelectedCategory('all');
        setIsFeaturedFilter(false);

        router.get(
            '/admin/news-events',
            {},
            {
            preserveState: true,
            preserveScroll: true,
            },
        );
    };

    // Handle delete
    const handleDelete = async (newsEvent: NewsEvent) => {
        try {
            setIsLoading(true);

            const result = await Swal.fire({
                title: 'Hapus News/Event?',
                text: `Apakah Anda yakin ingin menghapus "${newsEvent.title}"?`,
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#ef4444',
                cancelButtonColor: '#6b7280',
                confirmButtonText: 'Ya, Hapus!',
                cancelButtonText: 'Batal',
            });

            if (!result.isConfirmed) return;

            const response = await axios.delete(`/admin/news-events/${newsEvent.id}`);

            if (response.data.success) {
                Swal.fire({
                    title: 'Berhasil!',
                    text: response.data.message,
                    icon: 'success',
                    timer: 2000,
                    showConfirmButton: false,
                });

                // Refresh page
                router.reload();
            }
        } catch (error: any) {
            console.error('Delete error:', error);
            Swal.fire({
                title: 'Error!',
                text: error.response?.data?.message || 'Terjadi kesalahan saat menghapus data',
                icon: 'error',
            });
        } finally {
            setIsLoading(false);
            setDeleteDialog({ open: false });
        }
    };

    // Handle publish/unpublish
    const handlePublishToggle = async (newsEvent: NewsEvent) => {
        try {
            setIsLoading(true);
            const action = newsEvent.status === 'active' ? 'unpublish' : 'publish';
            const response = await axios.post(`/admin/news-events/${newsEvent.id}/${action}`);

            if (response.data.success) {
                Swal.fire({
                    title: 'Berhasil!',
                    text: response.data.message,
                    icon: 'success',
                    timer: 2000,
                    showConfirmButton: false,
                });

                // Refresh page
                router.reload();
            }
        } catch (error: any) {
            console.error('Publish toggle error:', error);
            Swal.fire({
                title: 'Error!',
                text: error.response?.data?.message || 'Terjadi kesalahan',
                icon: 'error',
            });
        } finally {
            setIsLoading(false);
        }
    };

    // Handle bulk action
    const handleBulkAction = async (action: string) => {
        if (selectedItems.length === 0) {
            Swal.fire({
                title: 'Peringatan!',
                text: 'Pilih minimal satu item untuk melakukan bulk action',
                icon: 'warning',
            });
            return;
        }

        try {
            setIsLoading(true);

            const result = await Swal.fire({
                title: 'Konfirmasi Bulk Action',
                text: `Apakah Anda yakin ingin melakukan "${action}" pada ${selectedItems.length} item?`,
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#ef4444',
                cancelButtonColor: '#6b7280',
                confirmButtonText: 'Ya, Lanjutkan!',
                cancelButtonText: 'Batal',
            });

            if (!result.isConfirmed) return;

            const response = await axios.post('/admin/news-events/bulk-action', {
                action,
                news_event_ids: selectedItems,
            });

            if (response.data.success) {
                Swal.fire({
                    title: 'Berhasil!',
                    text: response.data.message,
                    icon: 'success',
                    timer: 2000,
                    showConfirmButton: false,
                });

                setSelectedItems([]);
                router.reload();
            }
        } catch (error: any) {
            console.error('Bulk action error:', error);
            Swal.fire({
                title: 'Error!',
                text: error.response?.data?.message || 'Terjadi kesalahan',
                icon: 'error',
            });
        } finally {
            setIsLoading(false);
            setBulkActionDialog({ open: false });
        }
    };

    // Handle select all
    const handleSelectAll = (checked: boolean) => {
        if (checked) {
            setSelectedItems(newsEvents.data.map((item) => item.id));
        } else {
            setSelectedItems([]);
        }
    };

    // Handle individual select
    const handleSelectItem = (id: number, checked: boolean) => {
        if (checked) {
            setSelectedItems((prev) => [...prev, id]);
        } else {
            setSelectedItems((prev) => prev.filter((item) => item !== id));
        }
    };

    const getTypeIcon = (type: string) => {
        const Icon = typeIcons[type as keyof typeof typeIcons] || FileText;
        return <Icon className="h-4 w-4" />;
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'active':
                return 'bg-green-100 text-green-800';
            case 'draft':
                return 'bg-blue-100 text-blue-800';
            case 'inactive':
                return 'bg-red-100 text-red-800';
            case 'archived':
                return 'bg-gray-100 text-gray-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    const getTypeColor = (type: string) => {
        switch (type) {
            case 'news':
                return 'bg-blue-100 text-blue-800';
            case 'event':
                return 'bg-green-100 text-green-800';
            case 'announcement':
                return 'bg-yellow-100 text-yellow-800';
            case 'tutorial':
                return 'bg-purple-100 text-purple-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <AppLayout>
            <Head title="Manajemen News & Events" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Manajemen News & Events</h1>
                        <p className="mt-1 text-gray-600">Kelola berita, event, pengumuman, dan tutorial</p>
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row">
                        <Button variant="outline" onClick={handleClearFilters}>
                            <Filter className="mr-2 h-4 w-4" />
                            Reset Filter
                        </Button>
                        <Link href={route('admin.news-events.create')}>
                            <Button>
                                <Plus className="mr-2 h-4 w-4" />
                                Tambah News/Event
                            </Button>
                        </Link>
                    </div>
                </div>

                {/* Statistics Cards */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Content</CardTitle>
                            <FileText className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{statistics.total_news_events.toLocaleString()}</div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Aktif</CardTitle>
                            <Globe className="h-4 w-4 text-green-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-600">{statistics.active_news_events.toLocaleString()}</div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Featured</CardTitle>
                            <Star className="h-4 w-4 text-yellow-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-yellow-600">{statistics.featured_news_events.toLocaleString()}</div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Draft</CardTitle>
                            <FileText className="h-4 w-4 text-blue-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-blue-600">{statistics.draft_news_events.toLocaleString()}</div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Views</CardTitle>
                            <TrendingUp className="h-4 w-4 text-purple-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-purple-600">{statistics.total_views.toLocaleString()}</div>
                        </CardContent>
                    </Card>
                </div>

                {/* Filters */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">Filter & Pencarian</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
                            <div className="space-y-2">
                                <Label htmlFor="search">Pencarian</Label>
                                <div className="relative">
                                    <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform text-gray-400" />
                                    <Input
                                        id="search"
                                        placeholder="Cari judul, konten..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="pl-10"
                                        onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>Tipe</Label>
                                <Select value={selectedType} onValueChange={setSelectedType}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Semua Tipe" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Semua Tipe</SelectItem>
                                        {Object.entries(typeOptions).map(([key, value]) => (
                                            <SelectItem key={key} value={key}>
                                                {value}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label>Status</Label>
                                <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Semua Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Semua Status</SelectItem>
                                        {Object.entries(statusOptions).map(([key, value]) => (
                                            <SelectItem key={key} value={key}>
                                                {value}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label>Kategori</Label>
                                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Semua Kategori" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">Semua Kategori</SelectItem>
                                        {Object.entries(categoryOptions).map(([key, value]) => (
                                            <SelectItem key={key} value={key}>
                                                {value}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label>Featured</Label>
                                <div className="flex items-center space-x-2">
                                    <Switch checked={isFeaturedFilter} onCheckedChange={setIsFeaturedFilter} />
                                    <span className="text-sm">Hanya Featured</span>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Bulk Actions */}
                {selectedItems.length > 0 && (
                    <Card className="border-blue-200 bg-blue-50">
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-blue-800">{selectedItems.length} item dipilih</p>
                                <div className="flex gap-2">
                                    <Button variant="outline" size="sm" onClick={() => handleBulkAction('publish')}>
                                        <Globe className="mr-1 h-4 w-4" />
                                        Publish
                                    </Button>
                                    <Button variant="outline" size="sm" onClick={() => handleBulkAction('unpublish')}>
                                        <FileText className="mr-1 h-4 w-4" />
                                        Unpublish
                                    </Button>
                                    <Button variant="outline" size="sm" onClick={() => handleBulkAction('feature')}>
                                        <Star className="mr-1 h-4 w-4" />
                                        Feature
                                    </Button>
                                    <Button variant="outline" size="sm" onClick={() => handleBulkAction('unfeature')}>
                                        <Star className="mr-1 h-4 w-4" />
                                        Unfeature
                                    </Button>
                                    <Button variant="destructive" size="sm" onClick={() => handleBulkAction('delete')}>
                                        <Trash2 className="mr-1 h-4 w-4" />
                                        Hapus
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Content Table */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <CardTitle>Daftar News & Events</CardTitle>
                            <div className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={selectedItems.length === newsEvents.data.length && newsEvents.data.length > 0}
                                    onChange={(e) => handleSelectAll(e.target.checked)}
                                    className="rounded border-gray-300"
                                />
                                <span className="text-sm text-gray-600">Pilih Semua</span>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        {newsEvents.data.length === 0 ? (
                            <div className="py-8 text-center">
                                <FileText className="mx-auto mb-4 h-12 w-12 text-gray-400" />
                                <h3 className="mb-2 text-lg font-medium text-gray-900">Belum ada data</h3>
                                <p className="mb-4 text-gray-600">Mulai dengan menambahkan news atau event pertama</p>
                                <Link href={route('admin.news-events.create')}>
                                    <Button>
                                        <Plus className="mr-2 h-4 w-4" />
                                        Tambah News/Event
                                    </Button>
                                </Link>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {newsEvents.data.map((newsEvent) => (
                                    <div key={newsEvent.id} className="rounded-lg border p-4 transition-shadow hover:shadow-md">
                                        <div className="flex items-start gap-4">
                                            <input
                                                type="checkbox"
                                                checked={selectedItems.includes(newsEvent.id)}
                                                onChange={(e) => handleSelectItem(newsEvent.id, e.target.checked)}
                                                className="mt-1 rounded border-gray-300"
                                            />

                                            {/* Thumbnail */}
                                            <div className="flex-shrink-0">
                                                {newsEvent.thumbnail_url ? (
                                                    <img
                                                        src={newsEvent.thumbnail_url}
                                                        alt={newsEvent.title}
                                                        className="h-20 w-20 rounded-lg object-cover"
                                                    />
                                                ) : (
                                                    <div className="flex h-20 w-20 items-center justify-center rounded-lg bg-gray-100">
                                                        {getTypeIcon(newsEvent.type)}
                                                    </div>
                                                )}
                                            </div>

                                            {/* Content */}
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-start justify-between">
                                                    <div className="flex-1">
                                                        <h3 className="mb-1 text-lg font-semibold text-gray-900">{newsEvent.title}</h3>
                                                        <p className="mb-2 line-clamp-2 text-sm text-gray-600">{newsEvent.excerpt}</p>

                                                        <div className="mb-2 flex items-center gap-2">
                                                            <Badge className={cn('text-xs', getTypeColor(newsEvent.type))}>
                                                                {getTypeIcon(newsEvent.type)}
                                                                <span className="ml-1">{newsEvent.type_label}</span>
                                                            </Badge>
                                                            <Badge className={cn('text-xs', getStatusColor(newsEvent.status))}>
                                                                {newsEvent.status_label}
                                                            </Badge>
                                                            {newsEvent.is_featured && (
                                                                <Badge className="bg-yellow-100 text-xs text-yellow-800">
                                                                    <Star className="mr-1 h-3 w-3" />
                                                                    Featured
                                                                </Badge>
                                                            )}
                                                        </div>

                                                        <div className="flex items-center gap-4 text-sm text-gray-500">
                                                            <div className="flex items-center gap-1">
                                                                <Calendar className="h-4 w-4" />
                                                                {newsEvent.formatted_publish_date}
                                                            </div>
                                                            <div className="flex items-center gap-1">
                                                                <TrendingUp className="h-4 w-4" />
                                                                {newsEvent.formatted_view_count} views
                                                            </div>
                                                            <div className="flex items-center gap-1">
                                                                <Clock className="h-4 w-4" />
                                                                {newsEvent.reading_time} min read
                                                            </div>
                                                            <div className="flex items-center gap-1">
                                                                <Users className="h-4 w-4" />
                                                                {newsEvent.creator.name}
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Actions */}
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button variant="ghost" className="h-8 w-8 p-0">
                                                                <span className="sr-only">Open menu</span>
                                                                <MoreHorizontal className="h-4 w-4" />
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end">
                                                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                            <DropdownMenuItem asChild>
                                                                <Link href={route('admin.news-events.show', newsEvent.id)}>
                                                                    <Eye className="mr-2 h-4 w-4" />
                                                                    Lihat
                                                                </Link>
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem asChild>
                                                                <Link href={route('admin.news-events.edit', newsEvent.id)}>
                                                                    <Edit className="mr-2 h-4 w-4" />
                                                                    Edit
                                                                </Link>
                                                            </DropdownMenuItem>
                                                            <DropdownMenuSeparator />
                                                            <DropdownMenuItem onClick={() => handlePublishToggle(newsEvent)}>
                                                                <Globe className="mr-2 h-4 w-4" />
                                                                {newsEvent.status === 'active' ? 'Unpublish' : 'Publish'}
                                                            </DropdownMenuItem>
                                                            <DropdownMenuSeparator />
                                                            <DropdownMenuItem
                                                                onClick={() => setDeleteDialog({ open: true, item: newsEvent })}
                                                                className="text-red-600"
                                                            >
                                                                <Trash2 className="mr-2 h-4 w-4" />
                                                                Hapus
                                                            </DropdownMenuItem>
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Pagination */}
                {(newsEvents.links || newsEvents.data.length > 0) && (
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="text-sm text-gray-700">
                            {newsEvents.meta
                                ? `Menampilkan ${newsEvents.meta.from || 0} sampai ${newsEvents.meta.to || 0} dari ${newsEvents.meta.total || 0} entri`
                                : `Menampilkan ${newsEvents.data.length} entri`}
                        </div>

                        {/* Show pagination if links exist and has multiple pages */}
                        {newsEvents.links && newsEvents.links.length > 3 && (
                            <div className="flex flex-wrap gap-2">
                                {newsEvents.links.map((link: any, index: number) => {
                                    // Skip if no label (empty links)
                                    if (!link.label) return null;

                                    // Handle Previous/Next buttons
                                    const isNavButton = link.label.includes('Previous') || link.label.includes('Next');
                                    const label = isNavButton ? (link.label.includes('Previous') ? '← Sebelumnya' : 'Selanjutnya →') : link.label;

                                    return (
                                <Button
                                    key={index}
                                            variant={link.active ? 'default' : 'outline'}
                                    size="sm"
                                            onClick={() => link.url && router.visit(link.url, {
                                                preserveState: true,
                                                preserveScroll: true,
                                            })}
                                    disabled={!link.url}
                                            className={cn('min-w-[2.5rem]', link.active && 'bg-blue-600 hover:bg-blue-700')}
                                        >
                                            {isNavButton ? label : <span dangerouslySetInnerHTML={{ __html: label }} />}
                                        </Button>
                                    );
                                })}
                        </div>
                        )}
                    </div>
                )}
            </div>

            {/* Delete Dialog */}
            <AlertDialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ open })}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Hapus News/Event</AlertDialogTitle>
                        <AlertDialogDescription>
                            Apakah Anda yakin ingin menghapus "{deleteDialog.item?.title}"? Tindakan ini tidak dapat dibatalkan.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Batal</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={() => deleteDialog.item && handleDelete(deleteDialog.item)}
                            className="bg-red-600 hover:bg-red-700"
                            disabled={isLoading}
                        >
                            {isLoading ? 'Menghapus...' : 'Hapus'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </AppLayout>
    );
}
