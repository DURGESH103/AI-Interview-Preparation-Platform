const mongoose = require("mongoose");

const interviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: ["coding", "hr", "mixed"], required: true },
    status: { type: String, enum: ["in-progress", "completed", "abandoned"], default: "in-progress" },
    questions: [{ type: mongoose.Schema.Types.ObjectId, ref: "Question" }],
    company: { type: String, default: "" },
    duration: { type: Number, default: 0 }, // in minutes
    overallScore: { type: Number, default: 0 },
    evaluation: {
      score: { type: Number },
      strengths: [{ type: String }],
      weaknesses: [{ type: String }],
      suggestions: [{ type: String }],
      communicationScore: { type: Number },
      problemSolvingScore: { type: Number },
      codeQualityScore: { type: Number },
    },
    submissions: [
      {
        question: { type: mongoose.Schema.Types.ObjectId, ref: "Question" },
        code: { type: String },
        language: { type: String },
        answer: { type: String }, // for HR questions
        score: { type: Number },
        feedback: { type: String },
        timeSpent: { type: Number }, // seconds
        passed: { type: Boolean },
      },
    ],
    recordingUrl: { type: String, default: "" },
    startedAt: { type: Date, default: Date.now },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Interview", interviewSchema);
