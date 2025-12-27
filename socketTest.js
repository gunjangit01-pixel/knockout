import { io } from "socket.io-client";

const socket = io("http://localhost:5000");

socket.on("connect", () => {
  console.log("✅ Connected to socket:", socket.id);

  // JOIN FIXTURE ROOM
  socket.emit("joinFixture", "694f7462334d6da01663df7bD");
});

socket.on("footballScoreUpdate", (data) => {
  console.log("⚽ LIVE FOOTBALL UPDATE:", data);
});
