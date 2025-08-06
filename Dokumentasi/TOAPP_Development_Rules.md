# TOAPP - Development Rules & Guidelines

## 🎯 Project Rules & Standards

### 1. 📁 Project Structure

```
toapp/
├── frontend/
│   ├── src/
│   │   ├── components/          # Reusable UI components
│   │   │   ├── common/          # Generic components
│   │   │   ├── forms/           # Form components
│   │   │   ├── layout/          # Layout components
│   │   │   └── tryout/          # Tryout-specific components
│   │   ├── pages/               # Page components
│   │   │   ├── dashboard/       # Dashboard pages by role
│   │   │   ├── tryout/          # Tryout pages
│   │   │   ├── admin/           # Admin pages
│   │   │   └── auth/            # Authentication pages
│   │   ├── hooks/               # Custom React hooks
│   │   ├── services/            # API services
│   │   ├── store/               # State management
│   │   ├── utils/               # Utility functions
│   │   ├── types/               # TypeScript definitions
│   │   └── constants/           # Application constants
│   ├── public/                  # Static assets
│   └── package.json
├── backend/
│   ├── src/
│   │   ├── controllers/         # Route handlers
│   │   ├── middleware/          # Express middleware
│   │   ├── models/              # Database models
│   │   ├── services/            # Business logic
│   │   ├── routes/              # API routes
│   │   ├── utils/               # Utility functions
│   │   ├── config/              # Configuration files
│   │   └── database/            # Database setup & migrations
│   ├── tests/                   # Test files
│   └── package.json
├── shared/                      # Shared types & utilities
├── docs/                        # Documentation
└── README.md
```

### 2. 🔐 Security Rules

#### 2.1 Authentication & Authorization
```typescript
// MANDATORY: Always validate user permissions
interface SecurityMiddleware {
  // JWT validation required for all protected routes
  validateToken: (req: Request) => Promise<User>;
  
  // Role-based access control
  requireRole: (roles: UserRole[]) => Middleware;
  
  // Rate limiting per user/IP
  rateLimit: {
    login: '5 attempts per 15 minutes';
    tryout: '10 starts per hour';
    api: '100 requests per minute';
  };
}

// Example implementation
app.use('/api/admin/*', requireRole(['admin']));
app.use('/api/premium/*', requireRole(['premium', 'admin']));
```

#### 2.2 Data Validation
```typescript
// MANDATORY: Validate all inputs
interface ValidationRules {
  // Email validation
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  
  // Password requirements
  password: {
    minLength: 8;
    requireUppercase: true;
    requireLowercase: true;
    requireNumbers: true;
    requireSpecialChars: false;
  };
  
  // Input sanitization
  sanitizeHtml: true;
  preventSqlInjection: true;
  preventXss: true;
}
```

#### 2.3 Data Protection
```typescript
interface DataProtection {
  // Encrypt sensitive data
  encryption: {
    passwords: 'bcrypt (salt rounds: 12)';
    personalData: 'AES-256-GCM';
    sessions: 'JWT with RS256';
  };
  
  // Data access logging
  auditLog: {
    loginAttempts: true;
    roleChanges: true;
    dataAccess: true;
    adminActions: true;
  };
}
```

### 3. 💾 Database Rules

#### 3.1 Naming Conventions
```sql
-- Table names: snake_case, plural
users, tryouts, user_answers, tryout_sessions

-- Column names: snake_case
user_id, created_at, updated_at, first_name

-- Index names: descriptive
idx_users_email, idx_tryouts_status_period, idx_user_answers_user_tryout

-- Foreign key names
fk_user_answers_user_id, fk_subtests_tryout_id
```

#### 3.2 Data Integrity Rules
```sql
-- MANDATORY constraints
ALTER TABLE users ADD CONSTRAINT uk_users_email UNIQUE (email);
ALTER TABLE tryouts ADD CONSTRAINT chk_period CHECK (period_end > period_start);
ALTER TABLE user_answers ADD CONSTRAINT fk_user_answers_user_id 
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

-- Required fields
NOT NULL constraints for: email, password_hash, role, status, created_at
```

#### 3.3 Performance Rules
```sql
-- MANDATORY indexes for frequent queries
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role_status ON users(role, status);
CREATE INDEX idx_tryouts_status_period ON tryouts(status, period_start, period_end);
CREATE INDEX idx_user_answers_user_tryout ON user_answers(user_id, tryout_id);
CREATE INDEX idx_tryout_sessions_user_status ON tryout_sessions(user_id, status);

-- Partitioning for large tables (future consideration)
-- PARTITION user_answers BY RANGE (created_at);
```

### 4. 🔗 API Design Rules

#### 4.1 RESTful API Standards
```typescript
interface ApiEndpoints {
  // Resource-based URLs
  users: '/api/users';
  tryouts: '/api/tryouts';
  userAnswers: '/api/tryouts/:tryoutId/answers';
  
  // HTTP methods mapping
  GET: 'Retrieve data';
  POST: 'Create new resource';
  PUT: 'Update entire resource';
  PATCH: 'Partial update';
  DELETE: 'Remove resource';
  
  // Status codes
  200: 'Success';
  201: 'Created';
  400: 'Bad Request';
  401: 'Unauthorized';
  403: 'Forbidden';
  404: 'Not Found';
  429: 'Too Many Requests';
  500: 'Internal Server Error';
}
```

#### 4.2 Request/Response Format
```typescript
// MANDATORY: Consistent response format
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  timestamp: string;
}

// Example responses
const successResponse: ApiResponse<User> = {
  success: true,
  data: { id: '1', name: 'John', email: 'john@example.com' },
  timestamp: '2025-01-01T00:00:00Z'
};

const errorResponse: ApiResponse<null> = {
  success: false,
  error: {
    code: 'VALIDATION_ERROR',
    message: 'Invalid email format',
    details: { field: 'email', value: 'invalid-email' }
  },
  timestamp: '2025-01-01T00:00:00Z'
};
```

#### 4.3 API Versioning
```typescript
// URL versioning (preferred)
const apiRoutes = {
  v1: '/api/v1/users',
  v2: '/api/v2/users' // Future versions
};

// Header versioning (alternative)
headers: {
  'API-Version': '1.0',
  'Accept': 'application/vnd.toapp.v1+json'
}
```

### 5. 🎨 Frontend Rules

#### 5.1 Component Structure
```typescript
// MANDATORY: Component naming and structure
interface ComponentRules {
  // PascalCase for components
  componentNames: 'UserDashboard' | 'TryoutCard' | 'QuestionDisplay';
  
  // Props interface naming
  propsInterface: 'ComponentNameProps';
  
  // File structure
  structure: {
    'UserDashboard/': {
      'index.tsx': 'Main component';
      'UserDashboard.styles.ts': 'Styled components';
      'UserDashboard.test.tsx': 'Unit tests';
      'UserDashboard.types.ts': 'Type definitions';
    };
  };
}

// Example component structure
interface UserDashboardProps {
  user: User;
  onLogout: () => void;
}

const UserDashboard: React.FC<UserDashboardProps> = ({ user, onLogout }) => {
  // Component logic
  return (
    <DashboardContainer>
      {/* Component JSX */}
    </DashboardContainer>
  );
};

export default UserDashboard;
```

#### 5.2 State Management Rules
```typescript
// MANDATORY: Use appropriate state management
interface StateManagementRules {
  // Local state: useState for component-specific data
  localState: 'Form inputs, UI toggles, temporary data';
  
  // Global state: Redux/Zustand for shared data
  globalState: 'User session, tryout data, app settings';
  
  // Server state: React Query for API data
  serverState: 'API responses, caching, background updates';
}

// Example state organization
interface AppState {
  auth: {
    user: User | null;
    token: string | null;
    isLoading: boolean;
  };
  tryout: {
    currentSession: TryoutSession | null;
    questions: Question[];
    answers: UserAnswer[];
    timer: TimerState;
  };
  ui: {
    sidebar: { isOpen: boolean };
    notifications: Notification[];
  };
}
```

#### 5.3 Styling Rules
```typescript
// MANDATORY: Consistent styling approach
interface StylingRules {
  // CSS-in-JS with styled-components or emotion
  approach: 'styled-components';
  
  // Design system tokens
  designTokens: {
    colors: 'Primary, secondary, neutral, semantic colors';
    typography: 'Font families, sizes, weights, line heights';
    spacing: '4px base unit (4, 8, 12, 16, 20, 24, 32, 40, 48, 64)';
    breakpoints: 'Mobile: 320px, Tablet: 768px, Desktop: 1024px';
  };
  
  // Component variants
  variants: 'primary | secondary | danger | success | warning';
}

// Example styled component
const Button = styled.button<{ variant: 'primary' | 'secondary' }>`
  padding: ${({ theme }) => theme.spacing.medium};
  background-color: ${({ theme, variant }) => 
    variant === 'primary' ? theme.colors.primary : theme.colors.secondary
  };
  border-radius: ${({ theme }) => theme.borderRadius.medium};
  
  &:hover {
    opacity: 0.8;
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;
```

### 6. 🧪 Testing Rules

#### 6.1 Testing Strategy
```typescript
interface TestingStrategy {
  // Unit tests: 80% coverage minimum
  unitTests: {
    components: 'React Testing Library + Jest';
    hooks: 'React Hooks Testing Library';
    utilities: 'Jest';
    services: 'Jest + MSW for API mocking';
  };
  
  // Integration tests: Critical user flows
  integrationTests: {
    authentication: 'Login, logout, role switching';
    tryoutFlow: 'Start, answer, submit, view results';
    adminOperations: 'Create tryout, manage users';
  };
  
  // E2E tests: Core business scenarios
  e2eTests: {
    tool: 'Playwright or Cypress';
    scenarios: 'User registration to tryout completion';
  };
}
```

#### 6.2 Test File Structure
```typescript
// Test naming convention
const testFiles = {
  unit: 'ComponentName.test.tsx',
  integration: 'featureName.integration.test.ts',
  e2e: 'userFlow.e2e.test.ts'
};

// Example unit test
describe('UserDashboard', () => {
  it('should display user information correctly', () => {
    const mockUser = { id: '1', name: 'John', role: 'premium' };
    render(<UserDashboard user={mockUser} onLogout={jest.fn()} />);
    
    expect(screen.getByText('John')).toBeInTheDocument();
    expect(screen.getByText('Premium User')).toBeInTheDocument();
  });
  
  it('should call onLogout when logout button is clicked', () => {
    const mockOnLogout = jest.fn();
    render(<UserDashboard user={mockUser} onLogout={mockOnLogout} />);
    
    fireEvent.click(screen.getByText('Logout'));
    expect(mockOnLogout).toHaveBeenCalledTimes(1);
  });
});
```

### 7. 📝 Code Quality Rules

#### 7.1 TypeScript Rules
```typescript
// MANDATORY: Strict TypeScript configuration
interface TypeScriptRules {
  strict: true;
  noImplicitAny: true;
  strictNullChecks: true;
  strictFunctionTypes: true;
  noImplicitReturns: true;
  noFallthroughCasesInSwitch: true;
  noUncheckedIndexedAccess: true;
}

// Example type definitions
interface User {
  readonly id: string;
  name: string;
  email: string;
  role: UserRole;
  status: 'active' | 'inactive';
  createdAt: Date;
  updatedAt: Date;
}

// Use utility types
type CreateUserInput = Omit<User, 'id' | 'createdAt' | 'updatedAt'>;
type UpdateUserInput = Partial<Pick<User, 'name' | 'status'>>;
```

#### 7.2 Linting Rules
```json
{
  "extends": [
    "@typescript-eslint/recommended",
    "react-hooks/exhaustive-deps"
  ],
  "rules": {
    "@typescript-eslint/no-unused-vars": "error",
    "@typescript-eslint/explicit-function-return-type": "warn",
    "react-hooks/rules-of-hooks": "error",
    "react-hooks/exhaustive-deps": "warn",
    "no-console": "warn",
    "prefer-const": "error",
    "no-var": "error"
  }
}
```

#### 7.3 Code Review Guidelines
```typescript
interface CodeReviewGuidelines {
  // MANDATORY checks
  mandatoryChecks: [
    'TypeScript errors resolved',
    'Tests pass and coverage maintained',
    'Security vulnerabilities addressed',
    'Performance implications considered',
    'Accessibility requirements met',
    'Code follows established patterns',
    'Documentation updated if needed'
  ];
  
  // Review criteria
  criteria: {
    readability: 'Code is self-documenting and clear';
    maintainability: 'Changes are sustainable and extensible';
    performance: 'No unnecessary re-renders or inefficient queries';
    security: 'No security vulnerabilities introduced';
  };
}
```

### 8. 🚀 Deployment Rules

#### 8.1 Environment Configuration
```typescript
interface EnvironmentConfig {
  development: {
    database: 'PostgreSQL local instance';
    redis: 'Local Redis instance';
    cors: 'Allow all origins';
    logging: 'Debug level';
  };
  
  staging: {
    database: 'Staging database with production-like data';
    redis: 'Staging Redis cluster';
    cors: 'Allow staging domains only';
    logging: 'Info level';
  };
  
  production: {
    database: 'Production database with backups';
    redis: 'Production Redis cluster with failover';
    cors: 'Allow production domains only';
    logging: 'Error level only';
    monitoring: 'Full monitoring and alerting';
  };
}
```

#### 8.2 CI/CD Pipeline Rules
```yaml
# .github/workflows/deploy.yml
name: Deploy
on:
  push:
    branches: [main, staging, develop]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - name: Run tests
        run: |
          npm test -- --coverage --watchAll=false
          # Minimum 80% coverage required
      
  security:
    runs-on: ubuntu-latest
    steps:
      - name: Security audit
        run: |
          npm audit --audit-level high
          # No high/critical vulnerabilities allowed
  
  deploy:
    needs: [test, security]
    runs-on: ubuntu-latest
    # Deploy only after tests pass
```

### 9. 📊 Performance Rules

#### 9.1 Frontend Performance
```typescript
interface PerformanceRules {
  // Bundle size limits
  bundleSize: {
    initial: '< 300KB gzipped';
    chunks: '< 100KB per chunk';
  };
  
  // Loading performance
  loadingTimes: {
    firstContentfulPaint: '< 2 seconds';
    largestContentfulPaint: '< 3 seconds';
    timeToInteractive: '< 4 seconds';
  };
  
  // React performance
  reactOptimizations: [
    'Use React.memo for expensive components',
    'Implement useMemo for expensive calculations',
    'Use useCallback for event handlers',
    'Lazy load routes and components',
    'Virtualize long lists'
  ];
}
```

#### 9.2 Backend Performance
```typescript
interface BackendPerformanceRules {
  // Response time targets
  responseTime: {
    simpleQueries: '< 100ms';
    complexQueries: '< 500ms';
    fileUploads: '< 30 seconds';
  };
  
  // Database optimization
  database: [
    'Use appropriate indexes',
    'Implement query result caching',
    'Use connection pooling',
    'Monitor slow queries',
    'Implement pagination for large datasets'
  ];
  
  // Caching strategy
  caching: {
    staticContent: 'CDN with 1 year cache';
    apiResponses: 'Redis with appropriate TTL';
    userSessions: 'Redis with sliding expiration';
  };
}
```

### 10. 🔄 Git Workflow Rules

#### 10.1 Branch Strategy
```bash
# Branch naming convention
feature/TOAPP-123-add-user-authentication
bugfix/TOAPP-456-fix-timer-issue
hotfix/TOAPP-789-security-patch

# Branch structure
main           # Production-ready code
staging        # Pre-production testing
develop        # Integration branch
feature/*      # New features
bugfix/*       # Bug fixes
hotfix/*       # Emergency fixes
```

#### 10.2 Commit Message Rules
```bash
# Format: <type>(<scope>): <description>
feat(auth): add JWT token validation
fix(tryout): resolve timer synchronization issue
docs(api): update authentication endpoints
style(ui): improve button component styling
refactor(db): optimize user query performance
test(tryout): add integration tests for submission flow
chore(deps): update React to v18.2.0

# Types: feat, fix, docs, style, refactor, test, chore
# Scope: auth, tryout, admin, ui, db, api, etc.
# Description: Imperative mood, lowercase, no period
```

---

## 📋 Development Checklist

### Before Starting Development
- [ ] Review and understand all rules and guidelines
- [ ] Set up development environment according to specifications
- [ ] Configure linting and formatting tools
- [ ] Set up testing framework
- [ ] Create initial project structure

### Before Each Feature
- [ ] Create feature branch from develop
- [ ] Write tests first (TDD approach when possible)
- [ ] Implement feature following coding standards
- [ ] Ensure all tests pass
- [ ] Update documentation if needed

### Before Each Commit
- [ ] Run linting and formatting
- [ ] Run all relevant tests
- [ ] Check TypeScript compilation
- [ ] Review security implications
- [ ] Write descriptive commit message

### Before Each Pull Request
- [ ] Rebase on latest develop
- [ ] Run full test suite
- [ ] Check bundle size impact
- [ ] Review performance implications
- [ ] Add/update tests as needed
- [ ] Update documentation
- [ ] Request appropriate reviewers

---

*Kepatuhan terhadap rules ini wajib untuk memastikan kualitas, keamanan, dan maintainability aplikasi TOAPP.* 