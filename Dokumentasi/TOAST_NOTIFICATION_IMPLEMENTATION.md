# Toast Notification System Implementation - TOAPP

## Deskripsi
Implementasi sistem notifikasi toast menggunakan library Sonner yang terintegrasi dengan Laravel flash messages dan Inertia.js untuk memberikan feedback real-time kepada user pada setiap operasi CRUD.

## Library yang Digunakan
- **Sonner**: Modern toast notification library yang compatible dengan React 19
- **React Context**: Untuk state management toast secara global
- **Inertia.js Integration**: Automatic handling flash messages dari Laravel

## Struktur Implementasi

### 1. Toast Context Provider
**File**: `resources/js/contexts/ToastContext.tsx`

```typescript
interface ToastContextType {
    success: (message: string, description?: string) => void;
    error: (message: string, description?: string) => void;
    warning: (message: string, description?: string) => void;
    info: (message: string, description?: string) => void;
    loading: (message: string) => string | number;
    dismiss: (toastId?: string | number) => void;
}
```

**Features**:
- 4 jenis toast: success, error, warning, info
- Loading toast dengan return ID untuk dismissal
- Custom duration per jenis toast
- Positioning: top-right dengan rich colors
- Close button dan expand animation

### 2. Flash Messages Hook
**File**: `resources/js/hooks/use-flash-messages.tsx`

#### useFlashMessages()
Auto-converts Laravel flash messages ke toast notifications:
```typescript
// Laravel Controller
return redirect()->with('success', 'User berhasil dibuat!');

// Automatically becomes toast
toast.success('Berhasil!', 'User berhasil dibuat!');
```

**Supported Flash Types**:
- `flash.success` → Success toast (4s duration)
- `flash.error` → Error toast (6s duration)  
- `flash.warning` → Warning toast (5s duration)
- `flash.info` → Info toast (4s duration)

#### useCrudMessages()
Pre-built messages untuk operasi CRUD:

```typescript
const crudMessages = useCrudMessages();

// Loading states
const toastId = crudMessages.showLoadingCreate();
crudMessages.showLoadingUpdate();
crudMessages.showLoadingDelete();
crudMessages.showLoadingBulkAction('mengaktifkan user');

// Success states  
crudMessages.showSuccessCreate('User');
crudMessages.showSuccessUpdate('User');
crudMessages.showSuccessDelete('User');
crudMessages.showSuccessBulkAction('Aktivasi', 5);

// Error states
crudMessages.showErrorCreate('Validation failed');
crudMessages.showErrorUpdate();
crudMessages.showErrorDelete();
```

### 3. App Integration
**File**: `resources/js/app.tsx`

Toast provider di-wrap di root level:
```typescript
root.render(
    <ToastProvider>
        <App {...props} />
    </ToastProvider>
);
```

### 4. CSS Styling
**File**: `resources/css/app.css`

```css
/* Toast custom styling */
.toast-custom {
    font-family: inherit !important;
}

/* Sonner toast positioning adjustments */
[data-sonner-toaster] {
    z-index: 9999 !important;
}

[data-sonner-toast] {
    margin-top: 0.5rem !important;
}
```

## Usage Examples

### 1. Basic Usage di Komponen
```typescript
import { useFlashMessages, useCrudMessages } from '@/hooks/use-flash-messages';

export default function MyComponent() {
    // Auto-handle Laravel flash messages
    useFlashMessages();
    
    // CRUD operations
    const crudMessages = useCrudMessages();
    
    const handleCreate = () => {
        const loadingToast = crudMessages.showLoadingCreate();
        
        post('/api/create', data, {
            onSuccess: () => {
                crudMessages.toast.dismiss(loadingToast);
                // Flash message akan auto-muncul dari useFlashMessages()
            },
            onError: () => {
                crudMessages.toast.dismiss(loadingToast);
            }
        });
    };
}
```

### 2. Laravel Controller Integration
```php
// UserController.php
public function store(Request $request)
{
    try {
        $user = User::create($request->validated());
        
        return redirect()->route('admin.users.index')
                       ->with('success', 'User berhasil dibuat!');
    } catch (\Exception $e) {
        return back()
            ->withErrors(['error' => 'Gagal membuat user: ' . $e->getMessage()])
            ->withInput();
    }
}
```

### 3. Bulk Actions Implementation
```typescript
const bulkActions = [
    {
        key: 'activate',
        label: 'Aktifkan',
        action: (selectedRows: User[]) => {
            const confirmed = window.confirm(`Aktifkan ${selectedRows.length} user?`);
            if (confirmed) {
                const loadingToast = crudMessages.showLoadingBulkAction('mengaktifkan user');
                
                router.post('/admin/users/bulk-action', {
                    action: 'activate',
                    user_ids: selectedRows.map(user => user.id),
                }, {
                    onFinish: () => {
                        crudMessages.toast.dismiss(loadingToast);
                        setSelectedUsers([]);
                    }
                });
            }
        },
    }
];
```

### 4. Error Handling
```typescript
// Validation errors auto-handled
if (errors && Object.keys(errors).length > 0) {
    const errorMessages = Object.values(errors);
    toast.error('Validasi Gagal', errorMessages[0]);
    
    // Show additional errors
    if (errorMessages.length > 1) {
        setTimeout(() => {
            toast.warning('Error Tambahan', `Dan ${errorMessages.length - 1} error lainnya`);
        }, 500);
    }
}
```

## Toast Configuration

### Duration Settings
- **Success**: 4000ms (4 detik)
- **Error**: 6000ms (6 detik) - lebih lama untuk error
- **Warning**: 5000ms (5 detik)
- **Info**: 4000ms (4 detik)
- **Loading**: Tidak auto-dismiss (manual dismiss required)

### Visual Settings
- **Position**: `top-right`
- **Rich Colors**: Enabled (warna semantic)
- **Close Button**: Enabled
- **Expand**: Disabled (compact mode)
- **Border Radius**: 8px
- **Z-Index**: 9999 (above all elements)

## Implementation di Halaman Existing

### 1. Users Management
✅ **Create User** (`resources/js/pages/admin/users/create.tsx`):
- Loading toast saat submit
- Auto flash message handling
- Validation error display

✅ **Edit User** (`resources/js/pages/admin/users/edit.tsx`):
- Loading toast saat update
- Auto flash message handling

✅ **Users Index** (`resources/js/pages/admin/users/index.tsx`):
- Bulk actions dengan loading states
- Delete confirmation dengan loading
- Auto flash message dari controller

### 2. Future Pages
Tinggal tambahkan di halaman lain:
```typescript
// Di component manapun
useFlashMessages(); // Auto-handle flash dari Laravel
const crudMessages = useCrudMessages(); // Pre-built CRUD messages
```

## Error Handling & Debugging

### Laravel Logging
Controller sudah dilengkapi dengan logging:
```php
Log::info('User creation attempt', ['request_data' => $request->except(['password'])]);
Log::error('User creation failed', ['error' => $e->getMessage()]);
```

### React Error Boundaries
Toast notifications aman dari error boundaries karena di-render di root level.

### Debug Mode
Untuk debugging, tambahkan console.log di hook:
```typescript
useEffect(() => {
    console.log('Flash messages:', props.flash);
    console.log('Validation errors:', props.errors);
}, [props.flash, props.errors]);
```

## Performance Considerations

### Optimizations Applied
1. **Debounced Toast**: Prevent spam dengan timeout
2. **Memory Management**: Auto-dismiss loading toasts
3. **Event Cleanup**: Proper useEffect cleanup
4. **Selective Re-renders**: useCallback untuk handlers

### Bundle Size Impact
- Sonner: ~15KB gzipped
- Context overhead: ~2KB
- Total addition: ~17KB (minimal impact)

## Migration dari Flash Messages Manual

### Before (Manual Implementation)
```php
// Controller
return back()->with('message', 'Success!');

// React Component  
const { flash } = usePage().props;
if (flash.message) {
    // Manual alert/notification
}
```

### After (Automated Toast)
```php
// Controller (same)
return back()->with('success', 'Success!');

// React Component
useFlashMessages(); // That's it! Auto-converts to toast
```

## Best Practices

### 1. Message Content
- **Success**: Positive, action-focused ("User berhasil dibuat!")
- **Error**: Descriptive, actionable ("Gagal membuat user: Email sudah digunakan")
- **Warning**: Cautionary ("Data akan dihapus permanen")
- **Info**: Informative ("Email verifikasi telah dikirim")

### 2. Loading States
```typescript
// Always dismiss loading toasts
const loadingToast = crudMessages.showLoadingCreate();
post('/api/endpoint', data, {
    onFinish: () => crudMessages.toast.dismiss(loadingToast), // Important!
});
```

### 3. User Experience
- Loading toast untuk operasi > 500ms
- Error toast dengan actionable messages
- Success toast untuk confirmation
- Auto-clear selections setelah bulk actions

### 4. Accessibility
- Screen reader friendly (Sonner support)
- Keyboard navigation (close button focusable)
- High contrast colors (rich colors enabled)
- Respect user motion preferences

## Troubleshooting

### Common Issues

#### 1. Toast Tidak Muncul
```typescript
// Check: Provider di-wrap dengan benar?
// Check: Hook dipanggil di dalam component?
// Check: Flash message format benar dari Laravel?
```

#### 2. Loading Toast Tidak Dismiss
```typescript
// Pastikan onFinish selalu dipanggil
router.post('/endpoint', data, {
    onFinish: () => toast.dismiss(loadingToast), // Required!
});
```

#### 3. Duplicate Toast
```typescript
// Cause: Multiple useFlashMessages() calls
// Solution: Hanya panggil sekali per page/layout
```

#### 4. Z-Index Issues
```css
/* Increase z-index jika tertutup modal */
[data-sonner-toaster] {
    z-index: 99999 !important;
}
```

## Future Enhancements

### Phase 1: Advanced Features
- [ ] Toast queue management
- [ ] Custom toast templates
- [ ] Sound notifications
- [ ] Persistence across page reload

### Phase 2: Analytics Integration
- [ ] Toast interaction tracking
- [ ] Error rate monitoring
- [ ] User engagement metrics

### Phase 3: Advanced UX
- [ ] Smart toast stacking
- [ ] Context-aware positioning
- [ ] Adaptive duration based on content length
- [ ] Undo actions for destructive operations

## Conclusion

Sistem toast notification telah berhasil diimplementasi dengan:
- ✅ Full integration dengan Laravel flash messages
- ✅ Pre-built CRUD operation messages
- ✅ Loading states untuk all async operations
- ✅ Error handling dan validation feedback
- ✅ Accessible dan responsive design
- ✅ Zero configuration usage untuk developer

Total implementation effort: ~4 hours
Maintenance effort: Minimal (library sudah mature)
User experience improvement: Significant (real-time feedback) 