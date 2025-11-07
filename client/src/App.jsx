// client/src/App.jsx
import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { io } from "socket.io-client";

const BACKEND = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

function useSocket(token) {
  const socketRef = useRef(null);

  useEffect(() => {
    if (!token) return;
    const socket = io(BACKEND, { auth: { token } });
    socketRef.current = socket;
    return () => {
      socket.disconnect();
    };
  }, [token]);

  return socketRef;
}

function App() {
  const [page, setPage] = useState("login"); // login | register | chat
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const socketRef = useSocket(token);

  // fetch messages once logged in
  useEffect(() => {
    if (!token) return;
    axios.get(`${BACKEND}/api/messages`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => setMessages(r.data))
      .catch(e => console.error(e));
  }, [token]);

  // listen socket messages
  useEffect(() => {
    const socket = socketRef.current;
    if (!socket) return;
    socket.on("receiveMessage", (msg) => {
      setMessages(prev => [...prev, msg]);
    });
    socket.on("connect_error", (err) => {
      console.error("Socket error", err);
    });
    return () => {
      socket.off("receiveMessage");
    };
  }, [socketRef.current]);

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${BACKEND}/api/register`, { username, password });
      localStorage.setItem("token", res.data.token);
      setToken(res.data.token);
      setPage("chat");
    } catch (err) {
      alert(err.response?.data?.error || "Register failed");
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${BACKEND}/api/login`, { username, password });
      localStorage.setItem("token", res.data.token);
      setToken(res.data.token);
      setPage("chat");
    } catch (err) {
      alert(err.response?.data?.error || "Login failed");
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    const socket = socketRef.current;
    if (socket && socket.connected) {
      socket.emit("sendMessage", { content: message });
      setMessage("");
    } else {
      // fallback save via REST
      try {
        await axios.post(`${BACKEND}/api/messages`, { content: message }, { headers: { Authorization: `Bearer ${token}` } });
        setMessage("");
      } catch (err) {
        console.error(err);
      }
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken("");
    setPage("login");
    setMessages([]);
  };

  if (!token && page === "login") {
    return (
      <div style={{ padding: 20 }}>
        <h2>Login</h2>
        <form onSubmit={handleLogin}>
          <input placeholder="username" value={username} onChange={e=>setUsername(e.target.value)} /><br/><br/>
          <input placeholder="password" type="password" value={password} onChange={e=>setPassword(e.target.value)} /><br/><br/>
          <button type="submit">Login</button>
        </form>
        <p>Don't have an account? <button onClick={()=>setPage('register')}>Register</button></p>
      </div>
    );
  }

  if (!token && page === "register") {
    return (
      <div style={{ padding: 20 }}>
        <h2>Register</h2>
        <form onSubmit={handleRegister}>
          <input placeholder="username" value={username} onChange={e=>setUsername(e.target.value)} /><br/><br/>
          <input placeholder="password" type="password" value={password} onChange={e=>setPassword(e.target.value)} /><br/><br/>
          <button type="submit">Register</button>
        </form>
        <p>Have an account? <button onClick={()=>setPage('login')}>Login</button></p>
      </div>
    );
  }

  // chat page
  return (
    <div style={{ padding: 20 }}>
      <h2>Chat</h2>
      <div style={{ marginBottom: 10 }}>
        <button onClick={logout}>Logout</button>
      </div>

      <div style={{ border: "1px solid #ddd", padding: 10, height: 400, overflowY: "auto" }}>
        {messages.map(m => (
          <div key={m.id} style={{ margin: "6px 0" }}>
            <strong>{m.username}</strong>: {m.content} <small style={{ color: "#666" }}> — {new Date(m.created_at).toLocaleTimeString()}</small>
          </div>
        ))}
      </div>

      <form onSubmit={handleSend} style={{ marginTop: 10 }}>
        <input value={message} onChange={e=>setMessage(e.target.value)} placeholder="Type a message" style={{ width: "70%" }} />
        <button type="submit">Send</button>
      </form>
    </div>
  );
}

export default App;
