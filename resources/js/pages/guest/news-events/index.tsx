import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import {
    Search,
    Calendar,
    Clock,
    Eye,
    Star,
    Newspaper,
    Megaphone,
    GraduationCap,
    BookOpen,
    TrendingUp,
    Filter,
    Grid,
    List,
    ArrowUpDown,
    SortAsc,
    SortDesc,
    ChevronRight,
    ExternalLink,
    Crown,
    Zap,
    Users,
    FileText
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from '@/components/ui/select';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';

interface NewsEvent {
    id: number;
    title: string;
    content: string;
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
    view_count: number;
    formatted_view_count: string;
    display_excerpt: string;
    reading_time: number;
    creator?: {
        id: number;
        name: string;
    };
}

interface Statistics {
    total_items: number;
    total_news: number;
    total_events: number;
    total_announcements: number;
    featured_count: number;
    latest_publish_date: string;
}

interface FilterOptions {
    types: Record<string, string>;
    categories: Record<string, string>;
}

interface PaginatedNewsEvents {
    data: NewsEvent[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

interface Props {
    newsEvents: PaginatedNewsEvents;
    statistics: Statistics;
    filterOptions: FilterOptions;
    filters: {
        search?: string;
        type?: string;
        category?: string;
        featured?: boolean;
        sort?: string;
        order?: string;
    };
}

export default function GuestNewsEventsIndex({ newsEvents, statistics, filterOptions, filters }: Props) {
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [localFilters, setLocalFilters] = useState(filters);

    const handleFilterChange = (key: string, value: string | boolean) => {
        const newFilters = { ...localFilters, [key]: value };
        setLocalFilters(newFilters);

        // Remove empty filters and 'all' values
        const cleanFilters = Object.fromEntries(
            Object.entries(newFilters).filter(([, v]) => v !== '' && v !== false && v !== 'all')
        );

        router.get(route('guest.news-events.index'), cleanFilters, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const handleSort = (field: string) => {
        const newOrder = filters.sort === field && filters.order === 'asc' ? 'desc' : 'asc';
        handleFilterChange('sort', field);
        handleFilterChange('order', newOrder);
    };

    const clearFilters = () => {
        setLocalFilters({});
        router.get(route('guest.news-events.index'));
    };

    // Safe value function for Select components
    const getSafeSelectValue = (value?: string): string => {
        return value && value !== '' ? value : 'all';
    };

    const getTypeIcon = (type: string) => {
        const icons = {
            'news': Newspaper,
            'event': Calendar,
            'announcement': Megaphone,
            'tutorial': GraduationCap,
        };
        return icons[type as keyof typeof icons] || BookOpen;
    };

    const getTypeBadgeColor = (color: string) => {
        const colors = {
            'blue': 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-700',
            'green': 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-700',
            'yellow': 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-700',
            'purple': 'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/30 dark:text-purple-300 dark:border-purple-700',
            'gray': 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-900/30 dark:text-gray-300 dark:border-gray-700',
        };
        return colors[color as keyof typeof colors] || colors.gray;
    };

    const NewsEventCard = ({ newsEvent }: { newsEvent: NewsEvent }) => {
        const TypeIcon = getTypeIcon(newsEvent.type);

        return (
            <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
                <CardHeader className="pb-3">
                    {newsEvent.thumbnail_url && (
                        <div className="relative aspect-video rounded-lg overflow-hidden mb-3">
                            <img
                                src={newsEvent.thumbnail_url}
                                alt={newsEvent.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                            {newsEvent.is_featured && (
                                <Badge className="absolute top-2 right-2 bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-700">
                                    <Star className="w-3 h-3 mr-1" />
                                    Featured
                                </Badge>
                            )}
                        </div>
                    )}
                    <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-2 mb-2">
                            <TypeIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                            <Badge variant="outline" className={getTypeBadgeColor(newsEvent.type_color)}>
                                {newsEvent.type_label}
                            </Badge>
                            <Badge variant="outline" className="text-blue-600 border-blue-200 dark:text-blue-400 dark:border-blue-700">
                                {newsEvent.category_label}
                            </Badge>
                        </div>
                        {!newsEvent.thumbnail_url && newsEvent.is_featured && (
                            <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-700">
                                <Star className="w-3 h-3 mr-1" />
                                Featured
                            </Badge>
                        )}
                    </div>
                    <h3 className="font-semibold text-lg text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2">
                        {newsEvent.title}
                    </h3>
                </CardHeader>
                <CardContent className="pt-0">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-3">
                        {newsEvent.display_excerpt}
                    </p>

                    <div className="grid grid-cols-2 gap-3 mb-4">
                        <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                            <Calendar className="w-4 h-4 mr-2 text-blue-500" />
                            {newsEvent.formatted_publish_date}
                        </div>
                        <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                            <Eye className="w-4 h-4 mr-2 text-blue-500" />
                            {newsEvent.formatted_view_count} views
                        </div>
                        <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                            <Clock className="w-4 h-4 mr-2 text-blue-500" />
                            {newsEvent.reading_time} min read
                        </div>
                        {newsEvent.creator && (
                            <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                                <Users className="w-4 h-4 mr-2 text-blue-500" />
                                {newsEvent.creator.name}
                            </div>
                        )}
                    </div>

                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                            {newsEvent.external_link && (
                                <Button variant="outline" size="sm" asChild>
                                    <a href={newsEvent.external_link} target="_blank" rel="noopener noreferrer">
                                        <ExternalLink className="w-4 h-4" />
                                    </a>
                                </Button>
                            )}
                        </div>

                        <Link
                            href={route('guest.news-events.show', newsEvent.id)}
                            className="inline-flex items-center text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium text-sm transition-colors"
                        >
                            Baca Selengkapnya
                            <ChevronRight className="w-4 h-4 ml-1" />
                        </Link>
                    </div>
                </CardContent>
            </Card>
        );
    };

    const NewsEventListItem = ({ newsEvent }: { newsEvent: NewsEvent }) => {
        const TypeIcon = getTypeIcon(newsEvent.type);

        return (
            <Card className="group hover:shadow-md transition-all duration-300 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-4 flex-1">
                            {newsEvent.thumbnail_url && (
                                <div className="relative w-32 h-20 rounded-lg overflow-hidden flex-shrink-0">
                                    <img
                                        src={newsEvent.thumbnail_url}
                                        alt={newsEvent.title}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                    />
                                </div>
                            )}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center space-x-2 mb-2">
                                    <TypeIcon className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                    <Badge variant="outline" className={getTypeBadgeColor(newsEvent.type_color)}>
                                        {newsEvent.type_label}
                                    </Badge>
                                    <Badge variant="outline" className="text-blue-600 border-blue-200 dark:text-blue-400 dark:border-blue-700">
                                        {newsEvent.category_label}
                                    </Badge>
                                    {newsEvent.is_featured && (
                                        <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-700">
                                            <Star className="w-3 h-3 mr-1" />
                                            Featured
                                        </Badge>
                                    )}
                                </div>

                                <h3 className="font-semibold text-lg text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors mb-2 line-clamp-2">
                                    {newsEvent.title}
                                </h3>

                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                                    {newsEvent.display_excerpt}
                                </p>

                                <div className="flex items-center space-x-6 text-sm text-gray-600 dark:text-gray-400">
                                    <span className="flex items-center">
                                        <Calendar className="w-4 h-4 mr-1" />
                                        {newsEvent.formatted_publish_date}
                                    </span>
                                    <span className="flex items-center">
                                        <Eye className="w-4 h-4 mr-1" />
                                        {newsEvent.formatted_view_count}
                                    </span>
                                    <span className="flex items-center">
                                        <Clock className="w-4 h-4 mr-1" />
                                        {newsEvent.reading_time} min
                                    </span>
                                    {newsEvent.creator && (
                                        <span className="flex items-center">
                                            <Users className="w-4 h-4 mr-1" />
                                            {newsEvent.creator.name}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center space-x-2 ml-4">
                            {newsEvent.external_link && (
                                <Button variant="outline" size="sm" asChild>
                                    <a href={newsEvent.external_link} target="_blank" rel="noopener noreferrer">
                                        <ExternalLink className="w-4 h-4" />
                                    </a>
                                </Button>
                            )}
                            <Button variant="outline" size="sm" asChild>
                                <Link href={route('guest.news-events.show', newsEvent.id)}>
                                    Baca
                                    <ChevronRight className="w-4 h-4 ml-1" />
                                </Link>
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>
        );
    };

    return (
        <AppLayout>
            <Head title="Berita & Kegiatan - TOONLINE" />

            <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-blue-900">
                {/* Header Section */}
                <div className="relative overflow-hidden mb-5">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-indigo-600/10 dark:from-blue-400/5 dark:to-indigo-400/5 rounded-xl"></div>
                    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                        <div className="text-center mb-8">
                            <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-4">
                                📰 Berita & Kegiatan
                            </h1>
                            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto mb-4">
                                Dapatkan informasi terbaru seputar pendidikan, event menarik, dan tips sukses UTBK.
                                Tetap update dengan perkembangan terkini di dunia pendidikan.
                            </p>

                            {/* Guest Access Notice */}
                            <div className="inline-flex items-center space-x-2 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 px-4 py-2 rounded-full">
                                <Zap className="w-4 h-4" />
                                <span className="text-sm font-medium">Akses Publik - Gratis untuk Semua</span>
                            </div>
                        </div>

                        {/* Statistics Cards */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
                                <CardContent className="p-4 text-center">
                                    <BookOpen className="h-8 w-8 mx-auto mb-2 text-blue-500" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {statistics.total_items}
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Total Konten</div>
                                </CardContent>
                            </Card>

                            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
                                <CardContent className="p-4 text-center">
                                    <Newspaper className="h-8 w-8 mx-auto mb-2 text-blue-500" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {statistics.total_news}
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Berita</div>
                                </CardContent>
                            </Card>

                            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
                                <CardContent className="p-4 text-center">
                                    <Calendar className="h-8 w-8 mx-auto mb-2 text-green-500" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {statistics.total_events}
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Events</div>
                                </CardContent>
                            </Card>

                            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
                                <CardContent className="p-4 text-center">
                                    <Star className="h-8 w-8 mx-auto mb-2 text-yellow-500" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {statistics.featured_count}
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Featured</div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    {/* Premium Upgrade Banner */}
                    <Card className="mb-6 bg-gradient-to-r from-indigo-600 to-blue-600 border-0 text-white">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-4">
                                    <div className="bg-white/20 rounded-full p-3">
                                        <Crown className="h-8 w-8" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold mb-1">Upgrade ke Premium</h3>
                                        <p className="text-blue-100">
                                            Dapatkan analytics mendalam, konten eksklusif, dan notifikasi real-time
                                        </p>
                                    </div>
                                </div>
                                <Button asChild variant="secondary" size="lg" className="hidden md:flex">
                                    <Link href={route('register')}>
                                        <Crown className="w-4 h-4 mr-2" />
                                        Upgrade Sekarang
                                    </Link>
                                </Button>
                            </div>
                            <div className="md:hidden mt-4">
                                <Button asChild variant="secondary" className="w-full">
                                    <Link href={route('register')}>
                                        <Crown className="w-4 h-4 mr-2" />
                                        Upgrade Sekarang
                                    </Link>
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Filters & Controls */}
                    <Card className="mb-6 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                        <CardContent className="p-6">
                            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0 gap-2">
                                {/* Search */}
                                <div className="flex-1 max-w-md">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                        <Input
                                            type="text"
                                            placeholder="Cari berita, event, atau konten..."
                                            value={localFilters.search || ''}
                                            onChange={(e) => handleFilterChange('search', e.target.value)}
                                            className="pl-10 bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"
                                        />
                                    </div>
                                </div>

                                {/* Filters */}
                                <div className="flex flex-wrap items-center gap-4">
                                    <Select
                                        value={getSafeSelectValue(localFilters.type)}
                                        onValueChange={(value) => handleFilterChange('type', value)}
                                    >
                                        <SelectTrigger className="w-[140px] bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600">
                                            <SelectValue placeholder="Tipe" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">Semua Tipe</SelectItem>
                                            {Object.entries(filterOptions.types).map(([key, label]) => (
                                                <SelectItem key={key} value={key}>{label}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>

                                    <Select
                                        value={getSafeSelectValue(localFilters.category)}
                                        onValueChange={(value) => handleFilterChange('category', value)}
                                    >
                                        <SelectTrigger className="w-[160px] bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600">
                                            <SelectValue placeholder="Kategori" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">Semua Kategori</SelectItem>
                                            {Object.entries(filterOptions.categories).map(([key, label]) => (
                                                <SelectItem key={key} value={key}>{label}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>

                                    <Button
                                        variant={localFilters.featured ? 'default' : 'outline'}
                                        onClick={() => handleFilterChange('featured', !localFilters.featured)}
                                        className="whitespace-nowrap"
                                    >
                                        <Star className="w-4 h-4 mr-2" />
                                        Featured
                                    </Button>

                                    {/* Sort */}
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="outline" className="whitespace-nowrap">
                                                <ArrowUpDown className="w-4 h-4 mr-2" />
                                                Urutkan
                                                {filters.sort && (
                                                    filters.order === 'asc' ?
                                                    <SortAsc className="w-4 h-4 ml-2" /> :
                                                    <SortDesc className="w-4 h-4 ml-2" />
                                                )}
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent>
                                            <DropdownMenuItem onClick={() => handleSort('publish_date')}>
                                                Tanggal Publish
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => handleSort('title')}>
                                                Judul
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => handleSort('view_count')}>
                                                Jumlah Views
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>

                                    {/* View Mode */}
                                    <div className="flex items-center border rounded-lg dark:border-gray-600">
                                        <Button
                                            variant={viewMode === 'grid' ? 'default' : 'ghost'}
                                            size="sm"
                                            onClick={() => setViewMode('grid')}
                                            className="rounded-r-none"
                                        >
                                            <Grid className="w-4 h-4" />
                                        </Button>
                                        <Button
                                            variant={viewMode === 'list' ? 'default' : 'ghost'}
                                            size="sm"
                                            onClick={() => setViewMode('list')}
                                            className="rounded-l-none"
                                        >
                                            <List className="w-4 h-4" />
                                        </Button>
                                    </div>

                                    {/* Clear Filters */}
                                    {Object.keys(localFilters).length > 0 && (
                                        <Button variant="outline" onClick={clearFilters}>
                                            Reset Filter
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Results Info */}
                    <div className="flex items-center justify-between mb-6">
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            Menampilkan {newsEvents.from}-{newsEvents.to} dari {newsEvents.total} konten
                        </p>
                    </div>

                    {/* News Events List/Grid */}
                    {newsEvents.data.length === 0 ? (
                        <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                            <CardContent className="p-12 text-center">
                                <BookOpen className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                    Tidak ada konten ditemukan
                                </h3>
                                <p className="text-gray-600 dark:text-gray-400 mb-4">
                                    Coba ubah filter pencarian atau kata kunci
                                </p>
                                <Button onClick={clearFilters} variant="outline">
                                    Reset Filter
                                </Button>
                            </CardContent>
                        </Card>
                    ) : (
                        <>
                            {viewMode === 'grid' ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                                    {newsEvents.data.map((newsEvent) => (
                                        <NewsEventCard key={newsEvent.id} newsEvent={newsEvent} />
                                    ))}
                                </div>
                            ) : (
                                <div className="space-y-4 mb-8">
                                    {newsEvents.data.map((newsEvent) => (
                                        <NewsEventListItem key={newsEvent.id} newsEvent={newsEvent} />
                                    ))}
                                </div>
                            )}

                            {/* Pagination */}
                            {newsEvents.last_page > 1 && (
                                <div className="flex items-center justify-center space-x-2">
                                    {Array.from({ length: Math.min(newsEvents.last_page, 10) }, (_, i) => i + 1).map((page) => (
                                        <Button
                                            key={page}
                                            variant={page === newsEvents.current_page ? 'default' : 'outline'}
                                            size="sm"
                                            onClick={() => {
                                                router.get(route('guest.news-events.index'), {
                                                    ...localFilters,
                                                    page
                                                });
                                            }}
                                        >
                                            {page}
                                        </Button>
                                    ))}
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
