import React, { useState, useEffect, useRef } from "react";
import { Box, Typography, Paper, Chip, Avatar } from "@mui/material";
import socket from "../services/socket";
import Message from "./Message";
import MessageInput from "./MessageInput";

const ChatRoom = ({ currentUser, room }) => {
  const [messages, setMessages] = useState([]);
  const [activeUsers, setActiveUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Join room
    socket.emit("join", { username: currentUser, room });

    // Message history
    socket.on("messageHistory", (history) => {
      setMessages(history);
    });

    // New message
    socket.on("newMessage", (message) => {
      setMessages((prev) => [...prev, message]);
    });

    // Active users
    socket.on("activeUsers", (users) => {
      setActiveUsers(users);
    });

    // Typing indicators
    socket.on("userTyping", (username) => {
      setTypingUsers((prev) => {
        if (!prev.includes(username)) {
          return [...prev, username];
        }
        return prev;
      });
    });

    socket.on("userStopTyping", (username) => {
      setTypingUsers((prev) => prev.filter((user) => user !== username));
    });

    // System messages (user joined/left)
    socket.on("userJoined", (data) => {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          sender: "System",
          content: data.message,
          timestamp: data.timestamp,
          type: "system",
        },
      ]);
    });

    socket.on("userLeft", (data) => {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          sender: "System",
          content: data.message,
          timestamp: data.timestamp,
          type: "system",
        },
      ]);
    });

    return () => {
      socket.off("messageHistory");
      socket.off("newMessage");
      socket.off("activeUsers");
      socket.off("userTyping");
      socket.off("userStopTyping");
      socket.off("userJoined");
      socket.off("userLeft");
    };
  }, [currentUser, room]);

  const handleSendMessage = (messageData) => {
    socket.emit("sendMessage", messageData);
  };

  const handleTyping = (isTyping) => {
    if (isTyping) {
      socket.emit("typing");
    } else {
      socket.emit("stopTyping");
    }
  };

  return (
    <Box sx={{ height: "100vh", display: "flex", flexDirection: "column" }}>
      {/* Header */}
      <Paper
        elevation={3}
        sx={{ p: 2, bgcolor: "primary.main", color: "white" }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Box>
            <Typography variant="h6">WhatsApp Clone - {room}</Typography>
            <Typography variant="body2">Welcome, {currentUser}</Typography>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Typography variant="body2">
              Online: {activeUsers.length}
            </Typography>
            {typingUsers.length > 0 && (
              <Typography variant="body2" fontStyle="italic">
                {typingUsers.join(", ")}{" "}
                {typingUsers.length === 1 ? "is" : "are"} typing...
              </Typography>
            )}
          </Box>
        </Box>
      </Paper>

      {/* Active Users */}
      <Paper elevation={1} sx={{ p: 1, bgcolor: "background.paper" }}>
        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
          {activeUsers.map((user, index) => (
            <Chip
              key={index}
              avatar={<Avatar>{user[0]}</Avatar>}
              label={user}
              variant="outlined"
              size="small"
            />
          ))}
        </Box>
      </Paper>

      {/* Messages */}
      <Box sx={{ flex: 1, overflow: "auto", p: 2, bgcolor: "#f0f0f0" }}>
        {messages.map((message) => (
          <Message
            key={message._id || message.id}
            message={message}
            isOwn={message.sender === currentUser}
            isSystem={message.type === "system"}
          />
        ))}
        <div ref={messagesEndRef} />
      </Box>

      {/* Message Input */}
      <Box sx={{ p: 2 }}>
        <MessageInput
          onSendMessage={handleSendMessage}
          currentUser={currentUser}
          onTyping={handleTyping}
        />
      </Box>
    </Box>
  );
};

export default ChatRoom;
