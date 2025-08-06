import { cn } from '@/lib/utils';
import { type ReactNode } from 'react';

interface CardProps {
    children: ReactNode;
    className?: string;
    variant?: 'default' | 'outlined' | 'elevated' | 'ghost' | 'gradient';
    padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
    hover?: boolean;
    onClick?: () => void;
}

export function Card({
    children,
    className,
    variant = 'default',
    padding = 'lg',
    hover = false,
    onClick,
    ...props
}: CardProps) {
    const baseClasses = "rounded-lg transition-all duration-200";

    const variantClasses = {
        default: "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700",
        outlined: "bg-transparent border-2 border-gray-200 dark:border-gray-700",
        elevated: "bg-white dark:bg-gray-800 shadow-lg border-0",
        ghost: "bg-gray-50 dark:bg-gray-800/50 border-0",
        gradient: "bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 border border-gray-200 dark:border-gray-700"
    };

    const paddingClasses = {
        none: "p-0",
        sm: "p-3",
        md: "p-4",
        lg: "p-6",
        xl: "p-8"
    };

    const hoverClasses = hover
        ? "hover:shadow-md hover:-translate-y-0.5 cursor-pointer"
        : "";

    const clickableClasses = onClick
        ? "cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        : "";

    return (
        <div
            className={cn(
                baseClasses,
                variantClasses[variant],
                paddingClasses[padding],
                hoverClasses,
                clickableClasses,
                className
            )}
            onClick={onClick}
            role={onClick ? "button" : undefined}
            tabIndex={onClick ? 0 : undefined}
            onKeyDown={onClick ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onClick();
                }
            } : undefined}
            {...props}
        >
            {children}
        </div>
    );
}
