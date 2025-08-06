import { LucideIcon } from 'lucide-react';
import type { Config } from 'ziggy-js';

export interface Auth {
    user: User;
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export interface NavItem {
    title: string;
    href: string;
    icon?: LucideIcon | null;
    isActive?: boolean;
}

export interface SharedData {
    name: string;
    quote: { message: string; author: string };
    auth: Auth;
    ziggy: Config & { location: string };
    sidebarOpen: boolean;
    [key: string]: unknown;
}

export interface User {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
    [key: string]: unknown; // This allows for additional properties...
}

// Landing Page Types
export interface FeatureCard {
    title: string;
    description: string;
    icon: string;
    isLocked: boolean;
}

export interface NewsPreview {
    id: string;
    title: string;
    excerpt: string;
    type: 'news' | 'event';
    publishDate: string;
}

export interface PtnPreview {
    id: string;
    name: string;
    location: string;
    applicants: number;
    capacity: number;
}

export interface PromotionalBanner {
    title: string;
    description: string;
    imageUrl?: string;
}

export interface LandingPageProps {
    data: {
        welcomeMessage: string;
        tagline: string;
        promotionalBanner: PromotionalBanner;
        featureOverview: FeatureCard[];
        limitedPtnInfo: PtnPreview[];
        latestNews: NewsPreview[];
    };
}

export interface UnregisteredDashboard {
    welcomeMessage: string;
    tagline: string;
    promotionalBanner: PromotionalBanner;
    featureOverview: FeatureCard[];
    ctaButtons: {
        login: string;
        tryAsGuest: string;
    };
    limitedPtnInfo: PtnPreview[];
    latestNews: NewsPreview[];
}
