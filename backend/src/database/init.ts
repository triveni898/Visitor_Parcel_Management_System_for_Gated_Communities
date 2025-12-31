import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config();

async function initializeDatabase() {
  let connection;

  try {
    // Create connection without database
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || ''
    });

    const dbName = process.env.DB_NAME || 'visitor_parcel_db';

    // Create database if not exists
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
    console.log(`Database '${dbName}' created or already exists`);

    await connection.query(`USE \`${dbName}\``);

    // Create Users table
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role ENUM('Resident', 'Security Guard', 'Admin') NOT NULL,
        contact_info VARCHAR(255),
        apartment_unit VARCHAR(100),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_email (email),
        INDEX idx_role (role)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    console.log('Users table created');

    // Create Records table (for both Visitors and Parcels)
    await connection.query(`
      CREATE TABLE IF NOT EXISTS records (
        id INT AUTO_INCREMENT PRIMARY KEY,
        resident_id INT NOT NULL,
        security_guard_id INT NOT NULL,
        type ENUM('Visitor', 'Parcel') NOT NULL,
        name VARCHAR(255) NOT NULL,
        purpose_description TEXT,
        media VARCHAR(500),
        vehicle_details VARCHAR(500),
        status VARCHAR(50) NOT NULL,
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (resident_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (security_guard_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_resident (resident_id),
        INDEX idx_security (security_guard_id),
        INDEX idx_type (type),
        INDEX idx_status (status)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    console.log('Records table created');

    // Create uploads directory if it doesn't exist
    const uploadsDir = path.join(__dirname, '../../uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
      console.log('Uploads directory created');
    }

    // Insert default admin user (password: admin123 - change this in production!)
    const bcrypt = require('bcryptjs');
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    const [existingAdmin] = await connection.query(
      'SELECT id FROM users WHERE email = ?',
      ['admin@community.com']
    ) as any[];

    if (existingAdmin.length === 0) {
      await connection.query(`
        INSERT INTO users (name, email, password, role, contact_info) 
        VALUES (?, ?, ?, ?, ?)
      `, ['Admin User', 'admin@community.com', hashedPassword, 'Admin', 'admin@community.com']);
      console.log('Default admin user created (email: admin@community.com, password: admin123)');
    }

    console.log('\nDatabase initialization completed successfully!');
    console.log('You can now start the server with: npm run dev');

  } catch (error) {
    console.error('Error initializing database:', error);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

initializeDatabase();



