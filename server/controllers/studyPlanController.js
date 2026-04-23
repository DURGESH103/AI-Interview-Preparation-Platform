const StudyPlan = require("../models/StudyPlan");
const Question = require("../models/Question");
const aiService = require("../services/aiService");

const generatePlan = async (req, res) => {
  const { weakAreas } = req.body;
  const areas = weakAreas?.length ? weakAreas : req.user.weakAreas;

  if (!areas?.length) {
    return res.status(400).json({ message: "No weak areas found. Complete some interviews first." });
  }

  const aiPlan = await aiService.generateStudyPlan(areas, req.user.experienceLevel);

  // Attach real questions to each day
  const daysWithQuestions = await Promise.all(
    aiPlan.days.map(async (day) => {
      const questions = await Question.find({ topic: { $regex: day.topic, $options: "i" } })
        .limit(3)
        .select("_id title difficulty");
      return { ...day, problems: questions.map((q) => q._id), resources: day.resources || [] };
    })
  );

  const plan = await StudyPlan.create({
    user: req.user._id,
    title: aiPlan.title,
    weakAreas: areas,
    days: daysWithQuestions,
  });

  await plan.populate("days.problems", "title difficulty topic");
  res.status(201).json(plan);
};

const getActivePlan = async (req, res) => {
  const plan = await StudyPlan.findOne({ user: req.user._id, isActive: true })
    .sort({ createdAt: -1 })
    .populate("days.problems", "title difficulty topic");
  res.json(plan);
};

const markDayComplete = async (req, res) => {
  const { planId, dayNumber } = req.params;
  const plan = await StudyPlan.findOne({ _id: planId, user: req.user._id });
  if (!plan) return res.status(404).json({ message: "Plan not found" });

  const day = plan.days.find((d) => d.day === Number(dayNumber));
  if (day) day.completed = true;

  const completed = plan.days.filter((d) => d.completed).length;
  plan.completionPercentage = Math.round((completed / plan.days.length) * 100);
  await plan.save();

  res.json(plan);
};

module.exports = { generatePlan, getActivePlan, markDayComplete };
