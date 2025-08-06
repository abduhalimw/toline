import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    ArrowLeft,
    Edit,
    ExternalLink,
    Building,
    MapPin,
    Users,
    Award,
    Calendar,
    Globe,
    BookOpen,
    CheckCircle,
    XCircle,
    Star,
    TrendingUp,
    School,
} from 'lucide-react';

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
    formatted_created_at: string;
    formatted_updated_at: string;
}

interface PageProps {
    ptn: Ptn;
}

export default function Show({ ptn }: PageProps) {
    return (
        <AppLayout>
            <Head title={`Detail PTN - ${ptn.name}`} />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Link href={route('admin.ptns.index')}>
                        <Button variant="outline" size="sm">
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Kembali
                        </Button>
                    </Link>
                    <div className="flex-1">
                        <h1 className="text-2xl font-bold text-gray-900">Detail PTN</h1>
                        <p className="text-gray-600 mt-1">Informasi lengkap {ptn.name}</p>
                    </div>
                    <div className="flex items-center gap-2">
                        {ptn.website && (
                            <a href={ptn.website} target="_blank" rel="noopener noreferrer">
                                <Button variant="outline" size="sm">
                                    <ExternalLink className="h-4 w-4 mr-2" />
                                    Website
                                </Button>
                            </a>
                        )}
                        <Link href={route('admin.ptns.edit', ptn.id)}>
                            <Button size="sm">
                                <Edit className="h-4 w-4 mr-2" />
                                Edit
                            </Button>
                        </Link>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* PTN Header Card */}
                        <Card>
                            <CardContent className="pt-6">
                                <div className="flex items-start gap-6">
                                    {/* Logo */}
                                    <div className="flex-shrink-0">
                                        {ptn.logo_url ? (
                                            <img
                                                src={ptn.logo_url}
                                                alt={ptn.name}
                                                className="w-24 h-24 object-contain rounded-xl bg-white p-2 border shadow-sm"
                                            />
                                        ) : (
                                            <div className="w-24 h-24 bg-gray-100 rounded-xl flex items-center justify-center border">
                                                <Building className="h-10 w-10 text-gray-400" />
                                            </div>
                                        )}
                                    </div>

                                    {/* Basic Info */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="min-w-0 flex-1">
                                                <h2 className="text-2xl font-bold text-gray-900 mb-1">
                                                    {ptn.name}
                                                </h2>
                                                {ptn.short_name && (
                                                    <p className="text-lg text-gray-600 mb-2">
                                                        {ptn.short_name}
                                                    </p>
                                                )}
                                                <div className="flex items-center gap-2 text-gray-600 mb-3">
                                                    <MapPin className="h-4 w-4" />
                                                    <span>{ptn.location}</span>
                                                </div>
                                            </div>

                                            {/* Status Badge */}
                                            <div className="flex flex-col gap-2 items-end">
                                                <Badge
                                                    variant={ptn.is_active ? 'default' : 'secondary'}
                                                    className={ptn.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}
                                                >
                                                    {ptn.status_label}
                                                </Badge>
                                                <Badge
                                                    variant={ptn.type === 'PTN' ? 'default' : 'secondary'}
                                                    className={ptn.type === 'PTN' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'}
                                                >
                                                    {ptn.type_label}
                                                </Badge>
                                            </div>
                                        </div>

                                        {/* Key Metrics */}
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                                            {ptn.ranking_national && (
                                                <div className="text-center p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                                                    <div className="flex items-center justify-center gap-1 mb-1">
                                                        <Award className="h-4 w-4 text-yellow-600" />
                                                        <span className="text-sm font-medium text-yellow-800">Peringkat</span>
                                                    </div>
                                                    <div className="text-xl font-bold text-yellow-900">
                                                        #{ptn.ranking_national}
                                                    </div>
                                                    {ptn.is_top_ranked && (
                                                        <div className="text-xs text-yellow-700 mt-1">Top 50</div>
                                                    )}
                                                </div>
                                            )}

                                            {ptn.student_count && (
                                                <div className="text-center p-3 bg-blue-50 rounded-lg border border-blue-200">
                                                    <div className="flex items-center justify-center gap-1 mb-1">
                                                        <Users className="h-4 w-4 text-blue-600" />
                                                        <span className="text-sm font-medium text-blue-800">Mahasiswa</span>
                                                    </div>
                                                    <div className="text-xl font-bold text-blue-900">
                                                        {ptn.formatted_student_count}
                                                    </div>
                                                </div>
                                            )}

                                            {ptn.faculty_count && (
                                                <div className="text-center p-3 bg-green-50 rounded-lg border border-green-200">
                                                    <div className="flex items-center justify-center gap-1 mb-1">
                                                        <School className="h-4 w-4 text-green-600" />
                                                        <span className="text-sm font-medium text-green-800">Fakultas</span>
                                                    </div>
                                                    <div className="text-xl font-bold text-green-900">
                                                        {ptn.faculty_count}
                                                    </div>
                                                </div>
                                            )}

                                            {ptn.established_year && (
                                                <div className="text-center p-3 bg-gray-50 rounded-lg border border-gray-200">
                                                    <div className="flex items-center justify-center gap-1 mb-1">
                                                        <Calendar className="h-4 w-4 text-gray-600" />
                                                        <span className="text-sm font-medium text-gray-800">Usia</span>
                                                    </div>
                                                    <div className="text-xl font-bold text-gray-900">
                                                        {ptn.age}
                                                    </div>
                                                    <div className="text-xs text-gray-600 mt-1">tahun</div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Description */}
                        {ptn.description && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <BookOpen className="h-5 w-5" />
                                        Deskripsi
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-gray-700 leading-relaxed">
                                        {ptn.description}
                                    </p>
                                </CardContent>
                            </Card>
                        )}

                        {/* Detailed Information */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Building className="h-5 w-5" />
                                    Informasi Detail
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-3">
                                        <div>
                                            <label className="text-sm font-medium text-gray-500">Nama Lengkap</label>
                                            <p className="text-gray-900 font-medium">{ptn.name}</p>
                                        </div>

                                        {ptn.short_name && (
                                            <div>
                                                <label className="text-sm font-medium text-gray-500">Nama Singkat</label>
                                                <p className="text-gray-900 font-medium">{ptn.short_name}</p>
                                            </div>
                                        )}

                                        <div>
                                            <label className="text-sm font-medium text-gray-500">Lokasi</label>
                                            <p className="text-gray-900 font-medium">{ptn.location}</p>
                                        </div>

                                        <div>
                                            <label className="text-sm font-medium text-gray-500">Provinsi</label>
                                            <p className="text-gray-900 font-medium">{ptn.province}</p>
                                        </div>

                                        <div>
                                            <label className="text-sm font-medium text-gray-500">Jenis</label>
                                            <div className="flex items-center gap-2">
                                                <Badge
                                                    variant={ptn.type === 'PTN' ? 'default' : 'secondary'}
                                                    className={ptn.type === 'PTN' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'}
                                                >
                                                    {ptn.type_label}
                                                </Badge>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        {ptn.accreditation && (
                                            <div>
                                                <label className="text-sm font-medium text-gray-500">Akreditasi</label>
                                                <div className="flex items-center gap-2">
                                                    <Badge
                                                        variant="outline"
                                                        className={`border-${ptn.accreditation_color}-300 text-${ptn.accreditation_color}-700`}
                                                    >
                                                        {ptn.accreditation_label}
                                                    </Badge>
                                                </div>
                                            </div>
                                        )}

                                        {ptn.established_year && (
                                            <div>
                                                <label className="text-sm font-medium text-gray-500">Tahun Didirikan</label>
                                                <p className="text-gray-900 font-medium">
                                                    {ptn.established_year} ({ptn.age} tahun yang lalu)
                                                </p>
                                            </div>
                                        )}

                                        {ptn.student_count && (
                                            <div>
                                                <label className="text-sm font-medium text-gray-500">Jumlah Mahasiswa</label>
                                                <p className="text-gray-900 font-medium">{ptn.formatted_student_count}</p>
                                            </div>
                                        )}

                                        {ptn.faculty_count && (
                                            <div>
                                                <label className="text-sm font-medium text-gray-500">Jumlah Fakultas</label>
                                                <p className="text-gray-900 font-medium">{ptn.faculty_count}</p>
                                            </div>
                                        )}

                                        {ptn.ranking_national && (
                                            <div>
                                                <label className="text-sm font-medium text-gray-500">Peringkat Nasional</label>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-gray-900 font-medium">#{ptn.ranking_national}</span>
                                                    {ptn.is_top_ranked && (
                                                        <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                                                            <Star className="h-3 w-3 mr-1" />
                                                            Top 50
                                                        </Badge>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Website */}
                                {ptn.website && (
                                    <div className="pt-4 border-t">
                                        <label className="text-sm font-medium text-gray-500">Website</label>
                                        <div className="flex items-center gap-2 mt-1">
                                            <Globe className="h-4 w-4 text-gray-400" />
                                            <a
                                                href={ptn.website}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-blue-600 hover:text-blue-800 hover:underline font-medium"
                                            >
                                                {ptn.website}
                                            </a>
                                            <ExternalLink className="h-3 w-3 text-gray-400" />
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Status Card */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    {ptn.is_active ? (
                                        <CheckCircle className="h-5 w-5 text-green-600" />
                                    ) : (
                                        <XCircle className="h-5 w-5 text-red-600" />
                                    )}
                                    Status PTN
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-600">Status Aktif:</span>
                                    <Badge
                                        variant={ptn.is_active ? 'default' : 'secondary'}
                                        className={ptn.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}
                                    >
                                        {ptn.status_label}
                                    </Badge>
                                </div>
                                <div className="text-sm text-gray-500 mt-2">
                                    {ptn.is_active
                                        ? 'PTN ini aktif dan dapat diakses oleh pengguna.'
                                        : 'PTN ini tidak aktif dan tidak ditampilkan kepada pengguna.'
                                    }
                                </div>
                            </CardContent>
                        </Card>

                        {/* Quick Stats */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <TrendingUp className="h-5 w-5" />
                                    Statistik Cepat
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="flex justify-between items-center">
                                    <span className="text-gray-600">Jenis:</span>
                                    <Badge
                                        variant={ptn.type === 'PTN' ? 'default' : 'secondary'}
                                        className={ptn.type === 'PTN' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'}
                                    >
                                        {ptn.type_label}
                                    </Badge>
                                </div>

                                {ptn.accreditation && (
                                    <div className="flex justify-between items-center">
                                        <span className="text-gray-600">Akreditasi:</span>
                                        <Badge
                                            variant="outline"
                                            className={`border-${ptn.accreditation_color}-300 text-${ptn.accreditation_color}-700`}
                                        >
                                            {ptn.accreditation_label}
                                        </Badge>
                                    </div>
                                )}

                                {ptn.ranking_national && (
                                    <div className="flex justify-between items-center">
                                        <span className="text-gray-600">Peringkat:</span>
                                        <div className="flex items-center gap-1">
                                            {ptn.is_top_ranked && <Star className="h-3 w-3 text-yellow-500" />}
                                            <span className="font-medium">#{ptn.ranking_national}</span>
                                        </div>
                                    </div>
                                )}

                                {ptn.established_year && (
                                    <div className="flex justify-between items-center">
                                        <span className="text-gray-600">Usia:</span>
                                        <span className="font-medium">{ptn.age} tahun</span>
                                    </div>
                                )}

                                {ptn.student_count && (
                                    <div className="flex justify-between items-center">
                                        <span className="text-gray-600">Mahasiswa:</span>
                                        <span className="font-medium">{ptn.formatted_student_count}</span>
                                    </div>
                                )}

                                {ptn.faculty_count && (
                                    <div className="flex justify-between items-center">
                                        <span className="text-gray-600">Fakultas:</span>
                                        <span className="font-medium">{ptn.faculty_count}</span>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* System Info */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Informasi Sistem</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3 text-sm">
                                <div>
                                    <span className="text-gray-500">ID:</span>
                                    <span className="ml-2 font-mono">{ptn.id}</span>
                                </div>
                                <div>
                                    <span className="text-gray-500">Dibuat:</span>
                                    <span className="ml-2">{ptn.formatted_created_at}</span>
                                </div>
                                <div>
                                    <span className="text-gray-500">Diperbarui:</span>
                                    <span className="ml-2">{ptn.formatted_updated_at}</span>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Actions */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Aksi</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <Link href={route('admin.ptns.edit', ptn.id)} className="block">
                                    <Button className="w-full">
                                        <Edit className="h-4 w-4 mr-2" />
                                        Edit PTN
                                    </Button>
                                </Link>

                                {ptn.website && (
                                    <a href={ptn.website} target="_blank" rel="noopener noreferrer" className="block">
                                        <Button variant="outline" className="w-full">
                                            <ExternalLink className="h-4 w-4 mr-2" />
                                            Kunjungi Website
                                        </Button>
                                    </a>
                                )}

                                <Link href={route('admin.ptns.index')} className="block">
                                    <Button variant="ghost" className="w-full">
                                        <ArrowLeft className="h-4 w-4 mr-2" />
                                        Kembali ke Daftar
                                    </Button>
                                </Link>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
