import React, { createContext, useContext, ReactNode } from 'react';
import { toast, Toaster } from 'sonner';

interface ToastContextType {
    success: (message: string, description?: string) => void;
    error: (message: string, description?: string) => void;
    warning: (message: string, description?: string) => void;
    info: (message: string, description?: string) => void;
    loading: (message: string) => string | number;
    dismiss: (toastId?: string | number) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

interface ToastProviderProps {
    children: ReactNode;
}

export function ToastProvider({ children }: ToastProviderProps) {
    const success = (message: string, description?: string) => {
        toast.success(message, {
            description,
            duration: 4000,
        });
    };

    const error = (message: string, description?: string) => {
        toast.error(message, {
            description,
            duration: 6000,
        });
    };

    const warning = (message: string, description?: string) => {
        toast.warning(message, {
            description,
            duration: 5000,
        });
    };

    const info = (message: string, description?: string) => {
        toast.info(message, {
            description,
            duration: 4000,
        });
    };

    const loading = (message: string) => {
        return toast.loading(message);
    };

    const dismiss = (toastId?: string | number) => {
        if (toastId) {
            toast.dismiss(toastId);
        } else {
            toast.dismiss();
        }
    };

    const value: ToastContextType = {
        success,
        error,
        warning,
        info,
        loading,
        dismiss,
    };

    return (
        <ToastContext.Provider value={value}>
            {children}
            <Toaster
                position="top-right"
                richColors
                closeButton
                expand={false}
                toastOptions={{
                    style: {
                        borderRadius: '8px',
                    },
                    className: 'toast-custom',
                }}
            />
        </ToastContext.Provider>
    );
}

export function useToast() {
    const context = useContext(ToastContext);
    if (context === undefined) {
        throw new Error('useToast must be used within a ToastProvider');
    }
    return context;
}

// Export individual toast functions for direct use
export { toast };
