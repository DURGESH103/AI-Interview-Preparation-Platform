require("dotenv").config();
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");

const connectDB = require("./config/db");
const { errorHandler } = require("./middleware/errorHandler");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL, methods: ["GET", "POST"] },
});

// Connect DB
connectDB();

// Security & Middleware
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(morgan("dev"));
app.use(express.json({ limit: "10mb" }));

// Rate limiting
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100, message: "Too many requests" });
const aiLimiter = rateLimit({ windowMs: 60 * 1000, max: 20, message: "AI rate limit exceeded" });

app.use("/api", limiter);
app.use("/api/interviews/submit", aiLimiter);
app.use("/api/interviews/hint", aiLimiter);

// Routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/interviews", require("./routes/interviews"));
app.use("/api/questions", require("./routes/questions"));
app.use("/api/analytics", require("./routes/analytics"));
app.use("/api/study-plan", require("./routes/studyPlan"));
app.use("/api/resume", require("./routes/resume"));

app.get("/api/health", (req, res) => res.json({ status: "ok", timestamp: new Date() }));

// Socket.io for real-time HR interview
io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  socket.on("join-interview", (interviewId) => {
    socket.join(interviewId);
  });

  socket.on("audio-chunk", ({ interviewId, chunk }) => {
    socket.to(interviewId).emit("audio-chunk", chunk);
  });

  socket.on("interview-event", ({ interviewId, event }) => {
    io.to(interviewId).emit("interview-event", event);
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
