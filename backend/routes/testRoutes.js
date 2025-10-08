 // backend/routes/testRoutes.js
import express from 'express';
import { 
  saveResult, 
  getStats, 
  getChartData, 
  getRecentTests, 
  getLeaderboard 
} from '../controllers/testController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/save-result', protect, saveResult);
router.get('/stats', protect, getStats);
router.get('/chart-data', protect, getChartData);
router.get('/recent', protect, getRecentTests);
router.get('/leaderboard', getLeaderboard);

export default router;