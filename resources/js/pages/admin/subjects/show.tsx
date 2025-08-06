import { Head, Link } from '@inertiajs/react';
import { BookOpen, ArrowLeft, Edit, Trash2, Calendar, User, Eye, BarChart3 } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface Subject {
    id: number;
    name: string;
    code: string;
    description: string;
    status: string;
    creator: {
        id: number;
        name: string;
    };
    created_at: string;
    updated_at: string;
}

interface Props {
    subject: Subject;
}

export default function SubjectsShow({ subject }: Props) {
    const getStatusBadgeVariant = (status: string) => {
        return status === 'active' ? 'default' : 'secondary';
    };

    return (
        <AppLayout>
            <Head title={`${subject.name} - TOONLINE`} />

            <div className="min-h-screen bg-white dark:bg-gray-900">
                {/* Header Section */}
                <div className="relative overflow-hidden">
                    <div className="absolute inset-0 "></div>
                    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                        <div className="flex items-center justify-between mb-8">
                            <div className="flex items-center">
                                <Link href={route('admin.subjects.index')}>
                                    <Button variant="outline" size="sm" className="mr-4">
                                        <ArrowLeft className="h-4 w-4 mr-2" />
                                        Kembali
                                    </Button>
                                </Link>
                                <div>
                                    <div className="flex items-center mb-2">
                                        <div>
                                            <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white">
                                                {subject.name}
                                            </h1>
                                            <p className="text-lg text-gray-600 dark:text-gray-300">
                                                Kode: {subject.code}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <Link href={route('admin.subjects.edit', subject.id)}>
                                    <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                                        <Edit className="h-4 w-4 mr-2" />
                                        Edit
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Main Information */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* Basic Information */}
                            <Card className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm shadow-xl border-0">
                                <CardHeader className="border-b border-gray-200 dark:border-gray-700">
                                    <CardTitle className="text-xl font-semibold text-gray-900 dark:text-white flex items-center">
                                        <BookOpen className="h-6 w-6 mr-2" />
                                        Informasi Mata Pelajaran
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="p-6">
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        <div>
                                            <Label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                                Nama Mata Pelajaran
                                            </Label>
                                            <p className="mt-1 text-lg font-medium text-gray-900 dark:text-white">
                                                {subject.name}
                                            </p>
                                        </div>

                                        <div>
                                            <Label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                                Kode
                                            </Label>
                                            <p className="mt-1">
                                                <span className="px-3 py-1 text-sm font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300 rounded-md">
                                                    {subject.code}
                                                </span>
                                            </p>
                                        </div>


                                        <div>
                                            <Label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                                Status
                                            </Label>
                                            <p className="mt-1">
                                                <Badge variant={getStatusBadgeVariant(subject.status)}>
                                                    {subject.status === 'active' ? 'Aktif' : 'Tidak Aktif'}
                                                </Badge>
                                            </p>
                                        </div>
                                    </div>

                                    {subject.description && (
                                        <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                                            <Label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                                Deskripsi
                                            </Label>
                                            <p className="mt-2 text-gray-700 dark:text-gray-300 leading-relaxed">
                                                {subject.description}
                                            </p>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>

                            {/* Statistics Placeholder */}
                            <Card className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm shadow-xl border-0">
                                <CardHeader className="border-b border-gray-200 dark:border-gray-700">
                                    <CardTitle className="text-xl font-semibold text-gray-900 dark:text-white flex items-center">
                                        <BarChart3 className="h-6 w-6 mr-2" />
                                        Statistik Bank Soal
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="p-6">
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                                            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                                                0
                                            </div>
                                            <div className="text-sm text-gray-600 dark:text-gray-400">
                                                Bank Soal
                                            </div>
                                        </div>
                                        <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                                            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                                                0
                                            </div>
                                            <div className="text-sm text-gray-600 dark:text-gray-400">
                                                Total Soal
                                            </div>
                                        </div>
                                        <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                                            <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                                                0
                                            </div>
                                            <div className="text-sm text-gray-600 dark:text-gray-400">
                                                Digunakan
                                            </div>
                                        </div>
                                    </div>
                                    <div className="mt-4 text-center text-gray-500 dark:text-gray-400">
                                        <p>Statistik akan tersedia setelah bank soal dibuat</p>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Sidebar */}
                        <div className="space-y-6">
                            {/* Metadata */}
                            <Card className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm shadow-xl border-0">
                                <CardHeader className="border-b border-gray-200 dark:border-gray-700">
                                    <CardTitle className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
                                        <Eye className="h-5 w-5 mr-2" />
                                        Metadata
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="p-6 space-y-4">
                                    <div>
                                        <Label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                            Dibuat Oleh
                                        </Label>
                                        <div className="mt-1 flex items-center">
                                            <User className="h-4 w-4 text-gray-400 mr-2" />
                                            <span className="text-gray-900 dark:text-white">
                                                {subject.creator.name}
                                            </span>
                                        </div>
                                    </div>

                                    <div>
                                        <Label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                            Tanggal Dibuat
                                        </Label>
                                        <div className="mt-1 flex items-center">
                                            <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                                            <span className="text-gray-900 dark:text-white">
                                                {new Date(subject.created_at).toLocaleDateString('id-ID', {
                                                    year: 'numeric',
                                                    month: 'long',
                                                    day: 'numeric'
                                                })}
                                            </span>
                                        </div>
                                    </div>

                                    <div>
                                        <Label className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                            Terakhir Diperbarui
                                        </Label>
                                        <div className="mt-1 flex items-center">
                                            <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                                            <span className="text-gray-900 dark:text-white">
                                                {new Date(subject.updated_at).toLocaleDateString('id-ID', {
                                                    year: 'numeric',
                                                    month: 'long',
                                                    day: 'numeric'
                                                })}
                                            </span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Quick Actions */}
                            <Card className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm shadow-xl border-0">
                                <CardHeader className="border-b border-gray-200 dark:border-gray-700">
                                    <CardTitle className="text-lg font-semibold text-gray-900 dark:text-white">
                                        Aksi Cepat
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="p-6 space-y-3">
                                    <Link href={route('admin.subjects.edit', subject.id)}>
                                        <Button variant="outline" className="w-full justify-start">
                                            <Edit className="h-4 w-4 mr-2" />
                                            Edit Mata Pelajaran
                                        </Button>
                                    </Link>

                                    <Button
                                        variant="outline"
                                        className="w-full justify-start"
                                        disabled
                                    >
                                        <BookOpen className="h-4 w-4 mr-2" />
                                        Kelola Bank Soal
                                        <span className="ml-auto text-xs text-gray-500">Segera</span>
                                    </Button>

                                    <Button
                                        variant="outline"
                                        className="w-full justify-start text-red-600 border-red-200 hover:bg-red-50"
                                        disabled
                                    >
                                        <Trash2 className="h-4 w-4 mr-2" />
                                        Hapus Mata Pelajaran
                                    </Button>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

function Label({ children, className }: { children: React.ReactNode; className?: string }) {
    return <label className={className}>{children}</label>;
}
