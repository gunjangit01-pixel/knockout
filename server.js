import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import http from "http";
import { Server } from "socket.io";

import connectDB from "./config/db.js";

// Routes
import eventRoutes from "./routes/event.routes.js";
import authRoutes from "./routes/auth.routes.js";
import hostelRoutes from "./routes/hostel.routes.js";
import teamRoutes from "./routes/team.routes.js";
import playerRoutes from "./routes/player.routes.js";
import fixtureRoutes from "./routes/fixture.routes.js";
import scorecardRoutes from "./routes/scorecard.routes.js";
import playerPerformanceRoutes from "./routes/playerPerformance.routes.js";
import eventOverviewRoutes from "./routes/eventOverview.routes.js";

// 🔹 Load environment variables
dotenv.config();

// 🔹 Connect database
connectDB();

// 🔹 Initialize app
const app = express();

// 🔹 Create HTTP server
const server = http.createServer(app);

// 🔹 Initialize Socket.IO
export const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST", "PUT"],
  },
});

// 🔹 Socket.IO logic
io.on("connection", (socket) => {
  console.log("🔌 Client connected:", socket.id);

  // Join live match room
  socket.on("joinFixture", (fixtureId) => {
    socket.join("694f7462334d6da01663df7b");
    console.log(`📺 Joined fixture room: ${fixtureId}`);
  });

  socket.on("disconnect", () => {
    console.log("❌ Client disconnected:", socket.id);
  });
});

// 🔹 Middlewares
app.use(cors());
app.use(express.json());

// 🔹 Import models (schema registration)
import "./models/User.models.js";
import "./models/Hostel.models.js";
import "./models/Event.models.js";
import "./models/Team.models.js";
import "./models/Players.models.js";
import "./models/Fixture.models.js";
import "./models/PointsTable.models.js";
import "./models/Notice.models.js";

// Scorecards
import "./models/scorecardmodels/CricketScorecard.models.js";
import "./models/scorecardmodels/FootballScorecard.models.js";
import "./models/scorecardmodels/BasketballScorecard.models.js";
import "./models/scorecardmodels/BadmintonScorecard.models.js";
import "./models/scorecardmodels/VolleyballScorecard.models.js";
import "./models/scorecardmodels/ChessScorecard.models.js";
import "./models/scorecardmodels/TableTennisScorecard.models.js";
import "./models/scorecardmodels/TugOfWarScorecard.models.js";
import "./models/scorecardmodels/KhoKhoScorecard.models.js";

// 🔹 Routes
app.use("/api/events", eventRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/hostels", hostelRoutes);
app.use("/api/teams", teamRoutes);
app.use("/api/players", playerRoutes);
app.use("/api/fixtures", fixtureRoutes);
app.use("/api/scorecards", scorecardRoutes);
app.use("/api/player-performances", playerPerformanceRoutes);
app.use("/api/event-overview", eventOverviewRoutes);

// 🔹 Test route
app.get("/", (req, res) => {
  res.send("🏆 Tournament API with Live Score is running");
});

// 🔹 Start server (IMPORTANT: use server.listen)
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running with Socket.IO on port ${PORT}`);
});
