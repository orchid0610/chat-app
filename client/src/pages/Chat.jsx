"use client"

import { useEffect, useState } from "react"
import { useAuth } from "../contexts/AuthContext"
import { useSocket } from "../contexts/SocketContext"
import Sidebar from "../components/Sidebar"
import ChatWindow from "../components/ChatWindow"
import MessageInput from "../components/MessageInput"
import "../styles/chat.css"

export default function Chat() {
  const { user, logout } = useAuth()
  const { socket } = useSocket()
  const [friends, setFriends] = useState([])
  const [currentFriend, setCurrentFriend] = useState(null)
  const [messages, setMessages] = useState([])
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  useEffect(() => {
    if (!socket) return
    socket.on("private_message", (msg) => setMessages((prev) => [...prev, msg]))
    socket.on("room_message", (msg) => setMessages((prev) => [...prev, msg]))
    return () => {
      socket.off("private_message")
      socket.off("room_message")
    }
  }, [socket])

  const handleSend = (text) => {
    if (currentFriend) {
      socket.emit("private_message", { toUserId: currentFriend.id, message: text })
      setMessages((prev) => [...prev, { sender_id: user.id, content: text }])
    }
  }

  return (
    <div className="chat-container">
      {isMobileMenuOpen && <div className="mobile-overlay" onClick={() => setIsMobileMenuOpen(false)} />}

      <div className={`sidebar-wrapper ${isMobileMenuOpen ? "open" : ""}`}>
        <Sidebar
          friends={friends}
          onSelectFriend={(friend) => {
            setCurrentFriend(friend)
            setIsMobileMenuOpen(false)
          }}
          onCreateGroup={() => {}}
          user={user}
          onLogout={logout}
        />
      </div>

      <div className="chat-wrapper">
        <div className="chat-header">
          <button className="mobile-menu-btn" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            ☰
          </button>
          <div className="chat-header-title">{currentFriend ? `@${currentFriend.username}` : "Select a chat"}</div>
          <div className="chat-header-spacer" />
        </div>

        <ChatWindow messages={messages} user={user} currentFriend={currentFriend} />
        {currentFriend && <MessageInput onSend={handleSend} />}
      </div>
    </div>
  )
}
