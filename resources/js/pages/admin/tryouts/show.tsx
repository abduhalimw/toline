import React, { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useFlashMessages } from '@/hooks/use-flash-messages';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import axios from 'axios';
import Swal from 'sweetalert2';
import SubtestModal from '@/components/modals/SubtestModal';
import AddSubtestModal from '@/components/modals/AddSubtestModal';
import { makeRequestWithCSRFRetry, isCSRFError } from '@/lib/csrf';
import {
    ArrowLeft,
    Plus,
    Edit2,
    Eye,
    Trash2,
    Users,
    FileText,
    Clock,
    Calendar,
    MoreHorizontal,
    Download,
    Upload,
    Edit,
    Trash,
    User,
    BarChart,
    HelpCircle,
    Library,
    Database
} from 'lucide-react';

interface QuestionOption {
  id: number;
  option_label: string;
  option_text: string;
  is_correct: boolean;
}

interface Question {
  id: number;
  type: string;
  type_name: string;
  question_text: string;
  difficulty_level: string;
  difficulty_name: string;
  difficulty_color: string;
  points: number;
  time_limit_minutes?: number;
  explanation?: string;
  options: QuestionOption[];
}

interface Subtest {
  id: number;
  name: string;
  description?: string;
  duration_minutes: number;
  order_number: number;
  passing_score?: number;
  question_bank_id?: number; // Add this field for edit modal
  questions: Question[];
  total_questions: number;
  total_points: number;
  questions_count: number;
  uses_question_bank: boolean;
  question_bank?: {
    id: number;
    name: string;
    subject: {
      name: string;
      color: string;
    };
    difficulty_level: string;
  };
}

interface AvailableSubtest {
  id: number;
  name: string;
  description?: string;
  duration_minutes: number;
  questions_count: number;
  question_bank: {
    id: number;
    name: string;
    subject: {
      name: string;
      color: string;
    };
    difficulty_level: string;
    total_questions: number;
  };
  tryout: {
    id: number;
    title: string;
  };
}

interface AvailableQuestionBank {
  id: number;
  name: string;
  description?: string;
  total_questions: number;
  difficulty_level: string;
  difficulty_label: string;
  question_type: string;
  question_type_label: string;
  time_limit?: number;
  formatted_time_limit: string;
  subject: {
    id: number;
    name: string;
    color: string;
    code: string;
  };
  creator: {
    id: number;
    name: string;
  };
  created_at: string;
  updated_at: string;
}

interface Participant {
  id: number;
  name: string;
  email: string;
  avatar_url?: string;
  status: string;
  started_at?: string;
  completed_at?: string;
  score?: number;
  rank?: number;
}

interface Statistics {
  total_participants: number;
  completed_participants: number;
  average_score: number;
  highest_score: number;
  lowest_score: number;
  average_duration: number;
  total_questions: number;
  total_points: number;
  total_subtests: number;
  completion_rate: number;
  last_activity: string;
}

interface Tryout {
  id: number;
  title: string;
  description: string;
  type: string;
  type_name: string;
  timer_type: string;
  timer_type_name: string;
  duration_minutes?: number;
  period_start: string;
  period_end: string;
  max_attempts: number;
  shuffle_questions: boolean;
  show_result_immediately: boolean;
  allow_review: boolean;
  passing_score?: number;
  certificate_template?: string;
  instructions?: string;
  status: string;
  status_color: string;
  created_at: string;
  updated_at: string;
  subtests: Subtest[];
  creator: {
    id: number;
    name: string;
    email: string;
    avatar_url?: string;
  };
}

interface PageProps {
  tryout: Tryout;
  statistics: Statistics;
  participants: {
    data: Participant[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
  };
  availableSubtests: AvailableSubtest[];
  availableQuestionBanks: AvailableQuestionBank[];
  can: {
    edit: boolean;
    delete: boolean;
    publish: boolean;
    export: boolean;
    manage_participants: boolean;
    create_subtest: boolean;
    add_existing_subtest: boolean;
  };
  [key: string]: unknown;
}

export default function TryoutsShow() {
  const { tryout, statistics, availableSubtests, availableQuestionBanks, can } = usePage<PageProps>().props;
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [showSubtestModal, setShowSubtestModal] = useState(false);
  const [subtestModalMode, setSubtestModalMode] = useState<'create' | 'edit'>('create');
  const [selectedSubtest, setSelectedSubtest] = useState<Subtest | null>(null);
  const [showAddSubtestModal, setShowAddSubtestModal] = useState(false);

  useFlashMessages();

  const handleDelete = () => {
    router.delete(route('admin.tryouts.destroy', tryout.id), {
      onSuccess: () => {
        router.visit(route('admin.tryouts.index'));
      }
    });
  };

  const handlePublish = () => {
    router.post(route('admin.tryouts.publish', tryout.id));
  };

  const handleOpenCreateSubtestModal = () => {
    console.log('TryoutsShow: Opening create subtest modal');
    setSubtestModalMode('create');
    setSelectedSubtest(null);
    setShowSubtestModal(true);
  };

  const handleOpenEditSubtestModal = (subtest: Subtest) => {
    console.log('TryoutsShow: Opening edit subtest modal', subtest);
    setSubtestModalMode('edit');
    setSelectedSubtest(subtest);
    setShowSubtestModal(true);
  };

  const handleCloseSubtestModal = () => {
    console.log('TryoutsShow: Closing subtest modal');
    setShowSubtestModal(false);
    setSelectedSubtest(null);
  };

  const handleSubtestModalSuccess = () => {
    console.log('TryoutsShow: Subtest modal success - reloading page');
    // Refresh page to show updated data
    router.reload();
  };

  const handleOpenAddSubtestModal = () => {
    setShowAddSubtestModal(true);
  };

  const handleCloseAddSubtestModal = () => {
    setShowAddSubtestModal(false);
  };

  const handleAddSubtestModalSuccess = () => {
    // Refresh page to show updated data
    router.reload();
  };

  const handleDeleteSubtest = async (subtest: Subtest) => {
    const result = await Swal.fire({
      title: 'Konfirmasi Penghapusan',
      text: `Apakah Anda yakin ingin menghapus subtest "${subtest.name}"? Tindakan ini tidak dapat dibatalkan dan akan menghapus semua soal dalam subtest ini.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Ya, Hapus!',
      cancelButtonText: 'Batal',
      reverseButtons: true
    });

    if (result.isConfirmed) {
      try {
        // Show loading
        Swal.fire({
          title: 'Menghapus...',
          text: 'Sedang menghapus subtest',
          allowOutsideClick: false,
          didOpen: () => {
            Swal.showLoading();
          }
        });

        // Delete subtest using GET request with CSRF retry
        await makeRequestWithCSRFRetry(async () => {
          return await axios.get(route('admin.subtests.delete', subtest.id));
        });

        // Success notification
        await Swal.fire({
          title: 'Berhasil!',
          text: 'Subtest berhasil dihapus',
          icon: 'success',
          confirmButtonText: 'OK'
        });

        // Refresh page
        router.reload();
      } catch (error: unknown) {
        console.error('Error deleting subtest:', error);

        let errorMessage = 'Terjadi kesalahan saat menghapus subtest';

        // Check if it's a CSRF error that couldn't be auto-resolved
        if (isCSRFError(error)) {
          errorMessage = 'Sesi telah berakhir. Halaman akan dimuat ulang...';
          Swal.fire({
            title: 'Sesi Berakhir',
            text: errorMessage,
            icon: 'warning',
            confirmButtonText: 'OK'
          }).then(() => {
            window.location.reload();
          });
          return;
        }

        if (error && typeof error === 'object' && 'response' in error) {
          const response = (error as { response?: { data?: { message?: string; errors?: Record<string, string[]> } } }).response;
          if (response?.data?.message) {
            errorMessage = response.data.message;
          } else if (response?.data?.errors) {
            const errors = Object.values(response.data.errors).flat();
            errorMessage = errors.join(', ');
          }
        }

        Swal.fire({
          title: 'Error!',
          text: errorMessage,
          icon: 'error',
          confirmButtonText: 'OK'
        });
      }
    }
  };

  const getStatusBadge = (status: string, statusColor: string) => {
    const colorMap: { [key: string]: string } = {
      success: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
      warning: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
      danger: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
      info: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
      secondary: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'
    };

    return (
      <Badge className={colorMap[statusColor] || colorMap.secondary}>
        {status}
      </Badge>
    );
  };



  return (
    <AppLayout>
      <Head title={`Detail Tryout: ${tryout.title}`} />

      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                {tryout.title}
              </h1>
              {getStatusBadge(tryout.status, tryout.status_color)}
            </div>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              {tryout.description}
            </p>
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
              <div className="flex items-center gap-1">
                <User className="h-4 w-4" />
                {tryout.creator.name}
              </div>
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                {format(new Date(tryout.created_at), 'dd MMM yyyy', { locale: id })}
              </div>
              <div className="flex items-center gap-1">
                <Users className="h-4 w-4" />
                {statistics.total_participants} peserta
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {can.export && (
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            )}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <MoreHorizontal className="h-4 w-4 mr-2" />
                  Aksi
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                {can.edit && (
                  <DropdownMenuItem asChild>
                    <Link href={route('admin.tryouts.edit', tryout.id)}>
                      <Edit className="mr-2 h-4 w-4" />
                      Edit Tryout
                    </Link>
                  </DropdownMenuItem>
                )}
                {can.publish && tryout.status === 'draft' && (
                  <DropdownMenuItem onClick={handlePublish}>
                    <Upload className="mr-2 h-4 w-4" />
                    Publikasikan
                  </DropdownMenuItem>
                )}
                {can.delete && (
                  <DropdownMenuItem
                    onClick={() => setShowDeleteDialog(true)}
                    className="text-red-600 dark:text-red-400"
                  >
                    <Trash className="mr-2 h-4 w-4" />
                    Hapus Tryout
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            <Button variant="outline" asChild>
              <Link href={route('admin.tryouts.index')}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Kembali
              </Link>
            </Button>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-4">
            <div className="flex items-center">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Total Peserta
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {statistics.total_participants.toLocaleString()}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {statistics.completed_participants} selesai
                </p>
              </div>
              <div className="flex-shrink-0">
                <Users className="h-8 w-8 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Skor Rata-rata
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {statistics.average_score}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Tertinggi: {statistics.highest_score}
                </p>
              </div>
              <div className="flex-shrink-0">
                <BarChart className="h-8 w-8 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Total Soal
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {statistics.total_questions}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {statistics.total_points} poin total
                </p>
              </div>
              <div className="flex-shrink-0">
                <HelpCircle className="h-8 w-8 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Durasi Rata-rata
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {Math.round(statistics.average_duration)}m
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {statistics.total_subtests} subtest
                </p>
              </div>
              <div className="flex-shrink-0">
                <Clock className="h-8 w-8 text-orange-600 dark:text-orange-400" />
              </div>
            </div>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="subtests">Subtest & Soal</TabsTrigger>
            <TabsTrigger value="participants">Peserta</TabsTrigger>
            <TabsTrigger value="settings">Pengaturan</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Basic Information */}
              <Card className="p-6">
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">
                  Informasi Dasar
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Tipe:</span>
                    <span className="font-medium">{tryout.type_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Timer:</span>
                    <span className="font-medium">{tryout.timer_type_name}</span>
                  </div>
                  {tryout.duration_minutes && (
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Durasi:</span>
                      <span className="font-medium">{tryout.duration_minutes} menit</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Maksimal Percobaan:</span>
                    <span className="font-medium">{tryout.max_attempts}x</span>
                  </div>
                  {tryout.passing_score && (
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Nilai Lulus:</span>
                      <span className="font-medium">{tryout.passing_score}%</span>
                    </div>
                  )}
                </div>
              </Card>

              {/* Schedule */}
              <Card className="p-6">
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">
                  Jadwal
                </h3>
                <div className="space-y-3">
                  <div>
                    <span className="text-gray-600 dark:text-gray-400 block">Periode Mulai:</span>
                    <span className="font-medium">
                      {format(new Date(tryout.period_start), 'dd MMMM yyyy, HH:mm', { locale: id })}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-gray-400 block">Periode Berakhir:</span>
                    <span className="font-medium">
                      {format(new Date(tryout.period_end), 'dd MMMM yyyy, HH:mm', { locale: id })}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-gray-400 block">Dibuat:</span>
                    <span className="font-medium">
                      {format(new Date(tryout.created_at), 'dd MMMM yyyy, HH:mm', { locale: id })}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-gray-400 block">Terakhir Diperbarui:</span>
                    <span className="font-medium">
                      {format(new Date(tryout.updated_at), 'dd MMMM yyyy, HH:mm', { locale: id })}
                    </span>
                  </div>
                </div>
              </Card>
            </div>

            {/* Instructions */}
            {tryout.instructions && (
              <Card className="p-6">
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">
                  Instruksi
                </h3>
                <div className="prose prose-sm dark:prose-invert max-w-none">
                  <p className="whitespace-pre-wrap">{tryout.instructions}</p>
                </div>
              </Card>
            )}
          </TabsContent>

          {/* Subtests Tab */}
          <TabsContent value="subtests" className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-medium">Subtest & Soal</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Kelola subtest dan soal-soal dalam tryout ini
                </p>
              </div>
              <div className="flex items-center gap-2">
                {can.add_existing_subtest && availableSubtests.length > 0 && (
                  <Button variant="outline" onClick={handleOpenAddSubtestModal}>
                    <Library className="h-4 w-4 mr-2" />
                    Tambah dari Existing
                  </Button>
                )}
              {can.create_subtest && (
                <Button onClick={handleOpenCreateSubtestModal}>
                    <Plus className="h-4 w-4 mr-2" />
                      Buat Subtest Baru
                </Button>
              )}
              </div>
            </div>

            {tryout.subtests.length === 0 ? (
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
                    <div className="flex items-center gap-2 justify-center">
                      {can.add_existing_subtest && availableSubtests.length > 0 && (
                        <Button variant="outline" onClick={handleOpenAddSubtestModal}>
                          <Library className="h-4 w-4 mr-2" />
                          Tambah dari Existing
                        </Button>
                      )}
                    {can.create_subtest && (
                      <Button onClick={handleOpenCreateSubtestModal}>
                          <Plus className="h-4 w-4 mr-2" />
                            Buat Subtest Baru
                      </Button>
                    )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {tryout.subtests.map((subtest, index) => (
                  <Card key={subtest.id} className="overflow-hidden">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center justify-center w-8 h-8 bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400 rounded-full text-sm font-medium">
                            {index + 1}
                          </div>
                          <div>
                            <CardTitle className="text-lg">{subtest.name}</CardTitle>
                            <CardDescription>
                              {subtest.questions_count} soal • {subtest.duration_minutes} menit
                              {subtest.uses_question_bank && subtest.question_bank && (
                                <span className="ml-2">
                                  • Bank: {subtest.question_bank.name}
                                </span>
                              )}
                            </CardDescription>
                          </div>
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                              <Link href={route('admin.subtests.show', subtest.id)}>
                                <Eye className="mr-2 h-4 w-4" />
                                Lihat Detail
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleOpenEditSubtestModal(subtest)}>
                              <Edit2 className="mr-2 h-4 w-4" />
                              Edit Subtest
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleDeleteSubtest(subtest)}
                              className="text-red-600 dark:text-red-400 focus:text-red-600 dark:focus:text-red-400"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Hapus Subtest
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {subtest.description && (
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                {subtest.description}
                              </p>
                            )}

                      {/* Question Bank Info */}
                      {subtest.uses_question_bank && subtest.question_bank && (
                        <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                          <div className="flex items-center gap-2 text-sm">
                            <Database className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                            <span className="font-medium text-blue-900 dark:text-blue-100">
                              Bank Soal: {subtest.question_bank.name}
                            </span>
                            <Badge
                              variant="secondary"
                              className="text-xs"
                              style={{ backgroundColor: subtest.question_bank.subject.color + '20', color: subtest.question_bank.subject.color }}
                            >
                              {subtest.question_bank.subject.name}
                            </Badge>
                          </div>
                        </div>
                            )}

                      {/* Statistics */}
                      <div className="grid grid-cols-3 gap-4 text-center">
                        <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                          <div className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                            {subtest.questions_count}
                          </div>
                          <div className="text-xs text-gray-600 dark:text-gray-400">
                            Soal
                          </div>
                        </div>
                        <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                          <div className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                            {subtest.total_points || 0}
                          </div>
                          <div className="text-xs text-gray-600 dark:text-gray-400">
                            Poin
                          </div>
                        </div>
                        <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                          <div className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                            {subtest.passing_score || 0}%
                          </div>
                          <div className="text-xs text-gray-600 dark:text-gray-400">
                            Lulus
                          </div>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-2 pt-2">
                        {subtest.uses_question_bank && subtest.question_bank ? (
                          <>
                            <Button variant="outline" size="sm" className="flex-1" asChild>
                              <Link href={route('admin.question-banks.questions.index', subtest.question_bank.id)}>
                                <Eye className="h-4 w-4 mr-2" />
                                Lihat Soal
                              </Link>
                            </Button>
                            <Button size="sm" className="flex-1" asChild>
                              <Link href={route('admin.question-banks.questions.create', subtest.question_bank.id)}>
                                <Plus className="h-4 w-4 mr-2" />
                                Tambah Soal
                              </Link>
                            </Button>
                          </>
                        ) : (
                          <>
                            <Button variant="outline" size="sm" className="flex-1" asChild>
                              <Link href={route('admin.subtests.questions', subtest.id)}>
                                <Eye className="h-4 w-4 mr-2" />
                                Lihat Soal
                              </Link>
                            </Button>
                            <Button
                              size="sm"
                              className="flex-1"
                              onClick={() => handleOpenEditSubtestModal(subtest)}
                              variant="outline"
                            >
                              <Database className="h-4 w-4 mr-2" />
                              Pilih Bank Soal
                            </Button>
                          </>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Participants Tab */}
          <TabsContent value="participants" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Peserta Tryout</CardTitle>
                <CardDescription>
                  Daftar peserta yang telah mengikuti tryout ini
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <Users className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                    Belum Ada Peserta
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Peserta akan muncul di sini setelah mereka mulai mengikuti tryout.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Features */}
              <Card className="p-6">
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">
                  Fitur
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Acak Soal:</span>
                    <Badge variant={tryout.shuffle_questions ? "default" : "secondary"}>
                      {tryout.shuffle_questions ? "Aktif" : "Nonaktif"}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Tampilkan Hasil Langsung:</span>
                    <Badge variant={tryout.show_result_immediately ? "default" : "secondary"}>
                      {tryout.show_result_immediately ? "Aktif" : "Nonaktif"}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Izinkan Review:</span>
                    <Badge variant={tryout.allow_review ? "default" : "secondary"}>
                      {tryout.allow_review ? "Aktif" : "Nonaktif"}
                    </Badge>
                  </div>
                </div>
              </Card>

              {/* Creator */}
              <Card className="p-6">
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">
                  Pembuat
                </h3>
                <div className="flex items-center gap-3">
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={tryout.creator.avatar_url} alt={tryout.creator.name} />
                    <AvatarFallback>
                      {tryout.creator.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-medium text-gray-900 dark:text-gray-100">
                      {tryout.creator.name}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {tryout.creator.email}
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Konfirmasi Penghapusan</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus tryout "{tryout.title}"?
              Tindakan ini tidak dapat dibatalkan dan akan menghapus semua data terkait
              termasuk soal, jawaban peserta, dan hasil.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-700"
            >
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Subtest Modal */}
      <SubtestModal
        isOpen={showSubtestModal}
        onClose={handleCloseSubtestModal}
        onSuccess={handleSubtestModalSuccess}
        tryoutId={tryout.id}
        tryoutTitle={tryout.title}
        subtest={selectedSubtest}
        mode={subtestModalMode}
        nextOrderNumber={(tryout.subtests?.length || 0) + 1}
        availableQuestionBanks={availableQuestionBanks}
      />

      {/* Add Existing Subtest Modal */}
      <AddSubtestModal
        isOpen={showAddSubtestModal}
        onClose={handleCloseAddSubtestModal}
        onSuccess={handleAddSubtestModalSuccess}
        tryoutId={tryout.id}
        tryoutTitle={tryout.title}
        availableSubtests={availableSubtests}
      />
    </AppLayout>
  );
}
