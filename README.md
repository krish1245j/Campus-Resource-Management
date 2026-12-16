# CampusReserve — Campus Resource Management System

CampusReserve is a full-stack resource reservation and management platform designed to simplify the allocation of shared college resources. It replaces manual booking processes with a centralized digital system where students can request resources and administrators can manage inventory, review requests and track reservations.

## Problem Statement

Educational institutions have limited shared resources such as projectors, laptops, laboratory equipment and other academic facilities. Traditional manual allocation processes can result in scheduling conflicts, duplicate bookings, inefficient resource utilization and poor accountability.

CampusReserve addresses these challenges through a structured reservation workflow with time-based availability checking and role-based access control.

## Features

### Student Portal

- Secure student registration and authentication.
- Browse available college resources.
- Submit resource booking requests.
- Select resource quantity and reservation duration.
- Track booking history and request status.
- View administrator feedback.

### Administrator Portal

- Secure administrator authentication.
- Create and manage college resources.
- Manage resource quantities and departments.
- Review student booking requests.
- Approve or reject reservations.
- Provide custom messages and feedback.
- Monitor resource allocation and booking activity.

### Backend Features

- RESTful API architecture.
- JWT-based authentication.
- Role-based authorization.
- Bcrypt password hashing.
- Time-based booking conflict detection.
- Quantity-based inventory validation.
- Booking status management.
- Basic protection against concurrent approvals within a single server process.
- Centralized MongoDB data storage using Mongoose.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Tailwind CSS, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | JSON Web Tokens |
| Password Security | Bcrypt |
| Version Control | Git, GitHub |

## System Workflow

1. Administrators add resources and define their available quantities.
2. Students browse resources and submit reservation requests.
3. The backend validates the requested quantity and reservation period.
4. Administrators review pending requests.
5. Resource availability is checked again before approval.
6. Students receive the updated booking status and administrator feedback.

## Database Architecture

The application uses four primary MongoDB collections:

| Collection | Responsibility |
|---|---|
| Users | Student accounts and academic information |
| Admins | Administrator accounts and departments |
| Resources | Resource inventory and quantities |
| Bookings | Reservations, quantities, time periods and statuses |

## Project Structure

```text
CampusReserve/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── models/
│   │   ├── routes/
│   │   └── utils/
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   └── package.json
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm
- MongoDB or MongoDB Atlas
- Git

### Clone the Repository

```bash
git clone https://github.com/krish1245j/Campus-Resource-Management.git
cd Campus-Resource-Management
```

### Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
PORT=3000
```

Start the backend:

```bash
node server.js
```

### Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Configure the frontend API URL to point to your running backend.

## Security

- Passwords are hashed before storage.
- Protected API endpoints require valid JWT authentication.
- Administrative operations use role-based authorization.
- Booking ownership is determined using the authenticated identity.
- Sensitive credentials are managed through environment variables.

Administrator registration must be protected or disabled before public deployment.

## Future Improvements

- Database-backed concurrency control for distributed deployments.
- Exact peak-usage availability calculation.
- Automated booking expiry and overdue notifications.
- Individual asset tracking using QR codes.
- Resource utilization analytics.
- Email notifications and advanced reporting.
- Comprehensive automated testing.

## Project Context

This project was developed as a time-constrained hackathon prototype to demonstrate practical backend engineering, database modelling, authentication, authorization and real-world reservation business logic.

## Author

**Krish Kumar**

BCA — DAV College, Amritsar  
Guru Nanak Dev University

GitHub: https://github.com/krish1245j