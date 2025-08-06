import { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft, Edit, Trash2, Users, UserPlus, UserMinus,
    School, Calendar, User, Mail, Clock, TrendingUp,
    MoreHorizontal, CheckCircle, XCircle, AlertCircle,
    Download, RefreshCw
} from 'lucide-react';
import Swal from 'sweetalert2';
import axios from 'axios';
import AppLayout from '@/layouts/app-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

interface User {
    id: number;
    name: string;
    email: string;
    status?: string;
}

interface ClassMember {
    id: string;
    user_id: number;
    joined_at: string;
    status: string;
    assigned_by: number;
    user: User;
    assignedBy: User;
}

interface ClassData {
    id: string;
    name: string;
    code: string;
    description?: string;
    max_students: number;
    current_students: number;
    available_slots: number;
    occupancy_percentage: number;
    status: string;
    status_label: string;
    status_color: string;
    is_full: boolean;
    creator?: User;
    members: ClassMember[];
    created_at: string;
    updated_at: string;
}

interface Statistics {
    total_members: number;
    active_members: number;
    inactive_members: number;
    removed_members: number;
    occupancy_rate: number;
    available_slots: number;
}

interface Props {
    class: ClassData;
    statistics: Statistics;
    recentActivities: ClassMember[];
    availableUsers: User[];
}

export default function ShowClass({
    class: classData,
    statistics,
    recentActivities,
    availableUsers
}: Props) {
    const [isLoading, setIsLoading] = useState(false);
    const [selectedUsers, setSelectedUsers] = useState<number[]>([]);
    const [isAddMemberDialogOpen, setIsAddMemberDialogOpen] = useState(false);

    const handleDeleteClass = async () => {
        const result = await Swal.fire({
            title: 'Hapus Kelas',
            html: `
                <div class="text-left">
                    <p class="mb-3">Apakah Anda yakin ingin menghapus kelas ini?</p>
                    <div class="bg-gray-50 p-3 rounded-lg">
                        <div class="font-medium">${classData.name}</div>
                        <div class="text-sm text-gray-600 mt-1">Kode: ${classData.code}</div>
                        <div class="text-sm text-gray-600">Anggota: ${classData.current_students}/${classData.max_students}</div>
                    </div>
                    <p class="mt-3 text-sm text-red-600">
                        <strong>Peringatan:</strong> Tindakan ini tidak dapat dibatalkan dan akan menghapus semua data terkait kelas.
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
            setIsLoading(true);

            try {
                const response = await axios.delete(`/admin/classes/${classData.id}`, {
                    headers: {
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content')
                    }
                });

                if (response.data.success) {
                    await Swal.fire({
                        title: 'Berhasil!',
                        text: 'Kelas berhasil dihapus.',
                        icon: 'success',
                        timer: 2000,
                        showConfirmButton: false
                    });

                    // Redirect to classes index
                    window.location.href = '/admin/classes';
                }
            } catch (error: any) {
                console.error('Delete error:', error);

                await Swal.fire({
                    title: 'Error!',
                    text: error.response?.data?.message || 'Gagal menghapus kelas',
                    icon: 'error'
                });
            } finally {
                setIsLoading(false);
            }
        }
    };

    const handleAddMembers = async () => {
        if (selectedUsers.length === 0) {
            await Swal.fire({
                title: 'Tidak Ada User Dipilih',
                text: 'Silakan pilih user terlebih dahulu.',
                icon: 'warning'
            });
            return;
        }

        setIsLoading(true);

        try {
            const response = await axios.post(`/admin/classes/${classData.id}/members`, {
                user_ids: selectedUsers
            }, {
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

                // Reset selection and close dialog
                setSelectedUsers([]);
                setIsAddMemberDialogOpen(false);

                // Reload page to refresh data
                window.location.reload();
            }
        } catch (error: any) {
            console.error('Add member error:', error);

            await Swal.fire({
                title: 'Error!',
                text: error.response?.data?.message || 'Gagal menambahkan anggota',
                icon: 'error'
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleRemoveMember = async (member: ClassMember) => {
        const result = await Swal.fire({
            title: 'Hapus Anggota',
            html: `
                <div class="text-left">
                    <p class="mb-3">Apakah Anda yakin ingin menghapus anggota ini dari kelas?</p>
                    <div class="bg-gray-50 p-3 rounded-lg">
                        <div class="font-medium">${member.user.name}</div>
                        <div class="text-sm text-gray-600 mt-1">${member.user.email}</div>
                        <div class="text-sm text-gray-600">Bergabung: ${new Date(member.joined_at).toLocaleDateString('id-ID')}</div>
                    </div>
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
            try {
                const response = await axios.delete(`/admin/classes/${classData.id}/members/${member.id}`, {
                    headers: {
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

                    // Reload page to refresh data
                    window.location.reload();
                }
            } catch (error: any) {
                console.error('Remove member error:', error);

                await Swal.fire({
                    title: 'Error!',
                    text: error.response?.data?.message || 'Gagal menghapus anggota',
                    icon: 'error'
                });
            }
        }
    };

    const handleUpdateMemberStatus = async (member: ClassMember, newStatus: string) => {
        try {
            const response = await axios.patch(`/admin/classes/${classData.id}/members/${member.id}/status`, {
                status: newStatus
            }, {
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
                    timer: 1500,
                    showConfirmButton: false
                });

                // Reload page to refresh data
                window.location.reload();
            }
        } catch (error: any) {
            console.error('Update member status error:', error);

            await Swal.fire({
                title: 'Error!',
                text: error.response?.data?.message || 'Gagal memperbarui status anggota',
                icon: 'error'
            });
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'active':
                return <CheckCircle className="h-4 w-4 text-green-600" />;
            case 'inactive':
                return <XCircle className="h-4 w-4 text-red-600" />;
            case 'removed':
                return <AlertCircle className="h-4 w-4 text-gray-600" />;
            default:
                return <AlertCircle className="h-4 w-4 text-gray-600" />;
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'active':
                return <Badge variant="default">Aktif</Badge>;
            case 'inactive':
                return <Badge variant="secondary">Tidak Aktif</Badge>;
            case 'removed':
                return <Badge variant="outline">Dihapus</Badge>;
            default:
                return <Badge variant="outline">{status}</Badge>;
        }
    };

    const formatNumber = (num: number | string | null | undefined): string => {
        const numValue = Number(num || 0);
        if (numValue >= 1000000) {
            return (numValue / 1000000).toFixed(1) + 'M';
        } else if (numValue >= 1000) {
            return (numValue / 1000).toFixed(1) + 'K';
        }
        return numValue.toString();
    };

    return (
        <AppLayout>
            <Head title={`Detail Kelas - ${classData.name}`} />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <Button variant="outline" size="sm" asChild>
                            <Link href="/admin/classes">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Kembali
                            </Link>
                        </Button>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">{classData.name}</h1>
                            <div className="flex items-center space-x-4 mt-2">
                                <span className="text-muted-foreground font-mono">{classData.code}</span>
                                <Badge
                                    variant={
                                        classData.status === 'active' ? 'default' :
                                        classData.status === 'inactive' ? 'secondary' :
                                        'outline'
                                    }
                                >
                                    {classData.status_label}
                                </Badge>
                                {classData.is_full && (
                                    <Badge variant="destructive">Penuh</Badge>
                                )}
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center space-x-2">
                        <Dialog open={isAddMemberDialogOpen} onOpenChange={setIsAddMemberDialogOpen}>
                            <DialogTrigger asChild>
                                <Button variant="outline" disabled={classData.is_full}>
                                    <UserPlus className="mr-2 h-4 w-4" />
                                    Tambah Anggota
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-md">
                                <DialogHeader>
                                    <DialogTitle>Tambah Anggota Kelas</DialogTitle>
                                    <DialogDescription>
                                        Pilih user yang akan ditambahkan ke kelas ini.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4">
                                    <div className="max-h-60 overflow-y-auto">
                                        {availableUsers.length === 0 ? (
                                            <p className="text-center text-muted-foreground py-4">
                                                Tidak ada user yang tersedia
                                            </p>
                                        ) : (
                                            <div className="space-y-2">
                                                {availableUsers.map((user) => (
                                                    <label
                                                        key={user.id}
                                                        className="flex items-center space-x-3 p-2 rounded-lg hover:bg-muted cursor-pointer"
                                                    >
                                                        <input
                                                            type="checkbox"
                                                            checked={selectedUsers.includes(user.id)}
                                                            onChange={(e) => {
                                                                if (e.target.checked) {
                                                                    setSelectedUsers(prev => [...prev, user.id]);
                                                                } else {
                                                                    setSelectedUsers(prev => prev.filter(id => id !== user.id));
                                                                }
                                                            }}
                                                            className="rounded"
                                                        />
                                                        <Avatar className="h-8 w-8">
                                                            <AvatarImage src="" />
                                                            <AvatarFallback>
                                                                {user.name.charAt(0).toUpperCase()}
                                                            </AvatarFallback>
                                                        </Avatar>
                                                        <div className="flex-1">
                                                            <p className="text-sm font-medium">{user.name}</p>
                                                            <p className="text-xs text-muted-foreground">{user.email}</p>
                                                        </div>
                                                    </label>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex justify-end space-x-2">
                                        <Button
                                            variant="outline"
                                            onClick={() => setIsAddMemberDialogOpen(false)}
                                            disabled={isLoading}
                                        >
                                            Batal
                                        </Button>
                                        <Button
                                            onClick={handleAddMembers}
                                            disabled={isLoading || selectedUsers.length === 0}
                                        >
                                            {isLoading ? 'Menambahkan...' : `Tambah ${selectedUsers.length} Anggota`}
                                        </Button>
                                    </div>
                                </div>
                            </DialogContent>
                        </Dialog>
                        <Button variant="outline" asChild>
                            <Link href={`/admin/classes/${classData.id}/edit`}>
                                <Edit className="mr-2 h-4 w-4" />
                                Edit
                            </Link>
                        </Button>
                        <Button variant="destructive" onClick={handleDeleteClass} disabled={isLoading}>
                            <Trash2 className="mr-2 h-4 w-4" />
                            Hapus
                        </Button>
                    </div>
                </div>

                {/* Class Info */}
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center">
                                <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                                    <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-muted-foreground">Total Anggota</p>
                                    <p className="text-2xl font-bold">{formatNumber(statistics.total_members)}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center">
                                <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                                    <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-muted-foreground">Anggota Aktif</p>
                                    <p className="text-2xl font-bold">{formatNumber(statistics.active_members)}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center">
                                <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                                    <TrendingUp className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-muted-foreground">Okupansi</p>
                                    <p className="text-2xl font-bold">{Number(statistics.occupancy_rate || 0).toFixed(1)}%</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-6">
                            <div className="flex items-center">
                                <div className="p-2 bg-orange-100 dark:bg-orange-900 rounded-lg">
                                    <School className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                                </div>
                                <div className="ml-4">
                                    <p className="text-sm font-medium text-muted-foreground">Slot Tersisa</p>
                                    <p className="text-2xl font-bold">{formatNumber(statistics.available_slots)}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Class Details */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Basic Information */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Informasi Kelas</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {classData.description && (
                                    <div>
                                        <h4 className="text-sm font-medium text-muted-foreground mb-2">Deskripsi</h4>
                                        <p className="text-sm">{classData.description}</p>
                                    </div>
                                )}

                                <div className="grid gap-4 md:grid-cols-2">
                                    <div>
                                        <h4 className="text-sm font-medium text-muted-foreground mb-2">Kapasitas</h4>
                                        <div className="space-y-2">
                                            <div className="flex items-center justify-between text-sm">
                                                <span>{classData.current_students}/{classData.max_students} siswa</span>
                                                <span className="font-medium">{Number(classData.occupancy_percentage || 0).toFixed(1)}%</span>
                                            </div>
                                            <Progress value={classData.occupancy_percentage} className="h-2" />
                                        </div>
                                    </div>

                                    <div>
                                        <h4 className="text-sm font-medium text-muted-foreground mb-2">Status</h4>
                                        <div className="flex items-center space-x-2">
                                            <Badge
                                                variant={
                                                    classData.status === 'active' ? 'default' :
                                                    classData.status === 'inactive' ? 'secondary' :
                                                    'outline'
                                                }
                                            >
                                                {classData.status_label}
                                            </Badge>
                                            {classData.is_full && (
                                                <Badge variant="destructive">Penuh</Badge>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="grid gap-4 md:grid-cols-2">
                                    <div>
                                        <h4 className="text-sm font-medium text-muted-foreground mb-2">Dibuat</h4>
                                        <div className="flex items-center space-x-2 text-sm">
                                            <Calendar className="h-4 w-4 text-muted-foreground" />
                                            <span>{new Date(classData.created_at).toLocaleDateString('id-ID', {
                                                weekday: 'long',
                                                year: 'numeric',
                                                month: 'long',
                                                day: 'numeric'
                                            })}</span>
                                        </div>
                                    </div>

                                    {classData.creator && (
                                        <div>
                                            <h4 className="text-sm font-medium text-muted-foreground mb-2">Dibuat oleh</h4>
                                            <div className="flex items-center space-x-2 text-sm">
                                                <User className="h-4 w-4 text-muted-foreground" />
                                                <span>{classData.creator.name}</span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Members Table */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center justify-between">
                                    <span>Anggota Kelas ({statistics.total_members})</span>
                                    <Button variant="outline" size="sm" onClick={() => window.location.reload()}>
                                        <RefreshCw className="mr-2 h-4 w-4" />
                                        Refresh
                                    </Button>
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {classData.members.length === 0 ? (
                                    <div className="text-center py-8">
                                        <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                                        <p className="text-lg font-medium">Belum ada anggota</p>
                                        <p className="text-muted-foreground">Mulai dengan menambahkan anggota pertama</p>
                                    </div>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>Anggota</TableHead>
                                                    <TableHead>Status</TableHead>
                                                    <TableHead>Bergabung</TableHead>
                                                    <TableHead>Ditambahkan oleh</TableHead>
                                                    <TableHead className="w-20">Aksi</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {classData.members.map((member) => (
                                                    <TableRow key={member.id}>
                                                        <TableCell>
                                                            <div className="flex items-center space-x-3">
                                                                <Avatar className="h-8 w-8">
                                                                    <AvatarImage src="" />
                                                                    <AvatarFallback>
                                                                        {member.user?.name?.charAt(0)?.toUpperCase() || 'U'}
                                                                    </AvatarFallback>
                                                                </Avatar>
                                                                <div>
                                                                    <p className="text-sm font-medium">{member.user?.name || 'Unknown User'}</p>
                                                                    <p className="text-xs text-muted-foreground">{member.user?.email || 'No email'}</p>
                                                                </div>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell>
                                                            <div className="flex items-center space-x-2">
                                                                {getStatusIcon(member.status)}
                                                                {getStatusBadge(member.status)}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell>
                                                            <div className="flex items-center space-x-2 text-sm">
                                                                <Clock className="h-4 w-4 text-muted-foreground" />
                                                                <span>{new Date(member.joined_at).toLocaleDateString('id-ID')}</span>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell>
                                                            <span className="text-sm text-muted-foreground">
                                                                {member.assignedBy?.name || 'Unknown'}
                                                            </span>
                                                        </TableCell>
                                                        <TableCell>
                                                            <DropdownMenu>
                                                                <DropdownMenuTrigger asChild>
                                                                    <Button variant="ghost" size="sm">
                                                                        <MoreHorizontal className="h-4 w-4" />
                                                                    </Button>
                                                                </DropdownMenuTrigger>
                                                                <DropdownMenuContent align="end">
                                                                    <DropdownMenuLabel>Aksi</DropdownMenuLabel>
                                                                    <DropdownMenuSeparator />
                                                                    {member.status !== 'active' && (
                                                                        <DropdownMenuItem
                                                                            onClick={() => handleUpdateMemberStatus(member, 'active')}
                                                                        >
                                                                            <CheckCircle className="mr-2 h-4 w-4" />
                                                                            Aktifkan
                                                                        </DropdownMenuItem>
                                                                    )}
                                                                    {member.status !== 'inactive' && (
                                                                        <DropdownMenuItem
                                                                            onClick={() => handleUpdateMemberStatus(member, 'inactive')}
                                                                        >
                                                                            <XCircle className="mr-2 h-4 w-4" />
                                                                            Nonaktifkan
                                                                        </DropdownMenuItem>
                                                                    )}
                                                                    <DropdownMenuSeparator />
                                                                    <DropdownMenuItem
                                                                        onClick={() => handleRemoveMember(member)}
                                                                        className="text-red-600 focus:text-red-600"
                                                                    >
                                                                        <UserMinus className="mr-2 h-4 w-4" />
                                                                        Hapus dari Kelas
                                                                    </DropdownMenuItem>
                                                                </DropdownMenuContent>
                                                            </DropdownMenu>
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Statistics */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Statistik Anggota</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-2">
                                        <CheckCircle className="h-4 w-4 text-green-600" />
                                        <span className="text-sm">Aktif</span>
                                    </div>
                                    <span className="font-medium">{statistics.active_members}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-2">
                                        <XCircle className="h-4 w-4 text-red-600" />
                                        <span className="text-sm">Tidak Aktif</span>
                                    </div>
                                    <span className="font-medium">{statistics.inactive_members}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-2">
                                        <AlertCircle className="h-4 w-4 text-gray-600" />
                                        <span className="text-sm">Dihapus</span>
                                    </div>
                                    <span className="font-medium">{statistics.removed_members}</span>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Recent Activities */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Aktivitas Terbaru</CardTitle>
                            </CardHeader>
                            <CardContent>
                                {recentActivities.length === 0 ? (
                                    <p className="text-sm text-muted-foreground text-center py-4">
                                        Belum ada aktivitas
                                    </p>
                                ) : (
                                    <div className="space-y-4">
                                        {recentActivities.map((activity) => (
                                            <div key={activity.id} className="flex items-start space-x-3">
                                                <Avatar className="h-8 w-8">
                                                    <AvatarImage src="" />
                                                    <AvatarFallback>
                                                        {activity.user?.name?.charAt(0)?.toUpperCase() || 'U'}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-medium truncate">
                                                        {activity.user?.name || 'Unknown User'}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        Bergabung {new Date(activity.joined_at).toLocaleDateString('id-ID')}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        oleh {activity.assignedBy?.name || 'Unknown'}
                                                    </p>
                                                </div>
                                                {getStatusIcon(activity.status)}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Quick Actions */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Aksi Cepat</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2">
                                <Button variant="outline" size="sm" className="w-full" asChild>
                                    <Link href={`/admin/classes/${classData.id}/edit`}>
                                        <Edit className="mr-2 h-4 w-4" />
                                        Edit Kelas
                                    </Link>
                                </Button>
                                <Button variant="outline" size="sm" className="w-full">
                                    <Download className="mr-2 h-4 w-4" />
                                    Export Anggota
                                </Button>
                                <Button variant="outline" size="sm" className="w-full" asChild>
                                    <Link href="/admin/classes">
                                        Kembali ke Daftar Kelas
                                    </Link>
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
 