const express = require("express");
const { generatePlan, getActivePlan, markDayComplete } = require("../controllers/studyPlanController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.use(protect);
router.post("/generate", generatePlan);
router.get("/active", getActivePlan);
router.patch("/:planId/day/:dayNumber/complete", markDayComplete);

module.exports = router;
