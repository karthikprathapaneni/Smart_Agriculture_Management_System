# Smart Agriculture Farm Operations and Crop Lifecycle Management System
## REQUIREMENTS DOCUMENT
**Phase 0 — Environment Inspection and Requirement Analysis**
**Version:** 1.0 | **Date:** 2026-11-24 | **Status:** Draft – Awaiting Approval

---

## 1. ENVIRONMENT INSPECTION RESULTS

### 1.1 Installed Toolchain

| Tool | Version | Location | Status |
|------|---------|----------|--------|
| Java (Oracle JDK) | **26.0.2** | `C:\Program Files\Java\jdk-26.0.2` | ✅ Installed |
| Java (Oracle JRE/JDK 8) | 1.8.0_503 | `C:\Program Files\Java\jdk1.8.0_503` | ✅ Installed |
| Java (Temurin via Gradle) | 25.0.3 | `C:\Users\prath\.gradle\jdks\eclipse_adoptium-25-amd64-windows.2` | ✅ Installed |
| Maven | — | Not found in PATH, Chocolatey, or standard locations | ❌ NOT INSTALLED |
| Node.js | **24.14.0** | `C:\Program Files\nodejs\` | ✅ Installed |
| npm | **11.9.0** | (bundled with Node.js) | ✅ Installed |
| MySQL Server | **8.0.44** | `C:\Program Files\MySQL\MySQL Server 8.0\` | ✅ Installed |
| MySQL Workbench | 8.0 | `C:\Program Files\MySQL\MySQL Workbench 8.0\` | ✅ Installed |

### 1.2 Environment Variables

| Variable | Value |
|----------|-------|
| `JAVA_HOME` | ❌ Not set |
| `MAVEN_HOME` / `M2_HOME` | ❌ Not set |
| Java in PATH | Via `C:\Program Files\Common Files\Oracle\Java\javapath` (JRE runtime shim) |

### 1.3 Workspace Status
- **Workspace directory:** `d:\Smart_Agriculture_Management_System`
- **Existing files:** Empty — no prior project files found
- **Action:** Safe to scaffold new project from scratch

---

## 2. COMPATIBILITY DECISIONS AND RESOLUTIONS

### 2.1 Java Version Decision
- **Decision: Use Java 21 LTS (Spring Boot compatible) via Maven Toolchains or bytecode target**
- JDK 26 is a preview/non-LTS release. Spring Boot 3.x requires **Java 17** minimum; Java 21 LTS is the recommended target.
- **Resolution:** Set Maven `<java.version>21</java.version>` while using JDK 26 as the compiler (source/target compatibility set to 21). Spring Boot 3.x fully supports compiling with JDK 21 syntax under JDK 26 host.
- **Alternative fallback:** If compile-time issues arise with JDK 26, the Gradle-managed Temurin 25 JDK can be used, or the user can install JDK 21 LTS.

### 2.2 Maven Resolution
- Maven is **not installed**. Two options:
  1. **Use Maven Wrapper (`mvnw`)** — preferred; Spring Initializr generates a self-contained `mvnw` script requiring no installation.
  2. Install Apache Maven 3.9.x manually.
- **Decision: Use Maven Wrapper** so the project is fully self-contained. Maven 3.9.x wrapper will be bundled with the Spring Boot project scaffold.

### 2.3 MySQL Service
- MySQL 8.0.44 binaries are installed. Service status could not be verified without admin rights.
- **Resolution:** You must start the MySQL service manually before running the backend.
  ```powershell
  # Run as Administrator
  net start MySQL80
  ```
- The application will use a dedicated `smart_agriculture_db` database.
- Credentials will be stored in `application.properties` (never hardcoded in Java code).

### 2.4 Frontend Toolchain
- Node.js 24 LTS and npm 11 are compatible with Vite 5.x and React 18/19.
- All frontend dependencies will be installed via npm.

---

## 3. TECHNOLOGY STACK (FINALIZED)

### 3.1 Backend
| Component | Technology | Version |
|-----------|-----------|---------|
| Language | Java | 21 (source/target), JDK 26 host |
| Framework | Spring Boot | 3.4.x (latest stable) |
| Web | Spring Web (REST) | Included in Spring Boot 3.4.x |
| Persistence | Spring Data JPA + Hibernate | Included |
| Database Driver | MySQL Connector/J | 8.0.x |
| Security | Spring Security 6.x | Included |
| Validation | Jakarta Bean Validation (Hibernate Validator) | Included |
| Auth Tokens | JJWT (Java JWT) | 0.12.x |
| Build | Maven Wrapper (mvnw) | 3.9.x |
| Testing | JUnit 5, Mockito, Spring Boot Test | Included |
| Mapping | MapStruct | 1.6.x |

### 3.2 Frontend
| Component | Technology | Version |
|-----------|-----------|---------|
| Framework | React | 18.3.x |
| Build Tool | Vite | 5.x |
| Language | JavaScript (JSX) | ES2023 |
| Styling | Tailwind CSS | 3.4.x |
| Routing | React Router DOM | 6.x |
| HTTP Client | Axios | 1.7.x |
| Charts | Recharts | 2.x |
| Icons | Lucide React | 0.4xx |
| Forms | React Hook Form | 7.x |

### 3.3 Database
| Component | Technology | Version |
|-----------|-----------|---------|
| RDBMS | MySQL Community Server | 8.0.44 |
| Schema | Relational, normalized (3NF) | — |
| ORM | Hibernate via Spring Data JPA | — |

---

## 4. FUNCTIONAL REQUIREMENTS

### 4.1 User Management and Authentication (FR-AUTH)

| ID | Requirement |
|----|-------------|
| FR-AUTH-01 | The system shall support three user roles: FARMER, FARM_WORKER, and ADMIN. |
| FR-AUTH-02 | Users shall register with full name, email, password, phone number, and role. |
| FR-AUTH-03 | Passwords shall be hashed with BCrypt; plaintext passwords shall never be stored. |
| FR-AUTH-04 | The system shall authenticate users via JWT tokens issued at login. |
| FR-AUTH-05 | Tokens shall expire after a configurable duration (default: 24 hours). |
| FR-AUTH-06 | Role-based access control (RBAC) shall be enforced at the backend API layer. |
| FR-AUTH-07 | An ADMIN user shall be seeded at application startup if none exists. |
| FR-AUTH-08 | ADMIN shall be able to list, view, activate/deactivate, and delete users. |

### 4.2 Farm Management (FR-FARM)

| ID | Requirement |
|----|-------------|
| FR-FARM-01 | A FARMER can create, read, update, and delete farm profiles. |
| FR-FARM-02 | A farm record stores: name, location, total area (hectares), farm type, description, establishment date, and owner. |
| FR-FARM-03 | A FARMER can register multiple fields under a farm. |
| FR-FARM-04 | A field record stores: field name, area (hectares), GPS coordinates (optional), soil type, irrigation type, and status. |
| FR-FARM-05 | Fields must belong to exactly one farm. A farm may have many fields. |
| FR-FARM-06 | ADMIN can view all farms across all farmers. |

### 4.3 Crop Management (FR-CROP)

| ID | Requirement |
|----|-------------|
| FR-CROP-01 | A FARMER can register crops with: crop name, variety, category (grain/vegetable/fruit/etc.), typical growth duration, and description. |
| FR-CROP-02 | A FARMER can allocate a registered crop to a specific field (CropAllocation). |
| FR-CROP-03 | A CropAllocation stores: field, crop, allocated date, expected harvest date, actual harvest date, season, status, and notes. |
| FR-CROP-04 | A single field may have one active crop allocation at a time. |
| FR-CROP-05 | The system shall track crop lifecycle stages for each active allocation. |
| FR-CROP-06 | Lifecycle stages in order: LAND_PREPARATION → SOWING → GERMINATION → VEGETATIVE_GROWTH → FLOWERING → FRUITING → MATURITY → HARVESTING. |
| FR-CROP-07 | Each stage record stores: stage type, start date, expected end date, actual end date, observations, and status. |
| FR-CROP-08 | A FARMER can add crop health notes with date, severity, and description. |

### 4.4 Irrigation and Fertilizer Schedules (FR-SCHEDULE)

| ID | Requirement |
|----|-------------|
| FR-SCHED-01 | A FARMER can create irrigation schedules for a crop allocation. |
| FR-SCHED-02 | Irrigation schedule: crop allocation, scheduled date, duration (minutes), water volume (litres), irrigation method, and status (PENDING/COMPLETED/MISSED). |
| FR-SCHED-03 | A FARMER can create fertilizer schedules for a crop allocation. |
| FR-SCHED-04 | Fertilizer schedule: crop allocation, fertilizer name, type (NPK/organic/etc.), quantity (kg), application method, scheduled date, and status. |

### 4.5 Harvest Records (FR-HARVEST)

| ID | Requirement |
|----|-------------|
| FR-HARV-01 | A FARMER can create harvest records for a completed crop allocation. |
| FR-HARV-02 | Harvest record stores: crop allocation, harvest date, quantity harvested (kg), quality grade, storage location, notes, and market price (optional). |
| FR-HARV-03 | Total harvest metrics shall be queryable by farm, field, crop, season, and date range. |

### 4.6 Farm Activities and Task Management (FR-ACTIVITY)

| ID | Requirement |
|----|-------------|
| FR-ACT-01 | A FARMER can create daily farm activities with: title, description, activity type, farm, field (optional), scheduled date, priority, and status. |
| FR-ACT-02 | Activity types include: IRRIGATION, FERTILIZATION, PESTICIDE_APPLICATION, PLOUGHING, WEEDING, HARVESTING, EQUIPMENT_MAINTENANCE, INSPECTION, OTHER. |
| FR-ACT-03 | Activity statuses: PENDING, IN_PROGRESS, COMPLETED, OVERDUE, CANCELLED. |
| FR-ACT-04 | A FARMER can assign an activity as a task to one or more FARM_WORKERs. |
| FR-ACT-05 | A task assignment stores: activity, assigned worker, assignment date, instructions, and status. |
| FR-ACT-06 | A FARM_WORKER can view their assigned tasks and update task status. |
| FR-ACT-07 | Overdue detection: activities past their scheduled date with status PENDING or IN_PROGRESS shall be automatically flagged. |

### 4.7 Labour and Equipment Records (FR-LABOUR)

| ID | Requirement |
|----|-------------|
| FR-LAB-01 | A FARMER can record labour sessions: worker, activity, date, hours worked, and wage rate. |
| FR-LAB-02 | A FARMER can register equipment: name, type, model, purchase date, condition, and assigned farm. |
| FR-LAB-03 | Equipment usage can be logged per activity with hours used and fuel/power consumed. |

### 4.8 Resource Usage Tracking (FR-RESOURCE)

| ID | Requirement |
|----|-------------|
| FR-RES-01 | A FARMER can record resource usage per activity: resource type (WATER/FERTILIZER/PESTICIDE/FUEL/SEED/OTHER), quantity, unit, and cost. |
| FR-RES-02 | Resource consumption shall be reportable by type, farm, date range, and crop. |

### 4.9 Notifications (FR-NOTIFY)

| ID | Requirement |
|----|-------------|
| FR-NOT-01 | The system shall generate in-application notifications for: upcoming irrigation schedules (1 day ahead), upcoming fertilizer applications, overdue activities, and pending task assignments. |
| FR-NOT-02 | A FARMER can mark notifications as read. |
| FR-NOT-03 | The notification count shall appear in the top navigation bar. |

### 4.10 Dashboard and Reports (FR-DASH)

| ID | Requirement |
|----|-------------|
| FR-DASH-01 | The FARMER dashboard shall display: total farms, total fields, active crop allocations, ongoing activities, pending tasks, upcoming irrigations (next 7 days), and total harvest (current season). |
| FR-DASH-02 | A crop lifecycle distribution chart shall show counts of allocations per stage. |
| FR-DASH-03 | A task status distribution chart shall show counts per status. |
| FR-DASH-04 | A resource consumption summary shall show usage by type for the current month. |
| FR-DASH-05 | Recent activity feed shall show the last 10 farm activities. |
| FR-DASH-06 | An ADMIN dashboard shall show total users, total farms, all activity counts, and system health indicators. |
| FR-DASH-07 | All dashboard metrics shall be derived from live database queries, never hardcoded. |

---

## 5. NON-FUNCTIONAL REQUIREMENTS

| ID | Category | Requirement |
|----|----------|-------------|
| NFR-01 | Security | All passwords BCrypt-hashed. JWT tokens for stateless auth. No sensitive data in logs. |
| NFR-02 | Performance | Dashboard API responses under 1 second for typical data volumes. Pagination for all list endpoints. |
| NFR-03 | Usability | Responsive layout supporting desktop (1280px+), tablet (768px–1279px), and mobile (< 768px). |
| NFR-04 | Maintainability | SOLID principles, DTOs, service layer, repository pattern, and no business logic in controllers or UI. |
| NFR-05 | Reliability | Input validation on both client and server. Meaningful error messages returned with correct HTTP status codes. |
| NFR-06 | Auditability | All entities include `createdAt` and `updatedAt` timestamps. Activity history is immutable. |
| NFR-07 | Configurability | No hardcoded credentials. All secrets in `application.properties` / environment variables. |
| NFR-08 | Testability | Backend unit tests for service layer. Integration tests for critical API endpoints. |

---

## 6. USER ROLES AND PERMISSIONS MATRIX

| Feature | ADMIN | FARMER | FARM_WORKER |
|---------|-------|--------|-------------|
| Manage Users | ✅ Full | ❌ | ❌ |
| View All Farms | ✅ Read | Own only | ❌ |
| Manage Farms / Fields | ❌ | ✅ Full | ❌ |
| Manage Crops / Lifecycle | ❌ | ✅ Full | ❌ |
| Manage Schedules | ❌ | ✅ Full | ❌ |
| Create Farm Activities | ❌ | ✅ Full | ❌ |
| Assign Tasks | ❌ | ✅ Full | ❌ |
| View Assigned Tasks | ❌ | ✅ Full | Own only |
| Update Task Status | ❌ | ✅ | Own tasks |
| View Reports / Dashboard | ✅ System | ✅ Own | Limited |
| Manage Equipment / Labour | ❌ | ✅ Full | ❌ |
| Manage Harvest Records | ❌ | ✅ Full | ❌ |

---

## 7. DATABASE ENTITIES (Planned)

| Entity | Key Relationships |
|--------|------------------|
| `users` | Root entity; role enum |
| `farms` | Owned by one User (FARMER) |
| `fields` | Belongs to one Farm |
| `crops` | Reference table (crop types) |
| `crop_allocations` | Field × Crop; has lifecycle records |
| `crop_lifecycle_records` | Belongs to one CropAllocation |
| `irrigation_schedules` | Belongs to one CropAllocation |
| `fertilizer_schedules` | Belongs to one CropAllocation |
| `harvest_records` | Belongs to one CropAllocation |
| `farm_activities` | Belongs to Farm; optionally to Field |
| `task_assignments` | Activity × User (worker) |
| `labour_records` | User × Activity |
| `equipment` | Belongs to Farm |
| `resource_usage` | Belongs to FarmActivity |
| `notifications` | Belongs to User |

---

## 8. RISKS AND ASSUMPTIONS

### 8.1 Risks

| Risk | Likelihood | Mitigation |
|------|-----------|-----------|
| Maven not installed — build fails | High | Use Maven Wrapper (`mvnw.cmd`) bundled with project |
| JAVA_HOME not set — JDK detection fails | High | Set JAVA_HOME in Phase 2 setup script |
| MySQL service not running | Medium | Provide startup instructions; app startup will fail fast with clear error |
| JDK 26 incompatibility with Spring Boot 3.4.x | Low-Medium | Set `--release 21` bytecode target; tested against Spring Boot 3.4.x compatibility matrix |
| Cross-Origin issues (frontend ↔ backend) | Medium | Configure Spring CORS to allow `localhost:5173` in development |

### 8.2 Assumptions

1. MySQL root or application user password is known to the developer and will be supplied during setup.
2. The MySQL service will be started before running the backend.
3. The workspace directory `d:\Smart_Agriculture_Management_System` will be used exclusively for this project.
4. Internet access is available during Phase 2 for Maven Wrapper to download Maven 3.9.x.
5. The developer has sufficient disk space for Maven local repository (~500 MB for all dependencies).

---

## 9. OUT OF SCOPE

- Email notifications (only in-app notifications)
- Mobile native apps (responsive web only)
- Payment processing
- Cloud deployment (local development only)
- Real-time WebSocket communication
- Third-party mapping/GPS integration

---

## 10. APPROVAL CHECKLIST

- [ ] Environment findings confirmed by developer
- [ ] Technology stack approved
- [ ] Database entity list approved
- [ ] Role and permission matrix approved
- [ ] Risks acknowledged
- [ ] Ready to proceed to Phase 1
