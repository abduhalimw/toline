# TOONLINE - Aplikasi Bimbel Online Tryout UTBK

> Aplikasi bimbel online yang menyediakan layanan tryout UTBK, latihan soal, video pembelajaran, dan manajemen siswa dengan sistem role-based access.

## 📋 Daftar Isi

- [Overview Project](#-overview-project)
- [Fitur Utama](#-fitur-utama)
- [Struktur Role & Permissions](#-struktur-role--permissions)
- [Timeline Development](#-timeline-development)
- [Quick Start](#-quick-start)
- [Dokumentasi Lengkap](#-dokumentasi-lengkap)
- [Tech Stack](#-tech-stack)
- [Contact](#-contact)

## 🎯 Overview Project

TOAPP adalah platform bimbel online yang dirancang khusus untuk persiapan UTBK (Ujian Tulis Berbasis Komputer). Platform ini menyediakan sistem tryout lengkap dengan berbagai fitur pendukung seperti analisis performa, rekomendasi jurusan, dan manajemen kelas.

### Target Users
- **Belum Login**: Visitor yang belum mendaftar (akses terbatas)
- **Guest**: User terdaftar gratis (akses terbatas untuk demo)
- **Premium**: User berbayar (akses penuh fitur)
- **Admin**: Pengelola sistem dan konten

## 🚀 Fitur Utama

### 🎓 Untuk Siswa
- **Tryout System**: Simulasi UTBK dengan timer dan berbagai tipe soal
- **Video Pembelajaran**: Materi belajar terstruktur per mata pelajaran
- **Latihan Soal**: Bank soal dengan pembahasan lengkap
- **Analisis Performa**: Laporan nilai dan grafik perkembangan
- **Rekomendasi Jurusan**: Saran PTN berdasarkan hasil tryout
- **History Test**: Riwayat semua tes yang pernah dikerjakan

### 👨‍🏫 Untuk Admin
- **User Management**: Kelola pengguna dan role
- **Class Management**: Buat dan kelola kelas siswa
- **Tryout Management**: Buat, edit, dan publish tryout
- **Content Management**: Kelola video, berita, dan info PTN
- **Answer Analysis**: Analisis jawaban siswa secara detail
- **Reporting**: Laporan performa sistem dan siswa

## 🔐 Struktur Role & Permissions

| Fitur | Belum Login | Guest | Premium | Admin |
|-------|-------------|-------|---------|-------|
| Dashboard | ✅ Terbatas | ✅ Terbatas | ✅ Penuh | ✅ Penuh |
| Tryout | ❌ | 🔒 1x Gratis | ✅ Unlimited | ✅ Penuh + Kelola |
| Video | ❌ | 🔒 Preview | ✅ Unlimited | ✅ Penuh + Kelola |
| Laporan Nilai | ❌ | 🔒 Contoh | ✅ Penuh | ✅ Semua User |
| Rekomendasi | ❌ | 🔒 Contoh | ✅ Personal | ✅ Semua User |
| User Management | ❌ | ❌ | ❌ | ✅ |
| Class Management | ❌ | ❌ | ❌ | ✅ |

**Legend:**
- ✅ = Akses penuh
- 🔒 = Akses terbatas/preview
- ❌ = Tidak ada akses

## 📅 Timeline Development

### Phase 1: Foundation (Minggu 1-4) - 4 Minggu
**Setup & Core Components**
- Project initialization & tech stack setup
- Database design & basic authentication
- Layout dasar (Header, Sidebar, Main Content)
- Dashboard untuk semua role
- User management dasar

**Deliverables:**
- ✅ Aplikasi bisa dijalankan
- ✅ User bisa login/register
- ✅ Role-based navigation working
- ✅ Dashboard menampilkan info sesuai role

### Phase 2: Content Management (Minggu 5-8) - 4 Minggu
**Static Content & User Management**
- Info PTN system (database & UI)
- News & Events management
- Video content management
- User profile & role management

**Deliverables:**
- ✅ Admin bisa kelola PTN info
- ✅ Admin bisa kelola berita/events
- ✅ Admin bisa kelola video
- ✅ User bisa lihat content sesuai role

### Phase 3: Tryout System (Minggu 9-16) - 8 Minggu
**Core Tryout Engine**
- Question types (Multiple Choice, Essay, Checkbox)
- Timer system (Blocktime vs Normal)
- Auto-save functionality
- Question navigation & review
- Admin tryout creation tools
- Scoring system

**Deliverables:**
- ✅ User bisa mengerjakan tryout
- ✅ Timer berjalan dengan benar
- ✅ Auto-save bekerja
- ✅ Admin bisa buat tryout
- ✅ Scoring otomatis

### Phase 4: Reporting & Analytics (Minggu 17-20) - 4 Minggu
**Performance Analysis**
- History test display
- Score reports dengan grafik
- Performance analytics
- Raport/transcript system
- Export functionality

**Deliverables:**
- ✅ User bisa lihat history test
- ✅ Laporan nilai dengan grafik
- ✅ Analytics performa
- ✅ Export PDF

### Phase 5: Advanced Features (Minggu 21-24) - 4 Minggu
**Admin Panel & Recommendations**
- Class management system
- Answer analysis tools
- Recommendation engine
- System monitoring

**Deliverables:**
- ✅ Admin bisa kelola kelas
- ✅ Analisis jawaban detail
- ✅ Rekomendasi jurusan otomatis
- ✅ Monitoring system

### Phase 6: Testing & Launch (Minggu 25-28) - 4 Minggu
**Quality Assurance & Deployment**
- Comprehensive testing
- Performance optimization
- Security audit
- Production deployment

**Deliverables:**
- ✅ All tests passing (80%+ coverage)
- ✅ Performance optimized
- ✅ Security audit passed
- ✅ Production deployment ready

**Total Duration: 28 Minggu (~7 Bulan)**

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- Redis 6+
- Git

### Installation

1. **Clone Repository**
```bash
git clone https://github.com/abduhalimw/toonline.git
cd toonline
```

2. **Setup Backend**
```bash
cd backend
npm install
cp .env.example .env
# Edit .env file with your database credentials
npm run db:migrate
npm run db:seed
npm run dev
```

3. **Setup Frontend**
```bash
cd ../frontend
npm install
cp .env.example .env.local
# Edit .env.local with API endpoints
npm run dev
```

4. **Access Application**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- Admin Panel: http://localhost:3000/admin

### Default Accounts
```
Admin:
Email: admin@toapp.com
Password: admin123

Premium User:
Email: premium@toapp.com
Password: premium123

Guest User:
Email: guest@toapp.com
Password: guest123
```

## 📚 Dokumentasi Lengkap

### 📖 Main Documentation
- **[TOAPP_Documentation.md](./TOAPP_Documentation.md)** - Dokumentasi utama lengkap
- **[TOAPP_Feature_Breakdown.md](./TOAPP_Feature_Breakdown.md)** - Detail breakdown setiap fitur
- **[TOAPP_Development_Rules.md](./TOAPP_Development_Rules.md)** - Rules & guidelines development

### 🔧 Technical Docs
- **[API Documentation](./docs/api/)** - REST API endpoints
- **[Database Schema](./docs/database/)** - Database design & relationships
- **[UI Components](./docs/components/)** - Reusable component library
- **[Testing Guide](./docs/testing/)** - Testing strategies & examples

### 👨‍💻 Developer Guides
- **[Setup Guide](./docs/setup/)** - Detailed setup instructions
- **[Deployment Guide](./docs/deployment/)** - Production deployment
- **[Contributing Guide](./docs/contributing/)** - How to contribute
- **[Security Guide](./docs/security/)** - Security best practices

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 18 + TypeScript
- **Styling**: Styled Components + Design System
- **State Management**: Zustand + React Query
- **UI Library**: Ant Design / Material-UI
- **Charts**: Recharts / Chart.js
- **Testing**: Jest + React Testing Library

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js + TypeScript
- **Database**: PostgreSQL + Prisma ORM
- **Caching**: Redis
- **Authentication**: JWT + Passport.js
- **File Storage**: AWS S3 / Local Storage
- **Testing**: Jest + Supertest

### DevOps
- **CI/CD**: GitHub Actions
- **Containerization**: Docker + Docker Compose
- **Monitoring**: Winston + Morgan
- **Documentation**: Swagger/OpenAPI
- **Code Quality**: ESLint + Prettier + Husky

## 📊 Key Features Deep Dive

### 🎯 Tryout System
- **Multiple Question Types**: PG, Essay, Checkbox
- **Advanced Timer**: Blocktime vs Normal mode
- **Auto-save**: Jawaban disimpan otomatis setiap 30 detik
- **Smart Navigation**: Question status tracking
- **Randomization**: Soal dan opsi diacak per siswa
- **Real-time Scoring**: Nilai langsung tersedia

### 📈 Analytics & Reporting
- **Performance Charts**: Radar, Bar, Line charts
- **Progress Tracking**: Trend analysis over time
- **Comparative Analysis**: User vs National average
- **Detailed Breakdown**: Per subtest performance
- **Export Options**: PDF, Excel reports

### 🎓 Recommendation Engine
- **AI-Powered**: Based on performance patterns
- **Multi-factor Analysis**: Scores + interests + strengths
- **PTN Database**: Comprehensive university data
- **Passing Grade Prediction**: Realistic target setting
- **Career Guidance**: Future prospects information

## 🔒 Security Features

- **Role-Based Access Control (RBAC)**
- **JWT Authentication** with refresh tokens
- **Input Validation & Sanitization**
- **SQL Injection Prevention**
- **XSS Protection**
- **Rate Limiting** per user/endpoint
- **Audit Logging** for admin actions
- **Data Encryption** for sensitive information

## 📱 Responsive Design

- **Mobile-First Approach**
- **Tablet Optimization**
- **Desktop Enhancement**
- **Touch-Friendly Interface**
- **Offline Capability** (untuk tryout berlangsung)

## 🚀 Performance Optimizations

- **Code Splitting** & Lazy Loading
- **Image Optimization** & CDN
- **Database Indexing** & Query Optimization
- **Redis Caching** for frequent data
- **Bundle Size Optimization**
- **Progressive Web App (PWA)** features

## 📞 Contact & Support

### Development Team
- **Project Manager**: [Your Name]
- **Lead Developer**: [Your Name]
- **UI/UX Designer**: [Your Name]
- **DevOps Engineer**: [Your Name]

### Communication Channels
- **Slack**: #toapp-development
- **Email**: dev@toapp.com
- **GitHub Issues**: For bug reports and feature requests
- **Weekly Standup**: Senin 09:00 WIB

### Getting Help
1. **Documentation**: Check dokumentasi terkait dulu
2. **Search Issues**: Cari di GitHub issues existing
3. **Ask Team**: Post di Slack channel
4. **Create Issue**: Jika belum ada, buat GitHub issue baru

---

## 📝 Notes untuk Developer

### Before Starting Development
- [ ] Baca semua dokumentasi yang tersedia
- [ ] Setup development environment sesuai panduan
- [ ] Join communication channels
- [ ] Understand project rules & coding standards
- [ ] Review wireframe dan requirements

### Development Workflow
1. **Create feature branch** dari `develop`
2. **Write tests** untuk fitur baru
3. **Implement feature** mengikuti coding standards
4. **Test thoroughly** - unit, integration, manual
5. **Create pull request** dengan description lengkap
6. **Code review** dengan team
7. **Merge after approval**

### Quality Gates
- ✅ All tests must pass (minimum 80% coverage)
- ✅ No linting errors
- ✅ TypeScript compilation success
- ✅ Security review passed
- ✅ Performance impact assessed
- ✅ Documentation updated

---

**Happy Coding! 🚀**

*Dokumentasi ini akan terus diperbarui seiring perkembangan project. Pastikan selalu menggunakan versi terbaru.* 