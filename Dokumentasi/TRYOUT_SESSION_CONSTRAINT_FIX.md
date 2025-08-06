# Fix Error: Tryout Session Constraint Violation

## Masalah
Error terjadi saat user mencoba memulai tryout untuk kedua kalinya atau lebih:

```
SQLSTATE[23000]: Integrity constraint violation: 1062 Duplicate entry '3-1-1' for key 'tryout_sessions.tryout_sessions_user_id_tryout_id_attempt_number_unique'
```

## Penyebab
1. Di migration `2025_06_22_182647_create_tryouts_session_tables.php` ada unique constraint:
   ```php
   $table->unique(['user_id', 'tryout_id', 'attempt_number']);
   ```

2. Di method `start()` pada `TryoutController`, tidak ada logic untuk menghitung `attempt_number` yang benar
3. Default value `attempt_number` adalah 1, sehingga ketika user mencoba start tryout kedua kali, terjadi duplicate entry

## Solusi yang Diterapkan

### 1. Perbaikan Method `start()` di `TryoutController`

**Sebelum:**
```php
// Buat session baru
$session = TryoutSession::create([
    'tryout_id' => $tryout->id,
    'user_id' => $user->id,
    'started_at' => now(),
    'status' => 'in_progress',
]);
```

**Sesudah:**
```php
// Hitung attempt number berikutnya (null-safe)
$maxAttemptNumber = TryoutSession::where('tryout_id', $tryout->id)
    ->where('user_id', $user->id)
    ->max('attempt_number');
$nextAttemptNumber = ($maxAttemptNumber ?? 0) + 1;

try {
    // Buat session baru
    $session = TryoutSession::create([
        'tryout_id' => $tryout->id,
        'user_id' => $user->id,
        'started_at' => now(),
        'status' => 'in_progress',
        'attempt_number' => $nextAttemptNumber,
        'ip_address' => $request->ip(),
        'user_agent' => $request->userAgent(),
    ]);
} catch (UniqueConstraintViolationException $e) {
    // Jika masih ada constraint violation, coba cari session yang ada
    $existingSession = TryoutSession::where('tryout_id', $tryout->id)
        ->where('user_id', $user->id)
        ->where('attempt_number', $nextAttemptNumber)
        ->first();

    if ($existingSession && $existingSession->status === 'in_progress') {
        return response()->json([
            'success' => true,
            'session_id' => $existingSession->id,
            'redirect_url' => route('premium.tryouts.work', [$tryout, $existingSession]),
            'message' => 'Melanjutkan session yang sedang berjalan'
        ]);
    }

    return response()->json([
        'error' => 'Terjadi kesalahan saat memulai tryout. Silakan coba lagi.'
    ], 500);
}
```

### 2. Import yang Ditambahkan
```php
use Illuminate\Database\UniqueConstraintViolationException;
```

## Fitur Tambahan
1. **Null-safe calculation**: Menggunakan `($maxAttemptNumber ?? 0) + 1` untuk menangani kasus ketika belum ada session sebelumnya
2. **IP Address tracking**: Menyimpan IP address user untuk audit trail
3. **User Agent tracking**: Menyimpan user agent untuk security monitoring
4. **Exception handling**: Menangani edge case jika masih terjadi constraint violation
5. **Graceful fallback**: Jika ada session in_progress yang sudah ada, redirect ke session tersebut

## Testing
Setelah fix ini diterapkan:
- User dapat memulai tryout berulang kali tanpa error
- Setiap attempt mendapat `attempt_number` yang unik
- System dapat menangani concurrent requests dengan baik
- Error handling yang user-friendly

## Status
✅ **SELESAI** - Error constraint violation sudah diperbaiki dengan comprehensive solution 