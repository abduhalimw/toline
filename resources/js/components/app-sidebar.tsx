import AppearanceToggleDropdown from '@/components/appearance-dropdown';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavItem } from '@/types';
import { Link } from '@inertiajs/react';
import Menu from '../../utils/Menu';
import AppLogo from './app-logo';

export function AppSidebar() {
    // Get dynamic menu from Menu component
    const menuNavigation = Menu();

    // Flatten all menu items untuk NavMain yang sudah memiliki group structure
    const allNavItems: NavItem[] = menuNavigation
        .filter((group) => group.permissions) // Only show groups with permissions
        .flatMap((group) =>
            group.details
                .filter((item) => item.permissions) // Only show items with permissions
                .map((item) => ({
                    title: item.title,
                    href: item.href,
                    icon: item.icon,
                    isActive: item.active,
                })),
        );

    return (
        <Sidebar variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem className="flex justify-between">
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/dashboard">
                                <AppLogo />
                                <div className="grid flex-1 text-left text-sm leading-tight">
                                    <span className="truncate font-semibold">TOAPP</span>
                                    <span className="truncate text-xs">Tryout Online</span>
                                </div>
                            </Link>
                        </SidebarMenuButton>
                        {/* Theme Toggle */}
                        <div className="px-2 py-1">
                            <AppearanceToggleDropdown />
                        </div>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                {/* Navigation Items */}
                <NavMain items={allNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
