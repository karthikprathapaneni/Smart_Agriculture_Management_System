# Smart Agriculture Farm Operations and Crop Lifecycle Management System
## IMPLEMENTATION PLAN
**Phase 0 — Environment Inspection and Requirement Analysis**
**Version:** 1.0 | **Date:** 2026-11-24 | **Status:** Draft – Awaiting Approval

---

## 1. SYSTEM ARCHITECTURE OVERVIEW

```
┌─────────────────────────────────────────────────────────────────────┐
│                        CLIENT BROWSER                               │
│  React 18 + Vite 5 | Tailwind CSS | React Router 6 | Recharts      │
│  Axios HTTP Client | React Hook Form | Lucide Icons                 │
└───────────────────────────────┬─────────────────────────────────────┘
                                │ HTTP/REST (JSON)
                                │ JWT Bearer Token
                                ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      SPRING BOOT BACKEND (Port 8080)                │
│                                                                     │
│  ┌─────────────┐  ┌─────────────┐  ┌──────────────┐               │
│  │  Security   │  │  Controller │  │  Exception   │               │
│  │  (JWT Auth) │  │  Layer      │  │  Handler     │               │
│  └──────┬──────┘  └──────┬──────┘  └──────────────┘               │
│         │                │                                          │
│  ┌──────▼──────────────────▼──────────────────────┐               │
│  │              Service Layer                       │               │
│  │  (Business Logic, Validation, Transaction Mgmt) │               │
│  └─────────────────────┬──────────────────────────┘               │
│                         │                                           │
│  ┌──────────────────────▼──────────────────────────┐              │
│  │              Repository Layer (Spring Data JPA)  │              │
│  │        Entity → DTO Mapping (MapStruct)          │              │
│  └─────────────────────┬────────────────────────────┘              │
│                         │                                           │
└─────────────────────────┼───────────────────────────────────────────┘
                           │ JDBC
                           ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    MySQL 8.0.44 (Port 3306)                         │
│              smart_agriculture_db                                   │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 2. PROJECT DIRECTORY STRUCTURE

```
d:\Smart_Agriculture_Management_System\
├── backend\                          ← Spring Boot Maven project
│   ├── src\
│   │   ├── main\
│   │   │   ├── java\com\smartagri\
│   │   │   │   ├── config\           ← Security, CORS, JWT config
│   │   │   │   ├── controller\       ← REST controllers (one per entity group)
│   │   │   │   ├── dto\              ← Request/Response DTOs
│   │   │   │   │   ├── request\
│   │   │   │   │   └── response\
│   │   │   │   ├── entity\           ← JPA entities
│   │   │   │   ├── enums\            ← Role, Status, Stage enums
│   │   │   │   ├── exception\        ← Custom exceptions + global handler
│   │   │   │   ├── mapper\           ← MapStruct mappers
│   │   │   │   ├── repository\       ← Spring Data JPA repositories
│   │   │   │   ├── security\         ← JWT filter, UserDetailsService
│   │   │   │   ├── service\          ← Business logic interfaces + impls
│   │   │   │   │   └── impl\
│   │   │   │   └── SmartAgriApplication.java
│   │   │   └── resources\
│   │   │       ├── application.properties    ← Main config
│   │   │       ├── application-dev.properties ← Dev profile
│   │   │       └── data\
│   │   │           └── seed.sql              ← Initial seed data
│   │   └── test\
│   │       └── java\com\smartagri\
│   │           ├── service\          ← Unit tests (JUnit 5 + Mockito)
│   │           └── controller\       ← Integration tests (Spring Boot Test)
│   ├── mvnw                           ← Maven Wrapper (Unix)
│   ├── mvnw.cmd                       ← Maven Wrapper (Windows)
│   ├── .mvn\wrapper\maven-wrapper.properties
│   └── pom.xml
│
├── frontend\                          ← React + Vite project
│   ├── src\
│   │   ├── assets\                   ← Images, logos
│   │   ├── components\               ← Reusable UI components
│   │   │   ├── common\               ← Button, Input, Modal, Badge, Table...
│   │   │   ├── layout\               ← Sidebar, Navbar, Layout wrapper
│   │   │   ├── dashboard\            ← Dashboard cards and charts
│   │   │   └── forms\                ← Shared form components
│   │   ├── hooks\                    ← Custom React hooks
│   │   │   ├── useAuth.js
│   │   │   ├── useFetch.js
│   │   │   └── usePagination.js
│   │   ├── pages\                    ← Route-level page components
│   │   │   ├── auth\                 ← Login, Register
│   │   │   ├── dashboard\            ← Farmer, Worker, Admin dashboards
│   │   │   ├── farms\                ← Farm list, Farm detail, Farm form
│   │   │   ├── fields\               ← Field management
│   │   │   ├── crops\                ← Crop management and lifecycle
│   │   │   ├── activities\           ← Farm activities and tasks
│   │   │   ├── schedules\            ← Irrigation and fertilizer
│   │   │   ├── harvest\              ← Harvest records
│   │   │   ├── labour\               ← Labour and equipment
│   │   │   ├── reports\              ← Reports and analytics
│   │   │   └── admin\                ← Admin user management
│   │   ├── services\                 ← Axios API service modules
│   │   │   ├── api.js                ← Axios instance with interceptors
│   │   │   ├── authService.js
│   │   │   ├── farmService.js
│   │   │   ├── fieldService.js
│   │   │   ├── cropService.js
│   │   │   ├── activityService.js
│   │   │   ├── scheduleService.js
│   │   │   ├── harvestService.js
│   │   │   ├── labourService.js
│   │   │   └── dashboardService.js
│   │   ├── context\                  ← AuthContext (global auth state)
│   │   ├── routes\                   ← ProtectedRoute, RoleRoute
│   │   ├── utils\                    ← Date formatters, validators, constants
│   │   ├── App.jsx                   ← Root component with Router
│   │   └── main.jsx                  ← Vite entry point
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── package.json
│
├── docs\                              ← Documentation
│   ├── diagrams\                     ← PlantUML source files
│   │   ├── architecture.puml
│   │   ├── use-case.puml
│   │   ├── class-diagram.puml
│   │   ├── er-diagram.puml
│   │   ├── sequence-crop.puml
│   │   ├── sequence-task.puml
│   │   ├── activity-lifecycle.puml
│   │   ├── state-crop.puml
│   │   └── state-task.puml
│   ├── API_DOCUMENTATION.md
│   └── DESIGN_DECISIONS.md
│
├── REQUIREMENTS.md                    ← This file (Phase 0)
├── IMPLEMENTATION_PLAN.md             ← This file (Phase 0)
├── PROJECT_STATUS.md                  ← Living status tracker
└── README.md                          ← Setup and run guide (Phase 8)
```

---

## 3. DATABASE SCHEMA PLAN

### 3.1 Entity Relationship Summary

```
users (1) ──────< farms (many)
farms (1) ──────< fields (many)
fields (1) ─────< crop_allocations (many)
crops (1) ──────< crop_allocations (many)
crop_allocations (1) ──< crop_lifecycle_records (many)
crop_allocations (1) ──< irrigation_schedules (many)
crop_allocations (1) ──< fertilizer_schedules (many)
crop_allocations (1) ──< harvest_records (many)
farms (1) ──────< farm_activities (many)
farm_activities (1) ───< task_assignments (many)
users (1) ──────< task_assignments (many)
farm_activities (1) ───< labour_records (many)
farm_activities (1) ───< resource_usage (many)
farms (1) ──────< equipment (many)
users (1) ──────< notifications (many)
```

### 3.2 Key Table Definitions

| Table | Primary Key | Notable Columns |
|-------|------------|----------------|
| `users` | `id` BIGINT AUTO_INCREMENT | `email` UNIQUE, `password_hash`, `role` ENUM, `is_active` |
| `farms` | `id` BIGINT | `owner_id` FK→users, `name`, `location`, `total_area_hectares`, `farm_type` |
| `fields` | `id` BIGINT | `farm_id` FK→farms, `field_name`, `area_hectares`, `soil_type`, `irrigation_type` |
| `crops` | `id` BIGINT | `crop_name`, `variety`, `category`, `growth_duration_days` |
| `crop_allocations` | `id` BIGINT | `field_id` FK→fields, `crop_id` FK→crops, `season`, `status` ENUM, `sowing_date`, `expected_harvest_date` |
| `crop_lifecycle_records` | `id` BIGINT | `allocation_id` FK→crop_allocations, `stage` ENUM, `start_date`, `status` |
| `irrigation_schedules` | `id` BIGINT | `allocation_id`, `scheduled_date`, `water_volume_litres`, `status` |
| `fertilizer_schedules` | `id` BIGINT | `allocation_id`, `fertilizer_name`, `quantity_kg`, `scheduled_date`, `status` |
| `harvest_records` | `id` BIGINT | `allocation_id`, `harvest_date`, `quantity_kg`, `quality_grade` |
| `farm_activities` | `id` BIGINT | `farm_id`, `field_id` (nullable), `title`, `activity_type` ENUM, `scheduled_date`, `status` ENUM |
| `task_assignments` | `id` BIGINT | `activity_id`, `worker_id` FK→users, `status` ENUM |
| `labour_records` | `id` BIGINT | `worker_id`, `activity_id`, `work_date`, `hours_worked`, `wage_rate` |
| `equipment` | `id` BIGINT | `farm_id`, `equipment_name`, `equipment_type`, `condition` ENUM |
| `resource_usage` | `id` BIGINT | `activity_id`, `resource_type` ENUM, `quantity`, `unit`, `cost` |
| `notifications` | `id` BIGINT | `user_id`, `title`, `message`, `type` ENUM, `is_read`, `created_at` |

---

## 4. API DESIGN OVERVIEW

### 4.1 Base URL
- Development: `http://localhost:8080/api/v1`
- All endpoints (except `/auth/**`) require `Authorization: Bearer <token>`

### 4.2 Endpoint Groups

| Group | Base Path | Key Operations |
|-------|----------|---------------|
| Authentication | `/auth` | POST /register, POST /login, GET /me |
| Users (Admin) | `/admin/users` | GET (paginated), GET /{id}, PATCH /{id}/status, DELETE /{id} |
| Farms | `/farms` | CRUD + GET /my-farms |
| Fields | `/farms/{farmId}/fields` | CRUD |
| Crops (Reference) | `/crops` | GET all, POST, PUT, DELETE |
| Crop Allocations | `/fields/{fieldId}/allocations` | CRUD + lifecycle |
| Lifecycle Records | `/allocations/{id}/lifecycle` | GET, POST, PATCH stage update |
| Irrigation Schedules | `/allocations/{id}/irrigation` | CRUD |
| Fertilizer Schedules | `/allocations/{id}/fertilizer` | CRUD |
| Harvest Records | `/allocations/{id}/harvest` | CRUD |
| Farm Activities | `/farms/{farmId}/activities` | CRUD with filter/sort/page |
| Task Assignments | `/activities/{id}/tasks` | POST assign, PATCH status |
| My Tasks (Worker) | `/tasks/my-tasks` | GET (paginated, filtered) |
| Labour Records | `/labour` | CRUD |
| Equipment | `/farms/{farmId}/equipment` | CRUD |
| Resource Usage | `/activities/{id}/resources` | CRUD |
| Notifications | `/notifications` | GET, PATCH /{id}/read, PATCH /read-all |
| Dashboard (Farmer) | `/dashboard/farmer` | GET summary metrics |
| Dashboard (Admin) | `/dashboard/admin` | GET system metrics |
| Reports | `/reports` | GET harvest, resources, activities (with date range) |

### 4.3 Standard Response Format

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { ... },
  "timestamp": "2026-11-24T20:38:00+05:30"
}
```

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": ["Field 'name' is required", "Area must be positive"],
  "timestamp": "2026-11-24T20:38:00+05:30"
}
```

---

## 5. PHASE-WISE DELIVERY PLAN

### Phase 0 — Environment Inspection ✅ (CURRENT)
- **Deliverables:** REQUIREMENTS.md, IMPLEMENTATION_PLAN.md, PROJECT_STATUS.md
- **Duration:** 1 session
- **Dependencies:** None

### Phase 1 — System Design and OOAD Documentation
- **Deliverables:** 9 PlantUML diagrams + design documentation
- **Duration:** 1 session
- **Key tasks:** Architecture diagram, use-case diagram, class diagram, ER diagram, sequence diagrams (crop registration, task assignment), activity diagram (lifecycle), state diagrams (crop stage, task status)

### Phase 2 — Project Structure and Database Setup
- **Deliverables:** Backend Maven project, frontend Vite project, MySQL schema, seed data
- **Duration:** 1-2 sessions
- **Key tasks:**
  - Create Spring Boot project with pom.xml, all 15 entities, repositories, application config
  - Create Vite React project with Tailwind CSS configured
  - Create MySQL database and verify connection via Spring Boot startup
  - Seed admin user and reference crop data

### Phase 3 — Authentication and User Management
- **Deliverables:** Working JWT authentication, 3 role-based dashboards (skeletons), protected routes
- **Duration:** 1-2 sessions
- **Key tasks:**
  - Spring Security + JWT filter + UserDetailsService
  - AuthController: /register, /login, /me
  - AdminController: user management
  - Frontend: Login page, Register page, AuthContext, useAuth hook
  - Protected routes with role checking

### Phase 4 — Module 1: Farm and Crop Lifecycle Management
- **Deliverables:** Complete farm, field, crop, lifecycle, schedule, harvest CRUD with frontend pages
- **Duration:** 2-3 sessions
- **Key tasks:** 8 backend service/controller pairs + 8 frontend page groups

### Phase 5 — Module 2: Farm Operations and Monitoring
- **Deliverables:** Activities, tasks, labour, equipment, resources, notifications
- **Duration:** 2-3 sessions

### Phase 6 — Dashboard and Analytics
- **Deliverables:** Data-driven dashboards, charts, reports with date filters
- **Duration:** 1-2 sessions

### Phase 7 — Integration and Quality Testing
- **Deliverables:** Test suite, bug-fix summary, test report
- **Duration:** 1-2 sessions

### Phase 8 — Final Polish and Deployment Preparation
- **Deliverables:** README, API docs, database scripts, screenshots, demo guide
- **Duration:** 1 session

---

## 6. DEPENDENCY VERSIONS (LOCKED)

### 6.1 Backend (pom.xml)

```xml
<parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>3.4.1</version>
</parent>

<properties>
    <java.version>21</java.version>
    <jjwt.version>0.12.6</jjwt.version>
    <mapstruct.version>1.6.3</mapstruct.version>
</properties>

<!-- Key dependencies -->
spring-boot-starter-web
spring-boot-starter-data-jpa
spring-boot-starter-security
spring-boot-starter-validation
mysql:mysql-connector-j:8.0.33
io.jsonwebtoken:jjwt-api:0.12.6
io.jsonwebtoken:jjwt-impl:0.12.6
io.jsonwebtoken:jjwt-jackson:0.12.6
org.mapstruct:mapstruct:1.6.3
org.mapstruct:mapstruct-processor:1.6.3
spring-boot-starter-test (JUnit 5 + Mockito)
```

### 6.2 Frontend (package.json)

```json
{
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-router-dom": "^6.28.0",
    "axios": "^1.7.9",
    "recharts": "^2.13.3",
    "lucide-react": "^0.468.0",
    "react-hook-form": "^7.54.1",
    "clsx": "^2.1.1",
    "date-fns": "^4.1.0"
  },
  "devDependencies": {
    "vite": "^5.4.11",
    "@vitejs/plugin-react": "^4.3.4",
    "tailwindcss": "^3.4.17",
    "postcss": "^8.4.49",
    "autoprefixer": "^10.4.20"
  }
}
```

---

## 7. SETUP INSTRUCTIONS PREVIEW

### 7.1 Before Starting (Manual Steps Required)

**Step 1: Verify MySQL service is running**
```powershell
# Run PowerShell as Administrator
net start MySQL80
```

**Step 2: Create the application database and user**
```powershell
# Using MySQL CLI (from MySQL bin directory)
$env:PATH += ";C:\Program Files\MySQL\MySQL Server 8.0\bin"
mysql -u root -p
```
```sql
CREATE DATABASE smart_agriculture_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'smartagri'@'localhost' IDENTIFIED BY 'SmartAgri@2024';
GRANT ALL PRIVILEGES ON smart_agriculture_db.* TO 'smartagri'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

**Step 3: Set JAVA_HOME for the Maven Wrapper**
```powershell
$env:JAVA_HOME = "C:\Program Files\Java\jdk-26.0.2"
```

### 7.2 Running the Backend
```powershell
cd d:\Smart_Agriculture_Management_System\backend
.\mvnw.cmd spring-boot:run
```

### 7.3 Running the Frontend
```powershell
cd d:\Smart_Agriculture_Management_System\frontend
npm install
npm run dev
```

---

## 8. OOAD CONCEPTS COVERAGE MAP

| OOAD Concept | Where Applied |
|-------------|--------------|
| **Encapsulation** | Entity classes with private fields + getters/setters; DTOs hiding internal structure |
| **Inheritance** | `BaseEntity` (createdAt, updatedAt) extended by all JPA entities; `BaseService` interface |
| **Polymorphism** | Service interfaces with `impl` classes; different dashboard views per role |
| **Abstraction** | Service interfaces abstracting implementation; Repository interfaces |
| **Association** | Farm → Fields (one-to-many); Field → CropAllocation (one-to-many) |
| **Aggregation** | Farm aggregates Fields (fields can conceptually exist independently) |
| **Composition** | CropLifecycleRecord is composed within CropAllocation (deleted with parent) |
| **Dependency Injection** | All Spring-managed beans via `@Autowired` / constructor injection |
| **Design Patterns** | Repository (Spring Data), Service Layer, DTO, Strategy (role-based service), Builder (DTO constructors) |

---

## 9. APPROVAL REQUIRED

This plan is complete. Please review and confirm:

1. ✅ Environment findings are correct
2. ✅ Technology versions are acceptable
3. ✅ Project directory structure is approved
4. ✅ Database entity list is confirmed
5. ✅ API design conventions are accepted
6. ✅ You have the MySQL root password available
7. ✅ You can start MySQL service manually

**→ Please reply with "Approved — start Phase 1" to proceed.**
