const express = require("express");
const {
  startInterview, submitCode, submitHRAnswer, getHint,
  completeInterview, getInterviewHistory, getNextHRQuestion,
} = require("../controllers/interviewController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.use(protect);

router.post("/start", startInterview);
router.post("/submit-code", submitCode);
router.post("/submit-hr", submitHRAnswer);
router.post("/hint", getHint);
router.post("/hr-question", getNextHRQuestion);
router.patch("/:interviewId/complete", completeInterview);
router.get("/history", getInterviewHistory);

module.exports = router;
