# REORGANISASI MIGRATIONS & SEEDERS TOONLINE

## Tujuan Reorganisasi

Merapikan struktur migrations dan seeders agar:
- Urutan yang konsisten dan mudah dipahami
- Menggabungkan migrations terkait ke dalam satu file
- Menghilangkan duplikasi dan file update terpisah
- Memastikan semua seeders dipanggil dengan urutan yang tepat

## Struktur Migrations Baru

### Urutan Migrations (Berdasarkan Dependencies):

```
0001_01_01_000000_create_users_table.php           # Users + TOAPP fields
0001_01_01_000001_create_cache_table.php           # Cache system
0001_01_01_000002_create_jobs_table.php            # Queue jobs
2016_08_03_072729_create_provinces_table.php       # Indonesia data
2016_08_03_072750_create_cities_table.php          # Indonesia data
2016_08_03_072804_create_districts_table.php       # Indonesia data
2016_08_03_072819_create_villages_table.php        # Indonesia data
2025_01_02_000001_create_subjects_table.php        # Mata pelajaran
2025_01_03_000001_create_question_banks_table.php  # Bank soal
2025_01_04_000001_create_tryouts_table.php         # Tryouts (includes question_bank integration)
2025_01_05_000001_create_videos_table.php          # Videos + progress tracking
2025_01_06_000001_create_ptns_table.php            # PTN data
2025_01_07_000001_create_news_events_table.php     # News & events
2025_01_08_000001_create_classes_table.php         # Classes + members
2025_06_16_175552_create_permission_tables.php     # Spatie permissions
```

## Perubahan yang Dilakukan

### 1. Penggabungan Migrations

#### Users Table Enhancement:
- Digabung: add_toapp_fields_to_users_table → create_users_table
- Fields ditambahkan: status, premium_until, last_login_at, login_count, avatar_url

#### Tryouts System Integration:
- Digabung: add_question_bank_id_to_questions_table → create_tryouts_table
- Digabung: add_question_bank_id_to_subtests_table → create_tryouts_table
- Features: Question bank integration, question selection configuration

#### Classes System:
- Digabung: create_class_members_table → create_classes_table

### 2. Seeders Baru yang Dibuat:

1. VideoPermissionSeeder - Permissions untuk video management
2. PtnPermissionSeeder - Permissions untuk PTN management
3. NewsEventPermissionSeeder - Permissions untuk news & events
4. ClassPermissionSeeder - Permissions untuk class management

## Struktur Seeders Baru

### Urutan Seeders (Berdasarkan Dependencies):

```php
// 1. Core Permissions & Roles
PermissionSeeder::class,
RoleSeeder::class,

// 2. Users
UserSeeder::class,

// 3. Subjects & Question Banks
SubjectSeeder::class,
SubjectPermissionSeeder::class,
QuestionBankSeeder::class,
QuestionBankPermissionSeeder::class,

// 4. Tryouts & Questions
TryoutSeeder::class,
TryoutPermissionSeeder::class,
SampleTryoutSeeder::class,
SampleQuestionSeeder::class,

// 5. Videos
VideoSeeder::class,
VideoPermissionSeeder::class,

// 6. PTNs
PtnSeeder::class,
PtnPermissionSeeder::class,

// 7. News & Events
NewsEventSeeder::class,
NewsEventPermissionSeeder::class,

// 8. Classes
ClassSeeder::class,
ClassPermissionSeeder::class,

// 9. Additional Data
ToappDataSeeder::class,
```

## Keuntungan Reorganisasi

### 1. Struktur yang Bersih
- Urutan logis berdasarkan dependencies
- Tidak ada duplikasi file migrations
- Satu tanggung jawab per migration file

### 2. Maintenance yang Mudah
- Lebih mudah debugging karena struktur jelas
- Rollback yang predictable
- Dokumentasi yang konsisten

### 3. Development Experience
- Fresh install berjalan mulus
- Database seeding lengkap dan terstruktur
- Permission system yang komprehensif

### 4. Performance
- Indexes yang optimal di setiap table
- Foreign key constraints yang tepat
- Soft deletes untuk data integrity

## Cara Menjalankan

### Fresh Installation:
```bash
# 1. Drop database dan recreate
php artisan migrate:fresh

# 2. Run all seeders
php artisan db:seed

# 3. Verify installation
php artisan migrate:status
```

### Production Deployment:
```bash
# 1. Backup database
mysqldump -u user -p database_name > backup.sql

# 2. Run migrations
php artisan migrate

# 3. Run specific seeders if needed
php artisan db:seed --class=SubjectSeeder
```

## Catatan Penting

### Breaking Changes:
- Users table structure berubah (added TOAPP fields)
- Questions table sekarang memiliki question_bank_id
- Subtests table sekarang memiliki question bank integration

### Backward Compatibility:
- Existing data tetap kompatibel
- Models sudah diupdate untuk perubahan schema
- Controllers sudah disesuaikan

### Testing:
- Migration rollback tested
- Seeder execution tested
- Foreign key constraints verified
- Permission system functional

## Next Steps

1. Update dokumentasi lainnya yang referensi ke migrations lama
2. Test comprehensive pada fresh installation
3. Update deployment scripts untuk production
4. Monitor performance setelah reorganisasi

---

Reorganisasi selesai! Database structure sekarang lebih bersih, terstruktur, dan mudah di-maintain. 
