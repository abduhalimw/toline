import React, { useEffect } from 'react';
import { Head, Link } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Label } from '@/components/ui/label';
import {
    ArrowLeft,
    Edit,
    Eye,
    Star,
    Calendar,
    Clock,
    User,
    TrendingUp,
    ExternalLink,
    Share2,
    Bookmark,
    FileText,
    Megaphone,
    BookOpen,
    Globe,
    Copy,
    Download
} from 'lucide-react';
import { cn } from '@/lib/utils';
import axios from 'axios';
import Swal from 'sweetalert2';

interface NewsEvent {
    id: number;
    title: string;
    content: string;
    excerpt: string;
    type: string;
    type_label: string;
    category: string;
    category_label: string;
    thumbnail_url?: string;
    external_link?: string;
    publish_date: string;
    formatted_publish_date: string;
    status: string;
    status_label: string;
    is_featured: boolean;
    is_published: boolean;
    view_count: number;
    formatted_view_count: string;
    reading_time: number;
    creator: {
        id: number;
        name: string;
        email: string;
    };
    created_at: string;
    updated_at: string;
    formatted_created_at: string;
    formatted_updated_at: string;
}

interface Props {
    newsEvent: NewsEvent;
}

const typeIcons = {
    news: FileText,
    event: Calendar,
    announcement: Megaphone,
    tutorial: BookOpen,
};

export default function ShowNewsEvent({ newsEvent }: Props) {
    const getTypeIcon = (type: string) => {
        const Icon = typeIcons[type as keyof typeof typeIcons] || FileText;
        return <Icon className="h-4 w-4" />;
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'active': return 'bg-green-100 text-green-800';
            case 'draft': return 'bg-blue-100 text-blue-800';
            case 'inactive': return 'bg-red-100 text-red-800';
            case 'archived': return 'bg-gray-100 text-gray-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const getTypeColor = (type: string) => {
        switch (type) {
            case 'news': return 'bg-blue-100 text-blue-800';
            case 'event': return 'bg-green-100 text-green-800';
            case 'announcement': return 'bg-yellow-100 text-yellow-800';
            case 'tutorial': return 'bg-purple-100 text-purple-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const handleCopyLink = async () => {
        try {
            const url = window.location.href;
            await navigator.clipboard.writeText(url);
            Swal.fire({
                title: 'Berhasil!',
                text: 'Link berhasil disalin ke clipboard',
                icon: 'success',
                timer: 2000,
                showConfirmButton: false
            });
        } catch (error) {
            console.error('Failed to copy link:', error);
            Swal.fire({
                title: 'Error!',
                text: 'Gagal menyalin link',
                icon: 'error'
            });
        }
    };

    const handleShare = async () => {
        if (navigator.share) {
            try {
                await navigator.share({
                    title: newsEvent.title,
                    text: newsEvent.excerpt,
                    url: window.location.href,
                });
            } catch (error) {
                console.error('Failed to share:', error);
            }
        } else {
            handleCopyLink();
        }
    };

    const formatContent = (content: string) => {
        // Simple line break formatting
        return content.split('\n').map((paragraph, index) => (
            <p key={index} className="mb-4 text-gray-700 leading-relaxed">
                {paragraph}
            </p>
        ));
    };

    return (
        <AppLayout>
            <Head title={newsEvent.title} />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href={route('admin.news-events.index')}>
                            <Button variant="outline" size="sm">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Kembali
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">Preview News/Event</h1>
                            <p className="mt-1 text-gray-600">Preview konten sebelum dipublikasi</p>
                        </div>
                    </div>

                    <div className="flex gap-2">
                        <Button variant="outline" onClick={handleShare}>
                            <Share2 className="h-4 w-4 mr-2" />
                            Share
                        </Button>
                        <Button variant="outline" onClick={handleCopyLink}>
                            <Copy className="h-4 w-4 mr-2" />
                            Copy Link
                        </Button>
                        <Link href={route('admin.news-events.edit', newsEvent.id)}>
                            <Button>
                                <Edit className="h-4 w-4 mr-2" />
                                Edit
                            </Button>
                        </Link>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
                    {/* Main Content */}
                    <div className="space-y-6 lg:col-span-3">
                        {/* Article Header */}
                        <Card>
                            <CardHeader className="pb-4">
                                <div className="flex items-center gap-2 mb-3">
                                    <Badge className={cn("text-xs", getTypeColor(newsEvent.type))}>
                                        {getTypeIcon(newsEvent.type)}
                                        <span className="ml-1">{newsEvent.type_label}</span>
                                    </Badge>
                                    <Badge className={cn("text-xs", getStatusColor(newsEvent.status))}>
                                        {newsEvent.status_label}
                                    </Badge>
                                    {newsEvent.is_featured && (
                                        <Badge className="text-xs bg-yellow-100 text-yellow-800">
                                            <Star className="h-3 w-3 mr-1" />
                                            Featured
                                        </Badge>
                                    )}
                                </div>

                                <CardTitle className="text-3xl font-bold text-gray-900 leading-tight">
                                    {newsEvent.title}
                                </CardTitle>

                                {newsEvent.excerpt && (
                                    <CardDescription className="text-lg text-gray-600 mt-3">
                                        {newsEvent.excerpt}
                                    </CardDescription>
                                )}
                            </CardHeader>
                        </Card>

                        {/* Thumbnail */}
                        {newsEvent.thumbnail_url && (
                            <Card>
                                <CardContent className="p-0">
                                    <img
                                        src={newsEvent.thumbnail_url}
                                        alt={newsEvent.title}
                                        className="w-full h-64 md:h-96 object-cover rounded-lg"
                                    />
                                </CardContent>
                            </Card>
                        )}

                        {/* Article Content */}
                        <Card>
                            <CardContent className="pt-6">
                                <div className="prose prose-lg max-w-none">
                                    {formatContent(newsEvent.content)}
                                </div>
                            </CardContent>
                        </Card>

                        {/* External Link */}
                        {newsEvent.external_link && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg flex items-center gap-2">
                                        <ExternalLink className="h-5 w-5" />
                                        Link Terkait
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <a
                                        href={newsEvent.external_link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-blue-600 hover:text-blue-800 underline break-all"
                                    >
                                        {newsEvent.external_link}
                                    </a>
                                </CardContent>
                            </Card>
                        )}

                        {/* Author Info */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Tentang Penulis</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-center gap-4">
                                    <Avatar className="h-12 w-12">
                                        <AvatarImage src={`https://ui-avatars.com/api/?name=${encodeURIComponent(newsEvent.creator.name)}&background=random`} />
                                        <AvatarFallback>
                                            {newsEvent.creator.name.split(' ').map(n => n[0]).join('')}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <h4 className="font-semibold text-gray-900">{newsEvent.creator.name}</h4>
                                        <p className="text-sm text-gray-600">{newsEvent.creator.email}</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Article Stats */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Statistik</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <TrendingUp className="h-4 w-4 text-gray-500" />
                                        <span className="text-sm text-gray-600">Views</span>
                                    </div>
                                    <span className="font-semibold">{newsEvent.formatted_view_count}</span>
                                </div>

                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Clock className="h-4 w-4 text-gray-500" />
                                        <span className="text-sm text-gray-600">Waktu Baca</span>
                                    </div>
                                    <span className="font-semibold">{newsEvent.reading_time} menit</span>
                                </div>

                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Calendar className="h-4 w-4 text-gray-500" />
                                        <span className="text-sm text-gray-600">Publikasi</span>
                                    </div>
                                    <span className="font-semibold text-xs">{newsEvent.formatted_publish_date}</span>
                                </div>

                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <User className="h-4 w-4 text-gray-500" />
                                        <span className="text-sm text-gray-600">Penulis</span>
                                    </div>
                                    <span className="font-semibold text-xs">{newsEvent.creator.name}</span>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Article Details */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Detail Artikel</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div>
                                    <Label className="text-sm font-medium text-gray-600">ID</Label>
                                    <p className="font-mono text-sm">#{newsEvent.id}</p>
                                </div>

                                <div>
                                    <Label className="text-sm font-medium text-gray-600">Kategori</Label>
                                    <p className="text-sm">{newsEvent.category_label || 'Tidak ada kategori'}</p>
                                </div>

                                <div>
                                    <Label className="text-sm font-medium text-gray-600">Dibuat</Label>
                                    <p className="text-sm">{newsEvent.formatted_created_at}</p>
                                </div>

                                <div>
                                    <Label className="text-sm font-medium text-gray-600">Diperbarui</Label>
                                    <p className="text-sm">{newsEvent.formatted_updated_at}</p>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Actions */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Aksi</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <Link href={route('admin.news-events.edit', newsEvent.id)} className="w-full">
                                    <Button variant="outline" className="w-full justify-start">
                                        <Edit className="h-4 w-4 mr-2" />
                                        Edit Artikel
                                    </Button>
                                </Link>

                                <Button variant="outline" className="w-full justify-start" onClick={handleShare}>
                                    <Share2 className="h-4 w-4 mr-2" />
                                    Share Article
                                </Button>

                                <Button variant="outline" className="w-full justify-start" onClick={handleCopyLink}>
                                    <Copy className="h-4 w-4 mr-2" />
                                    Copy Link
                                </Button>

                                {newsEvent.status === 'active' && (
                                    <Button variant="outline" className="w-full justify-start">
                                        <Globe className="h-4 w-4 mr-2" />
                                        Lihat di Website
                                    </Button>
                                )}
                            </CardContent>
                        </Card>

                        {/* Publishing Status */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Status Publikasi</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                        <div className={cn(
                                            "w-3 h-3 rounded-full",
                                            newsEvent.status === 'active' ? 'bg-green-500' :
                                            newsEvent.status === 'draft' ? 'bg-blue-500' : 'bg-red-500'
                                        )} />
                                        <span className="font-medium">
                                            {newsEvent.status_label}
                                        </span>
                                    </div>

                                    {newsEvent.status === 'active' && (
                                        <p className="text-sm text-green-600">
                                            Artikel ini sudah dipublikasi dan dapat dilihat oleh publik.
                                        </p>
                                    )}

                                    {newsEvent.status === 'draft' && (
                                        <p className="text-sm text-blue-600">
                                            Artikel ini masih dalam draft dan belum dipublikasi.
                                        </p>
                                    )}

                                    {newsEvent.status === 'inactive' && (
                                        <p className="text-sm text-red-600">
                                            Artikel ini tidak aktif dan tidak dapat dilihat oleh publik.
                                        </p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
