import express, { Response } from 'express';
import { authenticateToken, authorizeRole, AuthRequest } from '../middleware/auth.middleware';
import { pool } from '../database/connection';
import { upload, getFileUrl } from '../utils/upload';

const router = express.Router();

// Get all parcels (authenticated users)
router.get('/', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    let query = `
      SELECT r.*, 
        u1.name as resident_name, u1.email as resident_email, u1.apartment_unit,
        u2.name as security_guard_name
      FROM records r
      JOIN users u1 ON r.resident_id = u1.id
      JOIN users u2 ON r.security_guard_id = u2.id
      WHERE r.type = 'Parcel'
    `;
    const params: any[] = [];

    // If user is a Resident, only show their parcels
    if (req.user?.role === 'Resident') {
      query += ' AND r.resident_id = ?';
      params.push(req.user.id);
    }

    query += ' ORDER BY r.created_at DESC';

    const [rows] = await pool.query(query, params) as any[];

    // Convert media paths to full URLs
    const rowsWithUrls = rows.map((row: any) => {
      if (row.media) {
        row.media = getFileUrl(row.media);
      }
      return row;
    });

    res.json({
      success: true,
      data: rowsWithUrls
    });
  } catch (error: any) {
    console.error('Error fetching parcels:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

// Get parcel by ID
router.get('/:id', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    let query = `
      SELECT r.*, 
        u1.name as resident_name, u1.email as resident_email, u1.apartment_unit,
        u2.name as security_guard_name
      FROM records r
      JOIN users u1 ON r.resident_id = u1.id
      JOIN users u2 ON r.security_guard_id = u2.id
      WHERE r.id = ? AND r.type = 'Parcel'
    `;
    const params: any[] = [id];

    // If user is a Resident, only allow access to their parcels
    if (req.user?.role === 'Resident') {
      query += ' AND r.resident_id = ?';
      params.push(req.user.id);
    }

    const [rows] = await pool.query(query, params) as any[];

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found'
      });
    }

    // Convert media path to full URL
    if (rows[0].media) {
      rows[0].media = getFileUrl(rows[0].media);
    }

    res.status(200).json({
      success: true,
      data: rows[0]
    });
  } catch (error: any) {
    console.error('Error fetching parcel:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

// Create parcel (Security Guard only)
router.post('/', authenticateToken, authorizeRole('Security Guard'), upload.single('photo'), async (req: AuthRequest, res: Response) => {
  try {
    const { resident_id, name, description } = req.body;

    if (!resident_id || !name || !description) {
      return res.status(400).json({
        success: false,
        message: 'Resident ID, name, and description are required'
      });
    }

    // Verify resident exists
    const [residentRows] = await pool.query(
      'SELECT id FROM users WHERE id = ? AND role = ?',
      [resident_id, 'Resident']
    ) as any[];

    if (residentRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Resident not found'
      });
    }

    const media = req.file ? `/${req.file.filename}` : null;

    const [result] = await pool.query(
      `INSERT INTO records (resident_id, security_guard_id, type, name, purpose_description, media, status)
       VALUES (?, ?, 'Parcel', ?, ?, ?, 'Received')`,
      [resident_id, req.user?.id, name, description, media]
    ) as any[];

    // Fetch created parcel with related data
    const [newParcel] = await pool.query(
      `SELECT r.*, 
        u1.name as resident_name, u1.email as resident_email, u1.apartment_unit,
        u2.name as security_guard_name
      FROM records r
      JOIN users u1 ON r.resident_id = u1.id
      JOIN users u2 ON r.security_guard_id = u2.id
      WHERE r.id = ?`,
      [result.insertId]
    ) as any[];

    res.status(201).json({
      success: true,
      message: 'Parcel logged successfully',
      data: newParcel[0]
    });
  } catch (error: any) {
    console.error('Error creating parcel:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

// Update parcel status (Resident for acknowledgment, Security Guard for collection)
router.patch('/:id/status', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required'
      });
    }

    const validStatuses = ['Received', 'Acknowledged', 'Collected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
      });
    }

    // Get current parcel
    const [parcelRows] = await pool.query(
      'SELECT * FROM records WHERE id = ? AND type = ?',
      [id, 'Parcel']
    ) as any[];

    if (parcelRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found'
      });
    }

    const parcel = parcelRows[0];

    // Role-based status update validation
    if (req.user?.role === 'Resident') {
      if (status !== 'Acknowledged') {
        return res.status(403).json({
          success: false,
          message: 'Residents can only acknowledge parcels'
        });
      }
      if (parcel.resident_id !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'You can only acknowledge your own parcels'
        });
      }
    } else if (req.user?.role === 'Security Guard') {
      if (status !== 'Collected') {
        return res.status(403).json({
          success: false,
          message: 'Security guards can only mark parcels as Collected'
        });
      }
    }

    // Update status
    await pool.query(
      'UPDATE records SET status = ?, notes = COALESCE(?, notes), updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [status, notes || null, id]
    );

    // Fetch updated parcel
    const [updatedParcel] = await pool.query(
      `SELECT r.*, 
        u1.name as resident_name, u1.email as resident_email, u1.apartment_unit,
        u2.name as security_guard_name
      FROM records r
      JOIN users u1 ON r.resident_id = u1.id
      JOIN users u2 ON r.security_guard_id = u2.id
      WHERE r.id = ?`,
      [id]
    ) as any[];

    res.status(200).json({
      success: true,
      message: 'Parcel status updated successfully',
      data: updatedParcel[0]
    });
  } catch (error: any) {
    console.error('Error updating parcel status:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

// Update parcel (Security Guard only)
router.put('/:id', authenticateToken, authorizeRole('Security Guard'), upload.single('photo'), async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { name, description, notes } = req.body;

    // Check if parcel exists
    const [parcelRows] = await pool.query(
      'SELECT * FROM records WHERE id = ? AND type = ?',
      [id, 'Parcel']
    ) as any[];

    if (parcelRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found'
      });
    }

    const updateFields: string[] = [];
    const updateValues: any[] = [];

    if (name) {
      updateFields.push('name = ?');
      updateValues.push(name);
    }
    if (description) {
      updateFields.push('purpose_description = ?');
      updateValues.push(description);
    }
    if (notes !== undefined) {
      updateFields.push('notes = ?');
      updateValues.push(notes);
    }
    if (req.file) {
      updateFields.push('media = ?');
      updateValues.push(`/${req.file.filename}`);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No fields to update'
      });
    }

    updateFields.push('updated_at = CURRENT_TIMESTAMP');
    updateValues.push(id);

    await pool.query(
      `UPDATE records SET ${updateFields.join(', ')} WHERE id = ?`,
      updateValues
    );

    // Fetch updated parcel
    const [updatedParcel] = await pool.query(
      `SELECT r.*, 
        u1.name as resident_name, u1.email as resident_email, u1.apartment_unit,
        u2.name as security_guard_name
      FROM records r
      JOIN users u1 ON r.resident_id = u1.id
      JOIN users u2 ON r.security_guard_id = u2.id
      WHERE r.id = ?`,
      [id]
    ) as any[];

    // Convert media path to full URL
    if (updatedParcel[0] && updatedParcel[0].media) {
      updatedParcel[0].media = getFileUrl(updatedParcel[0].media);
    }

    res.status(200).json({
      success: true,
      message: 'Parcel updated successfully',
      data: updatedParcel[0]
    });
  } catch (error: any) {
    console.error('Error updating parcel:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

export default router;

