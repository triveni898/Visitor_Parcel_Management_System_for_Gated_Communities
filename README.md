# Visitor & Parcel Management System

A full-stack web application for managing visitor entry, parcel deliveries, and resident notifications in gated communities.

## Tech Stack

- **Frontend**: Angular 16 with Angular Material
- **Backend**: Node.js, TypeScript, Express
- **Database**: MySQL

## Features

### User Roles
- **Resident**: Approve/reject visitors, track visitor/parcel history, receive notifications
- **Security Guard**: Log visitors and parcels, update status, add notes
- **Admin**: Oversee all residents, security guards, visitor/parcel records, and analytics

### Visitor Management
- Log visitor details (name, purpose, photo, vehicle details)
- Real-time notifications to residents
- Status workflow: New → Waiting for Approval → Approved → Entered → Exited

### Parcel Management
- Log parcels for residents
- Photo upload for parcels
- Resident acknowledgment
- Status workflow: Received → Acknowledged → Collected

## Installation

### Prerequisites
- Node.js (v16 or higher)
- MySQL Server
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the backend directory:
```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=visitor_parcel_db
JWT_SECRET=your_secret_key_change_in_production
UPLOAD_PATH=./uploads
```

4. Initialize the database:
```bash
npm run init-db
```

5. Start the backend server:
```bash
npm run dev
```

The backend server will run on `http://localhost:3000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Update the API URL in `src/environments/environment.ts` if needed:
```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api'
};
```

4. Start the development server:
```bash
npm start
```

The frontend application will run on `http://localhost:4200`

## Default Credentials

After initializing the database, you can login with:

- **Email**: admin@community.com
- **Password**: admin123

**Important**: Change the default admin password in production!

## Project Structure

```
Visitor_parcel/
├── backend/
│   ├── src/
│   │   ├── database/
│   │   │   ├── connection.ts
│   │   │   └── init.ts
│   │   ├── middleware/
│   │   │   └── auth.middleware.ts
│   │   ├── routes/
│   │   │   ├── auth.routes.ts
│   │   │   ├── user.routes.ts
│   │   │   ├── visitor.routes.ts
│   │   │   └── parcel.routes.ts
│   │   ├── utils/
│   │   │   └── upload.ts
│   │   └── server.ts
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/
│   │   │   │   ├── login/
│   │   │   │   ├── visitor-log/
│   │   │   │   ├── resident-approval/
│   │   │   │   ├── parcel-log/
│   │   │   │   ├── resident-parcel/
│   │   │   │   └── admin-dashboard/
│   │   │   ├── guards/
│   │   │   ├── interceptors/
│   │   │   ├── services/
│   │   │   ├── app.component.ts
│   │   │   └── app.module.ts
│   │   ├── environments/
│   │   └── styles.scss
│   ├── package.json
│   └── angular.json
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

### Users
- `GET /api/users` - Get all users (Admin only)
- `GET /api/users/me` - Get current user profile
- `GET /api/users/role/:role` - Get users by role

### Visitors
- `GET /api/visitors` - Get all visitors
- `GET /api/visitors/:id` - Get visitor by ID
- `POST /api/visitors` - Create visitor (Security Guard only)
- `PATCH /api/visitors/:id/status` - Update visitor status
- `PUT /api/visitors/:id` - Update visitor (Security Guard only)

### Parcels
- `GET /api/parcels` - Get all parcels
- `GET /api/parcels/:id` - Get parcel by ID
- `POST /api/parcels` - Create parcel (Security Guard only)
- `PATCH /api/parcels/:id/status` - Update parcel status
- `PUT /api/parcels/:id` - Update parcel (Security Guard only)

## Route Guards

The application uses Angular route guards to restrict access based on user roles:

- `/visitor/log` - Security Guard only
- `/visitor/approval` - Resident only
- `/parcel/log` - Security Guard only
- `/parcel/tracking` - Resident only
- `/admin/dashboard` - Admin only

## Features Implemented

✅ User authentication and authorization
✅ Role-based access control with route guards
✅ Visitor logging and tracking
✅ Parcel management
✅ Real-time status updates
✅ Photo uploads for visitors and parcels
✅ Responsive design with Angular Material
✅ Error handling and validation
✅ Admin dashboard with analytics

## Development

### Backend
```bash
npm run dev  # Development mode with auto-reload
npm run build  # Build for production
npm start  # Production mode
```

### Frontend
```bash
npm start  # Development server
npm run build  # Build for production
```

## License

This project is licensed under the MIT License.



