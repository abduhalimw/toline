# TOAPP Permission Cache Implementation

## Overview
Sistem caching permission telah diimplementasikan untuk meningkatkan performance aplikasi dengan mengurangi query database yang berulang untuk permission checking.

## Komponen Utama

### 1. PermissionCacheService (`app/Services/PermissionCacheService.php`)
Service utama yang mengelola semua operasi caching permission:

**Cache Keys:**
- `user_permissions_{user_id}` - Cache permission spesifik user
- `user_admin_status_{user_id}` - Cache status admin user
- `admin_all_permissions` - Cache semua permission admin
- `role_permissions_{role_name}` - Cache permission per role

**Cache TTL:**
- User permissions: 1 jam (3600 detik)
- Admin permissions: 2 jam (7200 detik)
- Role permissions: 2 jam (7200 detik)

**Methods:**
- `getUserPermissions(User $user)` - Get cached user permissions
- `isUserAdmin(User $user)` - Get cached admin status
- `getAdminPermissions()` - Get cached admin permissions
- `clearUserPermissionsCache(int $userId)` - Clear user cache
- `clearAdminPermissionsCache()` - Clear admin cache
- `clearAllPermissionCaches()` - Clear semua cache
- `warmUpUserCache(User $user)` - Pre-load cache untuk user

### 2. HandleInertiaRequests Middleware
Telah diupdate untuk menggunakan `PermissionCacheService`:
- Cache permission di shared data Inertia
- Otomatis merge admin permissions jika user adalah admin
- Backward compatibility dengan method deprecation

### 3. User Model
Otomatis cache clearing saat perubahan:
- `updated()` event - Clear cache saat user diupdate
- `deleted()` event - Clear cache saat user dihapus
- Override `assignRole()`, `removeRole()`, `syncRoles()` - Clear cache saat role berubah

### 4. AuthenticatedSessionController
Cache management saat login/logout:
- **Login**: Clear old cache → Update login stats → Warm up new cache
- **Logout**: Clear user cache before logout

### 5. Artisan Command
`php artisan permission:cache-clear`

**Options:**
- `--user=123` - Clear cache untuk user ID tertentu
- `--all` - Clear semua permission cache
- Default (tanpa option) - Clear admin permission cache

## Cara Kerja

### 1. Login Process
```
1. User login
2. Clear old cache (jika ada)
3. Update last_login_at & login_count
4. Warm up permission cache
5. Redirect ke dashboard dengan cached permissions
```

### 2. Permission Check
```
1. Middleware share() dipanggil
2. PermissionCacheService::warmUpUserCache() dijalankan
3. Jika cache ada: return cached data
4. Jika cache tidak ada: query database → cache result → return
5. Frontend mendapat permissions dalam format { 'permission-name': true }
```

### 3. Cache Invalidation
Cache otomatis dibersihkan saat:
- User logout
- User data diupdate
- User role berubah
- User dihapus
- Manual clear via artisan command

## Performance Benefits

### Before (Without Cache)
- Setiap request: 2-3 queries ke database
- Query `user_has_permissions`, `role_has_permissions`, `model_has_roles`
- Total ~5-10ms per request untuk permission loading

### After (With Cache)
- First request: Query database + cache result (~5-10ms)
- Subsequent requests: Cache hit (~0.1-0.5ms)
- Performance improvement: **90-95%** untuk permission loading

## Usage Examples

### Manual Cache Management
```php
use App\Services\PermissionCacheService;

// Clear cache untuk user tertentu
PermissionCacheService::clearUserPermissionsCache($userId);

// Clear admin permission cache
PermissionCacheService::clearAdminPermissionsCache();

// Warm up cache untuk user
$cacheData = PermissionCacheService::warmUpUserCache($user);

// Clear semua cache
PermissionCacheService::clearAllPermissionCaches();
```

### Artisan Commands
```bash
# Clear admin cache
php artisan permission:cache-clear

# Clear cache untuk user ID 123
php artisan permission:cache-clear --user=123

# Clear semua permission cache
php artisan permission:cache-clear --all
```

## Monitoring & Debugging

### Cache Status Check
```php
use Illuminate\Support\Facades\Cache;

// Check apakah user cache ada
$hasCache = Cache::has("user_permissions_{$userId}");

// Get cache tanpa fallback
$permissions = Cache::get("user_permissions_{$userId}");

// Get cache dengan TTL info (Laravel 9+)
$cacheData = Cache::store('default')->getStore()->get("user_permissions_{$userId}");
```

### Performance Monitoring
Monitor waktu response dan query count di Laravel Debug Bar atau APM tools untuk melihat improvement performance.

## Best Practices

1. **Jangan over-cache** - Hanya cache data yang sering diakses
2. **Cache invalidation strategy** - Selalu clear cache saat data berubah
3. **Monitor memory usage** - Cache menggunakan memory, monitor penggunaan
4. **Graceful degradation** - Jika cache fail, fallback ke database query
5. **Cache warming** - Pre-load cache untuk user yang baru login

## Configuration

Cache configuration ada di `config/cache.php`. Untuk production, gunakan Redis atau Memcached untuk performa terbaik:

```php
// config/cache.php
'default' => env('CACHE_STORE', 'redis'),
```

## Troubleshooting

### Cache Tidak Update Setelah Role Change
```bash
# Manual clear cache
php artisan permission:cache-clear --user={user_id}

# Atau clear semua
php artisan permission:cache-clear --all
```

### Permission Check Lambat
1. Check cache store configuration
2. Monitor cache hit/miss ratio
3. Verify TTL settings tidak terlalu pendek

### Memory Issues
1. Monitor cache size dengan `php artisan cache:table` (jika pakai database cache)
2. Adjust TTL sesuai usage pattern
3. Consider cache size limits

## Future Improvements

1. **Cache Tags** - Group related caches untuk bulk invalidation
2. **Cache Analytics** - Track hit/miss ratio dan performance metrics
3. **Distributed Cache** - Multi-server cache synchronization
4. **Cache Preloading** - Background job untuk warm up popular caches
5. **Smart TTL** - Dynamic TTL based on usage patterns 
