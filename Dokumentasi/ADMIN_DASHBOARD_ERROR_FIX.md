# Dashboard Error Fix - Column 'published_at' Not Found (All Dashboards)

## Error yang Terjadi
```
SQLSTATE[42S22]: Column not found: 1054 Unknown column 'published_at' in 'where clause' 
(Connection: mysql, SQL: select count(*) as aggregate from `news_events` where `status` = published and `published_at` between 2025-06-16 00:00:00 and 2025-06-22 23:59:59 and `news_events`.`deleted_at` is null)
```

## Root Cause
Query di semua dashboard controller menggunakan kolom `published_at` yang tidak ada di database. Berdasarkan migration `2025_06_21_064000_create_news_events_table.php`, kolom yang benar adalah `publish_date`. Error terjadi di:
1. `app/Http/Controllers/Admin/DashboardController.php` line 46
2. `app/Http/Controllers/Premium/DashboardController.php` line 88  
3. `app/Http/Controllers/Guest/DashboardController.php` line 53-61

## Perbaikan yang Dilakukan

### 1. Perbaikan Query di Admin Controller
**File**: `app/Http/Controllers/Admin/DashboardController.php`

**Sebelum**:
```php
'news_published_this_week' => NewsEvent::where('status', 'published')
    ->whereBetween('published_at', [
        now()->startOfWeek(),
        now()->endOfWeek()
    ])->count()
```

**Sesudah**:
```php
'news_published_this_week' => NewsEvent::where('status', 'active')
    ->whereBetween('publish_date', [
        now()->startOfWeek(),
        now()->endOfWeek()
    ])->count()
```

### 2. Perbaikan Query di Premium Controller
**File**: `app/Http/Controllers/Premium/DashboardController.php`

**Sebelum**:
```php
$latestNews = NewsEvent::where('status', 'published')
    ->where('type', 'news')
    ->latest()
    ->take(3)
    ->get(['id', 'title', 'excerpt', 'published_at'])
    ->map(function ($news) {
        return [
            'id' => $news->id,
            'title' => $news->title,
            'excerpt' => $news->excerpt,
            'date' => $news->published_at->format('d M Y')
        ];
    });
```

**Sesudah**:
```php
$latestNews = NewsEvent::where('status', 'active')
    ->where('type', 'news')
    ->latest('publish_date')
    ->take(3)
    ->get(['id', 'title', 'excerpt', 'publish_date'])
    ->map(function ($news) {
        return [
            'id' => $news->id,
            'title' => $news->title,
            'excerpt' => $news->excerpt,
            'date' => $news->publish_date->format('d M Y')
        ];
    });
```

### 3. Perbaikan Query di Guest Controller
**File**: `app/Http/Controllers/Guest/DashboardController.php`

**Sebelum**:
```php
'latest_news' => NewsEvent::where('status', 'published')
    ->where('type', 'news')
    ->latest()
    ->take(3)
    ->get(['id', 'title', 'excerpt', 'published_at'])
    ->map(function ($news) {
        return [
            'id' => $news->id,
            'title' => $news->title,
            'excerpt' => $news->excerpt,
            'date' => $news->published_at->format('d M Y')
        ];
    }),
```

**Sesudah**:
```php
'latest_news' => NewsEvent::where('status', 'active')
    ->where('type', 'news')
    ->latest('publish_date')
    ->take(3)
    ->get(['id', 'title', 'excerpt', 'publish_date'])
    ->map(function ($news) {
        return [
            'id' => $news->id,
            'title' => $news->title,
            'excerpt' => $news->excerpt,
            'date' => $news->publish_date->format('d M Y')
        ];
    }),
```

### 4. Perubahan yang Dilakukan
- ✅ Mengganti `published_at` menjadi `publish_date` (sesuai dengan struktur database)
- ✅ Mengganti status `published` menjadi `active` (sesuai dengan enum di migration)
- ✅ Menambahkan explicit ordering `latest('publish_date')` untuk konsistensi

### 5. Verifikasi Database
Struktur tabel `news_events` berdasarkan migration:
```sql
$table->timestamp('publish_date');
$table->enum('status', ['draft', 'active', 'inactive', 'archived'])->default('draft');
```

### 6. Testing
**Admin Dashboard:**
- ✅ NewsEvent count: 8 records
- ✅ Admin users count: 2 users  
- ✅ News published this week: 4 records
- ✅ Dashboard admin dapat diakses tanpa error

**Premium Dashboard:**
- ✅ Latest news count: 2 records
- ✅ Sample news dapat diambil dengan benar
- ✅ Publish date formatting berfungsi
- ✅ Dashboard premium dapat diakses tanpa error

**Guest Dashboard:**
- ✅ Latest news count: 2 records
- ✅ Sample news: "Daftar PTN Favorit 2025 dan Passing Grade Terbaru"
- ✅ Publish date: "20 Jun 2025" (format berhasil)
- ✅ Published tryouts count: 5 records
- ✅ PTN count: 16 records
- ✅ Dashboard guest dapat diakses tanpa error

## Status
**✅ RESOLVED** - Semua dashboard (Admin, Premium, Guest) sekarang dapat diakses tanpa error dan menampilkan statistik dengan benar.

## Related Files
- `app/Http/Controllers/Admin/DashboardController.php` - Fixed admin dashboard query
- `app/Http/Controllers/Premium/DashboardController.php` - Fixed premium dashboard query
- `app/Http/Controllers/Guest/DashboardController.php` - Fixed guest dashboard query
- `database/migrations/2025_06_21_064000_create_news_events_table.php` - Database schema reference
- `app/Models/NewsEvent.php` - Model definition
- `database/seeders/NewsEventSeeder.php` - Sample data 
