import { LucideIcon } from 'lucide-react';
import type { Config } from 'ziggy-js';

export interface User {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    role: 'guest' | 'premium' | 'admin';
    status: 'active' | 'inactive' | 'suspended';
    email_verified_at: string | null;
    premium_until?: string | null;
    last_login_at?: string | null;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
}

export interface Auth {
    user: User;
    permissions: Record<string, boolean>;
    admin: boolean;
}

export interface BreadcrumbItem {
    title: string;
    href: string;
    current?: boolean;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
    permissions?: boolean;
}

export interface NavItem {
    title: string;
    href: string;
    icon?: LucideIcon | null;
    image?: string | null;
    isActive?: boolean;
    active?: boolean;
    permissions?: boolean;
}

export interface SharedData {
    name: string;
    quote: { message: string; author: string };
    auth: Auth;
    ziggy: Config & { location: string };
    sidebarOpen: boolean;
    [key: string]: unknown;
}

export interface PageProps extends Record<string, unknown> {
    auth: Auth;
    [key: string]: unknown;
}

// Landing Page types
export interface LandingPageProps {
    data: {
        welcomeMessage: string;
        tagline: string;
        promotionalBanner: {
            title: string;
            description: string;
            imageUrl: string;
        };
        featureOverview: FeatureCard[];
        limitedPtnInfo: PtnPreview[];
        latestNews: NewsPreview[];
    };
}

export interface FeatureCard {
    title: string;
    description: string;
    icon: string;
    href: string;
}

export interface PtnPreview {
    id: string;
    name: string;
    location: string;
    type: string;
    applicants: number;
    capacity: number;
}

export interface NewsPreview {
    id: string;
    title: string;
    excerpt: string;
    publishDate: string;
    type: 'news' | 'event';
    thumbnailUrl?: string;
}
