# TOAPP - Menu Structure & Permission Documentation

## 📋 Overview

Dokumentasi ini menjelaskan struktur menu lengkap TOAPP berdasarkan role dan permission yang telah diintegrasikan dengan sistem Laravel Permission (Spatie).

## 🎯 Role-Based Menu Access

### 📊 Menu Accessibility Matrix

| Menu Item | Belum Login | Guest | Premium | Admin | Permission Required |
|-----------|-------------|-------|---------|-------|-------------------|
| **OVERVIEW** |
| Dashboard | ❌ | ✅ | ✅ | ✅ | `dashboard-access` |
| **INFORMASI & KONTEN** |
| Info PTN | ✅ | ✅ | ✅ | ✅ | Public Access |
| Berita & Kegiatan | ✅ | ✅ | ✅ | ✅ | Public Access |
| **SISTEM TRYOUT** |
| Tryout | ❌ | 🔒 Limited | ✅ | ✅ | `tryouts-access` / `guest-tryouts-limited` |
| History Test | ❌ | 🔒 Limited | ✅ | ✅ | `reports-history-test` |
| Laporan Nilai | ❌ | 🔒 Basic | ✅ | ✅ | `reports-score-view` / `guest-reports-basic` |
| Raport | ❌ | 🔒 Limited | ✅ | ✅ | `reports-raport-view` |
| **PEMBELAJARAN** |
| Rekomendasi Jurusan & PTN | ❌ | 🔒 Limited | ✅ | ✅ | `recommendations-access` |
| Video | ❌ | 🔒 Preview | ✅ | ✅ | `videos-access` / `guest-videos-preview` |
| Latihan Soal | ❌ | 🔒 Limited | ✅ | ✅ | `questions-access` |
| **MANAJEMEN ADMIN** |
| Manajemen User & Pengguna | ❌ | ❌ | ❌ | ✅ | `users-access` |
| Manajemen Kelas | ❌ | ❌ | ❌ | ✅ | `classes-access` |
| Analisis Jawaban | ❌ | ❌ | ❌ | ✅ | `answers-analysis-access` |
| Manajemen Tryout | ❌ | ❌ | ❌ | ✅ | `tryouts-create`, `tryouts-update` |
| Manajemen Video | ❌ | ❌ | ❌ | ✅ | `videos-create`, `videos-update` |
| Manajemen Konten | ❌ | ❌ | ❌ | ✅ | `news-events-create`, `ptn-info-create` |
| **SISTEM & KEAMANAN** |
| Hak Akses | ❌ | ❌ | ❌ | ✅ | `permissions-access` |
| Akses Group | ❌ | ❌ | ❌ | ✅ | `roles-access` |
| Pengaturan Sistem | ❌ | ❌ | ❌ | ✅ | `system-settings-access` |

**Legend:**
- ✅ = Full Access
- 🔒 = Limited Access (Preview/Basic features only)
- ❌ = No Access

## 🔐 Permission Groups

### 1. **Dashboard Permissions**
```typescript
dashboard-access: boolean
```

### 2. **User Management Permissions**
```typescript
users-access: boolean
users-view: boolean
users-create: boolean
users-update: boolean
users-delete: boolean
users-role-change: boolean
users-status-change: boolean
```

### 3. **Class Management Permissions**
```typescript
classes-access: boolean
classes-view: boolean
classes-create: boolean
classes-update: boolean
classes-delete: boolean
classes-assign-students: boolean
classes-performance-view: boolean
```

### 4. **Tryout System Permissions**
```typescript
tryouts-access: boolean
tryouts-view: boolean
tryouts-create: boolean
tryouts-update: boolean
tryouts-delete: boolean
tryouts-publish: boolean
tryouts-take: boolean
tryouts-review: boolean
tryouts-results-view: boolean
```

### 5. **Question Management Permissions**
```typescript
questions-access: boolean
questions-view: boolean
questions-create: boolean
questions-update: boolean
questions-delete: boolean
questions-bulk-import: boolean
```

### 6. **Reports & Analytics Permissions**
```typescript
reports-access: boolean
reports-history-test: boolean
reports-score-view: boolean
reports-raport-view: boolean
reports-export: boolean
reports-analytics-view: boolean
```

### 7. **Video & Content Permissions**
```typescript
videos-access: boolean
videos-view: boolean
videos-watch: boolean
videos-create: boolean
videos-update: boolean
videos-delete: boolean
videos-progress-track: boolean
```

### 8. **Premium Features Permissions**
```typescript
premium-features-access: boolean
premium-tryouts-unlimited: boolean
premium-videos-full: boolean
premium-reports-detailed: boolean
premium-recommendations-full: boolean
```

### 9. **Guest Limitations**
```typescript
guest-tryouts-limited: boolean
guest-videos-preview: boolean
guest-reports-basic: boolean
```

### 10. **Admin System Permissions**
```typescript
system-settings-access: boolean
system-monitoring: boolean
system-backup: boolean
system-maintenance: boolean
roles-access: boolean
permissions-access: boolean
```

## 🎨 Menu Implementation

### Menu Component Structure
```typescript
// resources/utils/Menu.tsx
interface MenuNavigation {
    title: string;
    permissions: boolean;
    details: NavItem[];
}

interface NavItem {
    title: string;
    href: string;
    active: boolean;
    icon: LucideIcon | null;
    image?: string | null;
    permissions: boolean;
}
```

### Permission Checking Logic
```typescript
// resources/utils/Permission.tsx
export default function hasAnyPermission(permissions: string[], auth?: Auth): boolean
export function hasRole(role: string, auth?: Auth): boolean
export function hasAnyRole(roles: string[], auth?: Auth): boolean
export function isPremiumActive(auth?: Auth): boolean
```

## 🚀 Implementation Guide

### 1. **Adding New Menu Item**
```typescript
// Dalam Menu.tsx
{
    title: 'New Feature',
    href: '/new-feature',
    active: url.startsWith('/new-feature'),
    icon: NewIcon,
    permissions: hasAnyPermission(['new-feature-access'], auth),
}
```

### 2. **Adding New Permission**
```php
// Dalam PermissionSeeder.php
Permission::create(['name' => 'new-feature-access']);
```

### 3. **Role Assignment**
```php
// Assign permission to role
$role = Role::findByName('premium');
$role->givePermissionTo('new-feature-access');
```

## 📱 Responsive Behavior

### Desktop
- Full sidebar dengan semua menu visible sesuai permission
- Grouping berdasarkan kategori functionality
- Theme toggle di footer sidebar

### Mobile
- Collapsible sidebar
- Hamburger menu untuk navigation
- Optimized touch targets

## 🔄 Dynamic Menu Loading

Menu dimuat secara dinamis berdasarkan:
1. **User Authentication Status**
2. **User Role** (guest, premium, admin)
3. **Permission Assignment**
4. **Premium Subscription Status**

### Example Permission Flow
```typescript
// Check if user can access tryouts
if (hasAnyPermission(['tryouts-access', 'guest-tryouts-limited'], auth)) {
    // Show tryout menu with appropriate limitations
    if (hasRole('guest', auth)) {
        // Show limited tryout access
    } else if (hasRole('premium', auth) && isPremiumActive(auth)) {
        // Show full tryout access
    }
}
```

## 🔧 Maintenance Notes

### Regular Tasks
1. **Permission Sync**: Ensure database permissions match application requirements
2. **Role Review**: Regularly review role assignments and permissions
3. **Menu Testing**: Test menu visibility across all user roles
4. **Permission Cleanup**: Remove unused permissions from database

### Development Guidelines
1. Always use permission checker functions
2. Test menu visibility for each role
3. Ensure graceful degradation for limited access
4. Document new permissions in seeder
5. Update this documentation when adding new features

---

*Menu structure dirancang untuk scalability dan maintainability dalam pengembangan aplikasi TOAPP.* 
