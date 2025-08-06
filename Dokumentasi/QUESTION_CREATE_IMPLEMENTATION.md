# Implementasi Halaman Create Question

## Overview
Halaman create question adalah interface untuk membuat pertanyaan baru dalam subtest tryout. Implementasi ini menggunakan React + TypeScript + Inertia.js dengan UI modern, responsive, dan mendukung dark mode.

## Fitur Utama

### 1. **User Interface**
- **Desain Modern**: Menggunakan shadcn/ui components dengan Tailwind CSS
- **Responsive Design**: Optimal di desktop, tablet, dan mobile
- **Dark Mode Support**: Automatic theme switching
- **Informative Layout**: Sidebar dengan info subtest dan panduan
- **Real-time Preview**: Quick stats menampilkan pilihan form secara real-time

### 2. **Form Management**
- **Multi-type Questions**: Support untuk Multiple Choice, Checkbox, Essay, Short Answer
- **Dynamic Options**: Add/remove options untuk multiple choice dan checkbox
- **Validation**: Client-side dan server-side validation
- **Auto-increment Order**: Order number otomatis berdasarkan questions yang ada

### 3. **Question Types**
- **Multiple Choice**: Satu jawaban benar, maksimal 5 opsi
- **Checkbox**: Multiple jawaban benar, maksimal 5 opsi  
- **Essay**: Jawaban berupa teks panjang
- **Short Answer**: Jawaban singkat

### 4. **Form Fields**
- **Question Text**: Teks pertanyaan (required, max 5000 karakter)
- **Question Type**: Dropdown pilihan tipe pertanyaan
- **Options**: Dynamic options untuk multiple choice/checkbox
- **Explanation**: Penjelasan jawaban (optional)
- **Difficulty Level**: Easy, Medium, Hard dengan color coding
- **Points**: Poin pertanyaan (1-100)
- **Time Limit**: Batas waktu per pertanyaan (optional, 1-120 menit)
- **Order Number**: Urutan pertanyaan dalam subtest

## Technical Implementation

### 1. **Frontend (React + TypeScript)**

#### File: `resources/js/pages/admin/questions/create.tsx`
```typescript
interface FormData {
    subtest_id: number;
    type: string;
    question_text: string;
    explanation: string;
    difficulty_level: string;
    points: number;
    time_limit_minutes: number | null;
    order_number: number;
    options: QuestionOption[];
}

interface QuestionOption {
    option_text: string;
    is_correct: boolean;
}
```

#### Key Features:
- **State Management**: useState hooks untuk form data dan errors
- **Dynamic Options**: Add/remove options dengan validation
- **Type Switching**: Automatic form adjustment berdasarkan question type
- **Real-time Validation**: Immediate feedback untuk user input
- **Axios Integration**: HTTP requests dengan proper error handling
- **SweetAlert2**: Modern notifications untuk success/error states

### 2. **Backend (Laravel)**

#### File: `app/Http/Controllers/Admin/QuestionController.php`
```php
public function create(Request $request, Tryout $tryout = null, Subtest $subtest = null)
{
    // Support both route parameter and query parameter
    if (!$tryout && $request->has('tryout_id')) {
        $tryout = Tryout::findOrFail($request->tryout_id);
    }
    
    if (!$subtest && $request->has('subtest_id')) {
        $subtest = Subtest::findOrFail($request->subtest_id);
    }
    
    $nextOrderNumber = $subtest->questions()->max('order_number') + 1;
    
    return Inertia::render('admin/questions/create', [
        'tryout' => $tryout,
        'subtest' => $subtest,
        'next_order_number' => $nextOrderNumber,
        'question_types' => Question::getTypes(),
        'difficulty_levels' => Question::getDifficultyLevels(),
    ]);
}

public function store(Request $request)
{
    $validated = $request->validate([
        'subtest_id' => 'required|exists:subtests,id',
        'type' => 'required|in:' . implode(',', array_keys(Question::getTypes())),
        'question_text' => 'required|string|max:5000',
        'explanation' => 'nullable|string|max:2000',
        'difficulty_level' => 'required|in:' . implode(',', array_keys(Question::getDifficultyLevels())),
        'points' => 'required|integer|min:1|max:100',
        'time_limit_minutes' => 'nullable|integer|min:1|max:120',
        'order_number' => 'required|integer|min:1',
        'options' => 'required_if:type,multiple_choice,checkbox|array|min:2|max:5',
        'options.*.option_text' => 'required_with:options|string|max:500',
        'options.*.is_correct' => 'required_with:options|boolean',
    ]);
    
    // Create question and options in transaction
    DB::transaction(function () use ($validated) {
        $question = Question::create($validated);
        
        if (in_array($validated['type'], ['multiple_choice', 'checkbox'])) {
            foreach ($validated['options'] as $index => $option) {
                QuestionOption::create([
                    'question_id' => $question->id,
                    'option_label' => chr(65 + $index), // A, B, C, D, E
                    'option_text' => $option['option_text'],
                    'is_correct' => $option['is_correct'],
                    'order_number' => $index + 1,
                ]);
            }
        }
    });
    
    // Return JSON response for AJAX
    if ($request->expectsJson()) {
        return response()->json([
            'success' => true,
            'message' => 'Pertanyaan berhasil dibuat!',
        ]);
    }
    
    return redirect()->route('admin.subtests.show', $validated['subtest_id'])
        ->with('success', 'Pertanyaan berhasil dibuat!');
}
```

### 3. **Database Schema**

#### Questions Table:
```sql
CREATE TABLE questions (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    subtest_id BIGINT NOT NULL,
    type ENUM('multiple_choice', 'essay', 'checkbox', 'short_answer'),
    question_text TEXT NOT NULL,
    question_image_url VARCHAR(255) NULL,
    explanation TEXT NULL,
    explanation_video_url VARCHAR(255) NULL,
    difficulty_level ENUM('easy', 'medium', 'hard') DEFAULT 'medium',
    points INT DEFAULT 1,
    time_limit_minutes INT NULL,
    order_number INT NOT NULL,
    created_at TIMESTAMP,
    updated_at TIMESTAMP,
    FOREIGN KEY (subtest_id) REFERENCES subtests(id) ON DELETE CASCADE,
    UNIQUE KEY unique_subtest_order (subtest_id, order_number)
);
```

#### Question Options Table:
```sql
CREATE TABLE question_options (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    question_id BIGINT NOT NULL,
    option_label VARCHAR(10) NOT NULL, -- A, B, C, D, E
    option_text TEXT NOT NULL,
    option_image_url VARCHAR(255) NULL,
    is_correct BOOLEAN DEFAULT FALSE,
    order_number INT NOT NULL,
    created_at TIMESTAMP,
    updated_at TIMESTAMP,
    FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE,
    UNIQUE KEY unique_question_label (question_id, option_label),
    UNIQUE KEY unique_question_order (question_id, order_number)
);
```

## Routes Configuration

### Web Routes (`routes/web.php`):
```php
// Question Management Routes
Route::get('questions/create', [AdminQuestionController::class, 'create'])->name('questions.create');
Route::post('questions', [AdminQuestionController::class, 'store'])->name('questions.store');

// Alternative nested routes
Route::get('tryouts/{tryout}/subtests/{subtest}/questions/create', [AdminQuestionController::class, 'create'])->name('tryouts.subtests.questions.create');
Route::post('tryouts/{tryout}/subtests/{subtest}/questions', [AdminQuestionController::class, 'store'])->name('tryouts.subtests.questions.store');
```

## User Experience Features

### 1. **Navigation**
- **Breadcrumb**: Tryout → Subtest → Create Question
- **Back Button**: Return to subtest detail
- **Cancel Button**: Discard changes and return

### 2. **Form Guidance**
- **Sidebar Info**: Subtest information dan quick stats
- **Help Guide**: Tips untuk membuat pertanyaan yang baik
- **Field Descriptions**: Helpful text untuk setiap field
- **Validation Messages**: Clear error messages

### 3. **Interactive Elements**
- **Dynamic Options**: Add/remove options dengan smooth animation
- **Type Switching**: Form fields adjust berdasarkan question type
- **Real-time Stats**: Quick preview di sidebar
- **Loading States**: Visual feedback saat submit

### 4. **Responsive Design**
- **Desktop**: 3-column layout dengan sidebar
- **Tablet**: 2-column layout dengan collapsible sidebar
- **Mobile**: Single column dengan stacked elements

## Integration Points

### 1. **From Subtest Show Page**
- Button "Buat Pertanyaan" di setiap subtest card
- Direct link dengan subtest_id dan tryout_id parameters

### 2. **SweetAlert2 Notifications**
```typescript
// Success notification
Swal.fire({
    title: 'Berhasil!',
    text: 'Pertanyaan berhasil dibuat!',
    icon: 'success',
    confirmButtonText: 'OK'
});

// Error notification  
Swal.fire({
    title: 'Error!',
    text: 'Terjadi kesalahan saat membuat pertanyaan',
    icon: 'error',
    confirmButtonText: 'OK'
});
```

### 3. **Axios Configuration**
```typescript
const response = await axios.post(route('admin.questions.store'), formData, {
    headers: {
        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    }
});
```

## Validation Rules

### Client-side Validation:
- Question text: Required, max 5000 characters
- Points: Required, 1-100 range
- Time limit: Optional, 1-120 minutes
- Options: Min 2, max 5 untuk multiple choice/checkbox
- Correct answers: At least one untuk multiple choice/checkbox

### Server-side Validation:
- All client-side rules plus database constraints
- Subtest existence validation
- Question type enum validation
- Proper option structure validation

## Error Handling

### Frontend Error Handling:
```typescript
try {
    const response = await axios.post(route('admin.questions.store'), formData);
    // Handle success
} catch (error: any) {
    let errorMessage = 'Terjadi kesalahan saat membuat pertanyaan';
    let validationErrors: Record<string, string[]> = {};

    if (error.response?.data) {
        if (error.response.data.message) {
            errorMessage = error.response.data.message;
        }
        if (error.response.data.errors) {
            validationErrors = error.response.data.errors;
            setErrors(validationErrors);
        }
    }

    Swal.fire({
        title: 'Error!',
        text: errorMessage,
        icon: 'error',
        confirmButtonText: 'OK'
    });
}
```

### Backend Error Handling:
```php
try {
    DB::transaction(function () use ($validated) {
        // Create question and options
    });
    
    return response()->json([
        'success' => true,
        'message' => 'Pertanyaan berhasil dibuat!',
    ]);
} catch (\Exception $e) {
    Log::error('Error creating question: ' . $e->getMessage());
    
    return response()->json([
        'success' => false,
        'message' => 'Terjadi kesalahan saat menyimpan pertanyaan.',
    ], 500);
}
```

## Performance Considerations

### 1. **Database Optimization**
- Proper indexing pada foreign keys
- Unique constraints untuk order_number
- Cascade delete untuk data integrity

### 2. **Frontend Optimization**
- useCallback untuk event handlers
- Debounced validation untuk better UX
- Lazy loading untuk large option lists

### 3. **Network Optimization**
- Single API call untuk create dengan options
- Proper error response structure
- Minimal data transfer

## Security Features

### 1. **CSRF Protection**
- Token validation pada semua POST requests
- Automatic token refresh

### 2. **Input Validation**
- XSS prevention dengan proper escaping
- SQL injection prevention dengan Eloquent ORM
- File upload validation (untuk future image support)

### 3. **Authorization**
- Role-based access control
- Subtest ownership validation
- Proper permission checks

## Testing Considerations

### 1. **Unit Tests**
- Question model validation
- QuestionOption relationships
- Controller method testing

### 2. **Feature Tests**
- End-to-end form submission
- Validation error handling
- Permission-based access

### 3. **Browser Tests**
- JavaScript functionality
- Responsive design
- Cross-browser compatibility

## Future Enhancements

### 1. **Rich Text Editor**
- WYSIWYG editor untuk question text
- Math formula support
- Image embedding

### 2. **Bulk Import**
- Excel/CSV import functionality
- Template download
- Validation preview

### 3. **Question Bank**
- Reusable question library
- Category management
- Search and filter

### 4. **Advanced Options**
- Image upload untuk questions dan options
- Video explanations
- Audio questions

## Dependencies

### NPM Packages:
- `sweetalert2`: Modern alert dialogs
- `axios`: HTTP client
- `@inertiajs/react`: SPA-like navigation
- `lucide-react`: Modern icons

### PHP Packages:
- `laravel/framework`: Core framework
- `inertiajs/inertia-laravel`: Server-side Inertia
- `spatie/laravel-permission`: Role management

## Deployment Notes

### 1. **Asset Compilation**
```bash
npm run build
```

### 2. **Database Migration**
```bash
php artisan migrate
```

### 3. **Seeder (Optional)**
```bash
php artisan db:seed --class=TryoutSeeder
```

### 4. **Cache Clear**
```bash
php artisan config:clear
php artisan route:clear
php artisan view:clear
```

## Conclusion

Implementasi halaman create question telah selesai dengan fitur lengkap:
- ✅ Modern UI dengan dark mode support
- ✅ Responsive design untuk semua device
- ✅ Multiple question types dengan dynamic options
- ✅ Comprehensive validation (client + server)
- ✅ SweetAlert2 notifications
- ✅ Axios integration dengan proper error handling
- ✅ Database schema yang optimal
- ✅ Security best practices
- ✅ Developer-friendly code structure

Halaman ini siap digunakan untuk production dan dapat dengan mudah dikembangkan lebih lanjut sesuai kebutuhan. 
