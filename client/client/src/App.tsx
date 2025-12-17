import { useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";
import { Container, TextField, Typography, Button } from "@mui/material";

const App = () => {
  const socketRef = useRef<Socket | null>(null);
  const [socketId, setSocketId] = useState("");
  const [message, setMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  useEffect(() => {
    socketRef.current = io("http://localhost:8000");
    socketRef.current.on("connect", () => {
      console.log("connected", socketRef.current?.id);
      if (socketRef.current?.id) {
        setSocketId(socketRef.current.id);
      }

      socketRef.current?.on("receieve-message", (message) => {
        console.log(message);
      });

      socketRef.current?.on("typing-client", (data: { isTyping: boolean }) => {
        setIsTyping(data.isTyping);
      });
    });
    return () => {
      socketRef.current?.disconnect();
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    socketRef.current?.emit("message", message);
  };

  const handleTyping = (e: React.FormEvent) => {
    e.preventDefault();
    setMessage((e.target as HTMLInputElement).value);
    socketRef.current?.emit("typing-server", {
      isTyping: true,
    });

    setTimeout(() => {
      socketRef.current?.emit("typing-server", {
        isTyping: false,
      });
    }, 1500);
  };
  return (
    <div>
      <Container maxWidth="sm">
        <Typography variant="h4" component="div" gutterBottom>
          {socketId}
        </Typography>
        <form onSubmit={handleSubmit}>
          <h5>Chat</h5>
          <TextField
            id="outlined-basic"
            label="message"
            variant="outlined"
            value={message}
            onChange={handleTyping}
          ></TextField>
          <Button type="submit">send</Button>
        </form>
        {isTyping && (
          <Typography variant="body2" sx={{ mt: 1 }}>
            Someone is typing...
          </Typography>
        )}
      </Container>
    </div>
  );
};
export default App;
