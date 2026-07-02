# Employee Leave Management System

## Project Overview
The Employee Leave Management System is a full-stack web application designed to streamline the process of requesting, managing, and tracking employee time off. Built with a premium, responsive Black & White glassmorphic UI, it provides separate, secure portals for Employees and Managers. Employees can easily apply for leaves and track their request history, while Managers can efficiently review pending requests, approve or reject them, and maintain an overview of their entire team's availability.

## Features

### **Employee Module**
- **Dashboard Overview:** View a summary of leave balances, total requests, and recent activity.
- **Apply Leave:** Submit new leave requests specifying leave type (Casual, Sick, Earned, etc.), date ranges, and reasons.
- **My Leaves:** View a paginated history of all submitted leaves.
- **Search & Filter:** Search past requests and filter by leave type or approval status.
- **Edit & Cancel:** Edit or cancel requests that are still in the `PENDING` state.

### **Manager Module**
- **Manager Dashboard:** System-wide overview showing total employees and aggregate leave request statuses.
- **Pending Approvals:** Review all pending employee leave requests.
- **Approve/Reject Actions:** Quickly approve or reject leaves (rejections require mandatory comments).
- **Employee Directory:** Searchable list of all registered employees.
- **Employee Leave History:** Detailed view of an individual employee's complete leave track record.

### **Security & Architecture**
- **Role-Based Access Control (RBAC):** Strict separation of concerns between `EMPLOYEE` and `MANAGER` roles both on the frontend (React Router Guards) and backend (Spring Security `@PreAuthorize`).
- **JWT Authentication:** Secure stateless authentication using JSON Web Tokens.
- **Global Exception Handling:** Consistent and structured error responses.

## Technology Stack

- **Frontend:** React 19, Vite, React Router DOM, Axios, Lucide React (Icons), React Hot Toast, Date-Fns.
- **Frontend Styling:** Custom Vanilla CSS (No frameworks) utilizing a modern Black & White aesthetic with micro-animations.
- **Backend:** Java 17, Spring Boot 3, Spring Security, Spring Data JPA, Hibernate, JWT (io.jsonwebtoken).
- **Database:** MySQL 8.
- **API Documentation:** Swagger / OpenAPI 3.

## Folder Structure

```
Employee-Leave-Management-System/
├── backend/
│   └── backend/               # Spring Boot Application Root
│       ├── src/main/java/...  # Java Source Code (Controllers, Services, Repositories, Security)
│       ├── src/main/resources/# application.properties
│       └── pom.xml            # Maven Dependencies
├── database/                  # SQL Scripts for Database Initialization
│   ├── schema.sql             # Table structures
│   └── seed.sql               # Initial dummy data and BCrypt hashed passwords
├── frontend/
│   └── employee-leave-management-system/ # Vite React Application
│       ├── src/
│       │   ├── components/    # Reusable UI components (Button, Input, Card, Modal, etc.)
│       │   ├── context/       # AuthContext for global state management
│       │   ├── pages/         # Dashboard, Apply Leave, Directory, etc.
│       │   ├── services/      # Axios API service handlers
│       │   ├── index.css      # Global Styles and Design Tokens
│       │   └── App.jsx        # Routing Configuration
│       └── package.json       # Node dependencies
└── postman/                   # Postman Collection and Environment for API testing
```

## Installation Steps

### Prerequisites
- **Java 17** or higher
- **Maven**
- **Node.js** (v18+) and npm
- **MySQL Server** (Running locally on default port 3306)

## Environment Variables
The application uses default credentials defined in the Spring Boot `application.properties`, but they can be overridden using the following environment variables:

- `DB_USERNAME` (Default: `root`)
- `DB_PASSWORD` (Default: `root`)
- `JWT_SECRET` (Default: A secure 256-bit hex string)

## Database Setup
1. Open your MySQL client (e.g., MySQL Workbench or CLI).
2. Create a new database named `leave_management_db`:
   ```sql
   CREATE DATABASE leave_management_db;
   ```
3. Execute the `database/schema.sql` script to create the `employees` and `leaves` tables.
4. Execute the `database/seed.sql` script to populate the database with an initial Manager and Employee account. (Passwords in the seed file are pre-hashed using BCrypt).

## Backend Setup
1. Open a terminal and navigate to the backend directory:
   ```bash
   cd backend/backend
   ```
2. Build the project using Maven:
   ```bash
   mvn clean install
   ```
3. Start the Spring Boot server:
   ```bash
   mvn spring-boot:run
   ```
   *The backend server will start on `http://localhost:8080`.*

## Frontend Setup
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend/employee-leave-management-system
   ```
2. Install the necessary Node dependencies:
   ```bash
   npm install
   ```

## Running the Application
1. Ensure the **MySQL Database** and **Spring Boot Backend** are running.
2. Start the Vite development server for the frontend:
   ```bash
   npm run dev
   ```
3. Open your browser and navigate to the URL provided by Vite.

## API Documentation
A comprehensive Postman Collection is provided in the `postman/` directory, which includes an environment file that automatically manages JWT tokens between requests.

## Sample Login Credentials
Use the following accounts (created via the `seed.sql` script) to test the application:

**Manager Account**
- **Email:** manager@company.com
- **Password:** password123

**Employee Account**
- **Email:** bob@company.com
- **Password:** password123

## Assumptions
- Employees have a single reporting manager structure (all managers can view all employees for simplicity).
- Leave balances (e.g., maximum 20 days per year) are assumed to be tracked mentally or via external HR systems, as hard caps are not strictly enforced at the database level in this iteration.
- The system timezone is universally considered UTC for consistency in date handling.

## Known Limitations
- The system currently does not handle overlapping leave requests (an employee could technically apply for two different leaves on the same day).
- Email notifications are not currently integrated.
- Pagination is implemented on the backend and frontend, but complex sorting is mostly delegated to the default created-at timestamp.

## Future Enhancements
- **Email Notifications:** Integrate JavaMailSender to notify managers of new requests and employees of approvals/rejections.
- **Leave Balances & Accrual:** Implement a dedicated table to track total allowed vs. consumed leaves per type for each employee.
- **Calendar View:** Add a monthly calendar component to the Manager dashboard to visually track team availability.
- **Overlapping Leave Validation:** Add backend constraints to prevent booking multiple leaves on the same dates.