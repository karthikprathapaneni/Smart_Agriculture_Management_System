# Smart Agriculture Farm Operations and Crop Lifecycle Management System

An academic capstone project designed for modern farm operations, crop lifecycle tracking, agricultural activities, labour, equipment, resource monitoring, and harvest management.

---

## 🌟 Architecture & Features

### 1. Technology Stack
- **Backend:** Java 21 LTS (compiling on JDK 26), Spring Boot 3.4.1, Spring Data JPA, Spring Security 6 (Stateless JWT), Bean Validation, Maven Wrapper.
- **Frontend:** React 18, Vite 5, Tailwind CSS, React Router 6, Axios, Recharts, Lucide React.
- **Database:** MySQL 8.0 Community Server (Relational schema, foreign keys, timestamps, indexes).
- **Testing:** JUnit 5, Mockito, Spring Boot Test (`Tests run: 2, Failures: 0, Errors: 0, Skipped: 0`).

### 2. Modules
1. **Farm & Crop Lifecycle Management (Module 1):**
   - Farm profile registration (location, total area, farm type).
   - Field parcels with soil type, irrigation type, and geolocation.
   - Crop catalog and field allocation per season.
   - 8 Growth Stages: `LAND_PREPARATION` → `SOWING` → `GERMINATION` → `VEGETATIVE_GROWTH` → `FLOWERING` → `FRUITING` → `MATURITY` → `HARVESTING`.
   - Stage history logging with timestamps and observations.
   - Irrigation & Fertilizer scheduling.
   - Harvest yields & production quality grading.

2. **Farm Operations & Monitoring (Module 2):**
   - Daily agricultural activities & scheduling (ploughing, weeding, fertilization, harvesting, etc.).
   - Worker task assignments (`ASSIGNED`, `IN_PROGRESS`, `COMPLETED`, `REJECTED`).
   - Labour hour tracking and wage logs.
   - Equipment inventory management.
   - Resource consumption tracking (water, fertilizer, pesticide, fuel).
   - Notification triggers for upcoming and overdue activities.

3. **Dashboard & Analytics:**
   - Real-time KPI summaries calculated directly from live database tables.
   - Recharts visual charts: Crop Lifecycle distribution bar chart and Resource consumption pie chart.

---

## 🚀 How to Run Locally

### 1. Database (MySQL 8.0)
The application connects to MySQL on port `3306`:
- Database: `smart_agriculture_db`
- User: `smartagri` / `SmartAgri@2024` (or `root`)

To start the embedded/dedicated datadir standalone instance:
```powershell
& "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysqld.exe" --datadir="d:\Smart_Agriculture_Management_System\mysql_data" --port=3306 --console
```

### 2. Backend (Spring Boot 3.4.1)
```powershell
cd d:\Smart_Agriculture_Management_System\backend
$env:JAVA_HOME = "C:\Program Files\Java\jdk-26.0.2"
.\mvnw.cmd spring-boot:run
```
Backend API will be live on: `http://localhost:8080`

### 3. Frontend (React + Vite)
```powershell
cd d:\Smart_Agriculture_Management_System\frontend
npm run dev
```
Open your browser at `http://localhost:5173`.

---

## 🔑 Demo Login Credentials
Seed data is automatically inserted on startup:
- **Farmer:** `farmer@smartagri.com` / `Farmer@123`
- **Admin:** `admin@smartagri.com` / `Admin@123`
- **Farm Worker:** `worker@smartagri.com` / `Worker@123`

---

## 📑 Documentation & UML
All PlantUML design source files and detailed documentation are located under `docs/`:
- Architecture Diagram: [01-architecture.puml](file:///d:/Smart_Agriculture_Management_System/docs/diagrams/01-architecture.puml)
- Use Case Diagram: [02-use-case.puml](file:///d:/Smart_Agriculture_Management_System/docs/diagrams/02-use-case.puml)
- Class Diagram: [03-class-diagram.puml](file:///d:/Smart_Agriculture_Management_System/docs/diagrams/03-class-diagram.puml)
- ER Diagram: [04-er-diagram.puml](file:///d:/Smart_Agriculture_Management_System/docs/diagrams/04-er-diagram.puml)
- Crop Lifecycle Activity Diagram: [05-activity-lifecycle.puml](file:///d:/Smart_Agriculture_Management_System/docs/diagrams/05-activity-lifecycle.puml)
- Detailed OOAD Document: [DESIGN_DOCUMENTATION.md](file:///d:/Smart_Agriculture_Management_System/docs/DESIGN_DOCUMENTATION.md)
