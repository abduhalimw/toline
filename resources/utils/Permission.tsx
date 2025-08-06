import { type Auth } from "../js/types";

export default function hasAnyPermission(permissions: string[], auth?: Auth) {
    if (!auth) return false;

    // get all permissions from props auth
    const allPermissions = auth.permissions;

    // get admin status from props auth
    const isAdmin = auth.admin;

    // do it when admin is true
    if (isAdmin) {
        return true;
    }

    // define has permission is false
    let hasPermission = false;

    // loop permissions
    permissions.forEach(function(item) {
        // do it if permission is match with key
        if (allPermissions[item]) {
            // assign hasPermission to true
            hasPermission = true;
        }
    });

    // return has permissions
    return hasPermission;
}

// Helper function untuk check specific role
export function hasRole(role: string, auth?: Auth): boolean {
    if (!auth?.user) return false;
    return auth.user.role === role;
}

// Helper function untuk check multiple roles
export function hasAnyRole(roles: string[], auth?: Auth): boolean {
    if (!auth?.user) return false;
    return roles.includes(auth.user.role);
}

// Helper function untuk check premium status
export function isPremiumActive(auth?: Auth): boolean {
    if (!auth?.user) return false;

    if (auth.user.role === 'admin') return true;
    if (auth.user.role !== 'premium') return false;

    if (!auth.user.premium_until) return false;

    const premiumUntil = new Date(auth.user.premium_until);
    const now = new Date();

    return premiumUntil > now;
}
