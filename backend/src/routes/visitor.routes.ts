import express, { Response } from 'express';
import { authenticateToken, authorizeRole, AuthRequest } from '../middleware/auth.middleware';
import { pool } from '../database/connection';
import { upload } from '../utils/upload';
import { getFileUrl } from '../utils/fileUrl';


const router = express.Router();

// Get all visitors (authenticated users)
router.get('/', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    let query = `
      SELECT r.*, 
        u1.name as resident_name, u1.email as resident_email, u1.apartment_unit,
        u2.name as security_guard_name
      FROM records r
      JOIN users u1 ON r.resident_id = u1.id
      JOIN users u2 ON r.security_guard_id = u2.id
      WHERE r.type = 'Visitor'
    `;
    const params: any[] = [];

    // If user is a Resident, only show their visitors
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
    console.error('Error fetching visitors:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

// Get visitor by ID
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
      WHERE r.id = ? AND r.type = 'Visitor'
    `;
    const params: any[] = [id];

    // If user is a Resident, only allow access to their visitors
    if (req.user?.role === 'Resident') {
      query += ' AND r.resident_id = ?';
      params.push(req.user.id);
    }

    const [rows] = await pool.query(query, params) as any[];

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Visitor not found'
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
    console.error('Error fetching visitor:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

// Create visitor (Security Guard only)
router.post('/', authenticateToken, authorizeRole('Security Guard'), upload.single('photo'), async (req: AuthRequest, res: Response) => {
  try {
    const { resident_id, name, purpose, vehicle_details } = req.body;

    if (!resident_id || !name || !purpose) {
      return res.status(400).json({
        success: false,
        message: 'Resident ID, name, and purpose are required'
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
      `INSERT INTO records (resident_id, security_guard_id, type, name, purpose_description, media, vehicle_details, status)
       VALUES (?, ?, 'Visitor', ?, ?, ?, ?, 'Waiting for Approval')`,
      [resident_id, req.user?.id, name, purpose, media, vehicle_details || null]
    ) as any[];

    // Fetch created visitor with related data
    const [newVisitor] = await pool.query(
      `SELECT r.*, 
        u1.name as resident_name, u1.email as resident_email, u1.apartment_unit,
        u2.name as security_guard_name
      FROM records r
      JOIN users u1 ON r.resident_id = u1.id
      JOIN users u2 ON r.security_guard_id = u2.id
      WHERE r.id = ?`,
      [result.insertId]
    ) as any[];

    // Convert media path to full URL
    if (newVisitor[0] && newVisitor[0].media) {
      newVisitor[0].media = getFileUrl(newVisitor[0].media);
    }

    res.status(201).json({
      success: true,
      message: 'Visitor logged successfully',
      data: newVisitor[0]
    });
  } catch (error: any) {
    console.error('Error creating visitor:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

// Update visitor status (Resident for approval, Security Guard for entry/exit)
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

    const validStatuses = ['New', 'Waiting for Approval', 'Approved', 'Rejected', 'Entered', 'Exited'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
      });
    }

    // Get current visitor
    const [visitorRows] = await pool.query(
      'SELECT * FROM records WHERE id = ? AND type = ?',
      [id, 'Visitor']
    ) as any[];

    if (visitorRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Visitor not found'
      });
    }

    const visitor = visitorRows[0];

    // Role-based status update validation
    if (req.user?.role === 'Resident') {
      if (!['Approved', 'Rejected'].includes(status)) {
        return res.status(403).json({
          success: false,
          message: 'Residents can only approve or reject visitors'
        });
      }
      if (visitor.resident_id !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'You can only approve/reject visitors for your own apartment'
        });
      }
    } else if (req.user?.role === 'Security Guard') {
      if (!['Entered', 'Exited'].includes(status) && visitor.status !== 'New') {
        return res.status(403).json({
          success: false,
          message: 'Security guards can only mark visitors as Entered or Exited'
        });
      }
    }

    // Update status
    await pool.query(
      'UPDATE records SET status = ?, notes = COALESCE(?, notes), updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [status, notes || null, id]
    );

    // Fetch updated visitor
    const [updatedVisitor] = await pool.query(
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
    if (updatedVisitor[0] && updatedVisitor[0].media) {
      updatedVisitor[0].media = getFileUrl(updatedVisitor[0].media);
    }

    res.status(200).json({
      success: true,
      message: 'Visitor status updated successfully',
      data: updatedVisitor[0]
    });
  } catch (error: any) {
    console.error('Error updating visitor status:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

// Update visitor (Security Guard only)
router.put('/:id', authenticateToken, authorizeRole('Security Guard'), upload.single('photo'), async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { name, purpose, vehicle_details, notes } = req.body;

    // Check if visitor exists
    const [visitorRows] = await pool.query(
      'SELECT * FROM records WHERE id = ? AND type = ?',
      [id, 'Visitor']
    ) as any[];

    if (visitorRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Visitor not found'
      });
    }

    const updateFields: string[] = [];
    const updateValues: any[] = [];

    if (name) {
      updateFields.push('name = ?');
      updateValues.push(name);
    }
    if (purpose) {
      updateFields.push('purpose_description = ?');
      updateValues.push(purpose);
    }
    if (vehicle_details !== undefined) {
      updateFields.push('vehicle_details = ?');
      updateValues.push(vehicle_details);
    }
    if (notes !== undefined) {
      updateFields.push('notes = ?');
      updateValues.push(notes);
    }
    if (req.file) {
      updateFields.push('media = ?');
      updateValues.push(`/uploads/${req.file.filename}`);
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

    // Fetch updated visitor
    const [updatedVisitor] = await pool.query(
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
      message: 'Visitor updated successfully',
      data: updatedVisitor[0]
    });
  } catch (error: any) {
    console.error('Error updating visitor:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

export default router;

