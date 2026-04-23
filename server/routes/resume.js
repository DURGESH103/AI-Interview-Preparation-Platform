const express = require("express");
const { analyzeResume, upload } = require("../controllers/resumeController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.post("/analyze", protect, upload.single("resume"), analyzeResume);

module.exports = router;
