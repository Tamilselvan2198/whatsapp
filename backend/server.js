const express = require("express");
const http = require("http");
const socketIo = require("socket.io");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/database");
const messageRoutes = require("./routes/messages");
const Message = require("./models/Message");

// Connect to MongoDB
connectDB();

const app = express();
const server = http.createServer(app);

// CORS configuration
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
  },
});

// Middleware
app.use(cors());
app.use(express.json());
app.use("/api/messages", messageRoutes);

// Test route
app.get("/", (req, res) => {
  res.json({ message: "WhatsApp Clone Backend is running!" });
});

// Store active users
const activeUsers = new Map();

// Socket.io connection handling
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // User joins the chat
  socket.on("join", async (userData) => {
    try {
      const { username, room = "general" } = userData;

      activeUsers.set(socket.id, { username, room });
      socket.join(room);

      // Notify others
      socket.to(room).emit("userJoined", {
        username,
        timestamp: new Date(),
        message: `${username} joined the chat`,
      });

      // Send message history
      const messages = await Message.find({ room })
        .sort({ timestamp: 1 })
        .limit(50);

      socket.emit("messageHistory", messages);

      // Update active users list
      const roomUsers = Array.from(activeUsers.values())
        .filter((user) => user.room === room)
        .map((user) => user.username);

      io.to(room).emit("activeUsers", roomUsers);
    } catch (error) {
      console.error("Error in join:", error);
    }
  });

  // Handle new messages
  socket.on("sendMessage", async (messageData) => {
    try {
      const user = activeUsers.get(socket.id);
      if (!user) return;

      // Create and save message
      const message = new Message({
        sender: user.username,
        content: messageData.content,
        type: messageData.type || "text",
        fileUrl: messageData.fileUrl || null,
        room: user.room,
      });

      const savedMessage = await message.save();

      // Emit to all users in the room
      io.to(user.room).emit("newMessage", savedMessage);
    } catch (error) {
      console.error("Error handling message:", error);
      socket.emit("messageError", { error: "Failed to send message" });
    }
  });

  // Handle typing indicators
  socket.on("typing", () => {
    const user = activeUsers.get(socket.id);
    if (user) {
      socket.to(user.room).emit("userTyping", user.username);
    }
  });

  socket.on("stopTyping", () => {
    const user = activeUsers.get(socket.id);
    if (user) {
      socket.to(user.room).emit("userStopTyping", user.username);
    }
  });

  // Handle disconnection
  socket.on("disconnect", () => {
    const user = activeUsers.get(socket.id);
    if (user) {
      const { username, room } = user;

      activeUsers.delete(socket.id);

      // Notify others
      socket.to(room).emit("userLeft", {
        username,
        timestamp: new Date(),
        message: `${username} left the chat`,
      });

      // Update active users list
      const roomUsers = Array.from(activeUsers.values())
        .filter((user) => user.room === room)
        .map((user) => user.username);

      io.to(room).emit("activeUsers", roomUsers);
    }

    console.log("User disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
