# TOAPP - Feature Breakdown Detail

## 📚 Detailed Feature Specifications

### 1. Authentication System

#### 1.1 User Registration
```typescript
interface UserRegistration {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: 'guest' | 'premium'; // Default: guest
}
```

**Validation Rules:**
- Email must be unique
- Password min 8 characters
- Name required, min 3 characters
- Email format validation

#### 1.2 Login System
```typescript
interface LoginRequest {
  email: string;
  password: string;
}

interface LoginResponse {
  token: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    status: 'active' | 'inactive';
  };
}
```

#### 1.3 Role-Based Access
```typescript
enum UserRole {
  UNREGISTERED = 'unregistered',
  GUEST = 'guest',
  PREMIUM = 'premium',
  ADMIN = 'admin'
}

interface Permission {
  feature: string;
  access: 'none' | 'limited' | 'full';
}
```

### 2. Dashboard System

#### 2.1 Dashboard Components by Role

**Belum Login Dashboard:**
```typescript
interface UnregisteredDashboard {
  welcomeMessage: string;
  tagline: string;
  promotionalBanner: {
    title: string;
    description: string;
    imageUrl: string;
  };
  featureOverview: FeatureCard[];
  ctaButtons: {
    login: string;
    tryAsGuest: string;
  };
  limitedPtnInfo: PtnPreview[];
  latestNews: NewsPreview[];
}
```

**Guest Dashboard:**
```typescript
interface GuestDashboard {
  welcomeMessage: string;
  tryoutBanner: {
    title: string;
    description: string;
    limitations: string;
  };
  availableFeatures: LimitedFeature[];
  upgradePrompt: {
    message: string;
    benefits: string[];
    ctaButton: string;
  };
  previewContent: {
    ptnInfo: PtnPreview[];
    news: NewsPreview[];
  };
}
```

**Premium Dashboard:**
```typescript
interface PremiumDashboard {
  personalizedWelcome: {
    userName: string;
    message: string;
  };
  premiumStatus: {
    activeUntil: Date;
    remainingDays: number;
  };
  availableTryouts: TryoutCard[];
  activitySummary: {
    averageScore: number;
    completedTests: number;
    recommendations: string[];
  };
  notifications: Notification[];
  latestNews: NewsPreview[];
}
```

**Admin Dashboard:**
```typescript
interface AdminDashboard {
  adminWelcome: {
    adminName: string;
    message: string;
  };
  systemStatistics: {
    activeUsersToday: number;
    totalGuestAccounts: number;
    totalPremiumAccounts: number;
    activeTryouts: number;
  };
  stickyNotes: Task[];
  quickActions: AdminAction[];
}
```

### 3. Tryout System

#### 3.1 Tryout Structure
```typescript
interface Tryout {
  id: string;
  title: string;
  type: 'blocktime' | 'normal';
  periodStart: Date;
  periodEnd: Date;
  subtests: Subtest[];
  status: 'draft' | 'published' | 'archived';
  totalQuestions: number;
  totalDuration: number; // in minutes
  createdBy: string;
  targetClasses?: string[];
}

interface Subtest {
  id: string;
  tryoutId: string;
  name: string;
  duration: number; // in minutes
  questions: Question[];
  order: number;
}

interface Question {
  id: string;
  subtestId: string;
  type: 'multiple_choice' | 'essay' | 'checkbox';
  content: string;
  options?: Option[]; // For MC and checkbox
  correctAnswer: string | string[]; // Single for MC, multiple for checkbox
  explanation?: string;
  order: number;
}

interface Option {
  id: string;
  label: string; // A, B, C, D, E
  content: string;
}
```

#### 3.2 Tryout Session Management
```typescript
interface TryoutSession {
  id: string;
  userId: string;
  tryoutId: string;
  startTime: Date;
  endTime?: Date;
  currentSubtest: number;
  currentQuestion: number;
  answers: UserAnswer[];
  status: 'in_progress' | 'completed' | 'expired';
  timeRemaining: number; // in seconds
}

interface UserAnswer {
  questionId: string;
  answer: string | string[];
  isMarkedForReview: boolean;
  answeredAt: Date;
  isCorrect?: boolean; // Calculated after submission
}
```

#### 3.3 Timer Implementation
```typescript
interface TimerConfig {
  type: 'blocktime' | 'normal';
  subtestDuration: number; // minutes
  warningTime: number; // minutes before expiry (default: 10)
  autoAdvance: boolean; // true for blocktime
}

interface TimerState {
  remainingTime: number; // seconds
  isWarning: boolean; // true when < warningTime
  isPaused: boolean;
  subtestTimeRemaining: number;
  totalTimeRemaining: number;
}
```

### 4. Question Display System

#### 4.1 Question Renderer
```typescript
interface QuestionDisplay {
  question: Question;
  userAnswer?: string | string[];
  isReviewMode: boolean;
  onAnswerChange: (answer: string | string[]) => void;
  onMarkForReview: (questionId: string) => void;
}

// Question Types
interface MultipleChoiceQuestion extends Question {
  type: 'multiple_choice';
  options: Option[];
  correctAnswer: string;
}

interface EssayQuestion extends Question {
  type: 'essay';
  maxLength?: number;
  correctAnswer: string;
}

interface CheckboxQuestion extends Question {
  type: 'checkbox';
  options: Option[];
  correctAnswer: string[];
}
```

#### 4.2 Navigation System
```typescript
interface QuestionNavigation {
  currentQuestion: number;
  totalQuestions: number;
  questionStatus: QuestionStatus[];
  canNavigateToNext: boolean;
  canNavigateToPrevious: boolean;
  canMoveToNextSubtest: boolean;
}

interface QuestionStatus {
  questionNumber: number;
  status: 'answered' | 'unanswered' | 'marked_for_review';
}
```

### 5. Reporting System

#### 5.1 Score Calculation
```typescript
interface ScoreCalculation {
  totalQuestions: number;
  correctAnswers: number;
  wrongAnswers: number;
  unanswered: number;
  rawScore: number;
  scaledScore: number; // 0-800 scale
  percentile: number;
  subtestScores: SubtestScore[];
}

interface SubtestScore {
  subtestName: string;
  score: number;
  maxScore: number;
  percentage: number;
  rank: number;
  totalParticipants: number;
}
```

#### 5.2 Performance Analytics
```typescript
interface PerformanceAnalytics {
  overallPerformance: {
    averageScore: number;
    bestScore: number;
    worstScore: number;
    improvement: number; // percentage
  };
  subtestAnalysis: SubtestAnalysis[];
  timeAnalysis: {
    averageTimePerQuestion: number;
    timeEfficiency: number;
    rushingIndicator: boolean;
  };
  difficultyAnalysis: {
    easyQuestions: number;
    mediumQuestions: number;
    hardQuestions: number;
  };
}

interface SubtestAnalysis {
  subtestName: string;
  strongAreas: string[];
  weakAreas: string[];
  recommendations: string[];
  trendData: TrendPoint[];
}

interface TrendPoint {
  date: Date;
  score: number;
  tryoutName: string;
}
```

### 6. Admin Management System

#### 6.1 User Management
```typescript
interface UserManagement {
  userList: UserSummary[];
  filters: UserFilter;
  pagination: Pagination;
  bulkActions: BulkAction[];
}

interface UserSummary {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  registrationDate: Date;
  lastLogin: Date;
  status: 'active' | 'inactive';
  totalTryouts: number;
}

interface UserFilter {
  role?: UserRole;
  status?: 'active' | 'inactive';
  registrationDateRange?: DateRange;
  lastLoginRange?: DateRange;
  searchQuery?: string;
}

interface BulkAction {
  type: 'activate' | 'deactivate' | 'change_role' | 'delete';
  userIds: string[];
  newRole?: UserRole;
}
```

#### 6.2 Class Management
```typescript
interface ClassManagement {
  classList: ClassSummary[];
  classForm: ClassForm;
  studentAssignment: StudentAssignment;
}

interface ClassSummary {
  id: string;
  name: string;
  code: string;
  studentCount: number;
  createdBy: string;
  createdAt: Date;
  status: 'active' | 'inactive';
}

interface ClassForm {
  name: string;
  code?: string; // Auto-generated if not provided
  students: string[]; // User IDs
  status: 'active' | 'inactive';
}

interface StudentAssignment {
  classId: string;
  availableStudents: UserSummary[];
  assignedStudents: UserSummary[];
  bulkAssign: boolean;
}
```

#### 6.3 Answer Analysis
```typescript
interface AnswerAnalysis {
  tryoutId: string;
  subtestId: string;
  classFilter?: string;
  questionAnalysis: QuestionAnalysis[];
  participantAnswers: ParticipantAnswer[];
}

interface QuestionAnalysis {
  questionId: string;
  questionText: string;
  correctAnswer: string | string[];
  answerDistribution: AnswerDistribution[];
  difficultyLevel: 'easy' | 'medium' | 'hard';
  discrimination: number; // Item discrimination index
}

interface AnswerDistribution {
  option: string;
  count: number;
  percentage: number;
  isCorrect: boolean;
}

interface ParticipantAnswer {
  userId: string;
  userName: string;
  className?: string;
  answers: {
    questionId: string;
    userAnswer: string | string[];
    isCorrect: boolean;
  }[];
  totalScore: number;
  rank: number;
}
```

### 7. Content Management

#### 7.1 Video Management
```typescript
interface VideoContent {
  id: string;
  title: string;
  description?: string;
  subject: string;
  topic?: string;
  videoUrl: string; // YouTube or direct URL
  thumbnailUrl?: string;
  duration?: number; // in seconds
  uploadedBy: string;
  uploadedAt: Date;
  viewCount: number;
  status: 'active' | 'inactive';
}

interface VideoProgress {
  userId: string;
  videoId: string;
  watchedDuration: number; // in seconds
  completed: boolean;
  lastWatched: Date;
}
```

#### 7.2 News & Events Management
```typescript
interface NewsEvent {
  id: string;
  title: string;
  content: string;
  type: 'news' | 'event';
  publishDate: Date;
  thumbnailUrl?: string;
  externalLink?: string;
  createdBy: string;
  status: 'draft' | 'published' | 'archived';
  viewCount: number;
}

interface NewsEventForm {
  title: string;
  content: string; // Rich text
  type: 'news' | 'event';
  publishDate: Date;
  thumbnail?: File;
  externalLink?: string;
}
```

#### 7.3 PTN Information Management
```typescript
interface PtnInfo {
  id: string;
  name: string;
  location: string;
  type: 'PTN-BH' | 'PTN-BLU' | 'PTN-Satker';
  website?: string;
  logoUrl?: string;
  description?: string;
  accreditation: 'A' | 'B' | 'C' | 'Baik' | 'Baik Sekali' | 'Unggul';
  programs: StudyProgram[];
}

interface StudyProgram {
  id: string;
  ptnId: string;
  name: string;
  faculty: string;
  degree: 'D3' | 'D4' | 'S1' | 'S2' | 'S3';
  accreditation: string;
  passingGrade: number;
  capacity: number;
  applicants: number; // Last year
  description?: string;
}
```

### 8. Recommendation System

#### 8.1 Program Recommendation
```typescript
interface ProgramRecommendation {
  userId: string;
  recommendations: RecommendationItem[];
  calculatedAt: Date;
  basedOn: {
    tryoutScores: SubtestScore[];
    interestProfile: InterestProfile;
    academicStrengths: string[];
  };
}

interface RecommendationItem {
  program: StudyProgram;
  ptn: PtnInfo;
  matchScore: number; // 0-100
  reasons: string[];
  requirements: {
    passingGrade: number;
    userPredictedScore: number;
    competitiveness: 'low' | 'medium' | 'high';
  };
}

interface InterestProfile {
  technology: number; // 0-100
  science: number;
  social: number;
  arts: number;
  health: number;
  business: number;
  education: number;
}
```

## 🔄 Data Flow Architecture

### 1. Authentication Flow
```
1. User submits credentials
2. Server validates credentials
3. JWT token generated
4. Token stored in client (localStorage/cookie)
5. Token included in subsequent requests
6. Server validates token on each request
7. Role-based access control applied
```

### 2. Tryout Flow
```
1. User selects tryout
2. System checks user permissions
3. Tryout session created
4. Timer starts
5. Questions loaded progressively
6. Answers auto-saved every 30 seconds
7. Timer warnings at 10 minutes
8. Auto-submit on time expiry
9. Scores calculated
10. Results stored
11. Analytics updated
```

### 3. Admin Content Management Flow
```
1. Admin creates content (tryout/video/news)
2. Content stored in draft status
3. Admin reviews and publishes
4. Content becomes available to users
5. User interactions tracked
6. Analytics generated
7. Performance reports available
```

## 🗄️ Database Optimization

### Indexing Strategy
```sql
-- Users table
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_status ON users(status);

-- Tryouts table
CREATE INDEX idx_tryouts_status ON tryouts(status);
CREATE INDEX idx_tryouts_period ON tryouts(period_start, period_end);

-- User answers
CREATE INDEX idx_user_answers_user_tryout ON user_answers(user_id, tryout_id);
CREATE INDEX idx_user_answers_question ON user_answers(question_id);

-- Performance optimization
CREATE INDEX idx_user_tryouts_user_completed ON user_tryouts(user_id, status) 
WHERE status = 'completed';
```

### Caching Strategy
```typescript
interface CacheStrategy {
  // Redis caching for frequently accessed data
  userSessions: '24h';
  tryoutQuestions: '1h';
  dashboardStats: '15m';
  ptnInfo: '24h';
  
  // Application-level caching
  staticContent: 'CDN';
  userPermissions: 'memory';
  questionRandomization: 'session';
}
```

---

*Dokumentasi ini memberikan detail implementasi untuk setiap fitur yang akan dikembangkan.* 