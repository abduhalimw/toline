# Implementasi Halaman Preview Questions

## Overview
Halaman preview questions adalah interface untuk melihat dan menavigasi semua soal dalam suatu subtest. Implementasi ini menggunakan React + TypeScript + Inertia.js dengan UI modern, responsive, dan mendukung dark mode.

## Fitur Utama

### 1. **Modern Question Preview Interface**
- **Navigation Controls**: Previous/Next buttons dengan progress bar
- **Question List**: Collapsible sidebar dengan daftar semua soal
- **Answer Display**: Menampilkan jawaban benar dengan highlight visual
- **Explanation Support**: Menampilkan penjelasan untuk setiap soal
- **Responsive Design**: Optimal di desktop, tablet, dan mobile
- **Dark Mode Support**: Automatic theme switching

### 2. **Question Navigation System**
- **Progress Indicator**: Progress bar menunjukkan posisi soal saat ini
- **Quick Navigation**: Click pada nomor soal untuk langsung jump
- **Keyboard Navigation**: Support arrow keys untuk navigasi
- **Question Counter**: Display "Soal X dari Y"

### 3. **Comprehensive Question Display**
- **Question Types**: Support Multiple Choice, Checkbox, Essay, Short Answer
- **Option Highlighting**: Jawaban benar ditandai dengan warna hijau
- **Difficulty Badges**: Color-coded difficulty levels (Easy/Medium/Hard)
- **Points Display**: Menampilkan poin untuk setiap soal
- **Time Limit**: Menampilkan batas waktu jika ada

### 4. **Statistics Dashboard**
- **Total Questions**: Jumlah total soal dalam subtest
- **Total Points**: Total poin yang bisa didapat
- **Average Points**: Rata-rata poin per soal
- **Difficulty Distribution**: Breakdown soal berdasarkan tingkat kesulitan
- **Type Distribution**: Breakdown soal berdasarkan tipe

## Technical Implementation

### 1. **Backend (Laravel)**

#### File: `app/Http/Controllers/Admin/SubtestController.php`
```php
/**
 * Display questions preview for the specified subtest
 */
public function showQuestions(Subtest $subtest)
{
    $subtest->load(['tryout', 'questions' => function($query) {
        $query->with('options')->orderBy('order_number');
    }]);

    // Transform questions data with full details including options
    $questions = $subtest->questions->map(function ($question) {
        $options = $question->options->map(function ($option) {
            return [
                'id' => $option->id,
                'option_label' => $option->option_label,
                'option_text' => $option->option_text,
                'is_correct' => $option->is_correct,
                'order_number' => $option->order_number,
            ];
        });

        return [
            'id' => $question->id,
            'type' => $question->type,
            'type_name' => $question->type_name,
            'question_text' => $question->question_text,
            'explanation' => $question->explanation,
            'difficulty_level' => $question->difficulty_level,
            'difficulty_name' => $question->difficulty_name,
            'difficulty_color' => $question->difficulty_color,
            'points' => $question->points,
            'time_limit_minutes' => $question->time_limit_minutes,
            'order_number' => $question->order_number,
            'options' => $options,
            'correct_answers' => $options->where('is_correct', true)->pluck('option_label')->toArray(),
        ];
    });

    return Inertia::render('admin/subtests/questions-preview', [
        'subtest' => [...],
        'tryout' => [...],
        'questions' => $questions,
        'statistics' => [
            'total_questions' => $questions->count(),
            'total_points' => $questions->sum('points'),
            'average_points' => $questions->count() > 0 ? round($questions->avg('points'), 1) : 0,
            'difficulty_distribution' => [...],
            'type_distribution' => [...],
        ],
    ]);
}
```

### 2. **Frontend (React + TypeScript)**

#### File: `resources/js/pages/admin/subtests/questions-preview.tsx`

#### Key Interfaces:
```typescript
interface Question {
    id: number;
    type: string;
    type_name: string;
    question_text: string;
    explanation?: string;
    difficulty_level: string;
    difficulty_name: string;
    difficulty_color: string;
    points: number;
    time_limit_minutes?: number;
    order_number: number;
    options: QuestionOption[];
    correct_answers: string[];
}

interface QuestionOption {
    id: number;
    option_label: string;
    option_text: string;
    is_correct: boolean;
    order_number: number;
}

interface Statistics {
    total_questions: number;
    total_points: number;
    average_points: number;
    difficulty_distribution: {
        easy: number;
        medium: number;
        hard: number;
    };
    type_distribution: {
        multiple_choice: number;
        checkbox: number;
        essay: number;
        short_answer: number;
    };
}
```

#### State Management:
```typescript
const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
const [showQuestionList, setShowQuestionList] = useState(false);

// Navigation handlers
const goToNextQuestion = useCallback(() => {
    if (currentQuestionIndex < questions.length - 1) {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
}, [currentQuestionIndex, questions.length]);

const goToPreviousQuestion = useCallback(() => {
    if (currentQuestionIndex > 0) {
        setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
}, [currentQuestionIndex]);

const goToQuestion = useCallback((index: number) => {
    setCurrentQuestionIndex(index);
    setShowQuestionList(false);
}, []);
```

### 3. **UI Components Structure**

#### Header Section:
- **Page Title**: "Preview Soal: {subtest.name}"
- **Breadcrumb**: Tryout → Subtest → Preview
- **Action Buttons**: "Daftar Soal" toggle, "Kembali" button
- **Current Position**: "Soal X dari Y" dengan total points

#### Statistics Cards:
- **Total Soal**: Jumlah soal dengan total poin
- **Rata-rata Poin**: Average points per question
- **Durasi**: Total waktu subtest
- **Nilai Lulus**: Minimum passing score

#### Main Content (3-Column Layout):
1. **Question Navigation Bar** (Top):
   - Progress indicator
   - Previous/Next buttons
   - Current position counter

2. **Question Display** (Main):
   - Question header dengan badges (difficulty, type, points, time)
   - Question text
   - Options dengan highlight untuk jawaban benar
   - Explanation section (jika ada)

3. **Sidebar** (Right):
   - **Question List** (Collapsible)
   - **Statistics** (Difficulty & Type distribution)
   - **Action Buttons** (Add Question, Detail Subtest)

### 4. **Visual Design Features**

#### Question Type Icons:
```typescript
const getTypeIcon = (type: string) => {
    switch (type) {
        case 'multiple_choice': return <CheckCircle className="h-4 w-4" />;
        case 'checkbox': return <CheckCircle className="h-4 w-4" />;
        case 'essay': return <FileText className="h-4 w-4" />;
        case 'short_answer': return <HelpCircle className="h-4 w-4" />;
        default: return <HelpCircle className="h-4 w-4" />;
    }
};
```

#### Difficulty Color Coding:
```typescript
const getDifficultyColor = (level: string) => {
    switch (level) {
        case 'easy': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
        case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
        case 'hard': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
        default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
};
```

#### Answer Highlighting:
- **Correct Options**: Green background dengan checkmark icon
- **Incorrect Options**: Gray background
- **Answer Summary**: "Jawaban Benar: A, C" untuk multiple correct answers

### 5. **Responsive Design**

#### Desktop (lg+):
- 4-column layout: Navigation + Main Content (3 cols) + Sidebar
- Full question list visible
- All statistics cards in row

#### Tablet (md):
- 2-column layout: Main content + collapsible sidebar
- Statistics cards in 2x2 grid
- Question list as overlay

#### Mobile (sm):
- Single column layout
- Statistics cards stacked
- Sidebar as bottom sheet
- Touch-friendly navigation buttons

### 6. **Empty State Handling**

```typescript
{!hasQuestions ? (
    <Card>
        <CardContent className="p-12">
            <div className="text-center">
                <HelpCircle className="h-16 w-16 mx-auto text-gray-400 mb-4" />
                <h3 className="text-xl font-medium text-gray-900 dark:text-gray-100 mb-2">
                    Belum Ada Soal
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                    Subtest ini belum memiliki soal. Mulai dengan menambahkan soal pertama.
                </p>
                {can.create_question && (
                    <Button asChild>
                        <Link href={route('admin.questions.create', { subtest_id: subtest.id, tryout_id: tryout.id })}>
                            <HelpCircle className="h-4 w-4 mr-2" />
                            Buat Soal Pertama
                        </Link>
                    </Button>
                )}
            </div>
        </CardContent>
    </Card>
) : (
    // Main content when questions exist
)}
```

## Routes Configuration

### Web Routes (`routes/web.php`):
```php
// Subtest Management Routes
Route::get('subtests/{subtest}/questions', [AdminSubtestController::class, 'showQuestions'])->name('subtests.questions');
```

### Navigation Integration:
- **From Tryout Show**: Button "Lihat Soal" pada setiap subtest card
- **To Question Create**: Button "Tambah Soal" di sidebar actions
- **Back Navigation**: Button "Kembali" ke tryout show page

## Sample Data Implementation

### Sample Question Seeder:
```php
// File: database/seeders/SampleQuestionSeeder.php
$questions = [
    [
        'type' => 'multiple_choice',
        'question_text' => 'Jika 2x + 3 = 11, maka nilai x adalah...',
        'explanation' => '2x + 3 = 11, maka 2x = 11 - 3 = 8, sehingga x = 8/2 = 4',
        'difficulty_level' => 'easy',
        'points' => 2,
        'time_limit_minutes' => 2,
        'order_number' => 1,
        'options' => [
            ['option_label' => 'A', 'option_text' => '2', 'is_correct' => false],
            ['option_label' => 'B', 'option_text' => '3', 'is_correct' => false],
            ['option_label' => 'C', 'option_text' => '4', 'is_correct' => true],
            ['option_label' => 'D', 'option_text' => '5', 'is_correct' => false],
        ]
    ],
    // ... more questions
];
```

## Performance Optimizations

### 1. **Database Optimization**
- Eager loading dengan `with('options')`
- Proper ordering dengan `orderBy('order_number')`
- Efficient data transformation di controller

### 2. **Frontend Optimization**
- `useCallback` untuk navigation handlers
- Conditional rendering untuk large question lists
- Lazy loading untuk question images (future feature)

### 3. **Memory Management**
- Proper cleanup di useEffect hooks
- Efficient re-rendering dengan React.memo (jika diperlukan)

## User Experience Features

### 1. **Navigation Experience**
- **Smooth Transitions**: CSS transitions untuk question changes
- **Progress Feedback**: Visual progress bar
- **Quick Access**: One-click navigation ke soal manapun
- **Keyboard Support**: Arrow keys untuk navigation

### 2. **Visual Feedback**
- **Loading States**: Skeleton loading untuk data fetching
- **Hover Effects**: Interactive elements dengan hover states
- **Color Coding**: Consistent color scheme untuk difficulty dan types
- **Icons**: Meaningful icons untuk setiap action

### 3. **Accessibility**
- **Screen Reader Support**: Proper ARIA labels
- **Keyboard Navigation**: Full keyboard accessibility
- **Color Contrast**: WCAG compliant color combinations
- **Focus Management**: Proper focus handling

## Error Handling

### Backend Error Handling:
```php
try {
    $subtest->load(['tryout', 'questions' => function($query) {
        $query->with('options')->orderBy('order_number');
    }]);
    
    // Process questions...
    
} catch (\Exception $e) {
    Log::error('Error loading questions preview: ' . $e->getMessage());
    
    return redirect()->back()->with('error', 'Gagal memuat preview soal.');
}
```

### Frontend Error Handling:
```typescript
// Handle navigation errors
const goToQuestion = useCallback((index: number) => {
    if (index >= 0 && index < questions.length) {
        setCurrentQuestionIndex(index);
        setShowQuestionList(false);
    }
}, [questions.length]);

// Handle empty states gracefully
const currentQuestion = questions[currentQuestionIndex];
if (!currentQuestion && hasQuestions) {
    setCurrentQuestionIndex(0);
}
```

## Security Considerations

### 1. **Access Control**
- Permission-based access dengan middleware
- Subtest ownership validation
- Proper route protection

### 2. **Data Validation**
- Server-side validation untuk semua parameters
- Input sanitization untuk display
- XSS prevention dengan proper escaping

## Testing Strategy

### 1. **Unit Tests**
- Question navigation logic
- Statistics calculation
- Data transformation methods

### 2. **Integration Tests**
- Controller method testing
- Route accessibility
- Permission validation

### 3. **E2E Tests**
- Complete navigation flow
- Responsive design testing
- Cross-browser compatibility

## Future Enhancements

### 1. **Advanced Features**
- **Print Preview**: Export questions ke PDF
- **Question Search**: Search functionality dalam question list
- **Filtering**: Filter by difficulty, type, atau points
- **Sorting**: Custom sorting options

### 2. **Interactive Elements**
- **Question Notes**: Admin notes untuk setiap soal
- **Quick Edit**: Inline editing untuk minor changes
- **Bulk Actions**: Select multiple questions untuk bulk operations

### 3. **Analytics**
- **Question Performance**: Statistics dari tryout results
- **Difficulty Analysis**: Auto-adjust difficulty berdasarkan data
- **Usage Tracking**: Track most viewed questions

## Dependencies

### NPM Packages:
- `@radix-ui/react-progress`: Progress bar component
- `lucide-react`: Modern icons
- `@inertiajs/react`: SPA-like navigation

### PHP Packages:
- `laravel/framework`: Core framework
- `inertiajs/inertia-laravel`: Server-side Inertia

## Deployment Checklist

### 1. **Database**
```bash
php artisan migrate
php artisan db:seed --class=SampleQuestionSeeder
```

### 2. **Assets**
```bash
npm install @radix-ui/react-progress
npm run build
```

### 3. **Cache**
```bash
php artisan route:clear
php artisan config:clear
php artisan view:clear
```

## Conclusion

Implementasi halaman preview questions telah selesai dengan fitur lengkap:
- ✅ Modern UI dengan navigation yang intuitif
- ✅ Comprehensive question display dengan answer highlighting
- ✅ Responsive design untuk semua device
- ✅ Dark mode support dengan consistent theming
- ✅ Statistics dashboard yang informatif
- ✅ Efficient data loading dan transformation
- ✅ Proper error handling dan empty states
- ✅ Accessibility compliance
- ✅ Performance optimizations
- ✅ Developer-friendly code structure

Halaman ini memberikan experience yang excellent untuk admin dalam me-review dan mengelola soal-soal dalam subtest, dengan interface yang modern dan user-friendly. 
