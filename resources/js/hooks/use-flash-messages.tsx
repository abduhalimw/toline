import { useEffect } from 'react';
import { usePage } from '@inertiajs/react';
import { useToast } from '@/contexts/ToastContext';

interface PageProps {
    flash?: {
        success?: string;
        error?: string;
        warning?: string;
        info?: string;
    };
    errors?: Record<string, string>;
    [key: string]: any;
}

export function useFlashMessages() {
    const { props } = usePage<PageProps>();
    const toast = useToast();

    useEffect(() => {
        const { flash, errors } = props;

        // Handle flash messages
        if (flash?.success) {
            toast.success('Berhasil!', flash.success);
        }

        if (flash?.error) {
            toast.error('Error!', flash.error);
        }

        if (flash?.warning) {
            toast.warning('Peringatan!', flash.warning);
        }

        if (flash?.info) {
            toast.info('Informasi', flash.info);
        }

        // Handle validation errors
        if (errors && Object.keys(errors).length > 0) {
            const errorMessages = Object.values(errors);
            const firstError = errorMessages[0];
            const additionalErrors = errorMessages.length > 1
                ? `Dan ${errorMessages.length - 1} error lainnya`
                : undefined;

            toast.error('Validasi Gagal', firstError);

            // Show additional errors if any
            if (additionalErrors) {
                setTimeout(() => {
                    toast.warning('Error Tambahan', additionalErrors);
                }, 500);
            }
        }
    }, [props.flash, props.errors, toast]);
}

// Hook khusus untuk handling CRUD operations
export function useCrudMessages() {
    const toast = useToast();

    const showLoadingCreate = () => {
        return toast.loading('Membuat data...');
    };

    const showLoadingUpdate = () => {
        return toast.loading('Memperbarui data...');
    };

    const showLoadingDelete = () => {
        return toast.loading('Menghapus data...');
    };

    const showLoadingBulkAction = (action: string) => {
        return toast.loading(`Melakukan ${action}...`);
    };

    const showSuccessCreate = (entityName: string = 'Data') => {
        toast.success('Berhasil!', `${entityName} berhasil dibuat`);
    };

    const showSuccessUpdate = (entityName: string = 'Data') => {
        toast.success('Berhasil!', `${entityName} berhasil diperbarui`);
    };

    const showSuccessDelete = (entityName: string = 'Data') => {
        toast.success('Berhasil!', `${entityName} berhasil dihapus`);
    };

    const showSuccessBulkAction = (action: string, count: number) => {
        toast.success('Berhasil!', `${action} pada ${count} data berhasil`);
    };

    const showErrorCreate = (error?: string) => {
        toast.error('Gagal Membuat!', error || 'Terjadi kesalahan saat membuat data');
    };

    const showErrorUpdate = (error?: string) => {
        toast.error('Gagal Memperbarui!', error || 'Terjadi kesalahan saat memperbarui data');
    };

    const showErrorDelete = (error?: string) => {
        toast.error('Gagal Menghapus!', error || 'Terjadi kesalahan saat menghapus data');
    };

    const showErrorBulkAction = (action: string, error?: string) => {
        toast.error(`Gagal ${action}!`, error || `Terjadi kesalahan saat melakukan ${action}`);
    };

    return {
        // Loading states
        showLoadingCreate,
        showLoadingUpdate,
        showLoadingDelete,
        showLoadingBulkAction,

        // Success states
        showSuccessCreate,
        showSuccessUpdate,
        showSuccessDelete,
        showSuccessBulkAction,

        // Error states
        showErrorCreate,
        showErrorUpdate,
        showErrorDelete,
        showErrorBulkAction,

        // Direct access to toast
        toast,
    };
}
