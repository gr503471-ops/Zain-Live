import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import io from 'socket.io-client';
import axios from 'axios';
import GiftingSystem from '../components/Gifting/GiftingSystem';
import PremiumEffects from '../components/Premium/PremiumEffects';
import ModeratorPanel from '../components/Moderation/ModeratorPanel';

const StreamView = () => {
  const { streamId } = useParams();
  const [stream, setStream] = useState(null);
  const [socket, setSocket] = useState(null);
  const [viewers, setViewers] = useState([]);
  const [chatMessages, setChatMessages] = useState([]);
  const [currentMessage, setCurrentMessage] = useState('');
  const [currentUser, setCurrentUser] = useState(null);
  const [animation, setAnimation] = useState(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    fetchStreamData();
    initializeSocket();
    
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    setCurrentUser(user);
  }, [streamId]);
  
  const fetchStreamData = async () => {
    try {
      const response = await axios.get(
        `${process.env.REACT_APP_API_URL}/streams/${streamId}`
      );
      setStream(response.data.stream);
    } catch (error) {
      console.error('Error fetching stream:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const initializeSocket = () => {
    const newSocket = io(process.env.REACT_APP_API_URL);
    
    newSocket.on('connect', () => {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      newSocket.emit('join-stream', {
        streamId,
        userId: user.id
      });
    });
    
    newSocket.on('new-message', (data) => {
      setChatMessages(prev => [...prev, data]);
    });
    
    newSocket.on('gift-animation', (data) => {
      setAnimation(data);
      setChatMessages(prev => [...prev, {
        type: 'gift',
        displayName: data.senderName,
        giftName: data.giftName,
        quantity: data.quantity,
        timestamp: new Date()
      }]);
    });
    
    newSocket.on('vip-entrance', (data) => {
      setChatMessages(prev => [...prev, {
        type: 'vip-entrance',
        displayName: data.displayName,
        vipLevel: data.vipLevel,
        timestamp: new Date()
      }]);
    });
    
    newSocket.on('user-kicked-from-mic', (data) => {
      if (data.targetUserId === currentUser.id) {
        alert('You have been kicked from the mic by a moderator');
      }
    });
    
    newSocket.on('viewer-joined', (data) => {
      setChatMessages(prev => [...prev, {
        type: 'viewer-joined',
        displayName: 'Viewer',
        currentViewers: data.currentViewers,
        timestamp: new Date()
      }]);
    });
    
    setSocket(newSocket);
    
    return () => newSocket.disconnect();
  };
  
  const handleSendMessage = () => {
    if (!currentMessage.trim() || !socket) return;
    
    socket.emit('chat-message', {
      streamId,
      userId: currentUser.id,
      displayName: currentUser.displayName,
      message: currentMessage,
      isPremium: currentUser.premium?.isVIP
    });
    
    setCurrentMessage('');
  };
  
  if (loading) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>;
  }
  
  return (
    <div className="flex h-screen bg-gray-900 text-white">
      {/* Main Stream Area */}
      <div className="flex-1 flex flex-col">
        {/* Stream Video */}
        <div className="flex-1 bg-black flex items-center justify-center">
          <div className="text-4xl">🎬 Stream Video Area</div>
        </div>
        
        {/* Stream Info */}
        <div className="bg-gray-800 p-4 border-b border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">{stream?.title}</h1>
              <p className="text-gray-400">{stream?.currentViewers || 0} viewers</p>
            </div>
            <div className="flex items-center gap-4">
              <span className="bg-red-600 px-3 py-1 rounded-full font-semibold">● LIVE</span>
              {stream?.streamer && (
                <PremiumEffects
                  user={stream.streamer}
                  displayName={stream.streamer.displayName}
                />
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* Sidebar */}
      <div className="w-80 bg-gray-800 border-l border-gray-700 flex flex-col">
        {/* Chat */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {chatMessages.map((msg, idx) => (
            <div key={idx} className="text-sm">
              {msg.type === 'chat' && (
                <div>
                  <span className={msg.isPremium ? 'font-bold text-yellow-400' : 'text-gray-300'}>
                    {msg.displayName}:
                  </span>
                  <p className="text-white ml-2">{msg.message}</p>
                </div>
              )}
              {msg.type === 'gift' && (
                <div className="bg-purple-700 p-2 rounded">
                  <span className="font-bold text-yellow-300">{msg.displayName}</span> sent {msg.quantity}x {msg.giftName}
                </div>
              )}
              {msg.type === 'vip-entrance' && (
                <div className="bg-blue-700 p-2 rounded text-center">
                  🎉 VIP Level {msg.vipLevel} user <span className="font-bold">{msg.displayName}</span> entered the room!
                </div>
              )}
            </div>
          ))}
        </div>
        
        {/* Chat Input */}
        <div className="border-t border-gray-700 p-4 space-y-3">
          <div className="flex gap-2">
            <input
              type="text"
              value={currentMessage}
              onChange={(e) => setCurrentMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Type a message..."
              className="flex-1 px-3 py-2 rounded bg-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={handleSendMessage}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded font-semibold"
            >
              Send
            </button>
          </div>
          
          {/* Gifting System */}
          {stream && (
            <GiftingSystem
              streamId={streamId}
              recipientId={stream.streamer._id}
              socket={socket}
            />
          )}
          
          {/* Moderation Panel */}
          {currentUser?.moderationPower >= 1 && (
            <ModeratorPanel
              streamId={streamId}
              currentUsers={viewers}
              socket={socket}
              userPowerLevel={currentUser.moderationPower}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default StreamView;
