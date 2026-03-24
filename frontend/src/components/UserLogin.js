import React, { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  Button,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";

const UserLogin = ({ open, onLogin }) => {
  const [userData, setUserData] = useState({
    username: "",
    room: "general",
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (userData.username.trim()) {
      onLogin(userData);
    }
  };

  const handleChange = (field) => (e) => {
    setUserData((prev) => ({
      ...prev,
      [field]: e.target.value,
    }));
  };

  return (
    <Dialog open={open} maxWidth="sm" fullWidth>
      <DialogTitle>Join Chat</DialogTitle>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <Box sx={{ mt: 2, display: "flex", flexDirection: "column", gap: 2 }}>
            <TextField
              fullWidth
              label="Username"
              value={userData.username}
              onChange={handleChange("username")}
              variant="outlined"
              required
            />

            <FormControl fullWidth>
              <InputLabel>Room</InputLabel>
              <Select
                value={userData.room}
                label="Room"
                onChange={handleChange("room")}
              >
                <MenuItem value="general">General</MenuItem>
                <MenuItem value="random">Random</MenuItem>
                <MenuItem value="tech">Tech</MenuItem>
                <MenuItem value="gaming">Gaming</MenuItem>
              </Select>
            </FormControl>

            <Button type="submit" variant="contained" fullWidth size="large">
              Join Chat
            </Button>
          </Box>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default UserLogin;
