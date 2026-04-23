const multer = require("multer");
const aiService = require("../services/aiService");

const storage = multer.memoryStorage();
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

const analyzeResume = async (req, res) => {
  if (!req.file) return res.status(400).json({ message: "No file uploaded" });

  // Extract text from buffer (basic text extraction for .txt files)
  // For production, integrate pdf-parse or similar
  const resumeText = req.file.buffer.toString("utf-8");
  const feedback = await aiService.analyzeResume(resumeText);
  res.json(feedback);
};

module.exports = { analyzeResume, upload };
