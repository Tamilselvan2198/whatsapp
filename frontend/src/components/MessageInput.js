import React, { useState, useRef } from "react";
import { Paper, TextField, IconButton, Box } from "@mui/material";
import { Send, AttachFile } from "@mui/icons-material";

const MessageInput = ({ onSendMessage, currentUser, onTyping }) => {
  const [message, setMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const typingTimeoutRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (message.trim()) {
      onSendMessage({
        content: message,
        type: "text",
      });
      setMessage("");
      handleStopTyping();
    }
  };

  const handleTyping = () => {
    if (!isTyping) {
      setIsTyping(true);
      onTyping(true);
    }

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set new timeout
    typingTimeoutRef.current = setTimeout(() => {
      handleStopTyping();
    }, 1000);
  };

  const handleStopTyping = () => {
    setIsTyping(false);
    onTyping(false);
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
  };

  const handleChange = (e) => {
    setMessage(e.target.value);
    if (e.target.value.trim()) {
      handleTyping();
    } else {
      handleStopTyping();
    }
  };

  return (
    <Paper elevation={3} sx={{ p: 2 }}>
      <form onSubmit={handleSubmit}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <TextField
            fullWidth
            variant="outlined"
            placeholder="Type a message..."
            value={message}
            onChange={handleChange}
            onBlur={handleStopTyping}
          />

          <IconButton type="submit" disabled={!message.trim()}>
            <Send />
          </IconButton>
        </Box>
      </form>
    </Paper>
  );
};

export default MessageInput;
