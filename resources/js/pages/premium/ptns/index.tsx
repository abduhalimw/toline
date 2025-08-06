import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import {
    Search,
    MapPin,
    Users,
    GraduationCap,
    Star,
    Building,
    Trophy,
    Calendar,
    ExternalLink,
    ChevronRight,
    ArrowUpDown,
    Grid,
    List,
    SortAsc,
    SortDesc
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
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

interface Ptn {
    id: number;
    name: string;
    short_name: string;
    location: string;
    province: string;
    type: string;
    type_label: string;
    logo_url?: string;
    description?: string;
    accreditation: string;
    accreditation_label: string;
    accreditation_color: string;
    established_year: number;
    age: number;
    student_count: number;
    formatted_student_count: string;
    faculty_count: number;
    ranking_national?: number;
    is_top_ranked: boolean;
    website?: string;
}

interface Statistics {
    total_ptns: number;
    top_ranked_ptns: number;
    total_students: number;
    total_faculties: number;
    average_age: number;
}

interface FilterOptions {
    types: Record<string, string>;
    provinces: string[];
    accreditations: Record<string, string>;
}

interface PaginatedPtns {
    data: Ptn[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

interface Props {
    ptns: PaginatedPtns;
    statistics: Statistics;
    filterOptions: FilterOptions;
    filters: {
        search?: string;
        type?: string;
        province?: string;
        accreditation?: string;
        top_ranked?: boolean;
        sort?: string;
        order?: string;
    };
}

export default function PremiumPtnIndex({ ptns, statistics, filterOptions, filters }: Props) {
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [localFilters, setLocalFilters] = useState(filters);

    const handleFilterChange = (key: string, value: string | boolean) => {
        const newFilters = { ...localFilters, [key]: value };
        setLocalFilters(newFilters);

        // Remove empty filters and 'all' values
        const cleanFilters = Object.fromEntries(
            Object.entries(newFilters).filter(([, v]) => v !== '' && v !== false && v !== 'all')
        );

        router.get(route('premium.ptns.index'), cleanFilters, {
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
        router.get(route('premium.ptns.index'));
    };

    const getAccreditationBadgeColor = (color: string) => {
        const colors = {
            'green': 'bg-green-100 text-green-800 border-green-200',
            'blue': 'bg-blue-100 text-blue-800 border-blue-200',
            'yellow': 'bg-yellow-100 text-yellow-800 border-yellow-200',
            'gray': 'bg-gray-100 text-gray-800 border-gray-200',
        };
        return colors[color as keyof typeof colors] || colors.gray;
    };

    // Safe value function for Select components to prevent empty string errors
    const getSafeSelectValue = (value?: string): string => {
        return value && value !== '' ? value : 'all';
    };

    const PtnCard = ({ ptn }: { ptn: Ptn }) => (
        <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border border-gray-200 dark:border-gray-700">
            <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                        {ptn.logo_url ? (
                            <img
                                src={ptn.logo_url}
                                alt={`${ptn.name} logo`}
                                className="w-12 h-12 rounded-lg object-cover border"
                            />
                        ) : (
                            <div className="w-12 h-12 rounded-lg bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center">
                                <Building className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                            </div>
                        )}
                        <div>
                            <h3 className="font-semibold text-lg text-gray-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                                {ptn.short_name}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center">
                                <MapPin className="w-4 h-4 mr-1" />
                                {ptn.location}
                            </p>
                        </div>
                    </div>
                    {ptn.is_top_ranked && (
                        <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
                            <Trophy className="w-3 h-3 mr-1" />
                            Top 50
                        </Badge>
                    )}
                </div>
            </CardHeader>
            <CardContent className="pt-0">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                    {ptn.description || ptn.name}
                </p>

                <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                        <Users className="w-4 h-4 mr-2 text-emerald-500" />
                        {ptn.formatted_student_count} mahasiswa
                    </div>
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                        <GraduationCap className="w-4 h-4 mr-2 text-emerald-500" />
                        {ptn.faculty_count} fakultas
                    </div>
                    {ptn.ranking_national && (
                        <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                            <Star className="w-4 h-4 mr-2 text-emerald-500" />
                            Ranking #{ptn.ranking_national}
                        </div>
                    )}
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                        <Calendar className="w-4 h-4 mr-2 text-emerald-500" />
                        {ptn.age} tahun
                    </div>
                </div>

                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                        <Badge variant="outline" className={getAccreditationBadgeColor(ptn.accreditation_color)}>
                            {ptn.accreditation_label}
                        </Badge>
                        <Badge variant="outline" className="text-emerald-600 border-emerald-200">
                            {ptn.type_label}
                        </Badge>
                    </div>

                    <Link
                        href={route('premium.ptns.show', ptn.id)}
                        className="inline-flex items-center text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 font-medium text-sm transition-colors"
                    >
                        Detail
                        <ChevronRight className="w-4 h-4 ml-1" />
                    </Link>
                </div>
            </CardContent>
        </Card>
    );

    const PtnListItem = ({ ptn }: { ptn: Ptn }) => (
        <Card className="group hover:shadow-md transition-all duration-300">
            <CardContent className="p-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        {ptn.logo_url ? (
                            <img
                                src={ptn.logo_url}
                                alt={`${ptn.name} logo`}
                                className="w-16 h-16 rounded-lg object-cover border"
                            />
                        ) : (
                            <div className="w-16 h-16 rounded-lg bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center">
                                <Building className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
                            </div>
                        )}
                        <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-2">
                                <h3 className="font-semibold text-lg text-gray-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-300">
                                    {ptn.name}
                                </h3>
                                {ptn.is_top_ranked && (
                                    <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
                                        <Trophy className="w-3 h-3 mr-1" />
                                        Top 50
                                    </Badge>
                                )}
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center mb-2">
                                <MapPin className="w-4 h-4 mr-2" />
                                {ptn.location}, {ptn.province}
                            </p>
                            <div className="flex items-center space-x-6 text-sm text-gray-600 dark:text-gray-400">
                                <span className="flex items-center">
                                    <Users className="w-4 h-4 mr-1" />
                                    {ptn.formatted_student_count} mahasiswa
                                </span>
                                <span className="flex items-center">
                                    <GraduationCap className="w-4 h-4 mr-1" />
                                    {ptn.faculty_count} fakultas
                                </span>
                                {ptn.ranking_national && (
                                    <span className="flex items-center">
                                        <Star className="w-4 h-4 mr-1" />
                                        Ranking #{ptn.ranking_national}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center space-x-4">
                        <div className="text-right">
                            <div className="flex items-center space-x-2 mb-2">
                                <Badge variant="outline" className={getAccreditationBadgeColor(ptn.accreditation_color)}>
                                    {ptn.accreditation_label}
                                </Badge>
                                <Badge variant="outline" className="text-emerald-600 border-emerald-200">
                                    {ptn.type_label}
                                </Badge>
                            </div>
                            <div className="flex items-center space-x-2">
                                {ptn.website && (
                                    <Button variant="outline" size="sm" asChild>
                                        <a href={ptn.website} target="_blank" rel="noopener noreferrer">
                                            <ExternalLink className="w-4 h-4" />
                                        </a>
                                    </Button>
                                )}
                                <Button variant="outline" size="sm" asChild>
                                    <Link href={route('premium.ptns.show', ptn.id)}>
                                        Detail
                                        <ChevronRight className="w-4 h-4 ml-1" />
                                    </Link>
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );

    return (
        <AppLayout>
            <Head title="Info PTN Premium - TOONLINE" />

            <div className="min-h-screen">
                {/* Header Section */}
                <div className="relative overflow-hidden mb-5">
                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-600/10 to-green-600/10 dark:from-emerald-400/5 dark:to-green-400/5 rounded-xl"></div>
                    <div className="relative max-w-9xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                        <div className="text-center mb-8">
                            <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-4">
                                📚 Info PTN Premium
                            </h1>
                            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
                                Temukan informasi lengkap tentang Perguruan Tinggi Negeri dan Swasta terbaik di Indonesia.
                                Analisis mendalam khusus untuk premium members.
                            </p>
                        </div>

                        {/* Statistics Cards */}
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
                            <Card>
                                <CardContent className="p-4 text-center">
                                    <Building className="h-8 w-8 mx-auto mb-2 text-emerald-500" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {statistics.total_ptns}
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Total PTN/PTS</div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent className="p-4 text-center">
                                    <Trophy className="h-8 w-8 mx-auto mb-2 text-yellow-500" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {statistics.top_ranked_ptns}
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Top 50</div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent className="p-4 text-center">
                                    <Users className="h-8 w-8 mx-auto mb-2 text-blue-500" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {(statistics.total_students / 1000000).toFixed(1)}M
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Total Mahasiswa</div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent className="p-4 text-center">
                                    <GraduationCap className="h-8 w-8 mx-auto mb-2 text-purple-500" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {statistics.total_faculties}
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Total Fakultas</div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent className="p-4 text-center">
                                    <Calendar className="h-8 w-8 mx-auto mb-2 text-green-500" />
                                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {Math.round(statistics.average_age)}
                                    </div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">Rata-rata Umur</div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>

                {/* Filters & Controls */}
                <div className="max-w-9xl py-6">
                    <Card className="mb-6">
                        <CardContent className="p-6">
                            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0 gap-2">
                                {/* Search */}
                                <div className="flex-1 max-w-md">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                        <Input
                                            type="text"
                                            placeholder="Cari nama PTN atau lokasi..."
                                            value={localFilters.search || ''}
                                            onChange={(e) => handleFilterChange('search', e.target.value)}
                                            className="pl-10"
                                        />
                                    </div>
                                </div>

                                {/* Filters */}
                                <div className="flex flex-wrap items-center gap-4">
                                    <Select
                                        value={getSafeSelectValue(localFilters.type)}
                                        onValueChange={(value) => handleFilterChange('type', value)}
                                    >
                                        <SelectTrigger className="w-[140px]">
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
                                        value={getSafeSelectValue(localFilters.province)}
                                        onValueChange={(value) => handleFilterChange('province', value)}
                                    >
                                        <SelectTrigger className="w-[160px]">
                                            <SelectValue placeholder="Provinsi" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">Semua Provinsi</SelectItem>
                                            {filterOptions.provinces.map((province) => (
                                                <SelectItem key={province} value={province}>{province}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>

                                    <Select
                                        value={getSafeSelectValue(localFilters.accreditation)}
                                        onValueChange={(value) => handleFilterChange('accreditation', value)}
                                    >
                                        <SelectTrigger className="w-[140px]">
                                            <SelectValue placeholder="Akreditasi" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">Semua</SelectItem>
                                            {Object.entries(filterOptions.accreditations).map(([key, label]) => (
                                                <SelectItem key={key} value={key}>{label}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>

                                    <Button
                                        variant={localFilters.top_ranked ? 'default' : 'outline'}
                                        onClick={() => handleFilterChange('top_ranked', !localFilters.top_ranked)}
                                        className="whitespace-nowrap"
                                    >
                                        <Trophy className="w-4 h-4 mr-2" />
                                        Top 50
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
                                            <DropdownMenuItem onClick={() => handleSort('ranking_national')}>
                                                Ranking Nasional
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => handleSort('name')}>
                                                Nama PTN
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => handleSort('student_count')}>
                                                Jumlah Mahasiswa
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => handleSort('established_year')}>
                                                Tahun Berdiri
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>

                                    {/* View Mode */}
                                    <div className="flex items-center border rounded-lg">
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
                            Menampilkan {ptns.from}-{ptns.to} dari {ptns.total} PTN/PTS
                        </p>
                    </div>

                    {/* PTN List/Grid */}
                    {ptns.data.length === 0 ? (
                        <Card>
                            <CardContent className="p-12 text-center">
                                <Building className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                    Tidak ada PTN ditemukan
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
                                    {ptns.data.map((ptn) => (
                                        <PtnCard key={ptn.id} ptn={ptn} />
                                    ))}
                                </div>
                            ) : (
                                <div className="space-y-4 mb-8">
                                    {ptns.data.map((ptn) => (
                                        <PtnListItem key={ptn.id} ptn={ptn} />
                                    ))}
                                </div>
                            )}

                            {/* Pagination */}
                            {ptns.last_page > 1 && (
                                <div className="flex items-center justify-center space-x-2">
                                    {Array.from({ length: ptns.last_page }, (_, i) => i + 1).map((page) => (
                                        <Button
                                            key={page}
                                            variant={page === ptns.current_page ? 'default' : 'outline'}
                                            size="sm"
                                            onClick={() => {
                                                router.get(route('premium.ptns.index'), {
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