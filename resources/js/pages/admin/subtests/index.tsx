import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Plus, Eye, Edit2, Trash2, FileText, Clock, Target } from 'lucide-react';

interface Subtest {
    id: number;
    name: string;
    description?: string;
    duration_minutes: number;
    order_number: number;
    passing_score: number;
    questions_count: number;
}

interface Tryout {
    id: number;
    title: string;
    type: string;
    status: string;
}

interface SubtestIndexProps {
    tryout: Tryout;
    subtests: Subtest[];
    can: Record<string, boolean>;
}

export default function SubtestIndex({ tryout, subtests, can }: SubtestIndexProps) {
    return (
        <AppLayout>
            <Head title={`Subtest`} />

            <div className="space-y-6">
                {/* Page Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div>
                            <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                                Subtest
                            </h1>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                Kelola subtest dan soal-soal dalam tryout ini
                            </p>
                        </div>
                    </div>
                </div>

                {/* Subtests List */}
                {subtests.length === 0 ? (
                    <Card>
                        <CardContent className="p-12">
                            <div className="text-center">
                                <FileText className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                                    Belum Ada Subtest
                                </h3>
                                <p className="text-gray-600 dark:text-gray-400 mb-4">
                                    Mulai dengan menambahkan subtest pertama untuk tryout ini.
                                </p>
                                {can.create && (
                                    <Button asChild>
                                        <Link href={route('admin.tryouts.subtests.create', tryout.id)}>
                                            <Plus className="h-4 w-4 mr-2" />
                                            Tambah Subtest
                                        </Link>
                                    </Button>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="space-y-4">
                        {subtests.map((subtest, index) => (
                            <Card key={subtest.id}>
                                <CardContent className="p-6">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className="flex items-center justify-center w-10 h-10 bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400 rounded-full text-lg font-semibold">
                                                {subtest.order_number}
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                                                    {subtest.name}
                                                </h3>
                                                <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400 mt-1">
                                                    <span className="flex items-center gap-1">
                                                        <Target className="h-4 w-4" />
                                                        {subtest.questions_count} soal
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <Clock className="h-4 w-4" />
                                                        {subtest.duration_minutes} menit
                                                    </span>
                                                    <span>
                                                        Nilai lulus: {subtest.passing_score}%
                                                    </span>
                                                </div>
                                                {subtest.description && (
                                                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                                                        {subtest.description}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Button variant="outline" size="sm" asChild>
                                                <Link href={route('admin.tryouts.subtests.questions.index', [tryout.id, subtest.id])}>
                                                    <Eye className="h-4 w-4 mr-2" />
                                                    Kelola Soal
                                                </Link>
                                            </Button>
                                            {can.edit && (
                                                <Button variant="outline" size="sm" asChild>
                                                    <Link href={route('admin.tryouts.subtests.edit', [tryout.id, subtest.id])}>
                                                        <Edit2 className="h-4 w-4" />
                                                    </Link>
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
