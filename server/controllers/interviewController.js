const Interview = require("../models/Interview");
const Question = require("../models/Question");
const User = require("../models/User");
const aiService = require("../services/aiService");

const startInterview = async (req, res) => {
  const { type, company, questionIds } = req.body;

  let questions = questionIds;
  if (!questions?.length) {
    const filter = { type: type === "hr" ? "hr" : "coding" };
    if (company) filter.companies = company;
    const fetched = await Question.find(filter).limit(5).select("_id");
    questions = fetched.map((q) => q._id);
  }

  const interview = await Interview.create({
    user: req.user._id,
    type,
    company,
    questions,
  });

  await interview.populate("questions");
  res.status(201).json(interview);
};

const submitCode = async (req, res) => {
  const { interviewId, questionId, code, language } = req.body;

  const [interview, question] = await Promise.all([
    Interview.findById(interviewId),
    Question.findById(questionId),
  ]);

  if (!interview || interview.user.toString() !== req.user._id.toString()) {
    return res.status(404).json({ message: "Interview not found" });
  }

  const evaluation = await aiService.evaluateCode(code, language, question.title + ": " + question.description);

  const submissionIndex = interview.submissions.findIndex(
    (s) => s.question?.toString() === questionId
  );

  const submission = { question: questionId, code, language, score: evaluation.score, feedback: evaluation.overallFeedback, passed: evaluation.score >= 6 };

  if (submissionIndex >= 0) interview.submissions[submissionIndex] = submission;
  else interview.submissions.push(submission);

  await interview.save();
  res.json({ evaluation, submission });
};

const submitHRAnswer = async (req, res) => {
  const { interviewId, questionText, answer } = req.body;

  const interview = await Interview.findById(interviewId);
  if (!interview || interview.user.toString() !== req.user._id.toString()) {
    return res.status(404).json({ message: "Interview not found" });
  }

  const evaluation = await aiService.evaluateHRAnswer(questionText, answer);

  interview.submissions.push({
    answer,
    score: evaluation.score,
    feedback: evaluation.feedback,
  });

  await interview.save();
  res.json({ evaluation });
};

const getHint = async (req, res) => {
  const { questionId, code, language } = req.body;
  const question = await Question.findById(questionId);
  if (!question) return res.status(404).json({ message: "Question not found" });

  const result = await aiService.generateHint(
    question.title + ": " + question.description,
    code,
    language
  );
  res.json(result);
};

const completeInterview = async (req, res) => {
  const { interviewId } = req.params;

  const interview = await Interview.findById(interviewId).populate("questions");
  if (!interview || interview.user.toString() !== req.user._id.toString()) {
    return res.status(404).json({ message: "Interview not found" });
  }

  const scores = interview.submissions.map((s) => s.score).filter(Boolean);
  const overallScore = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;

  interview.status = "completed";
  interview.overallScore = Math.round(overallScore * 10) / 10;
  interview.completedAt = new Date();
  interview.duration = Math.round((Date.now() - interview.startedAt) / 60000);
  await interview.save();

  // Update user stats
  const user = await User.findById(req.user._id);
  const allInterviews = await Interview.find({ user: req.user._id, status: "completed" });
  user.totalInterviews = allInterviews.length;
  user.averageScore = Math.round(
    (allInterviews.reduce((a, b) => a + b.overallScore, 0) / allInterviews.length) * 10
  ) / 10;
  await user.save();

  res.json(interview);
};

const getInterviewHistory = async (req, res) => {
  const { page = 1, limit = 10, type } = req.query;
  const filter = { user: req.user._id };
  if (type) filter.type = type;

  const [interviews, total] = await Promise.all([
    Interview.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .populate("questions", "title difficulty topic"),
    Interview.countDocuments(filter),
  ]);

  res.json({ interviews, total, pages: Math.ceil(total / limit) });
};

const getNextHRQuestion = async (req, res) => {
  const { previousQA, role } = req.body;
  const result = await aiService.getNextHRQuestion(previousQA || [], role);
  res.json(result);
};

module.exports = {
  startInterview,
  submitCode,
  submitHRAnswer,
  getHint,
  completeInterview,
  getInterviewHistory,
  getNextHRQuestion,
};
