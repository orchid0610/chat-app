"use client"

import { useEffect, useRef } from "react"
import "../styles/chat-window.css"

export default function ChatWindow({ messages, user, currentFriend }) {
  const endRef = useRef()

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  if (!currentFriend) {
    return (
      <div className="chat-window chat-empty">
        <div className="empty-chat">
          <p className="empty-chat-icon">💬</p>
          <p className="empty-chat-text">Select a friend to start chatting</p>
          <p className="empty-chat-hint">Choose someone from the friends list</p>
        </div>
      </div>
    )
  }

  return (
    <div className="chat-window">
      {messages.length === 0 ? (
        <div className="chat-start">
          <p className="chat-start-icon">👋</p>
          <p className="chat-start-text">Start a conversation with @{currentFriend.username}</p>
        </div>
      ) : (
        <div className="messages-container">
          {messages.map((m, i) => (
            <div key={i} className={`message-wrapper ${m.sender_id === user.id ? "sent" : "received"}`}>
              <div className="message-bubble">{m.content}</div>
            </div>
          ))}
        </div>
      )}
      <div ref={endRef} />
    </div>
  )
}
