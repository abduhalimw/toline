# Implementasi Manajemen Subtest

## Overview
Dokumentasi ini menjelaskan implementasi lengkap sistem manajemen subtest dalam aplikasi TOAPP. Sistem ini memungkinkan admin untuk membuat, mengedit, melihat, dan menghapus subtest dalam tryout.

## Fitur yang Diimplementasikan

### 1. CRUD Operations
- ✅ **Create**: Membuat subtest baru dalam tryout
- ✅ **Read**: Melihat daftar subtest dan detail subtest
- ✅ **Update**: Mengedit informasi subtest
- ✅ **Delete**: Menghapus subtest (dengan konfirmasi)

### 2. Halaman Frontend
- ✅ **Index**: Daftar subtest dalam tryout (`/admin/subtests/index.tsx`)
- ✅ **Create**: Form pembuatan subtest (`/admin/subtests/create.tsx`)
- ✅ **Show**: Detail subtest dengan daftar soal (`/admin/subtests/show.tsx`)
- ✅ **Edit**: Form edit subtest (`/admin/subtests/edit.tsx`)
- ✅ **Questions Preview**: Preview soal dalam subtest (`/admin/subtests/questions-preview.tsx`)

### 3. Backend Controller
- ✅ **SubtestController**: Semua method CRUD lengkap
- ✅ **Middleware**: Permission-based access control
- ✅ **Validation**: Validasi data input
- ✅ **Error Handling**: Penanganan error yang komprehensif

## Struktur File

### Backend Files
```
app/Http/Controllers/Admin/SubtestController.php
app/Models/Subtest.php
routes/web.php (subtest routes)
```

### Frontend Files
```
resources/js/pages/admin/subtests/
├── index.tsx           # Daftar subtest
├── create.tsx          # Form pembuatan subtest
├── show.tsx            # Detail subtest
├── edit.tsx            # Form edit subtest
└── questions-preview.tsx # Preview soal
```

## Routing System

### Nested Routes (Recommended)
```php
// Nested under tryouts
Route::get('tryouts/{tryout}/subtests', [SubtestController::class, 'index']);
Route::get('tryouts/{tryout}/subtests/create', [SubtestController::class, 'create']);
Route::post('tryouts/{tryout}/subtests', [SubtestController::class, 'store']);
Route::get('tryouts/{tryout}/subtests/{subtest}', [SubtestController::class, 'show']);
Route::get('tryouts/{tryout}/subtests/{subtest}/edit', [SubtestController::class, 'edit']);
Route::put('tryouts/{tryout}/subtests/{subtest}', [SubtestController::class, 'update']);
Route::delete('tryouts/{tryout}/subtests/{subtest}', [SubtestController::class, 'destroy']);
```

### Standalone Routes (Flexibility)
```php
// Standalone routes
Route::get('subtests/{subtest}', [SubtestController::class, 'show']);
Route::get('subtests/{subtest}/edit', [SubtestController::class, 'edit']);
Route::put('subtests/{subtest}', [SubtestController::class, 'update']);
Route::delete('subtests/{subtest}', [SubtestController::class, 'destroy']);
```

## Database Schema

### Subtests Table
```sql
CREATE TABLE subtests (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    tryout_id BIGINT UNSIGNED NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT NULL,
    instructions TEXT NULL,
    duration_minutes INT NOT NULL,
    order_number INT NOT NULL,
    passing_score INT NOT NULL DEFAULT 70,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    
    FOREIGN KEY (tryout_id) REFERENCES tryouts(id) ON DELETE CASCADE,
    INDEX idx_tryout_order (tryout_id, order_number)
);
```

## Controller Methods

### SubtestController Methods

#### 1. index(Tryout $tryout)
- **Purpose**: Menampilkan daftar subtest dalam tryout
- **Response**: Inertia render dengan data subtest dan statistik
- **Features**: 
  - Eager loading questions count
  - Ordering by order_number
  - Permission checking

#### 2. create(Request $request, Tryout $tryout = null)
- **Purpose**: Menampilkan form pembuatan subtest
- **Features**:
  - Support route parameter dan query parameter
  - Auto-generate next order number
  - Validation error handling

#### 3. store(Request $request)
- **Purpose**: Menyimpan subtest baru
- **Validation Rules**:
  - `tryout_id`: required, exists in tryouts table
  - `name`: required, string, max 255 chars
  - `description`: nullable, string
  - `instructions`: nullable, string
  - `duration_minutes`: required, integer, min 1
  - `passing_score`: required, integer, 0-100
  - `order_number`: required, integer, min 1
- **Features**:
  - Database transaction
  - JSON response untuk AJAX
  - Logging untuk debugging

#### 4. show(Subtest $subtest)
- **Purpose**: Menampilkan detail subtest
- **Features**:
  - Eager loading tryout dan questions
  - Questions statistics calculation
  - Permission-based action buttons

#### 5. edit(Tryout $tryout = null, Subtest $subtest = null)
- **Purpose**: Menampilkan form edit subtest
- **Features**:
  - Support nested dan standalone routes
  - Auto-load relationships
  - Pre-filled form data

#### 6. update(Request $request, Subtest $subtest)
- **Purpose**: Update subtest data
- **Features**:
  - Same validation as store
  - Support AJAX dan form submission
  - Logging untuk audit trail

#### 7. destroy(Subtest $subtest)
- **Purpose**: Menghapus subtest
- **Features**:
  - Cascade delete questions
  - JSON response
  - Error handling

#### 8. showQuestions(Subtest $subtest)
- **Purpose**: Preview soal dalam subtest
- **Features**:
  - Eager loading questions dengan options
  - Statistics calculation
  - Formatted question data

## Frontend Components

### 1. Index Page (`index.tsx`)
**Features**:
- Daftar subtest dalam card layout
- Quick stats (questions count, duration, passing score)
- Action buttons (View, Edit, Manage Questions)
- Empty state handling
- Responsive design

### 2. Create Page (`create.tsx`)
**Features**:
- Form dengan validation
- SweetAlert2 notifications
- Auto-redirect after success
- Error handling
- Loading states

### 3. Show Page (`show.tsx`)
**Features**:
- Comprehensive subtest information
- Statistics dashboard
- Questions list dengan custom layout
- Action buttons (Edit, Delete, Create Question)
- Sidebar dengan quick actions
- Meta information
- Responsive 3-column layout

### 4. Edit Page (`edit.tsx`)
**Features**:
- Pre-filled form dengan current data
- Same validation as create
- Delete functionality
- Sidebar dengan info dan panduan
- Meta information display
- Responsive layout

## UI/UX Features

### 1. Design System
- **Consistent**: Menggunakan shadcn/ui components
- **Responsive**: Mobile-first approach
- **Accessible**: ARIA labels dan keyboard navigation
- **Dark Mode**: Full dark mode support

### 2. Notifications
- **SweetAlert2**: Modern notifications
- **Loading States**: Visual feedback
- **Error Handling**: User-friendly error messages
- **Success Messages**: Confirmation feedback

### 3. Navigation
- **Breadcrumbs**: Clear navigation path
- **Back Buttons**: Consistent navigation
- **Quick Actions**: Sidebar shortcuts

### 4. Data Display
- **Cards**: Information cards
- **Badges**: Status indicators
- **Statistics**: Visual metrics
- **Empty States**: Helpful empty states

## Validation Rules

### Client-Side Validation
```typescript
const validation = {
    name: {
        required: true,
        maxLength: 255
    },
    duration_minutes: {
        required: true,
        min: 1,
        max: 480, // 8 hours max
        type: 'number'
    },
    passing_score: {
        required: true,
        min: 0,
        max: 100,
        type: 'number'
    },
    order_number: {
        required: true,
        min: 1,
        type: 'number'
    }
};
```

### Server-Side Validation
```php
$rules = [
    'tryout_id' => 'required|exists:tryouts,id',
    'name' => 'required|string|max:255',
    'description' => 'nullable|string',
    'instructions' => 'nullable|string',
    'duration_minutes' => 'required|integer|min:1',
    'passing_score' => 'required|integer|min:0|max:100',
    'order_number' => 'required|integer|min:1',
];
```

## Permission System

### Required Permissions
- `tryouts-access`: View subtests
- `tryouts-create`: Create subtests
- `tryouts-update`: Edit subtests
- `tryouts-delete`: Delete subtests
- `questions-create`: Create questions in subtest

### Middleware Implementation
```php
public static function middleware()
{
    return [
        new Middleware('permission:tryouts-access', only: ['index', 'show']),
        new Middleware('permission:tryouts-create', only: ['create', 'store']),
        new Middleware('permission:tryouts-update', only: ['edit', 'update']),
        new Middleware('permission:tryouts-delete', only: ['destroy']),
    ];
}
```

## CSRF Token Configuration

### Problem Fixed
- **Error**: "CSRF token not found: https://laravel.com/docs/csrf#csrf-x-csrf-token"
- **Root Cause**: Missing CSRF meta tag in app.blade.php template
- **Solution**: Added CSRF meta tag and configured axios properly

### Implementation Details

#### 1. Added CSRF Meta Tag
```blade
{{-- resources/views/app.blade.php --}}
<meta name="csrf-token" content="{{ csrf_token() }}">
```

#### 2. Bootstrap.ts Configuration
```typescript
// resources/js/bootstrap.ts
import axios from 'axios';

// Set default axios configuration for Laravel
axios.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest';

// Get CSRF token from meta tag
const token = document.head.querySelector('meta[name="csrf-token"]');

if (token) {
    axios.defaults.headers.common['X-CSRF-TOKEN'] = token.getAttribute('content');
} else {
    console.error('CSRF token not found: https://laravel.com/docs/csrf#csrf-x-csrf-token');
}

// Set base URL if needed
axios.defaults.baseURL = window.location.origin;

export default axios;
```

#### 3. Updated Delete Functions
Replaced manual fetch API calls with configured axios:

**Before (Problematic)**:
```typescript
fetch(route('admin.subtests.destroy', subtest.id), {
    method: 'DELETE',
    headers: {
        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
        'Accept': 'application/json',
        'Content-Type': 'application/json',
    },
})
```

**After (Fixed)**:
```typescript
import axios from 'axios';

axios.delete(route('admin.subtests.destroy', subtest.id))
    .then(response => {
        // Handle success
    })
    .catch(error => {
        // Handle error
        const message = error.response?.data?.message || error.message;
    });
```

### Benefits
- ✅ **Automatic CSRF Protection**: All axios requests include CSRF token
- ✅ **Centralized Configuration**: One place to configure HTTP settings
- ✅ **Better Error Handling**: Improved error message extraction
- ✅ **Consistency**: All AJAX requests use the same configuration

## Testing & Build

### Build Assets
```bash
npm run build
```

### Test Routes
```bash
php artisan route:list | Select-String "subtest"
```

### Clear Cache
```bash
php artisan optimize:clear
```

### Verify CSRF Token
```bash
# Check if meta tag exists in rendered HTML
curl -s http://localhost:8000 | grep csrf-token
```

## Conclusion

Implementasi manajemen subtest telah selesai dengan fitur lengkap:
- ✅ CRUD operations lengkap
- ✅ Modern UI dengan shadcn/ui
- ✅ Responsive design
- ✅ Permission-based access control
- ✅ Comprehensive validation
- ✅ Error handling yang baik
- ✅ SweetAlert2 notifications
- ✅ Dokumentasi lengkap

Sistem ini siap untuk production dengan performa yang optimal dan user experience yang baik.
