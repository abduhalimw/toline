# Tryout Multi-Role Implementation - TOAPP

## Overview
Implementasi sistem tryout yang terpisah untuk setiap role (Guest, Premium, dan Admin) dengan fitur dan akses yang berbeda sesuai dengan wireframe dan dokumentasi TOAPP.

## File Structure

### Backend Controllers
```
app/Http/Controllers/
├── Guest/
│   └── TryoutController.php (Guest tryout dengan akses terbatas)
├── Premium/
│   └── TryoutController.php (Premium tryout dengan akses penuh)
└── Admin/
    └── TryoutController.php (Admin management sudah ada)
```

### Frontend Pages
```
resources/js/pages/
├── guest/
│   └── tryouts/
│       ├── index.tsx (Daftar tryout guest - 1 gratis)
│       ├── show.tsx (Detail tryout dengan popup konfirmasi)
│       ├── work.tsx (Halaman pengerjaan guest)
│       └── result.tsx (Hasil terbatas)
├── premium/
│   └── tryouts/
│       ├── index.tsx (Semua tryout dengan statistik)
│       ├── show.tsx (Detail lengkap dengan history)
│       ├── work.tsx (Pengerjaan dengan fitur penuh)
│       ├── result.tsx (Hasil lengkap dengan analisis)
│       └── review.tsx (Review soal dan pembahasan)
└── admin/
    └── tryouts/ (Management tryout - sudah ada)
```

## Role-Based Features

### 🎯 Guest Features
**Akses Terbatas:**
- ✅ 1 tryout gratis (tryout pertama yang tersedia)
- ✅ Hasil nilai basic (benar/salah/kosong)
- ❌ Tidak ada pembahasan detail
- ❌ Tidak dapat mengulang
- ❌ Tidak ada analisis performa
- ❌ Tidak ada ranking/perbandingan

**Controller Methods:**
- `index()` - Daftar tryout dengan lock untuk yang ke-2 dst
- `show()` - Detail tryout dengan batasan akses
- `start()` - Validasi hanya tryout pertama
- `work()` - Pengerjaan dengan fitur terbatas
- `result()` - Hasil basic dengan CTA upgrade

### 👑 Premium Features
**Akses Penuh:**
- ✅ Unlimited tryout access
- ✅ Multiple attempts (sesuai setting tryout)
- ✅ Pembahasan lengkap setiap soal
- ✅ Analisis performa detail per subtest
- ✅ Ranking dan percentile
- ✅ Review soal setelah selesai
- ✅ Download report
- ✅ Session history

**Controller Methods:**
- `index()` - Semua tryout dengan statistik user
- `show()` - Detail lengkap dengan history attempts
- `start()` - Validasi attempts dan session management
- `work()` - Pengerjaan dengan shuffle, marking, navigation
- `result()` - Hasil lengkap dengan analisis dan ranking
- `review()` - Review soal dengan pembahasan

### 🔧 Admin Features
**Management Penuh:**
- ✅ CRUD tryout (sudah ada)
- ✅ Publish/unpublish
- ✅ Monitoring peserta
- ✅ Analisis jawaban
- ✅ Export data

## Routes Structure

### Guest Routes
```php
Route::middleware(['auth'])->prefix('guest')->name('guest.')->group(function () {
    Route::get('/tryouts', [GuestTryoutController::class, 'index']);
    Route::get('/tryouts/{tryout}', [GuestTryoutController::class, 'show']);
    Route::post('/tryouts/{tryout}/start', [GuestTryoutController::class, 'start']);
    Route::get('/tryouts/{tryout}/work/{session}', [GuestTryoutController::class, 'work']);
    Route::get('/tryouts/{tryout}/result/{session}', [GuestTryoutController::class, 'result']);
});
```

### Premium Routes
```php
Route::middleware(['auth', 'role:premium|admin'])->prefix('premium')->name('premium.')->group(function () {
    Route::get('/tryouts', [PremiumTryoutController::class, 'index']);
    Route::get('/tryouts/{tryout}', [PremiumTryoutController::class, 'show']);
    Route::post('/tryouts/{tryout}/start', [PremiumTryoutController::class, 'start']);
    Route::get('/tryouts/{tryout}/work/{session}', [PremiumTryoutController::class, 'work']);
    Route::get('/tryouts/{tryout}/result/{session}', [PremiumTryoutController::class, 'result']);
    Route::get('/tryouts/{tryout}/review/{session}', [PremiumTryoutController::class, 'review']);
});
```

### Admin Routes
```php
// Sudah ada di admin routes
Route::resource('tryouts', AdminTryoutController::class);
```

## Menu Navigation Updates

### Dynamic Menu Based on Role
```typescript
// Menu.tsx - Updated logic
{
    title: 'Tryout',
    href: isAdmin ? '/admin/tryouts' : isPremium ? '/premium/tryouts' : '/guest/tryouts',
    active: url.startsWith('/tryouts') || url.startsWith('/admin/tryouts') || 
            url.startsWith('/premium/tryouts') || url.startsWith('/guest/tryouts'),
    icon: Trophy,
    permissions: auth?.user ? true : false,
}
```

### Permission Logic
```typescript
const isAdmin = auth?.user?.roles?.some((role: any) => role.name === 'admin');
const isPremium = auth?.user?.roles?.some((role: any) => role.name === 'premium');
const isGuest = auth?.user && !isAdmin && !isPremium;
```

## UI/UX Differences

### Guest UI
- 🔒 Lock icons untuk tryout yang tidak bisa diakses
- ⚠️ Warning badges "GRATIS" untuk tryout tersedia
- 📢 Upgrade CTA di setiap halaman
- 🚫 Disabled features dengan tooltip upgrade

### Premium UI
- 👑 Crown icons dan "Premium Member" badges
- 📊 User statistics dashboard
- 📈 Performance charts dan analytics
- 🔄 Multiple attempts tracking
- ⭐ Premium features highlights

### Admin UI
- 🛠️ Management tools dan controls
- 📋 Monitoring dan reporting features
- ⚙️ Configuration options
- 📊 System analytics

## Security & Validation

### Guest Limitations
```php
// Hanya tryout pertama yang bisa diakses
$isFirstTryout = $availableTryouts->first()?->id === $tryout->id;

// Cek sudah pernah mengerjakan
$hasAttempted = TryoutSession::where('tryout_id', $tryout->id)
    ->where('user_id', Auth::id())
    ->exists();
```

### Premium Validation
```php
// Cek maksimal attempts
if ($tryout->max_attempts > 0 && $existingSessions >= $tryout->max_attempts) {
    return response()->json(['error' => 'Batas maksimal tercapai'], 403);
}
```

### Admin Access Control
```php
// Middleware role:admin pada routes
Route::middleware(['auth', 'role:admin'])
```

## Database Considerations

### Existing Models Used
- `Tryout` - Main tryout data
- `TryoutSession` - User sessions
- `TryoutResult` - Individual question results
- `Subtest` - Tryout subtests
- `Question` - Questions and options

### No New Tables Required
Implementasi menggunakan existing schema dengan logic berbeda di controller level.

## Frontend Components

### Shared Components
- `Card`, `Badge`, `Button` dari shadcn/ui
- `AlertDialog` untuk konfirmasi
- Icons dari lucide-react

### Role-Specific Features
```typescript
// Guest limitations display
{guest_limitations && (
    <div className="bg-yellow-50 p-4 rounded-lg">
        <h4>Mode Guest - Fitur Terbatas</h4>
        <ul>
            {guest_limitations.restrictions.map(restriction => (
                <li key={restriction}>• {restriction}</li>
            ))}
        </ul>
    </div>
)}

// Premium features display
{premium_features && (
    <div className="bg-purple-50 p-4 rounded-lg">
        <h4>Fitur Premium</h4>
        <ul>
            {message.features.map(feature => (
                <li key={feature}>✅ {feature}</li>
            ))}
        </ul>
    </div>
)}
```

## Testing Scenarios

### Guest Testing
1. ✅ Dapat melihat daftar tryout dengan lock
2. ✅ Dapat mengakses tryout pertama
3. ✅ Tidak dapat mengakses tryout kedua dst
4. ✅ Tidak dapat mengulang setelah selesai
5. ✅ Melihat hasil basic tanpa pembahasan

### Premium Testing
1. ✅ Dapat mengakses semua tryout
2. ✅ Dapat mengulang sesuai max_attempts
3. ✅ Melihat history attempts
4. ✅ Mendapat analisis lengkap
5. ✅ Dapat review soal dengan pembahasan

### Admin Testing
1. ✅ Dapat manage semua tryout
2. ✅ Dapat melihat data peserta
3. ✅ Dapat publish/unpublish
4. ✅ Dapat export data

## Performance Optimizations

### Eager Loading
```php
// Guest: Minimal loading
$tryouts = Tryout::with(['subtests'])->get();

// Premium: Comprehensive loading
$tryouts = Tryout::with(['subtests', 'sessions' => function ($query) use ($user) {
    $query->where('user_id', $user->id);
}])->get();
```

### Caching Considerations
- Cache tryout lists per role
- Cache user statistics
- Cache permission checks

## Maintenance Benefits

### Separated Concerns
- Each role has dedicated controller
- Clear separation of business logic
- Easy to modify role-specific features

### Scalability
- Easy to add new roles
- Independent feature development
- Clear upgrade paths

## Error Handling

### Role-Based Error Messages
```php
// Guest trying to access locked tryout
return response()->json([
    'error' => 'Tryout ini memerlukan akun Premium'
], 403);

// Premium hitting attempt limit
return response()->json([
    'error' => 'Anda telah mencapai batas maksimal percobaan'
], 403);
```

## Future Enhancements

### Potential Additions
1. **Real-time Progress Tracking**
2. **Advanced Analytics for Premium**
3. **Group/Class Management**
4. **Custom Tryout Creation for Premium**
5. **Offline Mode Support**

## Conclusion

Implementasi tryout multi-role ini memberikan:
- ✅ **Clear separation** antara role
- ✅ **Maintainable code** dengan controller terpisah
- ✅ **Scalable architecture** untuk penambahan fitur
- ✅ **User experience** yang sesuai dengan role
- ✅ **Security** dengan validasi yang tepat

Sistem ini siap untuk production dan mudah untuk di-maintain serta dikembangkan lebih lanjut. 
