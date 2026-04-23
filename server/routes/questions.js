const express = require("express");
const { getQuestions, getQuestion, getCompanyQuestions } = require("../controllers/questionController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.use(protect);
router.get("/", getQuestions);
router.get("/company/:company", getCompanyQuestions);
router.get("/:id", getQuestion);

module.exports = router;
