const express = require("express");
const router = express.Router();
const Message = require("../models/Message");

// Get message history for a room
router.get("/history", async (req, res) => {
  try {
    const room = req.query.room || "general";
    const messages = await Message.find({ room })
      .sort({ timestamp: 1 })
      .limit(50);

    res.json(messages);
  } catch (error) {
    console.error("Error fetching messages:", error);
    res.status(500).json({ error: "Failed to fetch messages" });
  }
});

// Get messages by user
router.get("/user/:username", async (req, res) => {
  try {
    const messages = await Message.find({ sender: req.params.username })
      .sort({ timestamp: -1 })
      .limit(50);

    res.json(messages);
  } catch (error) {
    console.error("Error fetching user messages:", error);
    res.status(500).json({ error: "Failed to fetch user messages" });
  }
});

// Delete message (optional feature)
router.delete("/:messageId", async (req, res) => {
  try {
    await Message.findByIdAndDelete(req.params.messageId);
    res.json({ message: "Message deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete message" });
  }
});

module.exports = router;
