import React, { useState } from 'react';
import axios from 'axios';

const ModeratorPanel = ({ streamId, currentUsers, socket, userPowerLevel }) => {
  const [selectedUser, setSelectedUser] = useState(null);
  const [actionType, setActionType] = useState('kick-from-mic');
  const [reason, setReason] = useState('');
  const [duration, setDuration] = useState(0);
  const [loading, setLoading] = useState(false);
  
  const canModerate = userPowerLevel >= 1;
  
  if (!canModerate) {
    return null;
  }
  
  const handleKickFromMic = async () => {
    if (!selectedUser) return;
    
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${process.env.REACT_APP_API_URL}/moderation/kick-from-mic`,
        {
          streamId,
          targetUserId: selectedUser._id,
          reason: reason || undefined,
          duration: duration || undefined
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      // Emit event to all clients
      socket.emit('kick-from-mic', {
        streamId,
        targetUserId: selectedUser._id,
        moderatorId: JSON.parse(localStorage.getItem('user')).id
      });
      
      // Reset form
      setSelectedUser(null);
      setReason('');
      setDuration(0);
    } catch (error) {
      console.error('Error kicking user:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleBanUser = async () => {
    if (!selectedUser) return;
    
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${process.env.REACT_APP_API_URL}/moderation/ban-user`,
        {
          streamId,
          targetUserId: selectedUser._id,
          reason: reason || undefined,
          duration: duration || undefined
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setSelectedUser(null);
      setReason('');
      setDuration(0);
    } catch (error) {
      console.error('Error banning user:', error);
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="bg-red-900 rounded-lg p-4 text-white max-w-sm">
      <h3 className="text-lg font-bold mb-4">⚡ Moderation Panel</h3>
      
      <div className="space-y-3">
        <div>
          <label className="block text-sm mb-2">Select User</label>
          <select
            value={selectedUser?._id || ''}
            onChange={(e) => {
              const user = currentUsers.find(u => u._id === e.target.value);
              setSelectedUser(user);
            }}
            className="w-full px-3 py-2 rounded bg-red-800 text-white"
          >
            <option value="">-- Select User --</option>
            {currentUsers.map(user => (
              <option key={user._id} value={user._id}>
                {user.displayName}
              </option>
            ))}
          </select>
        </div>
        
        {selectedUser && (
          <>
            <div>
              <label className="block text-sm mb-2">Action</label>
              <select
                value={actionType}
                onChange={(e) => setActionType(e.target.value)}
                className="w-full px-3 py-2 rounded bg-red-800 text-white"
              >
                <option value="kick-from-mic">Kick from Mic</option>
                <option value="ban-user">Ban User</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm mb-2">Reason</label>
              <input
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Reason for action..."
                maxLength="200"
                className="w-full px-3 py-2 rounded bg-red-800 text-white placeholder-red-400"
              />
            </div>
            
            <div>
              <label className="block text-sm mb-2">Duration (minutes)</label>
              <input
                type="number"
                min="0"
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value) * 60000)}
                placeholder="0 for permanent"
                className="w-full px-3 py-2 rounded bg-red-800 text-white"
              />
            </div>
            
            <button
              onClick={actionType === 'kick-from-mic' ? handleKickFromMic : handleBanUser}
              disabled={loading}
              className="w-full bg-yellow-600 hover:bg-yellow-700 text-white font-bold py-2 rounded transition-colors disabled:bg-gray-400"
            >
              {loading ? 'Processing...' : `Confirm ${actionType === 'kick-from-mic' ? 'Kick' : 'Ban'}`}
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default ModeratorPanel;
