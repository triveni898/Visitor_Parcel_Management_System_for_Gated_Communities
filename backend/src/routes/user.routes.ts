import express, { Response } from 'express';
import { authenticateToken, authorizeRole, AuthRequest } from '../middleware/auth.middleware';
import { pool } from '../database/connection';

const router = express.Router();

// Get all users (Admin only)
router.get('/', authenticateToken, authorizeRole('Admin'), async (req: AuthRequest, res: Response) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, email, role, contact_info, apartment_unit, created_at FROM users ORDER BY created_at DESC'
    ) as any[];

    res.status(200).json({
      success: true,
      data: rows
    });
  } catch (error: any) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

// Get current user profile
router.get('/me', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, email, role, contact_info, apartment_unit, created_at FROM users WHERE id = ?',
      [req.user?.id]
    ) as any[];

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      data: rows[0]
    });
  } catch (error: any) {
    console.error('Error fetching user:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

// Get users by role
router.get('/role/:role', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { role } = req.params;

    if (!['Resident', 'Security Guard', 'Admin'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role'
      });
    }

    const [rows] = await pool.query(
      'SELECT id, name, email, role, contact_info, apartment_unit FROM users WHERE role = ?',
      [role]
    ) as any[];

    res.status(200).json({
      success: true,
      data: rows
    });
  } catch (error: any) {
    console.error('Error fetching users by role:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

export default router;


