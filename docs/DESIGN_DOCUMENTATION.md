# Smart Agriculture System — Design Documentation
## Phase 1: System Design and Object-Oriented Analysis & Design

**Version:** 1.0 | **Date:** 2026-11-24

---

## 1. SYSTEM ARCHITECTURE DESIGN

### 1.1 Architectural Style
The system uses a **Three-Tier Layered Architecture** with strict separation of concerns:

```
Presentation Tier  →  React SPA (browser)
Logic Tier         →  Spring Boot REST API
Data Tier          →  MySQL 8 relational database
```

This is further refined into a **5-layer backend structure**:

| Layer | Responsibility | Implementation |
|-------|---------------|---------------|
| **Controller** | Accept HTTP requests, validate input, delegate to service, return DTOs | `@RestController` classes |
| **Service** | Business logic, transactions, validation rules | `@Service` with interface + impl |
| **Repository** | Data access queries | `@Repository` via Spring Data JPA |
| **Entity** | Persistent domain objects | `@Entity` JPA classes |
| **DTO** | Data transfer between layers | Request/Response POJOs |

**Design Rule:** No business logic in controllers. No SQL in services. No entity classes exposed to clients.

### 1.2 Security Architecture
- **Stateless JWT Authentication**: No server-side session. Every request carries a signed JWT token.
- **Spring Security Filter Chain**: `JwtAuthenticationFilter` intercepts every request before it reaches controllers.
- **Role-Based Access**: Spring method security (`@PreAuthorize`) combined with endpoint-level security rules ensures FARMER, FARM_WORKER, and ADMIN can only access their permitted endpoints.
- **Password Security**: BCrypt with strength 12. Never stored in plaintext.

### 1.3 Frontend Architecture
- **SPA (Single-Page Application)** with React Router 6 for client-side routing.
- **AuthContext** provides global authentication state to all components.
- **ProtectedRoute** component guards pages requiring authentication.
- **RoleRoute** component restricts pages to specific user roles.
- **Service layer** (`/services/`) abstracts all API calls using Axios with request/response interceptors for JWT injection and 401 handling.

---

## 2. OBJECT-ORIENTED DESIGN CONCEPTS

### 2.1 Encapsulation

**Definition:** Bundling data and the methods that operate on it into a single unit (class) while restricting direct access to internal state.

**Applied in this system:**

```java
// GOOD – encapsulated entity
public class CropAllocation extends BaseEntity {
    private AllocationStatus status;        // private field
    private LocalDate actualHarvestDate;

    // Business behaviour encapsulated in the class
    public void complete() {
        this.status = AllocationStatus.COMPLETED;
        this.actualHarvestDate = LocalDate.now();
    }

    public void abandon(String reason) {
        this.status = AllocationStatus.ABANDONED;
        // reason stored in notes
    }

    // No direct setStatus() on status – callers use complete() or abandon()
}
```

DTOs also enforce encapsulation by hiding internal entity structure from API consumers.

### 2.2 Inheritance

**Definition:** A class (child) inherits fields and behaviour from another class (parent), promoting code reuse.

**Applied in this system:**

```java
// Parent: BaseEntity (abstract)
@MappedSuperclass
public abstract class BaseEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    protected Long id;

    @CreationTimestamp
    protected LocalDateTime createdAt;

    @UpdateTimestamp
    protected LocalDateTime updatedAt;
}

// All 15 entities inherit from BaseEntity
@Entity
@Table(name = "farms")
public class Farm extends BaseEntity {
    // Inherits id, createdAt, updatedAt automatically
    private String name;
    // ...
}
```

This eliminates 45+ lines of duplicate timestamp/ID code across 15 entity classes.

### 2.3 Polymorphism

**Definition:** One interface, multiple implementations. Different classes respond differently to the same method call.

**Applied in this system:**

```java
// Interface (Abstraction contract)
public interface DashboardService {
    DashboardDTO getDashboard(Long userId);
}

// Farmer implementation
@Service("farmerDashboardService")
public class FarmerDashboardServiceImpl implements DashboardService {
    public DashboardDTO getDashboard(Long farmerId) {
        // Returns farms, fields, crops, tasks for this farmer
    }
}

// Admin implementation
@Service("adminDashboardService")
public class AdminDashboardServiceImpl implements DashboardService {
    public DashboardDTO getDashboard(Long adminId) {
        // Returns system-wide user counts, farm counts, all activities
    }
}
```

The controller selects the correct implementation based on the authenticated user's role — same method call, different behaviour.

### 2.4 Abstraction

**Definition:** Hiding implementation details behind a clean interface. Callers work with the interface, not the implementation.

**Applied in this system:**

```java
// Service interface (abstraction)
public interface FarmService {
    FarmResponse createFarm(FarmRequest request, Long ownerId);
    List<FarmResponse> getFarmsByOwner(Long ownerId);
    FarmResponse updateFarm(Long id, FarmRequest request, Long ownerId);
    void deleteFarm(Long id, Long ownerId);
}

// Controller uses the interface - doesn't know about JPA, SQL, etc.
@RestController
public class FarmController {
    private final FarmService farmService;  // Interface reference

    public FarmController(FarmService farmService) {
        this.farmService = farmService;     // Injected by Spring
    }
}
```

Spring Data JPA repositories are also an abstraction — `FarmRepository extends JpaRepository<Farm, Long>` hides all JDBC and SQL details.

### 2.5 Association

**Definition:** A relationship where one object uses or knows about another. Objects have their own lifecycle.

**Example in system:**
- `FarmActivity` has an association to `Farm` and optionally `Field`.
- A `TaskAssignment` associates a `FarmActivity` with a `User` (worker).
- `LabourRecord` associates a `User` worker with a `FarmActivity`.

```java
@Entity
public class TaskAssignment extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "activity_id", nullable = false)
    private FarmActivity activity;      // Association

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "worker_id", nullable = false)
    private User worker;                // Association
}
```

### 2.6 Aggregation (Weak Composition)

**Definition:** A "has-a" relationship where the child can exist independently of the parent.

**Example in system:**
- A `Farm` aggregates `Equipment`. Equipment objects could conceptually belong to another farm.
- A `Farm` aggregates `FarmActivity`. Activities reference a farm but are not destroyed when the farm is.

```java
@Entity
public class Farm extends BaseEntity {
    @OneToMany(mappedBy = "farm", fetch = FetchType.LAZY)
    // No CascadeType.ALL - equipment has its own lifecycle
    private List<Equipment> equipment = new ArrayList<>();
}
```

### 2.7 Composition (Strong Ownership)

**Definition:** A "owns-a" relationship where the child cannot exist without the parent. When the parent is deleted, children are deleted too.

**Example in system:**
- `CropAllocation` **composes** `CropLifecycleRecord` — lifecycle records have no meaning without their allocation.
- `CropAllocation` composes `IrrigationSchedule` and `FertilizerSchedule`.
- `FarmActivity` composes `ResourceUsage`.

```java
@Entity
public class CropAllocation extends BaseEntity {
    // Composition: lifecycle records die with the allocation
    @OneToMany(mappedBy = "cropAllocation",
               cascade = CascadeType.ALL,
               orphanRemoval = true)
    private List<CropLifecycleRecord> lifecycleRecords = new ArrayList<>();
}
```

### 2.8 Dependency Injection (DI)

Spring's IoC container manages all bean lifecycles. Services are injected into controllers via constructor injection (preferred over field injection for testability):

```java
@RestController
@RequestMapping("/api/v1/farms")
public class FarmController {
    private final FarmService farmService;
    private final SecurityUtils securityUtils;

    // Constructor injection – testable, immutable, explicit
    public FarmController(FarmService farmService, SecurityUtils securityUtils) {
        this.farmService = farmService;
        this.securityUtils = securityUtils;
    }
}
```

---

## 3. DESIGN PATTERNS USED

| Pattern | Implementation | Purpose |
|---------|---------------|---------|
| **Repository** | Spring Data JPA `JpaRepository` | Abstract data access; decouple business logic from SQL |
| **Service Layer** | `FarmService` interface + `FarmServiceImpl` | Centralise business rules; single responsibility |
| **DTO (Data Transfer Object)** | `FarmRequest`, `FarmResponse`, `AllocationRequest` | Decouple API contract from database schema |
| **Builder** | Used in DTO constructors / response builders | Readable object construction |
| **Strategy** | Role-based dashboard service selection | Different behaviour for FARMER vs ADMIN |
| **Observer (simplified)** | `NotificationService` triggered by lifecycle events | Decouple notification logic from core business |
| **Singleton** | Spring-managed `@Service` and `@Repository` beans | Single instance per application context |
| **Template Method** | `BaseEntity` with lifecycle callbacks | Shared timestamp management |

---

## 4. DATABASE DESIGN RATIONALE

### 4.1 Normalization
All tables are in **Third Normal Form (3NF)**:
- **1NF**: All columns are atomic; no repeating groups.
- **2NF**: No partial dependencies on composite keys (all PKs are single surrogate keys).
- **3NF**: No transitive dependencies; all non-key attributes depend only on the PK.

### 4.2 Key Design Decisions

| Decision | Rationale |
|----------|-----------|
| Surrogate BIGINT PKs | Simple, stable, no business-meaning changes break relationships |
| `crop_allocations` as pivot | Field and Crop are independent; allocation captures the relationship with season/status |
| Separate `crop_lifecycle_records` | Preserves complete history; each stage transition creates a new row |
| `resource_usage` linked to `farm_activities` | Resources are consumed when performing an activity — natural grouping |
| `notifications` as own table | Decouples notification delivery from triggering events; persists read/unread state |
| ENUM columns for status/type | Enforces valid values at DB level; prevents invalid state |

### 4.3 Indexes (planned for Phase 2)
```sql
-- Performance indexes
CREATE INDEX idx_farms_owner ON farms(owner_id);
CREATE INDEX idx_fields_farm ON fields(farm_id);
CREATE INDEX idx_alloc_field ON crop_allocations(field_id);
CREATE INDEX idx_alloc_status ON crop_allocations(status);
CREATE INDEX idx_lifecycle_alloc ON crop_lifecycle_records(allocation_id);
CREATE INDEX idx_activities_farm ON farm_activities(farm_id);
CREATE INDEX idx_activities_status ON farm_activities(status);
CREATE INDEX idx_activities_date ON farm_activities(scheduled_date);
CREATE INDEX idx_tasks_worker ON task_assignments(worker_id);
CREATE INDEX idx_tasks_status ON task_assignments(status);
CREATE INDEX idx_notif_user ON notifications(user_id, is_read);
```

---

## 5. API DESIGN PRINCIPLES

### 5.1 RESTful Conventions
- `GET` — retrieve data, no side effects
- `POST` — create new resource
- `PUT` — full update of existing resource
- `PATCH` — partial update (e.g., status change)
- `DELETE` — remove resource

### 5.2 HTTP Status Codes
| Code | Usage |
|------|-------|
| 200 OK | Successful GET, PUT, PATCH |
| 201 Created | Successful POST |
| 204 No Content | Successful DELETE |
| 400 Bad Request | Validation failure |
| 401 Unauthorized | Missing or invalid JWT |
| 403 Forbidden | Valid JWT but insufficient role |
| 404 Not Found | Resource does not exist |
| 409 Conflict | Business rule violation (e.g., field already allocated) |
| 500 Internal Server Error | Unexpected server error |

### 5.3 Error Response Format
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "sowingDate": "Sowing date cannot be in the past",
    "cropId": "Crop not found with id: 999"
  },
  "timestamp": "2026-11-24T20:38:00"
}
```

---

## 6. UI/UX DESIGN PRINCIPLES

### 6.1 Visual Design Language
- **Primary palette**: Natural greens (`#2E7D32`, `#388E3C`, `#43A047`)
- **Background**: Off-white (`#FAFAFA`), warm white (`#FFFFFF`)
- **Earthy accents**: Amber (`#F59E0B`), brown (`#92400E`)
- **Status colours**: Green=completed, Amber=in-progress, Red=overdue, Blue=pending
- **Typography**: System font stack (Segoe UI / Inter); 14px base, 24px headings

### 6.2 Layout Structure
```
┌─────────────────────────────────────────────────────┐
│  Top Navigation Bar (Farm name | Notifications | Avatar) │
├────────────┬────────────────────────────────────────┤
│            │                                        │
│  Sidebar   │     Main Content Area                  │
│  (240px)   │                                        │
│            │   ┌──────┐ ┌──────┐ ┌──────┐          │
│  Dashboard │   │Card  │ │Card  │ │Card  │   Cards   │
│  Farms     │   └──────┘ └──────┘ └──────┘          │
│  Fields    │                                        │
│  Crops     │   ┌────────────────────────────┐       │
│  Activities│   │  Chart / Table / Form       │       │
│  Reports   │   └────────────────────────────┘       │
│  Admin     │                                        │
│            │                                        │
└────────────┴────────────────────────────────────────┘
```

### 6.3 Responsive Breakpoints
| Breakpoint | Width | Sidebar |
|-----------|-------|---------|
| Mobile | < 768px | Hidden, hamburger menu |
| Tablet | 768px – 1279px | Collapsible icon-only |
| Desktop | ≥ 1280px | Full sidebar with labels |

---

## 7. DIAGRAM INDEX

| # | Diagram | File | Concepts Demonstrated |
|---|---------|------|----------------------|
| 1 | System Architecture | `01-architecture.puml` | Layered architecture, component relationships |
| 2 | Use Case Diagram | `02-use-case.puml` | User roles, system boundary, include/extend |
| 3 | Class Diagram | `03-class-diagram.puml` | Encapsulation, inheritance, associations, composition, aggregation |
| 4 | ER Diagram | `04-er-diagram.puml` | Relational schema, FK constraints, cardinality |
| 5 | Activity Diagram (Lifecycle) | `05-activity-lifecycle.puml` | Crop lifecycle workflow, decision points, fork/join |
| 6 | Sequence Diagram (Crop) | `06-sequence-crop-registration.puml` | Crop allocation flow, validation, error handling |
| 7 | Sequence Diagram (Task) | `07-sequence-task-assignment.puml` | Task creation, assignment, worker interaction |
| 8 | State Diagram (Crop) | `08-state-crop-lifecycle.puml` | Crop stage transitions, guard conditions |
| 9 | State Diagram (Task) | `09-state-task-activity.puml` | Activity and task status transitions |

---

## 8. RENDERING INSTRUCTIONS

To render the PlantUML diagrams:

### Option A: PlantUML Online
1. Visit [https://www.plantuml.com/plantuml/uml/](https://www.plantuml.com/plantuml/uml/)
2. Paste the content of any `.puml` file
3. View and export as PNG/SVG

### Option B: VS Code Extension
1. Install **PlantUML** extension by `jebbs`
2. Install Java (already available)
3. Open any `.puml` file
4. Press `Alt+D` to preview

### Option C: PlantUML CLI
```powershell
# Download plantuml.jar from https://plantuml.com/download
# Then run:
$env:JAVA_HOME = "C:\Program Files\Java\jdk-26.0.2"
java -jar plantuml.jar docs\diagrams\*.puml
# Generates PNG files in docs\diagrams\
```

---

*Phase 1 complete. Awaiting developer approval before proceeding to Phase 2.*
