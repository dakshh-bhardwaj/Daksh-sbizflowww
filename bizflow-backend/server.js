require("dotenv").config();
const http = require("http");
const app = require("./app"); // Import the app where routes are defined
const db = require("./database/db"); // Your database connection
const { Server } = require("socket.io");
const { processMessage, clearSession } = require("./controllers/chatbotController");

const PORT = process.env.PORT || 5000;

// Create HTTP server and attach Socket.io
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

// Socket.io connection handler
io.on("connection", (socket) => {
  console.log(`🔌 User connected: ${socket.id}`);

  // Send welcome message on connect
  socket.emit("bot_message", {
    type: "text",
    message:
      "👋 Welcome! I'm **BizFlow AI** — your intelligent business assistant. I can answer any question, provide business insights from your real data, and help with strategy. What would you like to know?",
    suggestions: [
      "Analyze my sales",
      "Low stock alerts",
      "Business advice",
      "Ask anything",
    ],
    timestamp: new Date().toISOString(),
  });

  // Handle user messages
  socket.on("user_message", async (data) => {
    const { message } = data;
    console.log(`💬 Message from ${socket.id}: ${message}`);

    // Process the message and get response
    const response = await processMessage(message, socket.id);
    response.timestamp = new Date().toISOString();

    // Emit the response back
    socket.emit("bot_message", response);
  });

  // Handle typing indicator
  socket.on("typing", () => {
    // Could broadcast to other users in future multi-user chat
  });

  socket.on("disconnect", () => {
    console.log(`❌ User disconnected: ${socket.id}`);
    clearSession(socket.id);
  });
});

// Ensure database is connected before starting the server
db.connect((err) => {
  if (err) {
    console.error("Error connecting to database:", err.stack);
    process.exit(1); // Exit the app if database connection fails
  } else {
    console.log("Connected to MySQL database.");
    server.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
      console.log(`🤖 Chatbot WebSocket ready on ws://localhost:${PORT}`);
    });
  }
});
