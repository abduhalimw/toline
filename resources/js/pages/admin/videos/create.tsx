import { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Save, Video, Clock, Crown } from 'lucide-react';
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

interface Props {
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

export default function CreateVideo({ subjects, gradeLevels, statuses }: Props) {
    const [previewUrl, setPreviewUrl] = useState<string>('');
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState<FormErrors>({});

    const [data, setData] = useState<VideoFormData>({
        title: '',
        description: '',
        subject: '',
        topic: '',
        grade_level: '',
        video_url: '',
        thumbnail_url: '',
        duration_seconds: '',
        status: 'draft',
        is_premium: false,
        published_at: '',
    });

    const handleSubmit = async (e: React.FormEvent, saveAndNew = false) => {
        e.preventDefault();
        setIsLoading(true);
        setErrors({});

        try {
            const formData = { ...data };
            if (saveAndNew) {
                formData.save_and_new = '1';
            }

            const response = await axios.post('/admin/videos', formData, {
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

                if (saveAndNew) {
                    // Reset form untuk video baru
                    setData({
                        title: '',
                        description: '',
                        subject: '',
                        topic: '',
                        grade_level: '',
                        video_url: '',
                        thumbnail_url: '',
                        duration_seconds: '',
                        status: 'draft',
                        is_premium: false,
                        published_at: '',
                    });
                    setPreviewUrl('');
                } else {
                    // Redirect ke index
                    window.location.href = '/admin/videos';
                }
            }
        } catch (error: any) {
            console.error('Create video error:', error);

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
                    text: error.response?.data?.message || 'Gagal membuat video',
                    icon: 'error'
                });
            }
        } finally {
            setIsLoading(false);
        }
    };

    const extractYouTubeId = (url: string): string | null => {
        const regex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
        const match = url.match(regex);
        return match ? match[1] : null;
    };

    const handleVideoUrlChange = (url: string) => {
        setData(prev => ({ ...prev, video_url: url }));

        // Auto-generate thumbnail for YouTube videos
        const youtubeId = extractYouTubeId(url);
        if (youtubeId && !data.thumbnail_url) {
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
            <Head title="Tambah Video Baru" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center space-x-4">
                    <Button variant="outline" size="sm" asChild>
                        <Link href="/admin/videos">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Kembali
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Tambah Video Baru</h1>
                        <p className="text-muted-foreground">
                            Buat konten video pembelajaran baru untuk platform TOAPP
                        </p>
                    </div>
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
                                                Maksimal 5000 karakter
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
                                            <p className="text-sm text-muted-foreground mt-1">
                                                Mendukung YouTube, Vimeo, dan platform video lainnya
                                            </p>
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
                                            <p className="text-sm text-muted-foreground mt-1">
                                                Akan otomatis terisi untuk video YouTube
                                            </p>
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
                                            <p className="text-sm text-muted-foreground mt-1">
                                                Kosongkan untuk publikasi otomatis saat status aktif
                                            </p>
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
                                    <p className="text-sm text-muted-foreground">
                                        Video premium hanya dapat diakses oleh user dengan akun premium
                                    </p>
                                </div>

                                {/* Submit Buttons */}
                                <div className="flex justify-end space-x-4 pt-6 border-t">
                                    <Button type="button" variant="outline" asChild disabled={isLoading}>
                                        <Link href="/admin/videos">Batal</Link>
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={(e) => handleSubmit(e, true)}
                                        disabled={isLoading}
                                    >
                                        <Save className="mr-2 h-4 w-4" />
                                        {isLoading ? 'Menyimpan...' : 'Simpan & Buat Lagi'}
                                    </Button>
                                    <Button type="submit" disabled={isLoading}>
                                        <Save className="mr-2 h-4 w-4" />
                                        {isLoading ? 'Menyimpan...' : 'Simpan & Tutup'}
                                    </Button>
                                </div>
                            </form>
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Preview */}
                        {(previewUrl || data.video_url) && (
                            <Card className="p-6">
                                <h3 className="text-lg font-medium mb-4">Preview</h3>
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
                                {data.title && (
                                    <div className="mt-3">
                                        <h4 className="font-medium">{data.title}</h4>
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
                                        </div>
                                    </div>
                                )}
                            </Card>
                        )}

                        {/* Guidelines */}
                        <Card className="p-6">
                            <h3 className="text-lg font-medium mb-4">Panduan</h3>
                            <div className="space-y-3 text-sm text-muted-foreground">
                                <div>
                                    <strong>Judul Video:</strong>
                                    <p className="mt-1">Gunakan judul yang jelas dan menarik. Sertakan mata pelajaran dan topik utama.</p>
                                </div>
                                <div>
                                    <strong>Deskripsi:</strong>
                                    <p className="mt-1">Jelaskan materi yang dibahas, target audience, dan manfaat video.</p>
                                </div>
                                <div>
                                    <strong>URL Video:</strong>
                                    <p className="mt-1">Pastikan video dapat diakses publik dan berkualitas baik.</p>
                                </div>
                                <div>
                                    <strong>Status:</strong>
                                    <ul className="mt-1 space-y-1 ml-4 list-disc">
                                        <li><strong>Draft:</strong> Video belum dipublikasi</li>
                                        <li><strong>Aktif:</strong> Video dapat diakses user</li>
                                        <li><strong>Tidak Aktif:</strong> Video disembunyikan sementara</li>
                                        <li><strong>Diarsipkan:</strong> Video lama yang tidak aktif</li>
                                    </ul>
                                </div>
                            </div>
                        </Card>

                        {/* Tips */}
                        <Card className="p-6">
                            <h3 className="text-lg font-medium mb-4">Tips Konten Video</h3>
                            <div className="space-y-3 text-sm text-muted-foreground">
                                <p>• Pastikan audio jernih dan volume konsisten</p>
                                <p>• Gunakan visual yang mendukung penjelasan</p>
                                <p>• Buat struktur yang jelas dengan intro dan penutup</p>
                                <p>• Sertakan contoh soal untuk materi yang kompleks</p>
                                <p>• Durasi ideal 15-45 menit per video</p>
                                <p>• Upload thumbnail yang menarik dan relevan</p>
                            </div>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
