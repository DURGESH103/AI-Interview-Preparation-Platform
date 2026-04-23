const mongoose = require("mongoose");

const studyPlanSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    weakAreas: [{ type: String }],
    days: [
      {
        day: { type: Number },
        topic: { type: String },
        problems: [{ type: mongoose.Schema.Types.ObjectId, ref: "Question" }],
        description: { type: String },
        completed: { type: Boolean, default: false },
        resources: [{ title: String, url: String }],
      },
    ],
    isActive: { type: Boolean, default: true },
    completionPercentage: { type: Number, default: 0 },
    generatedBy: { type: String, default: "ai" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("StudyPlan", studyPlanSchema);
