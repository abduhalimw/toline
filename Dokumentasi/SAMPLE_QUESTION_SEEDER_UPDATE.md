# Update SampleQuestionSeeder untuk Alur Question Bank Baru

## 📋 Ringkasan Perubahan

Telah berhasil memperbaiki `SampleQuestionSeeder.php` agar mengikuti alur baru dengan sistem Question Bank Management dan fokus pada soal dengan options (multiple_choice dan checkbox).

## 🔄 Perubahan Utama

### 1. **Struktur Database Baru**
- **Questions** sekarang berelasi langsung dengan **Question Banks** (bukan subtest)
- **Subtests** berelasi dengan **Question Banks** melalui pivot table `subtest_question_banks`
- Pemisahan migration menjadi file-file terpisah untuk struktur yang lebih clean

### 2. **Migration Files**
```
✅ 2025_01_03_000002_create_questions_table.php - Questions & Question Options
✅ 2025_01_04_000001_create_tryouts_table.php - Tryouts only
✅ 2025_01_04_000002_create_subtests_table.php - Subtests & pivot table
✅ 2025_06_22_182647_create_tryouts_session_tables.php - Sessions, Answers, Results
```

### 3. **SampleQuestionSeeder Update**

#### Before (Old Structure):
```php
// Menggunakan subtest_id
$question = Question::create([
    'subtest_id' => $subtest->id,
    ...$questionData
]);
```

#### After (New Structure):
```php
// Menggunakan question_bank_id
$question = Question::create([
    'question_bank_id' => $questionBank->id,
    'order_number' => $orderNumber,
    'status' => 'active',
    ...$questionData
]);
```

### 4. **Question Banks yang Dipopulasi**
- **MAT_DASAR** - 3 soal (2 multiple_choice, 1 checkbox)
- **MAT_LANJUT** - 2 soal (2 multiple_choice)
- **BIND_LITERASI** - 2 soal (1 multiple_choice, 1 checkbox)
- **FIS_MEKANIKA** - 2 soal (2 multiple_choice)

### 5. **Fokus pada Question Types dengan Options**
- ✅ `multiple_choice` - Pilihan ganda
- ✅ `checkbox` - Pilihan ganda dengan multiple answers
- ❌ `essay` - Dihapus (tidak fokus pada tahap ini)
- ❌ `short_answer` - Dihapus (tidak fokus pada tahap ini)

## 🔧 Fitur Seeder Baru

### Smart Validation
```php
// Cek apakah question bank ada
if (!$questionBank) {
    $this->command->warn("Question Bank dengan code '{$bankCode}' tidak ditemukan.");
    continue;
}

// Cek apakah sudah ada soal untuk mencegah duplikasi
if ($questionBank->questions()->count() > 0) {
    $this->command->info("Question Bank '{$bankData['name']}' sudah memiliki soal, melewati...");
    continue;
}
```

### Auto Order Number
```php
$orderNumber = 1;
foreach ($bankData['questions'] as $questionData) {
    $question = Question::create([
        'question_bank_id' => $questionBank->id,
        'order_number' => $orderNumber,
        // ...
    ]);
    $orderNumber++;
}
```

### Comprehensive Logging
```php
$this->command->info("Berhasil membuat " . count($bankData['questions']) . " soal untuk '{$bankData['name']}'");
```

## 🗄️ Database Schema Update

### Questions Table
```sql
CREATE TABLE questions (
    id BIGINT PRIMARY KEY,
    question_bank_id BIGINT, -- Relasi ke question_banks
    type ENUM('multiple_choice', 'essay', 'checkbox', 'short_answer'),
    question_text TEXT,
    explanation TEXT,
    points INT DEFAULT 1,
    time_limit_minutes INT,
    order_number INT,
    status ENUM('active', 'inactive', 'draft') DEFAULT 'active',
    created_at TIMESTAMP,
    updated_at TIMESTAMP,
    deleted_at TIMESTAMP, -- Soft deletes
    
    UNIQUE(question_bank_id, order_number)
);
```

### Subtests Table (New Structure)
```sql
CREATE TABLE subtests (
    id BIGINT PRIMARY KEY,
    tryout_id BIGINT,
    name VARCHAR(255),
    description TEXT,
    time_limit_minutes INT,
    order_number INT,
    status ENUM('active', 'inactive', 'draft') DEFAULT 'active',
    created_at TIMESTAMP,
    updated_at TIMESTAMP,
    deleted_at TIMESTAMP
);

-- Pivot table untuk many-to-many relationship
CREATE TABLE subtest_question_banks (
    id BIGINT PRIMARY KEY,
    subtest_id BIGINT,
    question_bank_id BIGINT,
    question_count INT, -- Berapa soal yang diambil dari bank ini
    randomize_questions BOOLEAN DEFAULT TRUE,
    randomize_options BOOLEAN DEFAULT TRUE,
    
    UNIQUE(subtest_id, question_bank_id)
);
```

## 📊 Sample Data yang Dibuat

### Matematika Dasar (MAT_DASAR)
1. **Aljabar Linear** - 2x + 3 = 11, nilai x?
2. **Barisan Aritmatika** - Suku ke-5 dari barisan dengan a=3, b=4
3. **Bilangan Prima** - Checkbox untuk bilangan prima (2,3,4,5,6)

### Matematika Lanjutan (MAT_LANJUT)
1. **Logaritma** - log 6 jika log 2 = 0,301 dan log 3 = 0,477
2. **Kalkulus** - Turunan dari f(x) = 3x² + 2x - 5

### Literasi Bahasa Indonesia (BIND_LITERASI)
1. **Sinonim** - Sinonim kata "rajin"
2. **Jenis Kalimat** - Checkbox untuk jenis kalimat berdasarkan fungsi

### Fisika Mekanika (FIS_MEKANIKA)
1. **Kinematika** - Kecepatan benda dengan percepatan
2. **Gravitasi** - Hukum gravitasi Newton

## ✅ Testing Results

```bash
php artisan migrate:fresh --seed
```

**Output:**
```
✅ Question Bank sample data created successfully!
✅ Berhasil membuat 3 soal untuk 'Bank Soal Matematika Dasar'
✅ Berhasil membuat 2 soal untuk 'Bank Soal Matematika Lanjutan'
✅ Berhasil membuat 2 soal untuk 'Bank Soal Literasi Bahasa Indonesia'
✅ Berhasil membuat 2 soal untuk 'Bank Soal Fisika Mekanika'
✅ Sample questions berhasil dibuat untuk semua question banks!
```

## 🚀 Next Steps

1. **Frontend Integration** - Halaman question bank questions sudah siap
2. **Subtest Management** - Implementasi relasi subtest dengan question banks
3. **Question Selection** - Logic untuk memilih soal dari bank berdasarkan kriteria
4. **Randomization** - Implementasi pengacakan soal dan opsi

## 📝 Notes

- Seeder ini akan skip question bank yang sudah memiliki soal untuk mencegah duplikasi
- Semua soal dibuat dengan status 'active' by default
- Order number di-generate otomatis secara sequential
- Kompatibel dengan sistem permission yang sudah ada 
