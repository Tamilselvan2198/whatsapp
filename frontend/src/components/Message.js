import React from "react";
import { Paper, Typography, Box } from "@mui/material";

const Message = ({ message, isOwn, isSystem }) => {
  if (isSystem) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mb: 1 }}>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ fontStyle: "italic" }}
        >
          {message.content}
        </Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: isOwn ? "flex-end" : "flex-start",
        mb: 1,
      }}
    >
      <Paper
        elevation={1}
        sx={{
          p: 2,
          maxWidth: "70%",
          bgcolor: isOwn ? "#dcf8c6" : "white",
          borderRadius: 2,
        }}
      >
        {!isOwn && (
          <Typography
            variant="caption"
            color="primary"
            sx={{ fontWeight: "bold", display: "block", mb: 0.5 }}
          >
            {message.sender}
          </Typography>
        )}

        {message.type === "file" ? (
          <a href={message.fileUrl} target="_blank" rel="noopener noreferrer">
            <Typography variant="body2" color="primary">
              📎 {message.content}
            </Typography>
          </a>
        ) : (
          <Typography variant="body1">{message.content}</Typography>
        )}

        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ mt: 0.5, display: "block" }}
        >
          {new Date(message.timestamp).toLocaleTimeString()}
        </Typography>
      </Paper>
    </Box>
  );
};

export default Message;
