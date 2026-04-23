const express = require("express");
const { getDashboardStats, getLeaderboard } = require("../controllers/analyticsController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.use(protect);
router.get("/dashboard", getDashboardStats);
router.get("/leaderboard", getLeaderboard);

module.exports = router;
