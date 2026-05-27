"use client"

import { useState } from "react"
import "../styles/sidebar.css"

export default function Sidebar({ friends, onSelectFriend, onCreateGroup, user, onLogout }) {
  const [showAddFriend, setShowAddFriend] = useState(false)
  const [friendUserId, setFriendUserId] = useState("")

  const handleAddFriend = () => {
    if (friendUserId.trim()) {
      console.log("Add friend:", friendUserId)
      setFriendUserId("")
      setShowAddFriend(false)
    }
  }

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div className="user-profile">
          <div className="user-avatar">{user?.name?.charAt(0).toUpperCase() || "U"}</div>
          <div className="user-info">
            <div className="user-name">{user?.name || "User"}</div>
            <div className="user-handle">@{user?.username || "username"}</div>
          </div>
        </div>
        <button className="logout-btn" onClick={onLogout} title="Logout">
          🚪
        </button>
      </div>

      <div className="sidebar-actions">
        <button className="action-btn action-btn-primary" onClick={() => setShowAddFriend(!showAddFriend)}>
          + Add Friend
        </button>
        <button className="action-btn action-btn-secondary" onClick={onCreateGroup}>
          + Group
        </button>
      </div>

      {showAddFriend && (
        <div className="add-friend-form">
          <input
            type="text"
            placeholder="Enter user ID"
            value={friendUserId}
            onChange={(e) => setFriendUserId(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleAddFriend()}
            className="friend-input"
          />
          <button onClick={handleAddFriend} className="friend-btn">
            Send
          </button>
        </div>
      )}

      <div className="friends-header">
        <h3 className="friends-title">Friends</h3>
        <span className="friends-count">{friends.length}</span>
      </div>

      <div className="friends-list">
        {friends.length === 0 ? (
          <div className="empty-state">
            <p className="empty-icon">👥</p>
            <p className="empty-text">No friends yet</p>
            <p className="empty-hint">Add a friend to start chatting</p>
          </div>
        ) : (
          friends.map((f) => (
            <button key={f.id} onClick={() => onSelectFriend(f)} className="friend-item">
              <div className="friend-avatar">{f.username?.charAt(0).toUpperCase() || "F"}</div>
              <div className="friend-details">
                <div className="friend-name">@{f.username}</div>
                <div className="friend-status">Active</div>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  )
}
