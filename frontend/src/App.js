import React, { useState } from "react";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { CssBaseline, Container } from "@mui/material";
import UserLogin from "./components/UserLogin";
import ChatRoom from "./components/ChatRoom";

const theme = createTheme({
  palette: {
    primary: {
      main: "#25D366",
    },
    background: {
      default: "#f5f5f5",
    },
  },
});

function App() {
  const [userData, setUserData] = useState(null);

  const handleLogin = (loginData) => {
    setUserData(loginData);
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="lg" sx={{ height: "100vh", p: 0 }}>
        {!userData ? (
          <UserLogin open={!userData} onLogin={handleLogin} />
        ) : (
          <ChatRoom currentUser={userData.username} room={userData.room} />
        )}
      </Container>
    </ThemeProvider>
  );
}

export default App;
