const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    difficulty: { type: String, enum: ["easy", "medium", "hard"], required: true },
    topic: {
      type: String,
      enum: [
        "arrays", "strings", "linked-list", "trees", "graphs",
        "dynamic-programming", "recursion", "sorting", "searching",
        "hashing", "stack-queue", "greedy", "backtracking", "math",
      ],
      required: true,
    },
    companies: [{ type: String }],
    tags: [{ type: String }],
    type: { type: String, enum: ["coding", "hr", "system-design"], default: "coding" },
    starterCode: {
      javascript: { type: String, default: "" },
      python: { type: String, default: "" },
      java: { type: String, default: "" },
    },
    testCases: [
      {
        input: { type: String },
        expectedOutput: { type: String },
        isHidden: { type: Boolean, default: false },
      },
    ],
    hints: [{ type: String }],
    solution: { type: String },
    timeComplexity: { type: String },
    spaceComplexity: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Question", questionSchema);
