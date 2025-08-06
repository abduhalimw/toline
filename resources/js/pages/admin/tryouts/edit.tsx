import React, { useState } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import Swal from 'sweetalert2';
import AppLayout from '@/layouts/app-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle, ArrowLeft, Save, Eye, FileText, Loader2 } from 'lucide-react';
import InputError from '@/components/input-error';
import { format } from 'date-fns';

interface Subtest {
  id: string;
  name: string;
  description?: string;
  duration_minutes: number;
  order_number: number;
  passing_score?: number;
  questions: any[];
}

interface Tryout {
  id: number;
  title: string;
  description: string;
  type: string;
  timer_type: string;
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
  subtests: Subtest[];
}

interface PageProps {
  tryout: Tryout;
  types: { [key: string]: string };
  timer_types: { [key: string]: string };
  can: {
    edit: boolean;
    delete: boolean;
  };
  [key: string]: any;
}

export default function TryoutsEdit() {
  const { tryout, types, timer_types, can } = usePage<PageProps>().props;
  const [showPreview, setShowPreview] = useState(false);

  const { data, setData, put, processing, errors } = useForm({
    title: tryout.title,
    description: tryout.description,
    type: tryout.type,
    timer_type: tryout.timer_type,
    duration_minutes: tryout.duration_minutes,
    period_start: format(new Date(tryout.period_start), "yyyy-MM-dd'T'HH:mm"),
    period_end: format(new Date(tryout.period_end), "yyyy-MM-dd'T'HH:mm"),
    max_attempts: tryout.max_attempts,
    shuffle_questions: tryout.shuffle_questions,
    show_result_immediately: tryout.show_result_immediately,
    allow_review: tryout.allow_review,
    passing_score: tryout.passing_score,
    certificate_template: tryout.certificate_template || '',
    instructions: tryout.instructions || '',
    status: tryout.status,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Show loading state
    Swal.fire({
      title: 'Menyimpan...',
      text: 'Sedang memperbarui tryout',
      icon: 'info',
      allowOutsideClick: false,
      showConfirmButton: false,
      willOpen: () => {
        Swal.showLoading();
      }
    });

    put(route('admin.tryouts.update', tryout.id), {
      onSuccess: () => {
        Swal.fire({
          title: 'Berhasil!',
          text: 'Tryout berhasil diperbarui!',
          icon: 'success',
          timer: 2000,
          showConfirmButton: false
        });
      },
      onError: (errors) => {
        console.error('Form submission errors:', errors);
        Swal.fire({
          title: 'Gagal!',
          text: 'Terjadi kesalahan saat memperbarui tryout. Silakan periksa form dan coba lagi.',
          icon: 'error',
          confirmButtonText: 'OK'
        });
      }
    });
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      draft: { label: 'Draft', className: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300' },
      published: { label: 'Dipublikasi', className: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' },
      active: { label: 'Aktif', className: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300' },
      paused: { label: 'Dijeda', className: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300' },
      expired: { label: 'Berakhir', className: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300' },
      archived: { label: 'Diarsipkan', className: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300' }
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.draft;

    return (
      <Badge className={config.className}>
        {config.label}
      </Badge>
    );
  };

  return (
    <AppLayout>
      <Head title={`Edit Tryout: ${tryout.title}`} />

      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center gap-3 mb-6">
          <Button variant="outline" asChild>
            <Link href={route('admin.tryouts.show', tryout.id)}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Kembali
            </Link>
          </Button>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                Edit Tryout
              </h1>
              {getStatusBadge(tryout.status)}
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Perbarui informasi dasar tryout. Untuk mengelola subtest dan soal, gunakan halaman detail tryout.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowPreview(true)}
              disabled={!data.title}
            >
              <Eye className="h-4 w-4 mr-2" />
              Preview
            </Button>
          </div>
        </div>

        {/* Warning for published tryouts */}
        {tryout.status !== 'draft' && (
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <strong>Perhatian!</strong> Tryout ini sudah {tryout.status === 'published' ? 'dipublikasi' :
                  tryout.status === 'active' ? 'aktif' : 'dalam status ' + tryout.status}.
                  Perubahan yang Anda lakukan akan mempengaruhi peserta yang sudah mengikuti tryout.
            </AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle>Informasi Dasar</CardTitle>
              <CardDescription>
                Perbarui informasi dasar tentang tryout
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="title">Judul Tryout *</Label>
                  <Input
                    id="title"
                    type="text"
                    value={data.title}
                    onChange={(e) => setData('title', e.target.value)}
                    placeholder="Masukkan judul tryout..."
                    className={errors.title ? 'border-red-500' : ''}
                    disabled={!can.edit}
                  />
                  <InputError message={errors.title} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="type">Tipe Tryout *</Label>
                  <Select
                    value={data.type}
                    onValueChange={(value) => setData('type', value)}
                    disabled={!can.edit}
                  >
                    <SelectTrigger className={errors.type ? 'border-red-500' : ''}>
                      <SelectValue placeholder="Pilih tipe tryout..." />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(types).map(([key, label]) => (
                        <SelectItem key={key} value={key}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <InputError message={errors.type} />
                </div>
                </div>

              <div className="space-y-2">
                  <Label htmlFor="description">Deskripsi</Label>
                  <Textarea
                    id="description"
                    value={data.description}
                    onChange={(e) => setData('description', e.target.value)}
                    placeholder="Deskripsi tryout..."
                    rows={3}
                    className={errors.description ? 'border-red-500' : ''}
                    disabled={!can.edit}
                  />
                  <InputError message={errors.description} />
                </div>

              <div className="space-y-2">
                <Label htmlFor="instructions">Instruksi Tryout</Label>
                <Textarea
                  id="instructions"
                  value={data.instructions || ''}
                  onChange={(e) => setData('instructions', e.target.value)}
                  placeholder="Instruksi untuk peserta tryout..."
                  rows={4}
                  disabled={!can.edit}
                />
                <InputError message={errors.instructions} />
              </div>
            </CardContent>
          </Card>

          {/* Timer & Schedule Settings */}
          <Card>
            <CardHeader>
              <CardTitle>Pengaturan Waktu & Jadwal</CardTitle>
              <CardDescription>
                Atur waktu dan jadwal pelaksanaan tryout
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="timer_type">Tipe Timer *</Label>
                  <Select
                    value={data.timer_type}
                    onValueChange={(value) => setData('timer_type', value)}
                    disabled={!can.edit}
                  >
                    <SelectTrigger className={errors.timer_type ? 'border-red-500' : ''}>
                      <SelectValue placeholder="Pilih tipe timer..." />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(timer_types).map(([key, label]) => (
                        <SelectItem key={key} value={key}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <InputError message={errors.timer_type} />
                </div>

                  <div className="space-y-2">
                    <Label htmlFor="duration_minutes">Durasi Total (menit)</Label>
                    <Input
                      id="duration_minutes"
                      type="number"
                      min="1"
                      value={data.duration_minutes || ''}
                      onChange={(e) => setData('duration_minutes', parseInt(e.target.value) || undefined)}
                      placeholder="Durasi dalam menit..."
                      disabled={!can.edit}
                    />
                    <InputError message={errors.duration_minutes} />
                  </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="period_start">Waktu Mulai *</Label>
                  <Input
                    id="period_start"
                    type="datetime-local"
                    value={data.period_start}
                    onChange={(e) => setData('period_start', e.target.value)}
                    className={errors.period_start ? 'border-red-500' : ''}
                    disabled={!can.edit}
                  />
                  <InputError message={errors.period_start} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="period_end">Waktu Berakhir *</Label>
                  <Input
                    id="period_end"
                    type="datetime-local"
                    value={data.period_end}
                    onChange={(e) => setData('period_end', e.target.value)}
                    className={errors.period_end ? 'border-red-500' : ''}
                    disabled={!can.edit}
                  />
                  <InputError message={errors.period_end} />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Configuration Settings */}
          <Card>
            <CardHeader>
              <CardTitle>Pengaturan Konfigurasi</CardTitle>
              <CardDescription>
                Atur konfigurasi dan aturan tryout
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="passing_score">Nilai Kelulusan (%)</Label>
                  <Input
                    id="passing_score"
                    type="number"
                    min="0"
                    max="100"
                    value={data.passing_score || ''}
                    onChange={(e) => setData('passing_score', parseInt(e.target.value) || undefined)}
                    placeholder="Contoh: 75"
                    disabled={!can.edit}
                  />
                  <InputError message={errors.passing_score} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="max_attempts">Maksimal Percobaan</Label>
                  <Input
                    id="max_attempts"
                    type="number"
                    min="1"
                    value={data.max_attempts}
                    onChange={(e) => setData('max_attempts', parseInt(e.target.value) || 1)}
                    disabled={!can.edit}
                  />
                  <InputError message={errors.max_attempts} />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="shuffle_questions">Acak Urutan Soal</Label>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Soal akan ditampilkan dalam urutan acak untuk setiap peserta
                    </p>
                  </div>
                    <Switch
                      id="shuffle_questions"
                      checked={data.shuffle_questions}
                      onCheckedChange={(checked) => setData('shuffle_questions', checked)}
                      disabled={!can.edit}
                    />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="show_result_immediately">Tampilkan Hasil Langsung</Label>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Peserta dapat melihat hasil segera setelah menyelesaikan tryout
                    </p>
                  </div>
                    <Switch
                      id="show_result_immediately"
                      checked={data.show_result_immediately}
                      onCheckedChange={(checked) => setData('show_result_immediately', checked)}
                      disabled={!can.edit}
                    />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="allow_review">Izinkan Review Jawaban</Label>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Peserta dapat mereview jawaban setelah selesai tryout
                    </p>
                  </div>
                    <Switch
                      id="allow_review"
                      checked={data.allow_review}
                      onCheckedChange={(checked) => setData('allow_review', checked)}
                      disabled={!can.edit}
                    />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Status */}
          <Card>
            <CardHeader>
              <CardTitle>Status Tryout</CardTitle>
              <CardDescription>
                Ubah status tryout jika diperlukan
              </CardDescription>
            </CardHeader>
            <CardContent>
                              <div className="space-y-2">
                <Label htmlFor="status">Status Tryout *</Label>
                                                <Select
                  value={data.status}
                  onValueChange={(value) => setData('status', value)}
                                                  disabled={!can.edit}
                                                >
                                                  <SelectTrigger>
                                                    <SelectValue />
                                                  </SelectTrigger>
                                                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="paused">Paused</SelectItem>
                    <SelectItem value="expired">Expired</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                                                  </SelectContent>
                                                </Select>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Perubahan status akan mempengaruhi aksesibilitas tryout untuk peserta
                </p>
                <InputError message={errors.status} />
                                              </div>
            </CardContent>
          </Card>

          {/* Submit Buttons */}
          {can.edit && (
            <div className="flex items-center justify-end gap-3">
              <Button variant="outline" asChild>
                <Link href={route('admin.tryouts.show', tryout.id)}>
                  Batal
                </Link>
              </Button>
              <Button
                type="submit"
                disabled={processing || !data.title}
                className="min-w-32"
              >
                {processing ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Menyimpan...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Perbarui Tryout
                  </>
                )}
              </Button>
            </div>
          )}
        </form>
      </div>

      {/* Preview Dialog - Simplified */}
      {showPreview && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Preview Tryout</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowPreview(false)}
                >
                  ✕
                </Button>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-lg">{data.title || 'Untitled Tryout'}</h4>
                  <p className="text-gray-600 dark:text-gray-400">{data.description}</p>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium">Tipe:</span> {types[data.type]}
                  </div>
                  <div>
                    <span className="font-medium">Timer:</span> {timer_types[data.timer_type]}
                  </div>
                  <div>
                    <span className="font-medium">Status:</span> {getStatusBadge(data.status)}
                  </div>
                  <div>
                    <span className="font-medium">Max Attempts:</span> {data.max_attempts}
                  </div>
                </div>

                {data.instructions && (
                  <div>
                    <h5 className="font-medium mb-2">Instruksi:</h5>
                    <p className="text-sm text-gray-600 dark:text-gray-400 whitespace-pre-wrap">
                      {data.instructions}
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-6 flex justify-end">
                <Button onClick={() => setShowPreview(false)}>
                  Tutup
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
