import express from 'express';
import LiveClassStatus from '../models/LiveClassStatus.js';

const router = express.Router();

// Helper: check if MongoDB is connected (set in index.js)
const isConnected = () => global.isConnected === true;

// In-memory fallback for demo mode (no DB)
if (!global.demoLiveStatus) {
  global.demoLiveStatus = {};
}

// Start a live class
router.post('/start', async (req, res) => {
  try {
    const { classId, teacherName } = req.body || {};
    if (!classId) return res.status(400).json({ error: 'classId is required' });

    const startedAt = new Date();
    const startedBy = teacherName || 'Teacher';

    if (!isConnected()) {
      // Demo mode: keep status in memory only
      global.demoLiveStatus[classId] = { isActive: true, startedAt, startedBy };
      if (req.app.get('io')) req.app.get('io').to(classId).emit('classStatus', { classId, status: 'online' });
      return res.json({ classId, isActive: true, startedAt, startedBy });
    }

    const doc = await LiveClassStatus.findOneAndUpdate(
      { classId },
      { isActive: true, startedAt, startedBy },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    if (req.app.get('io')) req.app.get('io').to(classId).emit('classStatus', { classId, status: 'online' });
    return res.json({ classId, isActive: true, startedAt: doc.startedAt, startedBy: doc.startedBy });
  } catch (e) {
    console.error('Error starting class', e);
    return res.status(500).json({ error: 'Failed to start class' });
  }
});

// End a live class
router.post('/end', async (req, res) => {
  try {
    const { classId } = req.body || {};
    if (!classId) return res.status(400).json({ error: 'classId is required' });

    if (!isConnected()) {
      // Demo mode: clear in-memory status
      if (global.demoLiveStatus[classId]) {
        delete global.demoLiveStatus[classId];
      }
      if (req.app.get('io')) req.app.get('io').to(classId).emit('classStatus', { classId, status: 'offline' });
      return res.json({ classId, isActive: false });
    }

    await LiveClassStatus.findOneAndUpdate({ classId }, { isActive: false });
    if (req.app.get('io')) req.app.get('io').to(classId).emit('classStatus', { classId, status: 'offline' });
    return res.json({ classId, isActive: false });
  } catch (e) {
    console.error('Error ending class', e);
    return res.status(500).json({ error: 'Failed to end class' });
  }
});

// Get class status
router.get('/status/:classId', async (req, res) => {
  try {
    const { classId } = req.params;

    if (!isConnected()) {
      // Demo mode: read from in-memory store
      const doc = global.demoLiveStatus[classId];
      const isActive = !!doc?.isActive;
      return res.json({
        classId,
        isActive,
        startedAt: doc?.startedAt || null,
        startedBy: doc?.startedBy || null,
      });
    }

    const doc = await LiveClassStatus.findOne({ classId }).lean();
    const isActive = !!doc?.isActive;
    return res.json({ classId, isActive, startedAt: doc?.startedAt || null, startedBy: doc?.startedBy || null });
  } catch (e) {
    console.error('Error getting class status', e);
    return res.status(500).json({ error: 'Failed to get class status' });
  }
});

export default router;
