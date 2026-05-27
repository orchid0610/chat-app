"use client"

import { useState } from "react"
import "../styles/message-input.css"

export default function MessageInput({ onSend }) {
  const [text, setText] = useState("")

  const handleSend = () => {
    if (!text.trim()) return
    onSend(text)
    setText("")
  }

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="message-input-container">
      <textarea
        className="message-textarea"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Type a message... (Enter to send, Shift+Enter for new line)"
        rows="1"
      />
      <button onClick={handleSend} disabled={!text.trim()} className="send-button" title="Send message">
        ➤
      </button>
    </div>
  )
}
