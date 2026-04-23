const Interview = require("../models/Interview");
const Question = require("../models/Question");

const getDashboardStats = async (req, res) => {
  const userId = req.user._id;

  const [interviews, topicStats] = await Promise.all([
    Interview.find({ user: userId, status: "completed" })
      .sort({ createdAt: -1 })
      .limit(20)
      .select("type overallScore createdAt duration company"),
    Interview.aggregate([
      { $match: { user: userId, status: "completed" } },
      { $unwind: "$submissions" },
      {
        $lookup: {
          from: "questions",
          localField: "submissions.question",
          foreignField: "_id",
          as: "questionData",
        },
      },
      { $unwind: { path: "$questionData", preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: "$questionData.topic",
          avgScore: { $avg: "$submissions.score" },
          count: { $sum: 1 },
        },
      },
    ]),
  ]);

  const scoreOverTime = interviews.map((i) => ({
    date: i.createdAt,
    score: i.overallScore,
    type: i.type,
  }));

  const weakAreas = topicStats
    .filter((t) => t._id && t.avgScore < 6)
    .sort((a, b) => a.avgScore - b.avgScore)
    .slice(0, 5)
    .map((t) => ({ topic: t._id, avgScore: Math.round(t.avgScore * 10) / 10, count: t.count }));

  const heatmapData = topicStats
    .filter((t) => t._id)
    .map((t) => ({ topic: t._id, score: Math.round(t.avgScore * 10) / 10, count: t.count }));

  res.json({
    totalInterviews: interviews.length,
    averageScore: req.user.averageScore,
    streak: req.user.streak,
    recentInterviews: interviews.slice(0, 5),
    scoreOverTime,
    weakAreas,
    heatmapData,
  });
};

const getLeaderboard = async (req, res) => {
  const leaderboard = await Interview.aggregate([
    { $match: { status: "completed" } },
    {
      $group: {
        _id: "$user",
        avgScore: { $avg: "$overallScore" },
        totalInterviews: { $sum: 1 },
      },
    },
    { $sort: { avgScore: -1 } },
    { $limit: 20 },
    {
      $lookup: {
        from: "users",
        localField: "_id",
        foreignField: "_id",
        as: "user",
      },
    },
    { $unwind: "$user" },
    {
      $project: {
        "user.name": 1,
        "user.avatar": 1,
        "user.streak": 1,
        avgScore: { $round: ["$avgScore", 1] },
        totalInterviews: 1,
      },
    },
  ]);

  res.json(leaderboard);
};

module.exports = { getDashboardStats, getLeaderboard };
