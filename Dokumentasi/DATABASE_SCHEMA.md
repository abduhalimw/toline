# TOAPP - Database Schema Documentation

## 📋 Overview

Dokumentasi ini menjelaskan struktur database untuk aplikasi TOAPP (Tryout Online App) yang telah dioptimasi sesuai dengan standar profesional dan best practices dalam database design.

## 🎯 Analysis & Improvements dari Schema Original

### Issues pada Schema Original:
1. **Missing session management** - Tidak ada table untuk tracking user sessions
2. **Limited question handling** - Questions table terlalu rigid untuk different question types  
3. **No soft delete** - Missing soft delete capability untuk data recovery
4. **Basic indexing** - Kurang strategic indexing untuk performance
5. **Missing audit trail** - Tidak ada logging untuk admin actions
6. **No content management** - Missing tables untuk news/events
7. **Limited user tracking** - Tidak ada progress tracking untuk videos dan activities

### Improvements yang Diterapkan:
1. **UUID primary keys** untuk better scalability dan distributed systems
2. **Normalized question options** ke separate table untuk flexibility
3. **Added session management** untuk tryout state tracking
4. **Added audit logging** untuk security dan compliance
5. **Added content management** tables untuk news, events, videos
6. **Strategic indexing** untuk query performance optimization
7. **Soft delete support** untuk data recovery capabilities
8. **Comprehensive constraints** untuk data integrity

## 🗄️ Enhanced Database Schema

### 1. Core User Management

#### Users Table (Enhanced)
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    role user_role_enum NOT NULL DEFAULT 'guest',
    status user_status_enum NOT NULL DEFAULT 'active',
    email_verified_at TIMESTAMP,
    avatar_url VARCHAR(500),
    premium_until TIMESTAMP,
    last_login_at TIMESTAMP,
    login_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

CREATE TYPE user_role_enum AS ENUM ('guest', 'premium', 'admin');
CREATE TYPE user_status_enum AS ENUM ('active', 'inactive', 'suspended');

-- Strategic indexes untuk performance
CREATE INDEX idx_users_email ON users(email) WHERE deleted_at IS NULL;
CREATE INDEX idx_users_role_status ON users(role, status) WHERE deleted_at IS NULL;
CREATE INDEX idx_users_premium_until ON users(premium_until) WHERE deleted_at IS NULL;
CREATE INDEX idx_users_last_login ON users(last_login_at) WHERE deleted_at IS NULL;
```

**Key Improvements:**
- UUID primary keys untuk distributed systems support
- Email verification tracking untuk security
- Premium subscription management dengan expiry tracking
- Login analytics dengan count dan timestamp
- Soft delete support dengan deleted_at
- Strategic indexing untuk common queries

#### Classes Table (Enhanced)
```sql
CREATE TABLE classes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    code VARCHAR(50) NOT NULL UNIQUE,
    description TEXT,
    status class_status_enum NOT NULL DEFAULT 'active',
    max_students INTEGER DEFAULT 50,
    current_students INTEGER DEFAULT 0,
    created_by UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

CREATE TYPE class_status_enum AS ENUM ('active', 'inactive', 'archived');

-- Indexes untuk efficient queries
CREATE INDEX idx_classes_status ON classes(status) WHERE deleted_at IS NULL;
CREATE INDEX idx_classes_created_by ON classes(created_by) WHERE deleted_at IS NULL;
CREATE INDEX idx_classes_code ON classes(code) WHERE deleted_at IS NULL;
```

#### Class Members (Junction Table - Enhanced)
```sql
CREATE TABLE class_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    class_id UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status member_status_enum NOT NULL DEFAULT 'active',
    assigned_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(class_id, user_id)
);

CREATE TYPE member_status_enum AS ENUM ('active', 'inactive', 'removed');

-- Indexes untuk efficient joins
CREATE INDEX idx_class_members_class_id ON class_members(class_id);
CREATE INDEX idx_class_members_user_id ON class_members(user_id);
CREATE INDEX idx_class_members_status ON class_members(status);
```

### 2. Enhanced Tryout System

#### Tryouts Table (Major Enhancement)
```sql
CREATE TABLE tryouts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    instructions TEXT,
    type tryout_type_enum NOT NULL,
    timer_type timer_type_enum NOT NULL DEFAULT 'blocktime',
    period_start TIMESTAMP NOT NULL,
    period_end TIMESTAMP NOT NULL,
    status tryout_status_enum NOT NULL DEFAULT 'draft',
    total_duration_minutes INTEGER NOT NULL,
    passing_score INTEGER DEFAULT 0,
    max_attempts INTEGER DEFAULT 1,
    randomize_questions BOOLEAN DEFAULT TRUE,
    show_results_immediately BOOLEAN DEFAULT TRUE,
    allow_review BOOLEAN DEFAULT TRUE,
    target_classes UUID[],
    created_by UUID NOT NULL REFERENCES users(id),
    published_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP,
    
    CHECK (period_end > period_start),
    CHECK (total_duration_minutes > 0),
    CHECK (passing_score >= 0),
    CHECK (max_attempts > 0)
);

CREATE TYPE tryout_type_enum AS ENUM ('snbt', 'saintek', 'soshum', 'mixed', 'custom');
CREATE TYPE timer_type_enum AS ENUM ('blocktime', 'normal');
CREATE TYPE tryout_status_enum AS ENUM ('draft', 'published', 'archived', 'paused');

-- Strategic indexes untuk complex queries
CREATE INDEX idx_tryouts_status_period ON tryouts(status, period_start, period_end) WHERE deleted_at IS NULL;
CREATE INDEX idx_tryouts_created_by ON tryouts(created_by) WHERE deleted_at IS NULL;
CREATE INDEX idx_tryouts_type ON tryouts(type) WHERE deleted_at IS NULL;
CREATE INDEX idx_tryouts_published ON tryouts(published_at) WHERE deleted_at IS NULL;
```

#### Subtests Table (Enhanced)
```sql
CREATE TABLE subtests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tryout_id UUID NOT NULL REFERENCES tryouts(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    instructions TEXT,
    duration_minutes INTEGER NOT NULL,
    order_number INTEGER NOT NULL,
    passing_score INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CHECK (duration_minutes > 0),
    CHECK (order_number > 0),
    CHECK (passing_score >= 0),
    UNIQUE(tryout_id, order_number)
);

-- Indexes untuk navigation dan ordering
CREATE INDEX idx_subtests_tryout_id ON subtests(tryout_id);
CREATE INDEX idx_subtests_order ON subtests(tryout_id, order_number);
```

#### Questions Table (Normalized)
```sql
CREATE TABLE questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subtest_id UUID NOT NULL REFERENCES subtests(id) ON DELETE CASCADE,
    type question_type_enum NOT NULL,
    question_text TEXT NOT NULL,
    question_image_url VARCHAR(500),
    explanation TEXT,
    explanation_video_url VARCHAR(500),
    difficulty_level difficulty_enum DEFAULT 'medium',
    points INTEGER DEFAULT 1,
    time_limit_seconds INTEGER,
    order_number INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CHECK (order_number > 0),
    CHECK (points > 0),
    UNIQUE(subtest_id, order_number)
);

CREATE TYPE question_type_enum AS ENUM ('multiple_choice', 'essay', 'checkbox', 'short_answer');
CREATE TYPE difficulty_enum AS ENUM ('easy', 'medium', 'hard');

-- Indexes untuk efficient querying
CREATE INDEX idx_questions_subtest_id ON questions(subtest_id);
CREATE INDEX idx_questions_type ON questions(type);
CREATE INDEX idx_questions_difficulty ON questions(difficulty_level);
```

#### Question Options Table (NEW - Critical Normalization)
```sql
CREATE TABLE question_options (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
    option_label VARCHAR(10) NOT NULL, -- A, B, C, D, E
    option_text TEXT NOT NULL,
    option_image_url VARCHAR(500),
    is_correct BOOLEAN NOT NULL DEFAULT FALSE,
    order_number INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CHECK (order_number > 0),
    UNIQUE(question_id, option_label),
    UNIQUE(question_id, order_number)
);

-- Indexes untuk efficient option handling
CREATE INDEX idx_question_options_question_id ON question_options(question_id);
CREATE INDEX idx_question_options_correct ON question_options(question_id, is_correct);
```

**Key Innovation**: Memisahkan options dari questions table memungkinkan:
- Variable number of options per question
- Support untuk checkbox questions dengan multiple correct answers
- Better normalization dan reduced redundancy
- Easier option management untuk admin

### 3. Session & Answer Management (Critical Addition)

#### Tryout Sessions Table (NEW - Essential)
```sql
CREATE TABLE tryout_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    tryout_id UUID NOT NULL REFERENCES tryouts(id),
    started_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ended_at TIMESTAMP,
    current_subtest_id UUID REFERENCES subtests(id),
    current_question_id UUID REFERENCES questions(id),
    time_remaining_seconds INTEGER,
    status session_status_enum NOT NULL DEFAULT 'in_progress',
    attempt_number INTEGER NOT NULL DEFAULT 1,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CHECK (attempt_number > 0),
    UNIQUE(user_id, tryout_id, attempt_number)
);

CREATE TYPE session_status_enum AS ENUM ('in_progress', 'completed', 'expired', 'abandoned', 'paused');

-- Strategic indexes untuk session management
CREATE INDEX idx_tryout_sessions_user_tryout ON tryout_sessions(user_id, tryout_id);
CREATE INDEX idx_tryout_sessions_status ON tryout_sessions(status);
CREATE INDEX idx_tryout_sessions_started ON tryout_sessions(started_at);
CREATE INDEX idx_tryout_sessions_current ON tryout_sessions(current_subtest_id, current_question_id) WHERE status = 'in_progress';
```

**Critical Features:**
- Supports session recovery setelah disconnect
- Tracks current position dalam tryout
- Supports multiple attempts per user
- Security tracking dengan IP dan user agent
- State persistence untuk timer dan navigation

#### User Answers Table (Completely Redesigned)
```sql
CREATE TABLE user_answers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES tryout_sessions(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES questions(id),
    user_id UUID NOT NULL REFERENCES users(id),
    answer_text TEXT,
    selected_options TEXT[], -- Array untuk multiple selections
    is_marked_for_review BOOLEAN DEFAULT FALSE,
    time_spent_seconds INTEGER DEFAULT 0,
    is_correct BOOLEAN,
    points_earned INTEGER DEFAULT 0,
    answered_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(session_id, question_id),
    CHECK (time_spent_seconds >= 0),
    CHECK (points_earned >= 0)
);

-- Strategic indexes untuk answer analysis
CREATE INDEX idx_user_answers_session ON user_answers(session_id);
CREATE INDEX idx_user_answers_user_question ON user_answers(user_id, question_id);
CREATE INDEX idx_user_answers_correct ON user_answers(is_correct) WHERE is_correct IS NOT NULL;
CREATE INDEX idx_user_answers_marked ON user_answers(session_id, is_marked_for_review) WHERE is_marked_for_review = TRUE;
```

#### Tryout Results Table (NEW - Analytics Powerhouse)
```sql
CREATE TABLE tryout_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES tryout_sessions(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id),
    tryout_id UUID NOT NULL REFERENCES tryouts(id),
    raw_score INTEGER NOT NULL DEFAULT 0,
    scaled_score DECIMAL(6,2),
    percentile DECIMAL(5,2),
    total_questions INTEGER NOT NULL,
    correct_answers INTEGER NOT NULL DEFAULT 0,
    wrong_answers INTEGER NOT NULL DEFAULT 0,
    unanswered INTEGER NOT NULL DEFAULT 0,
    total_points INTEGER DEFAULT 0,
    earned_points INTEGER DEFAULT 0,
    time_taken_minutes INTEGER,
    rank_position INTEGER,
    total_participants INTEGER,
    grade VARCHAR(10),
    passed BOOLEAN,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CHECK (raw_score >= 0),
    CHECK (total_questions > 0),
    CHECK (correct_answers >= 0),
    CHECK (wrong_answers >= 0),
    CHECK (unanswered >= 0),
    CHECK (correct_answers + wrong_answers + unanswered = total_questions),
    CHECK (earned_points <= total_points)
);

-- Analytics-optimized indexes
CREATE INDEX idx_tryout_results_user ON tryout_results(user_id);
CREATE INDEX idx_tryout_results_tryout ON tryout_results(tryout_id);
CREATE INDEX idx_tryout_results_score ON tryout_results(scaled_score DESC);
CREATE INDEX idx_tryout_results_percentile ON tryout_results(percentile DESC);
CREATE INDEX idx_tryout_results_rank ON tryout_results(tryout_id, rank_position);
```

### 4. Content Management System (NEW)

#### Videos Table (Enhanced)
```sql
CREATE TABLE videos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    subject VARCHAR(100) NOT NULL,
    topic VARCHAR(100),
    grade_level VARCHAR(50),
    video_url VARCHAR(500) NOT NULL,
    thumbnail_url VARCHAR(500),
    duration_seconds INTEGER,
    view_count INTEGER DEFAULT 0,
    like_count INTEGER DEFAULT 0,
    status content_status_enum NOT NULL DEFAULT 'active',
    is_premium BOOLEAN DEFAULT FALSE,
    uploaded_by UUID NOT NULL REFERENCES users(id),
    published_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP,
    
    CHECK (duration_seconds >= 0),
    CHECK (view_count >= 0),
    CHECK (like_count >= 0)
);

CREATE TYPE content_status_enum AS ENUM ('active', 'inactive', 'draft', 'archived');

-- Content discovery indexes
CREATE INDEX idx_videos_subject ON videos(subject) WHERE deleted_at IS NULL AND status = 'active';
CREATE INDEX idx_videos_status ON videos(status) WHERE deleted_at IS NULL;
CREATE INDEX idx_videos_premium ON videos(is_premium, status) WHERE deleted_at IS NULL;
CREATE INDEX idx_videos_popularity ON videos(view_count DESC, like_count DESC) WHERE deleted_at IS NULL;
```

#### Video Progress Table (NEW - User Experience)
```sql
CREATE TABLE video_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    video_id UUID NOT NULL REFERENCES videos(id),
    watched_duration_seconds INTEGER NOT NULL DEFAULT 0,
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    completion_percentage DECIMAL(5,2) DEFAULT 0.00,
    last_watched_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(user_id, video_id),
    CHECK (watched_duration_seconds >= 0),
    CHECK (completion_percentage >= 0 AND completion_percentage <= 100)
);

-- Progress tracking indexes
CREATE INDEX idx_video_progress_user ON video_progress(user_id);
CREATE INDEX idx_video_progress_video ON video_progress(video_id);
CREATE INDEX idx_video_progress_completed ON video_progress(user_id, completed);
```

#### News Events Table (NEW)
```sql
CREATE TABLE news_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    excerpt TEXT,
    type news_type_enum NOT NULL,
    category VARCHAR(100),
    thumbnail_url VARCHAR(500),
    external_link VARCHAR(500),
    publish_date TIMESTAMP NOT NULL,
    status content_status_enum NOT NULL DEFAULT 'draft',
    is_featured BOOLEAN DEFAULT FALSE,
    view_count INTEGER DEFAULT 0,
    created_by UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP,
    
    CHECK (view_count >= 0)
);

CREATE TYPE news_type_enum AS ENUM ('news', 'event', 'announcement', 'tutorial');

-- Content management indexes
CREATE INDEX idx_news_events_type ON news_events(type) WHERE deleted_at IS NULL;
CREATE INDEX idx_news_events_status ON news_events(status) WHERE deleted_at IS NULL;
CREATE INDEX idx_news_events_publish_date ON news_events(publish_date DESC) WHERE deleted_at IS NULL;
CREATE INDEX idx_news_events_featured ON news_events(is_featured, publish_date DESC) WHERE deleted_at IS NULL;
```

### 5. Academic Information System (Enhanced)

#### PTNs Table (Comprehensive)
```sql
CREATE TABLE ptns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    short_name VARCHAR(50),
    location VARCHAR(255) NOT NULL,
    province VARCHAR(100) NOT NULL,
    type ptn_type_enum NOT NULL,
    website VARCHAR(500),
    logo_url VARCHAR(500),
    description TEXT,
    accreditation accreditation_enum,
    established_year INTEGER,
    student_count INTEGER,
    faculty_count INTEGER,
    ranking_national INTEGER,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP,
    
    CHECK (established_year > 1900),
    CHECK (student_count >= 0),
    CHECK (faculty_count >= 0)
);

CREATE TYPE ptn_type_enum AS ENUM ('PTN', 'PTS');
CREATE TYPE accreditation_enum AS ENUM ('A', 'B', 'C', 'Baik', 'Baik Sekali', 'Unggul');

-- Academic search indexes
CREATE INDEX idx_ptns_type ON ptns(type) WHERE deleted_at IS NULL;
CREATE INDEX idx_ptns_province ON ptns(province) WHERE deleted_at IS NULL;
CREATE INDEX idx_ptns_accreditation ON ptns(accreditation) WHERE deleted_at IS NULL;
CREATE INDEX idx_ptns_ranking ON ptns(ranking_national) WHERE deleted_at IS NULL;
```

#### Study Programs Table (Renamed & Enhanced)
```sql
CREATE TABLE study_programs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ptn_id UUID NOT NULL REFERENCES ptns(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    faculty VARCHAR(255),
    department VARCHAR(255),
    degree degree_enum NOT NULL,
    field field_enum NOT NULL,
    duration_years INTEGER DEFAULT 4,
    passing_grade DECIMAL(5,2),
    capacity INTEGER,
    applicants_last_year INTEGER,
    accepted_last_year INTEGER,
    competition_ratio DECIMAL(6,2),
    accreditation accreditation_enum,
    description TEXT,
    career_prospects TEXT,
    curriculum_highlights TEXT[],
    tuition_fee_per_year DECIMAL(12,2),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP,
    
    CHECK (passing_grade >= 0 AND passing_grade <= 100),
    CHECK (capacity > 0),
    CHECK (applicants_last_year >= 0),
    CHECK (accepted_last_year >= 0),
    CHECK (duration_years > 0),
    CHECK (tuition_fee_per_year >= 0)
);

CREATE TYPE degree_enum AS ENUM ('D3', 'D4', 'S1', 'S2', 'S3');
CREATE TYPE field_enum AS ENUM ('saintek', 'soshum', 'mixed');

-- Academic discovery indexes
CREATE INDEX idx_study_programs_ptn ON study_programs(ptn_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_study_programs_field ON study_programs(field) WHERE deleted_at IS NULL;
CREATE INDEX idx_study_programs_degree ON study_programs(degree) WHERE deleted_at IS NULL;
CREATE INDEX idx_study_programs_passing_grade ON study_programs(passing_grade) WHERE deleted_at IS NULL;
CREATE INDEX idx_study_programs_competition ON study_programs(competition_ratio) WHERE deleted_at IS NULL;
```

### 6. Recommendation System (NEW - AI-Ready)

#### User Recommendations Table
```sql
CREATE TABLE user_recommendations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    study_program_id UUID NOT NULL REFERENCES study_programs(id),
    match_score DECIMAL(5,2) NOT NULL,
    reasoning TEXT[],
    strength_factors TEXT[],
    weakness_factors TEXT[],
    predicted_score DECIMAL(5,2),
    competitiveness competitiveness_enum,
    success_probability DECIMAL(5,2),
    calculated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    based_on_tryouts UUID[],
    status recommendation_status_enum DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CHECK (match_score >= 0 AND match_score <= 100),
    CHECK (predicted_score >= 0 AND predicted_score <= 800),
    CHECK (success_probability >= 0 AND success_probability <= 100)
);

CREATE TYPE competitiveness_enum AS ENUM ('low', 'medium', 'high', 'very_high');
CREATE TYPE recommendation_status_enum AS ENUM ('active', 'outdated', 'archived', 'dismissed');

-- Recommendation indexes
CREATE INDEX idx_user_recommendations_user ON user_recommendations(user_id);
CREATE INDEX idx_user_recommendations_program ON user_recommendations(study_program_id);
CREATE INDEX idx_user_recommendations_score ON user_recommendations(user_id, match_score DESC);
CREATE INDEX idx_user_recommendations_calculated ON user_recommendations(calculated_at) WHERE status = 'active';
```

### 7. System Management & Audit (Essential)

#### Audit Logs Table
```sql
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(50) NOT NULL,
    resource_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    session_id VARCHAR(255),
    severity audit_severity_enum DEFAULT 'info',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TYPE audit_severity_enum AS ENUM ('info', 'warning', 'error', 'critical');

-- Audit tracking indexes
CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_resource ON audit_logs(resource_type, resource_id);
CREATE INDEX idx_audit_logs_created ON audit_logs(created_at);
CREATE INDEX idx_audit_logs_severity ON audit_logs(severity, created_at);
```

#### System Settings Table (NEW)
```sql
CREATE TABLE system_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key VARCHAR(100) NOT NULL UNIQUE,
    value TEXT,
    description TEXT,
    type setting_type_enum DEFAULT 'string',
    is_public BOOLEAN DEFAULT FALSE,
    updated_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TYPE setting_type_enum AS ENUM ('string', 'integer', 'boolean', 'json', 'float');

-- Settings lookup index
CREATE INDEX idx_system_settings_key ON system_settings(key);
CREATE INDEX idx_system_settings_public ON system_settings(is_public) WHERE is_public = TRUE;
```

## 📊 Database Relationships Overview

```
Users (1) ──┬── (M) Class_Members (M) ── (1) Classes
            ├── (M) Tryout_Sessions ── (1) Tryouts ── (M) Subtests ── (M) Questions ── (M) Question_Options
            ├── (M) User_Answers
            ├── (M) Tryout_Results  
            ├── (M) Video_Progress ── (1) Videos
            ├── (M) User_Recommendations ── (1) Study_Programs ── (1) PTNs
            └── (M) Audit_Logs

News_Events ── (standalone content)
System_Settings ── (standalone configuration)
```

## 🚀 Performance Optimization Strategies

### 1. Strategic Composite Indexing
```sql
-- Complex query optimization
CREATE INDEX idx_tryouts_active_period ON tryouts(status, period_start, period_end) 
WHERE status = 'published' AND deleted_at IS NULL;

CREATE INDEX idx_user_performance ON tryout_results(user_id, scaled_score DESC, created_at DESC);

CREATE INDEX idx_leaderboard ON tryout_results(tryout_id, rank_position) 
WHERE rank_position IS NOT NULL;
```

### 2. Materialized Views untuk Analytics
```sql
-- User performance summary view
CREATE MATERIALIZED VIEW user_performance_summary AS
SELECT 
    u.id,
    u.name,
    u.role,
    COUNT(tr.id) as total_tryouts,
    AVG(tr.scaled_score) as avg_score,
    MAX(tr.scaled_score) as best_score,
    AVG(tr.percentile) as avg_percentile,
    COUNT(CASE WHEN tr.passed = TRUE THEN 1 END) as passed_count,
    COUNT(CASE WHEN vp.completed = TRUE THEN 1 END) as videos_completed
FROM users u
LEFT JOIN tryout_results tr ON u.id = tr.user_id
LEFT JOIN video_progress vp ON u.id = vp.user_id
WHERE u.deleted_at IS NULL
GROUP BY u.id, u.name, u.role;

CREATE UNIQUE INDEX ON user_performance_summary(id);
```

### 3. Partitioning untuk Large Tables
```sql
-- Monthly partitioning untuk audit logs
CREATE TABLE audit_logs_y2025m01 PARTITION OF audit_logs
FOR VALUES FROM ('2025-01-01') TO ('2025-02-01');

-- Quarterly partitioning untuk user answers
CREATE TABLE user_answers_y2025q1 PARTITION OF user_answers
FOR VALUES FROM ('2025-01-01') TO ('2025-04-01');
```

## 🔒 Security & Compliance

### 1. Row Level Security
```sql
-- Enable RLS pada sensitive tables
ALTER TABLE user_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE tryout_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE video_progress ENABLE ROW LEVEL SECURITY;

-- Policy untuk data isolation
CREATE POLICY user_data_isolation ON user_answers
FOR ALL TO app_user
USING (user_id = current_setting('app.current_user_id')::UUID);
```

### 2. Audit Triggers
```sql
-- Automatic audit logging function
CREATE OR REPLACE FUNCTION audit_trigger()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO audit_logs (
        user_id, action, resource_type, resource_id,
        old_values, new_values, created_at
    ) VALUES (
        current_setting('app.current_user_id', TRUE)::UUID,
        TG_OP,
        TG_TABLE_NAME,
        COALESCE(NEW.id, OLD.id),
        CASE WHEN TG_OP = 'DELETE' THEN to_jsonb(OLD) ELSE NULL END,
        CASE WHEN TG_OP IN ('INSERT', 'UPDATE') THEN to_jsonb(NEW) ELSE NULL END,
        CURRENT_TIMESTAMP
    );
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Apply ke critical tables
CREATE TRIGGER users_audit_trigger
    AFTER INSERT OR UPDATE OR DELETE ON users
    FOR EACH ROW EXECUTE FUNCTION audit_trigger();
```

## 📈 Migration & Maintenance Strategy

### Migration Phases:
1. **Phase 1**: Core tables (users, classes, basic tryouts)
2. **Phase 2**: Question system normalization
3. **Phase 3**: Session management & advanced features
4. **Phase 4**: Content management system
5. **Phase 5**: Recommendations & analytics
6. **Phase 6**: Audit & system management

### Maintenance Schedule:
- **Daily**: ANALYZE untuk updated statistics
- **Weekly**: Cleanup expired sessions
- **Monthly**: Archive old audit logs, refresh materialized views
- **Quarterly**: Index maintenance, performance review

## 📋 Key Improvements Summary

### 🎯 **Scalability Enhancements**
- UUID primary keys untuk distributed systems
- Strategic partitioning untuk large datasets
- Materialized views untuk complex analytics
- Optimized indexing strategy

### 🔒 **Security & Compliance**
- Row Level Security policies
- Comprehensive audit logging
- Soft delete untuk data recovery
- GDPR-ready dengan proper deletion handling

### ⚡ **Performance Optimizations**
- Strategic composite indexes
- Query-optimized table design
- Efficient relationship mapping
- Minimized redundancy through normalization

### 🛡️ **Data Integrity**
- Comprehensive foreign key constraints
- Check constraints untuk business rules
- Unique constraints preventing duplicates
- Proper data type selections

### 🔧 **Maintainability**
- Clear naming conventions
- Proper normalization to 3NF
- Extensible design untuk future features
- Well-documented relationships

---

**Schema ini dirancang untuk mendukung aplikasi TOAPP yang scalable, secure, dan maintainable dengan capabilities untuk:**
- High-performance tryout system
- Comprehensive user analytics
- Flexible content management
- AI-ready recommendation engine
- Enterprise-level audit & compliance

*Regular monitoring dan optimization diperlukan seiring pertumbuhan data dan user base.*
