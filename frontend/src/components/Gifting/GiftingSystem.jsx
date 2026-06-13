import React, { useState, useEffect } from 'react';
import axios from 'axios';
import GiftAnimationRenderer from './GiftAnimationRenderer';

const GiftingSystem = ({ streamId, recipientId, socket }) => {
  const [gifts, setGifts] = useState([]);
  const [selectedGift, setSelectedGift] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [animation, setAnimation] = useState(null);
  
  useEffect(() => {
    fetchGifts();
  }, []);
  
  const fetchGifts = async () => {
    try {
      const response = await axios.get(`${process.env.REACT_APP_API_URL}/gifts`);
      setGifts(response.data.gifts);
    } catch (error) {
      console.error('Error fetching gifts:', error);
    }
  };
  
  const handleSendGift = async () => {
    if (!selectedGift) return;
    
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${process.env.REACT_APP_API_URL}/gifts/send`,
        {
          giftId: selectedGift._id,
          recipientId,
          streamId,
          quantity,
          message: message || undefined
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      // Emit via socket to trigger animation for all viewers
      socket.emit('send-gift', {
        streamId,
        transactionId: response.data.transaction._id,
        giftData: response.data.animationData
      });
      
      // Trigger local animation preview
      setAnimation(response.data.animationData);
      
      // Reset form
      setSelectedGift(null);
      setQuantity(1);
      setMessage('');
    } catch (error) {
      console.error('Error sending gift:', error);
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="w-full max-w-md">
      {animation && (
        <GiftAnimationRenderer
          animation={animation}
          onComplete={() => setAnimation(null)}
        />
      )}
      
      <div className="bg-gradient-to-br from-purple-900 to-indigo-900 rounded-lg p-6 text-white">
        <h3 className="text-xl font-bold mb-4">🎁 Send a Gift</h3>
        
        <div className="grid grid-cols-3 gap-3 mb-4 max-h-40 overflow-y-auto">
          {gifts.map((gift) => (
            <button
              key={gift._id}
              onClick={() => setSelectedGift(gift)}
              className={`p-3 rounded-lg transition-all ${
                selectedGift?._id === gift._id
                  ? 'bg-yellow-500 scale-110'
                  : 'bg-purple-800 hover:bg-purple-700'
              }`}
            >
              <div className="text-2xl mb-1">{gift.icon}</div>
              <div className="text-xs font-semibold">{gift.name}</div>
              <div className="text-xs text-yellow-300">{gift.price}</div>
            </button>
          ))}
        </div>
        
        {selectedGift && (
          <div className="space-y-3">
            <div>
              <label className="block text-sm mb-1">Quantity</label>
              <input
                type="number"
                min="1"
                max="100"
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value))}
                className="w-full px-3 py-2 rounded bg-purple-800 text-white"
              />
            </div>
            
            <div>
              <label className="block text-sm mb-1">Message (Optional)</label>
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Add a message..."
                maxLength="200"
                className="w-full px-3 py-2 rounded bg-purple-800 text-white placeholder-purple-400"
              />
            </div>
            
            <div className="bg-purple-800 rounded p-3">
              <div className="text-sm">Total Cost: <span className="font-bold text-yellow-300">{selectedGift.price * quantity} coins</span></div>
            </div>
            
            <button
              onClick={handleSendGift}
              disabled={loading}
              className="w-full bg-yellow-500 hover:bg-yellow-600 text-black font-bold py-2 rounded-lg transition-colors disabled:bg-gray-400"
            >
              {loading ? 'Sending...' : '🎉 Send Gift'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default GiftingSystem;
