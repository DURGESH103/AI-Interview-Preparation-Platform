const Question = require("../models/Question");

const getQuestions = async (req, res) => {
  const { topic, difficulty, company, type, page = 1, limit = 20, search } = req.query;
  const filter = {};

  if (topic) filter.topic = topic;
  if (difficulty) filter.difficulty = difficulty;
  if (company) filter.companies = company;
  if (type) filter.type = type;
  if (search) filter.title = { $regex: search, $options: "i" };

  const [questions, total] = await Promise.all([
    Question.find(filter)
      .select("-solution -testCases")
      .sort({ difficulty: 1 })
      .skip((page - 1) * limit)
      .limit(Number(limit)),
    Question.countDocuments(filter),
  ]);

  res.json({ questions, total, pages: Math.ceil(total / limit) });
};

const getQuestion = async (req, res) => {
  const question = await Question.findById(req.params.id).select("-solution");
  if (!question) return res.status(404).json({ message: "Question not found" });
  res.json(question);
};

const getCompanyQuestions = async (req, res) => {
  const { company } = req.params;
  const questions = await Question.find({ companies: company })
    .select("-solution -testCases")
    .sort({ difficulty: 1 });
  res.json(questions);
};

module.exports = { getQuestions, getQuestion, getCompanyQuestions };
