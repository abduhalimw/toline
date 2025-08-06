import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Search, X, BookOpen, Clock, HelpCircle, Database, Filter } from 'lucide-react';
import axios from 'axios';
import Swal from 'sweetalert2';

interface QuestionBank {
    id: number;
    name: string;
    subject: {
        name: string;
        color: string;
    };
    difficulty_level: string;
    total_questions: number;
}

interface AvailableSubtest {
    id: number;
    name: string;
    description?: string;
    duration_minutes: number;
    questions_count: number;
    question_bank: QuestionBank;
    tryout: {
        id: number;
        title: string;
    };
}

interface AddSubtestModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    tryoutId: number;
    tryoutTitle: string;
    availableSubtests: AvailableSubtest[];
}

export default function AddSubtestModal({
    isOpen,
    onClose,
    onSuccess,
    tryoutId,
    tryoutTitle,
    availableSubtests
}: AddSubtestModalProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [selectedSubtest, setSelectedSubtest] = useState<AvailableSubtest | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [filteredSubtests, setFilteredSubtests] = useState<AvailableSubtest[]>(availableSubtests);

    // Filter subtests based on search query
    useEffect(() => {
        if (searchQuery.trim()) {
            const filtered = availableSubtests.filter(subtest =>
                subtest.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                subtest.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                subtest.question_bank.subject.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                subtest.tryout.title.toLowerCase().includes(searchQuery.toLowerCase())
            );
            setFilteredSubtests(filtered);
        } else {
            setFilteredSubtests(availableSubtests);
        }
    }, [searchQuery, availableSubtests]);

    // Reset state when modal opens/closes
    useEffect(() => {
        if (isOpen) {
            setSelectedSubtest(null);
            setSearchQuery('');
        }
    }, [isOpen]);

    // Handle ESC key
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && isOpen && !isSubmitting) {
                onClose();
            }
        };

        if (isOpen) {
            document.addEventListener('keydown', handleEscape);
            document.body.style.overflow = 'hidden';
        }

        return () => {
            document.removeEventListener('keydown', handleEscape);
            document.body.style.overflow = 'unset';
        };
    }, [isOpen, isSubmitting, onClose]);

    const handleSubmit = async () => {
        if (!selectedSubtest || isSubmitting) return;

        setIsSubmitting(true);

        // Show loading
        Swal.fire({
            title: 'Menambahkan Subtest...',
            text: `Sedang menambahkan "${selectedSubtest.name}" ke tryout`,
            icon: 'info',
            allowOutsideClick: false,
            showConfirmButton: false,
            willOpen: () => {
                Swal.showLoading();
            }
        });

        try {
            const response = await axios.post(route('admin.tryouts.add-subtest', tryoutId), {
                subtest_id: selectedSubtest.id
            });

            if (response.data.success) {
                // Success
                await Swal.fire({
                    title: 'Berhasil!',
                    text: response.data.message,
                    icon: 'success',
                    timer: 2000,
                    showConfirmButton: false
                });

                // Close modal and trigger success callback
                handleClose();
                onSuccess();
            } else {
                throw new Error(response.data.message || 'Gagal menambahkan subtest');
            }
        } catch (error: any) {
            console.error('Error adding subtest:', error);

            let errorMessage = 'Gagal menambahkan subtest';
            if (error.response?.data?.message) {
                errorMessage = error.response.data.message;
            } else if (error.response?.data?.errors) {
                const errors = Object.values(error.response.data.errors).flat();
                errorMessage = errors.join(', ');
            } else if (error.message) {
                errorMessage = error.message;
            }

            Swal.fire({
                title: 'Error!',
                text: errorMessage,
                icon: 'error',
                confirmButtonText: 'OK'
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleClose = () => {
        if (!isSubmitting) {
            onClose();
        }
    };

    const handleBackdropClick = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget && !isSubmitting) {
            handleClose();
        }
    };

    const getDifficultyColor = (level: string) => {
        switch (level) {
            case 'easy': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
            case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
            case 'hard': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
            default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
        }
    };

    const getDifficultyLabel = (level: string) => {
        switch (level) {
            case 'easy': return 'Mudah';
            case 'medium': return 'Sedang';
            case 'hard': return 'Sulit';
            default: return level;
        }
    };

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center overflow-x-hidden overflow-y-auto outline-none focus:outline-none"
            onClick={handleBackdropClick}
        >
            {/* Backdrop */}
            <div className="fixed inset-0 bg-black bg-opacity-50 transition-opacity" />

            {/* Modal */}
            <div className="relative w-full max-w-4xl mx-auto my-6 px-4">
                <div className="relative flex flex-col w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-xl outline-none focus:outline-none">
                    {/* Header */}
                    <div className="flex items-start justify-between p-6 border-b border-gray-200 dark:border-gray-700 rounded-t-lg">
                        <div className="flex-1">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                                Tambah Subtest Existing
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                Pilih subtest yang sudah ada untuk ditambahkan ke tryout "{tryoutTitle}"
                            </p>
                        </div>
                        <button
                            className="p-1 ml-auto bg-transparent border-0 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-3xl leading-none font-semibold outline-none focus:outline-none"
                            onClick={handleClose}
                            disabled={isSubmitting}
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>

                    {/* Body */}
                    <div className="relative p-6 flex-auto">
                        {/* Search */}
                        <div className="mb-6">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <Input
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Cari subtest berdasarkan nama, deskripsi, mata pelajaran, atau tryout..."
                                    className="pl-10"
                                    disabled={isSubmitting}
                                />
                            </div>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                                Menampilkan {filteredSubtests.length} dari {availableSubtests.length} subtest yang tersedia
                            </p>
                        </div>

                        {/* Available Subtests List */}
                        <div className="space-y-4">
                            <Label className="text-base font-medium">Pilih Subtest:</Label>

                            {filteredSubtests.length === 0 ? (
                                <div className="text-center py-12">
                                    <Database className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                                    <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                                        {searchQuery ? 'Tidak Ada Hasil' : 'Belum Ada Subtest'}
                                    </h3>
                                    <p className="text-gray-600 dark:text-gray-400">
                                        {searchQuery
                                            ? 'Tidak ada subtest yang sesuai dengan pencarian Anda.'
                                            : 'Belum ada subtest dengan bank soal yang dapat ditambahkan.'
                                        }
                                    </p>
                                </div>
                            ) : (
                                <div className="h-96 overflow-y-auto pr-4">
                                    <div className="space-y-3">
                                        {filteredSubtests.map((subtest) => (
                                            <div
                                                key={subtest.id}
                                                className={`p-4 border rounded-lg cursor-pointer transition-all hover:border-blue-300 dark:hover:border-blue-600 ${
                                                    selectedSubtest?.id === subtest.id
                                                        ? 'border-blue-500 dark:border-blue-400 bg-blue-50 dark:bg-blue-900/20'
                                                        : 'border-gray-200 dark:border-gray-700'
                                                }`}
                                                onClick={() => setSelectedSubtest(subtest)}
                                            >
                                                <div className="flex items-start justify-between mb-3">
                                                    <div className="flex-1">
                                                        <h4 className="font-medium text-gray-900 dark:text-gray-100">
                                                            {subtest.name}
                                                        </h4>
                                                        {subtest.description && (
                                                            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                                                {subtest.description}
                                                            </p>
                                                        )}
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <Badge
                                                            variant="outline"
                                                            className={getDifficultyColor(subtest.question_bank.difficulty_level)}
                                                        >
                                                            {getDifficultyLabel(subtest.question_bank.difficulty_level)}
                                                        </Badge>
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                                                    <div className="flex items-center gap-2">
                                                        <Clock className="h-4 w-4 text-gray-400" />
                                                        <span className="text-gray-600 dark:text-gray-400">
                                                            {subtest.duration_minutes} menit
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <HelpCircle className="h-4 w-4 text-gray-400" />
                                                        <span className="text-gray-600 dark:text-gray-400">
                                                            {subtest.questions_count} soal
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <BookOpen className="h-4 w-4 text-gray-400" />
                                                        <span className="text-gray-600 dark:text-gray-400">
                                                            {subtest.question_bank.subject.name}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <Database className="h-4 w-4 text-gray-400" />
                                                        <span className="text-gray-600 dark:text-gray-400">
                                                            {subtest.question_bank.name}
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                                        Dari tryout: <span className="font-medium">{subtest.tryout.title}</span>
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-end p-6 border-t border-gray-200 dark:border-gray-700 gap-3">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleClose}
                            disabled={isSubmitting}
                        >
                            Batal
                        </Button>
                        <Button
                            type="button"
                            onClick={handleSubmit}
                            disabled={isSubmitting || !selectedSubtest}
                        >
                            {isSubmitting
                                ? 'Menambahkan...'
                                : 'Tambah Subtest'
                            }
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
