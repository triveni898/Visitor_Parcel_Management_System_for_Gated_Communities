# Setup and Run Guide

## Quick Start Instructions

### Prerequisites
- Node.js (v16 or higher) - [Download here](https://nodejs.org/)
- MySQL Server - [Download here](https://dev.mysql.com/downloads/mysql/)
- npm (comes with Node.js)

---

## Step 1: Database Setup

1. **Start MySQL Server** on your machine

2. **Update Backend Configuration:**
   - Navigate to `backend` folder
   - Create a `.env` file (copy from `.env.example` if it exists)
   - Update the database credentials:

```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=visitor_parcel_db
JWT_SECRET=your_secret_key_change_in_production
UPLOAD_PATH=./uploads
```

---

## Step 2: Backend Setup

1. **Open Terminal/Command Prompt** and navigate to backend folder:
```bash
cd backend
```

2. **Install Dependencies:**
```bash
npm install
```

3. **Initialize Database:**
```bash
npm run init-db
```
This will:
- Create the database
- Create all tables
- Insert default admin user (email: admin@community.com, password: admin123)

4. **Start Backend Server:**
```bash
npm run dev
```

You should see:
```
Server is running on port 3000
Database connected successfully
Environment: development
```

**Keep this terminal window open** - the backend server is now running!

---

## Step 3: Frontend Setup

1. **Open a NEW Terminal/Command Prompt** window (keep backend running)

2. **Navigate to frontend folder:**
```bash
cd frontend
```

3. **Install Dependencies:**
```bash
npm install
```

4. **Start Frontend Development Server:**
```bash
npm start
```

You should see:
```
✔ Browser application bundle generation complete.
** Angular Live Development Server is listening on localhost:4200 **
```

The browser should automatically open at `http://localhost:4200`

---

## Step 4: Access the Application

1. **Default Admin Login:**
   - Email: `admin@community.com`
   - Password: `admin123`

2. **Test the Application:**
   - Login as Admin
   - Register a new Resident user
   - Register a Security Guard user
   - Login as Security Guard to log visitors/parcels
   - Login as Resident to approve visitors

---

## Troubleshooting

### Backend Issues:

**Error: Cannot connect to database**
- Check MySQL is running
- Verify database credentials in `.env` file
- Make sure MySQL user has proper permissions

**Error: Port 3000 already in use**
- Change PORT in `.env` file
- Or stop the process using port 3000

**Module not found errors**
- Run `npm install` again in backend folder
- Delete `node_modules` and `package-lock.json`, then run `npm install`

### Frontend Issues:

**Error: Port 4200 already in use**
- Angular will ask if you want to use a different port
- Type `Y` to use the suggested port

**Module not found errors**
- Run `npm install` again in frontend folder
- Delete `node_modules` and `package-lock.json`, then run `npm install`

**Compilation errors**
- Check that you have Node.js v16 or higher
- Make sure all dependencies are installed

---

## Running in Production

### Backend:
```bash
cd backend
npm run build
npm start
```

### Frontend:
```bash
cd frontend
npm run build
# Deploy the dist/visitor-parcel folder to your web server
```

---

## Default Credentials

After running `npm run init-db`:

- **Admin:**
  - Email: admin@community.com
  - Password: admin123

**Important:** Change the admin password after first login in production!

---

## File Structure

```
Visitor_parcel/
├── backend/          # Node.js/Express API
│   ├── src/
│   ├── uploads/      # Image uploads folder (created automatically)
│   └── package.json
├── frontend/         # Angular application
│   ├── src/
│   └── package.json
└── README.md
```

---

## Need Help?

- Check browser console (F12) for errors
- Check terminal output for backend errors
- Verify database connection
- Ensure both servers are running

