import { useState, useEffect } from 'react';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Save, Video, Clock, Crown, Trash2 } from 'lucide-react';
import Swal from 'sweetalert2';
import axios from 'axios';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

interface VideoData {
    id: number;
    title: string;
    description?: string;
    subject: string;
    topic?: string;
    grade_level?: string;
    video_url: string;
    thumbnail_url?: string;
    duration_seconds?: number;
    status: string;
    is_premium: boolean;
    published_at?: string;
}

interface Props {
    video: VideoData;
    subjects: string[];
    gradeLevels: string[];
    statuses: Record<string, string>;
}

interface VideoFormData {
    title: string;
    description: string;
    subject: string;
    topic: string;
    grade_level: string;
    video_url: string;
    thumbnail_url: string;
    duration_seconds: number | '';
    status: string;
    is_premium: boolean;
    published_at: string;
    [key: string]: any;
}

interface FormErrors {
    [key: string]: string[];
}

export default function EditVideo({ video, subjects, gradeLevels, statuses }: Props) {
    const [previewUrl, setPreviewUrl] = useState<string>(video.thumbnail_url || '');
    const [isLoading, setIsLoading] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [errors, setErrors] = useState<FormErrors>({});

    const [data, setData] = useState<VideoFormData>({
        title: video.title,
        description: video.description || '',
        subject: video.subject,
        topic: video.topic || '',
        grade_level: video.grade_level || '',
        video_url: video.video_url,
        thumbnail_url: video.thumbnail_url || '',
        duration_seconds: video.duration_seconds || '',
        status: video.status,
        is_premium: video.is_premium,
        published_at: video.published_at || '',
    });

    useEffect(() => {
        setPreviewUrl(data.thumbnail_url);
    }, [data.thumbnail_url]);

    const handleSubmit = async (e: React.FormEvent, updateAndStay = false) => {
        e.preventDefault();
        setIsLoading(true);
        setErrors({});

        try {
            const formData = { ...data };
            if (updateAndStay) {
                formData.update_and_stay = '1';
            }

            const response = await axios.put(`/admin/videos/${video.id}`, formData, {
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

                if (updateAndStay) {
                    // Stay on current page, just show success message
                } else {
                    // Redirect to index
                    window.location.href = '/admin/videos';
                }
            }
        } catch (error: any) {
            console.error('Update video error:', error);

            if (error.response?.status === 422) {
                // Validation errors
                setErrors(error.response.data.errors || {});
                await Swal.fire({
                    title: 'Data Tidak Valid',
                    text: 'Silakan periksa kembali data yang dimasukkan.',
                    icon: 'error'
                });
            } else {
                // Other errors
                await Swal.fire({
                    title: 'Error!',
                    text: error.response?.data?.message || 'Gagal memperbarui video',
                    icon: 'error'
                });
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async () => {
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
                        <strong>Peringatan:</strong> Tindakan ini tidak dapat dibatalkan dan akan menghapus semua progress user yang menonton video ini.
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
            setIsDeleting(true);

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

                    // Redirect to videos index
                    window.location.href = '/admin/videos';
                } else {
                    throw new Error(response.data.message || 'Gagal menghapus video');
                }
            } catch (error: any) {
                console.error('Delete error:', error);

                await Swal.fire({
                    title: 'Error!',
                    text: error.response?.data?.message || error.message || 'Gagal menghapus video',
                    icon: 'error'
                });
            } finally {
                setIsDeleting(false);
            }
        }
    };

    const extractYouTubeId = (url: string): string | null => {
        const regex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
        const match = url.match(regex);
        return match ? match[1] : null;
    };

    const handleVideoUrlChange = (url: string) => {
        setData(prev => ({ ...prev, video_url: url }));

        // Auto-generate thumbnail for YouTube videos if current thumbnail is empty or auto-generated
        const youtubeId = extractYouTubeId(url);
        if (youtubeId && (!data.thumbnail_url || data.thumbnail_url.includes('img.youtube.com'))) {
            const thumbnailUrl = `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`;
            setData(prev => ({ ...prev, thumbnail_url: thumbnailUrl }));
            setPreviewUrl(thumbnailUrl);
        }
    };

    const formatDuration = (seconds: number): string => {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;

        if (hours > 0) {
            return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        }
        return `${minutes}:${secs.toString().padStart(2, '0')}`;
    };

    const getError = (field: string): string | undefined => {
        return errors[field]?.[0];
    };

    return (
        <AppLayout>
            <Head title={`Edit Video: ${video.title}`} />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <Button variant="outline" size="sm" asChild>
                            <Link href="/admin/videos">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Kembali
                            </Link>
                        </Button>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">Edit Video</h1>
                            <p className="text-muted-foreground">
                                Update informasi video "{video.title}"
                            </p>
                        </div>
                    </div>

                    {/* Delete Button */}
                    <Button
                        variant="destructive"
                        size="sm"
                        disabled={isDeleting || isLoading}
                        onClick={handleDelete}
                    >
                        <Trash2 className="mr-2 h-4 w-4" />
                        {isDeleting ? 'Menghapus...' : 'Hapus Video'}
                    </Button>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Main Form */}
                    <div className="lg:col-span-2">
                        <Card className="p-6">
                            <form onSubmit={(e) => handleSubmit(e)} className="space-y-6">
                                {/* Basic Information */}
                                <div className="space-y-4">
                                    <h3 className="text-lg font-medium">Informasi Video</h3>

                                    <div className="space-y-4">
                                        <div>
                                            <Label htmlFor="title">Judul Video *</Label>
                                            <Input
                                                id="title"
                                                value={data.title}
                                                onChange={(e) => setData(prev => ({ ...prev, title: e.target.value }))}
                                                placeholder="Masukkan judul video yang menarik"
                                                className={getError('title') ? 'border-red-500' : ''}
                                                disabled={isLoading}
                                            />
                                            {getError('title') && (
                                                <p className="text-sm text-red-600 mt-1">{getError('title')}</p>
                                            )}
                                        </div>

                                        <div>
                                            <Label htmlFor="description">Deskripsi</Label>
                                            <Textarea
                                                id="description"
                                                value={data.description}
                                                onChange={(e) => setData(prev => ({ ...prev, description: e.target.value }))}
                                                placeholder="Jelaskan isi video dan materi yang dibahas..."
                                                rows={4}
                                                className={getError('description') ? 'border-red-500' : ''}
                                                disabled={isLoading}
                                            />
                                            {getError('description') && (
                                                <p className="text-sm text-red-600 mt-1">{getError('description')}</p>
                                            )}
                                            <p className="text-sm text-muted-foreground mt-1">
                                                {data.description.length}/5000 karakter
                                            </p>
                                        </div>

                                        <div className="grid gap-4 md:grid-cols-2">
                                            <div>
                                                <Label htmlFor="subject">Mata Pelajaran *</Label>
                                                <Select
                                                    value={data.subject}
                                                    onValueChange={(value) => setData(prev => ({ ...prev, subject: value }))}
                                                    disabled={isLoading}
                                                >
                                                    <SelectTrigger className={getError('subject') ? 'border-red-500' : ''}>
                                                        <SelectValue placeholder="Pilih mata pelajaran" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {subjects.map((subject) => (
                                                            <SelectItem key={subject} value={subject}>
                                                                {subject}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                {getError('subject') && (
                                                    <p className="text-sm text-red-600 mt-1">{getError('subject')}</p>
                                                )}
                                            </div>

                                            <div>
                                                <Label htmlFor="topic">Topik</Label>
                                                <Input
                                                    id="topic"
                                                    value={data.topic}
                                                    onChange={(e) => setData(prev => ({ ...prev, topic: e.target.value }))}
                                                    placeholder="Contoh: Fungsi Kuadrat, Teks Argumentasi"
                                                    className={getError('topic') ? 'border-red-500' : ''}
                                                    disabled={isLoading}
                                                />
                                                {getError('topic') && (
                                                    <p className="text-sm text-red-600 mt-1">{getError('topic')}</p>
                                                )}
                                            </div>
                                        </div>

                                        <div>
                                            <Label htmlFor="grade_level">Tingkat Pendidikan</Label>
                                            <Select
                                                value={data.grade_level}
                                                onValueChange={(value) => setData(prev => ({ ...prev, grade_level: value }))}
                                                disabled={isLoading}
                                            >
                                                <SelectTrigger className={getError('grade_level') ? 'border-red-500' : ''}>
                                                    <SelectValue placeholder="Pilih tingkat pendidikan" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {gradeLevels.map((level) => (
                                                        <SelectItem key={level} value={level}>
                                                            {level}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            {getError('grade_level') && (
                                                <p className="text-sm text-red-600 mt-1">{getError('grade_level')}</p>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Video Details */}
                                <div className="space-y-4 border-t pt-6">
                                    <h3 className="text-lg font-medium">Detail Video</h3>

                                    <div className="space-y-4">
                                        <div>
                                            <Label htmlFor="video_url">URL Video *</Label>
                                            <Input
                                                id="video_url"
                                                type="url"
                                                value={data.video_url}
                                                onChange={(e) => handleVideoUrlChange(e.target.value)}
                                                placeholder="https://youtube.com/watch?v=... atau URL video lainnya"
                                                className={getError('video_url') ? 'border-red-500' : ''}
                                                disabled={isLoading}
                                            />
                                            {getError('video_url') && (
                                                <p className="text-sm text-red-600 mt-1">{getError('video_url')}</p>
                                            )}
                                        </div>

                                        <div>
                                            <Label htmlFor="thumbnail_url">URL Thumbnail</Label>
                                            <Input
                                                id="thumbnail_url"
                                                type="url"
                                                value={data.thumbnail_url}
                                                onChange={(e) => {
                                                    setData(prev => ({ ...prev, thumbnail_url: e.target.value }));
                                                    setPreviewUrl(e.target.value);
                                                }}
                                                placeholder="https://example.com/thumbnail.jpg"
                                                className={getError('thumbnail_url') ? 'border-red-500' : ''}
                                                disabled={isLoading}
                                            />
                                            {getError('thumbnail_url') && (
                                                <p className="text-sm text-red-600 mt-1">{getError('thumbnail_url')}</p>
                                            )}
                                        </div>

                                        <div>
                                            <Label htmlFor="duration_seconds">Durasi (detik)</Label>
                                            <Input
                                                id="duration_seconds"
                                                type="number"
                                                min="1"
                                                max="18000"
                                                value={data.duration_seconds}
                                                onChange={(e) => setData(prev => ({ ...prev, duration_seconds: e.target.value ? parseInt(e.target.value) : '' }))}
                                                placeholder="Contoh: 1800 untuk 30 menit"
                                                className={getError('duration_seconds') ? 'border-red-500' : ''}
                                                disabled={isLoading}
                                            />
                                            {getError('duration_seconds') && (
                                                <p className="text-sm text-red-600 mt-1">{getError('duration_seconds')}</p>
                                            )}
                                            {data.duration_seconds && typeof data.duration_seconds === 'number' && (
                                                <p className="text-sm text-muted-foreground mt-1">
                                                    Format: {formatDuration(data.duration_seconds)}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Settings */}
                                <div className="space-y-4 border-t pt-6">
                                    <h3 className="text-lg font-medium">Pengaturan</h3>

                                    <div className="grid gap-4 md:grid-cols-2">
                                        <div>
                                            <Label htmlFor="status">Status *</Label>
                                            <Select
                                                value={data.status}
                                                onValueChange={(value) => setData(prev => ({ ...prev, status: value }))}
                                                disabled={isLoading}
                                            >
                                                <SelectTrigger className={getError('status') ? 'border-red-500' : ''}>
                                                    <SelectValue placeholder="Pilih status" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {Object.entries(statuses).map(([value, label]) => (
                                                        <SelectItem key={value} value={value}>
                                                            {label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            {getError('status') && (
                                                <p className="text-sm text-red-600 mt-1">{getError('status')}</p>
                                            )}
                                        </div>

                                        <div>
                                            <Label htmlFor="published_at">Tanggal Publikasi</Label>
                                            <Input
                                                id="published_at"
                                                type="datetime-local"
                                                value={data.published_at}
                                                onChange={(e) => setData(prev => ({ ...prev, published_at: e.target.value }))}
                                                className={getError('published_at') ? 'border-red-500' : ''}
                                                disabled={isLoading}
                                            />
                                            {getError('published_at') && (
                                                <p className="text-sm text-red-600 mt-1">{getError('published_at')}</p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex items-center space-x-2">
                                        <Switch
                                            id="is_premium"
                                            checked={data.is_premium}
                                            onCheckedChange={(checked) => setData(prev => ({ ...prev, is_premium: checked }))}
                                            disabled={isLoading}
                                        />
                                        <Label htmlFor="is_premium" className="flex items-center space-x-2">
                                            <Crown className="h-4 w-4 text-yellow-500" />
                                            <span>Video Premium</span>
                                        </Label>
                                    </div>
                                </div>

                                {/* Submit Buttons */}
                                <div className="flex justify-between pt-6 border-t">
                                    <Button type="button" variant="outline" asChild disabled={isLoading}>
                                        <Link href="/admin/videos">Batal</Link>
                                    </Button>
                                    <div className="flex space-x-4">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={(e) => handleSubmit(e, true)}
                                            disabled={isLoading}
                                        >
                                            <Save className="mr-2 h-4 w-4" />
                                            {isLoading ? 'Menyimpan...' : 'Update & Tetap'}
                                        </Button>
                                        <Button type="submit" disabled={isLoading}>
                                            <Save className="mr-2 h-4 w-4" />
                                            {isLoading ? 'Menyimpan...' : 'Update & Tutup'}
                                        </Button>
                                    </div>
                                </div>
                            </form>
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Current Preview */}
                        <Card className="p-6">
                            <h3 className="text-lg font-medium mb-4">Preview Video</h3>
                            <div className="aspect-video bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden">
                                {previewUrl ? (
                                    <img
                                        src={previewUrl}
                                        alt="Video thumbnail"
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center">
                                        <Video className="h-12 w-12 text-gray-400" />
                                    </div>
                                )}
                            </div>
                            <div className="mt-3">
                                <h4 className="font-medium">{data.title || 'Judul Video'}</h4>
                                <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                                    {data.subject && <span>{data.subject}</span>}
                                    {data.duration_seconds && typeof data.duration_seconds === 'number' && (
                                        <>
                                            <span>•</span>
                                            <div className="flex items-center gap-1">
                                                <Clock className="h-3 w-3" />
                                                {formatDuration(data.duration_seconds)}
                                            </div>
                                        </>
                                    )}
                                    {data.is_premium && (
                                        <>
                                            <span>•</span>
                                            <div className="flex items-center gap-1 text-yellow-600">
                                                <Crown className="h-3 w-3" />
                                                Premium
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        </Card>

                        {/* Video Info */}
                        <Card className="p-6">
                            <h3 className="text-lg font-medium mb-4">Informasi Video</h3>
                            <div className="space-y-3 text-sm">
                                <div>
                                    <span className="text-muted-foreground">ID:</span>
                                    <span className="ml-2 font-mono">{video.id}</span>
                                </div>
                                <div>
                                    <span className="text-muted-foreground">Status:</span>
                                    <span className={`ml-2 px-2 py-1 rounded-full text-xs ${
                                        video.status === 'active' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                                        video.status === 'draft' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' :
                                        video.status === 'inactive' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
                                        'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
                                    }`}>
                                        {statuses[video.status]}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-muted-foreground">Tipe:</span>
                                    <span className={`ml-2 px-2 py-1 rounded-full text-xs ${
                                        video.is_premium
                                            ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                                            : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                                    }`}>
                                        {video.is_premium ? 'Premium' : 'Gratis'}
                                    </span>
                                </div>
                            </div>
                        </Card>

                        {/* Tips */}
                        <Card className="p-6">
                            <h3 className="text-lg font-medium mb-4">Tips Edit Video</h3>
                            <div className="space-y-3 text-sm text-muted-foreground">
                                <p>• Perubahan status akan langsung mempengaruhi akses user</p>
                                <p>• Pastikan thumbnail masih sesuai dengan konten video</p>
                                <p>• Update durasi jika ada perubahan pada video</p>
                                <p>• Video premium memerlukan akun premium untuk diakses</p>
                                <p>• Gunakan tanggal publikasi untuk penjadwalan konten</p>
                            </div>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
