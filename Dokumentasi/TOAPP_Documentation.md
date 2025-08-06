# TOAPP - Dokumentasi Aplikasi Bimbel Online

## 📋 Overview Project

TOAPP adalah aplikasi bimbel online yang menyediakan layanan tryout UTBK, latihan soal, video pembelajaran, dan manajemen siswa dengan sistem role-based access.

## 🎯 Target Users

1. **Belum Login** - Visitor yang belum mendaftar
2. **Guest** - User terdaftar dengan akses terbatas
3. **Premium** - User berbayar dengan akses penuh
4. **Admin** - Pengelola sistem dan konten

## 🚀 Core Features

### 1. **Authentication & User Management**
- Login/Register system
- Role-based access control
- Profile management
- Session management

### 2. **Dashboard**
- Role-specific dashboard
- Statistics overview
- Quick access menu
- Notifications

### 3. **Tryout System**
- Multiple choice questions
- Essay questions
- Checkbox questions
- Timer management (Blocktime/Normal)
- Auto-save answers
- Real-time scoring

### 4. **Content Management**
- Video pembelajaran
- Latihan soal
- Materi pembelajaran
- News & events

### 5. **Reporting & Analytics**
- History test
- Laporan nilai
- Raport/transcript
- Performance analytics
- Rekomendasi jurusan & PTN

### 6. **Admin Panel**
- User management
- Class management
- Content management
- Answer analysis
- System monitoring

## 🔐 Role-Based Access Control

| Menu | Belum Login | Guest | Premium | Admin |
|------|-------------|-------|---------|-------|
| Dashboard | ✅ | ✅ | ✅ | ✅ |
| Info PTN | ✅ | ✅ | ✅ | ✅ |
| Berita & Kegiatan | ✅ | ✅ | ✅ | ✅ |
| Tryout | ❌ | 🔒 Limited | ✅ | ✅ |
| History Test | ❌ | 🔒 Limited | ✅ | ✅ |
| Laporan Nilai | ❌ | 🔒 Limited | ✅ | ✅ |
| Raport | ❌ | 🔒 Limited | ✅ | ✅ |
| Rekomendasi Jurusan & PTN | ❌ | 🔒 Limited | ✅ | ✅ |
| Video | ❌ | 🔒 Limited | ✅ | ✅ |
| Latihan Soal | ❌ | 🔒 Limited | ✅ | ✅ |
| Manajemen User & Pengguna | ❌ | ❌ | ❌ | ✅ |
| Manajemen Kelas | ❌ | ❌ | ❌ | ✅ |
| Analisis Jawaban | ❌ | ❌ | ❌ | ✅ |

### Access Rules:
- **🔒 Limited**: Preview/sample content only
- **✅**: Full access
- **❌**: No access

## 📱 UI/UX Structure

### Layout Structure
```
┌─────────────────────────────────────────────────────────────┐
│                    HEADER                                   │
└─────────────────────────────────────────────────────────────┘
┌──────────────┬──────────────────────────────────────────────┐
│   SIDEBAR    │           MAIN CONTENT                       │
│              │                                              │
│ - Dashboard  │                                              │
│ - Info PTN   │                                              │
│ - Tryout     │                                              │
│ - History    │                                              │
│ - Reports    │                                              │
│ - Videos     │                                              │
│ - Admin      │                                              │
└──────────────┴──────────────────────────────────────────────┘
```

### Sidebar Menu Structure
```
👤 PROFIL PENGGUNA
├── Foto Profil
├── ID: [G/P/A]-2025-XXXX
└── Nama: [Nama User atau "Guest"]

📋 MENU UTAMA
├── Dashboard
├── Info PTN
├── Berita & Kegiatan
├── Tryout
├── History Test
├── Laporan Nilai
├── Raport
├── Rekomendasi Jurusan & PTN
├── Video
└── Latihan Soal

⚙️ MENU ADMIN (Admin only)
├── Manajemen User & Pengguna
├── Manajemen Kelas
└── Analisis Jawaban
```

## 📄 Detailed Page Specifications

### 1. Dashboard

#### Belum Login
- Welcome message & tagline
- Promotional banner
- Feature overview
- CTA buttons: [Login] [Try as Guest]
- Limited PTN info
- Latest news preview

#### Guest
- Welcome message
- Tryout banner (limited access)
- Available features preview
- [Upgrade to Premium] button
- Limited content previews

#### Premium
- Personalized welcome
- Premium status info
- Available tryouts
- Activity summary (avg score, completed tests)
- Recommendations
- Latest news

#### Admin
- Admin welcome
- System statistics:
  - Active users today
  - Total guest accounts
  - Total premium accounts
  - Active tryouts
- Sticky notes/tasks
- Quick actions

### 2. Tryout System

#### Tryout Card Structure
```
┌────────────────────────────────────────────┐
│   Paket: Tryout TPS SNBT 2025              │
│   Periode: 21–25 Mei 2025                  │
│   Total Soal: 90 | 120 Menit               │
│   Tipe Waktu: Blocktime                    │
│   Status: [Belum Dikerjakan/Selesai]       │
├────────────────────────────────────────────┤
│              [Mulai Tryout]                │
└────────────────────────────────────────────┘
```

#### Question Types Supported
1. **Multiple Choice (PG)**
   - 5 options (A-E)
   - Single correct answer
   - Randomized order per student

2. **Essay**
   - Text input field
   - Manual grading required

3. **Checkbox**
   - Multiple correct answers
   - Randomized order per student

#### Timer Types
1. **Blocktime**
   - Cannot move between subtests
   - Auto-advance when time expires
   - Cannot return to previous subtests

2. **Normal Time**
   - Can move between subtests
   - Confirmation modal before moving
   - Cannot return to previous subtests after moving

### 3. Reporting System

#### History Test
- **Guest**: Limited to 1 test result
- **Premium**: Full access to all test history
- **Admin**: Can view any user's history

#### Laporan Nilai (Score Reports)
- Detailed score breakdown per subtest
- Performance charts (radar, bar, line)
- National ranking comparison
- Export to PDF

#### Raport (Transcript)
- Comprehensive performance overview
- Multiple tryout comparison
- Subject-wise analysis
- Progress tracking over time

### 4. Content Management

#### Video System
- **Guest**: Blurred thumbnails, premium-only access
- **Premium**: Full video access with progress tracking
- **Admin**: Full access + management controls (add/edit/delete)

#### Info PTN
- University information database
- Program details with passing grades
- Admission statistics
- Search and filter capabilities

### 5. Admin Features

#### User Management
- User list with filters
- Role management
- Account activation/deactivation
- Activity logs

#### Class Management
- Create/edit classes
- Assign students to classes
- Class-based tryout distribution
- Performance monitoring

#### Answer Analysis
- Detailed answer breakdown
- Performance statistics
- Export capabilities
- Class-wise comparison

## 🛠️ Technical Requirements

### Frontend Technology Stack
- **Framework**: React.js / Next.js
- **UI Library**: Material-UI / Ant Design
- **State Management**: Redux / Zustand
- **Charts**: Chart.js / Recharts
- **PDF Generation**: jsPDF / React-PDF

### Backend Technology Stack
- **Runtime**: Node.js
- **Framework**: Express.js / NestJS
- **Database**: PostgreSQL / MySQL
- **ORM**: Prisma / TypeORM
- **File Storage**: AWS S3 / CloudFront
- **Authentication**: JWT / Passport.js

### Database Schema (Key Tables)
```sql
-- Users
users (id, email, name, role, status, created_at, updated_at)

-- Classes
classes (id, name, code, created_by, created_at, status)

-- Tryouts
tryouts (id, title, type, period_start, period_end, status)

-- Subtests
subtests (id, tryout_id, name, duration, order)

-- Questions
questions (id, subtest_id, type, content, options, correct_answer)

-- User Answers
user_answers (id, user_id, question_id, answer, is_correct, created_at)

-- User Tryouts
user_tryouts (id, user_id, tryout_id, start_time, end_time, score, status)
```

## 📅 Development Timeline

### Phase 1: Foundation (Weeks 1-4)
**Week 1-2: Project Setup**
- [ ] Project initialization
- [ ] Technology stack setup
- [ ] Database design & setup
- [ ] Basic authentication system
- [ ] Role-based access control

**Week 3-4: Core UI Components**
- [ ] Layout structure (Header, Sidebar, Main)
- [ ] Navigation system
- [ ] Basic dashboard for all roles
- [ ] User profile management

### Phase 2: Content Management (Weeks 5-8)
**Week 5-6: Static Content**
- [ ] Info PTN system
- [ ] News & Events system
- [ ] Video management system
- [ ] Basic content display

**Week 7-8: User Management**
- [ ] User registration/login
- [ ] Profile management
- [ ] Role switching
- [ ] Session management

### Phase 3: Tryout System (Weeks 9-16)
**Week 9-10: Question System**
- [ ] Question types implementation
- [ ] Answer validation
- [ ] Question randomization
- [ ] Basic question display

**Week 11-12: Tryout Engine**
- [ ] Timer implementation
- [ ] Auto-save functionality
- [ ] Navigation between questions
- [ ] Subtest management

**Week 13-14: Advanced Tryout Features**
- [ ] Blocktime vs Normal mode
- [ ] Answer review system
- [ ] Tryout submission
- [ ] Score calculation

**Week 15-16: Tryout Management**
- [ ] Admin tryout creation
- [ ] Tryout scheduling
- [ ] Result processing
- [ ] Performance optimization

### Phase 4: Reporting System (Weeks 17-20)
**Week 17-18: Basic Reports**
- [ ] History test display
- [ ] Basic score reports
- [ ] Answer analysis
- [ ] Export functionality

**Week 19-20: Advanced Analytics**
- [ ] Performance charts
- [ ] Comparison features
- [ ] Recommendation system
- [ ] Raport generation

### Phase 5: Admin Panel (Weeks 21-24)
**Week 21-22: User & Class Management**
- [ ] Admin dashboard
- [ ] User management interface
- [ ] Class creation & management
- [ ] Bulk operations

**Week 23-24: System Management**
- [ ] Answer analysis tools
- [ ] System monitoring
- [ ] Content management
- [ ] Performance optimization

### Phase 6: Testing & Deployment (Weeks 25-28)
**Week 25-26: Testing**
- [ ] Unit testing
- [ ] Integration testing
- [ ] User acceptance testing
- [ ] Performance testing

**Week 27-28: Deployment & Launch**
- [ ] Production deployment
- [ ] Security audit
- [ ] Performance optimization
- [ ] Documentation completion

## 🔒 Security Considerations

### Authentication & Authorization
- JWT token-based authentication
- Role-based access control (RBAC)
- Session management
- Password encryption (bcrypt)

### Data Protection
- Input validation & sanitization
- SQL injection prevention
- XSS protection
- CSRF protection

### Privacy & Compliance
- User data encryption
- Audit logging
- Data backup & recovery
- GDPR compliance considerations

## 📊 Performance Requirements

### Response Time
- Page load: < 3 seconds
- API response: < 500ms
- File upload: < 30 seconds (videos)
- Export generation: < 10 seconds

### Scalability
- Support 1000+ concurrent users
- Database optimization for large datasets
- CDN for static content delivery
- Load balancing for high availability

## 🚀 Deployment Strategy

### Environments
1. **Development**: Local development
2. **Staging**: Testing environment
3. **Production**: Live environment

### CI/CD Pipeline
- Automated testing
- Code quality checks
- Automated deployment
- Rollback capabilities

## 📝 Documentation Requirements

### Technical Documentation
- API documentation (Swagger/OpenAPI)
- Database schema documentation
- Code documentation
- Deployment guide

### User Documentation
- User manual for each role
- Admin guide
- FAQ section
- Video tutorials

---

*Dokumentasi ini akan terus diperbarui seiring dengan perkembangan project.* 