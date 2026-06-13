# Zain Live - Premium Streaming & Social Application

A professional-grade live streaming and social platform featuring OAuth authentication, real-time gifting, premium visual effects, and comprehensive moderation tools.

## Features

### 1. Authentication System
- ✅ OAuth 2.0 Google Login Integration
- ✅ Post-login Onboarding (Gender & Display Name)
- ✅ JWT Token-based Session Management
- ✅ Secure Password Hashing (bcryptjs)

### 2. High-Quality Gifting System
- ✅ Multiple gift types with animated effects
- ✅ Full-screen animations (rocket, fireworks, hearts, crown, etc.)
- ✅ Real-time gift notifications to all viewers
- ✅ Gift history and analytics
- ✅ Coin-based gifting economy

### 3. Premium Visual Effects (VIP/SPH)
- ✅ VIP Status with 5 levels
- ✅ Glowing names with level-specific colors
- ✅ Premium badges and effects
- ✅ Special entrance animations
- ✅ Exclusive premium features

### 4. Moderation & Power System
- ✅ Role-based access control (User, Moderator, Admin, Super-Admin)
- ✅ Kick from Mic functionality
- ✅ User banning system
- ✅ Moderation action history
- ✅ Temporary and permanent actions

### 5. Real-time Architecture
- ✅ Socket.io for real-time data flow
- ✅ WebSocket-based chat system
- ✅ Live viewer tracking
- ✅ Lag-free animations and transitions
- ✅ Redis caching for performance
- ✅ MongoDB for persistent data

## Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Real-time**: Socket.io
- **Database**: MongoDB
- **Cache**: Redis
- **Authentication**: Passport.js, JWT
- **Security**: Helmet, CORS, bcryptjs

### Frontend
- **Framework**: React 18
- **Styling**: Tailwind CSS
- **Animations**: GSAP 3
- **HTTP Client**: Axios
- **State Management**: Zustand
- **Real-time**: Socket.io Client

## Installation

### Prerequisites
- Node.js >= 16.0.0
- MongoDB >= 4.4
- Redis >= 6.0

### Setup

1. **Clone Repository**
```bash
git clone https://github.com/gr503471-ops/Zain-Live.git
cd Zain-Live
```

2. **Install Dependencies**
```bash
npm install
cd frontend && npm install && cd ..
```

3. **Configure Environment**
```bash
cp .env.example .env
```

Fill in your configuration:
```env
# OAuth Credentials
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:5000/auth/google/callback

# Database
MONGODB_URI=mongodb://localhost:27017/zain-live
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=your_super_secret_jwt_key
REFRESH_TOKEN_SECRET=your_refresh_token_secret

# Session
SESSION_SECRET=your_session_secret_key
```

4. **Start Services**
```bash
# Terminal 1: Backend
npm run dev

# Terminal 2: Frontend
cd frontend && npm start
```

## API Endpoints

### Authentication
- `GET /auth/google` - Initiate Google OAuth
- `GET /auth/google/callback` - OAuth Callback
- `POST /auth/onboarding` - Complete user onboarding
- `POST /auth/logout` - User logout
- `GET /auth/me` - Get current user

### Users
- `GET /users/:userId` - Get user profile
- `PUT /users/:userId` - Update profile
- `POST /users/:userId/upgrade-vip` - Upgrade to VIP
- `GET /users/:userId/statistics` - Get user stats

### Streams
- `POST /streams` - Create stream
- `GET /streams/live` - Get live streams
- `GET /streams/:streamId` - Get stream details
- `PATCH /streams/:streamId/status` - Update stream status

### Gifts
- `GET /gifts` - Get available gifts
- `POST /gifts/send` - Send gift
- `GET /gifts/history/:streamId` - Get gift history

### Moderation
- `POST /moderation/kick-from-mic` - Kick user from mic
- `POST /moderation/ban-user` - Ban user from stream
- `GET /moderation/history/:streamId` - Get moderation history

## WebSocket Events

### Client → Server
- `join-stream` - Join a stream room
- `leave-stream` - Leave a stream room
- `send-gift` - Send a gift
- `chat-message` - Send chat message
- `kick-from-mic` - Kick user from mic
- `mic-status-changed` - Update mic status
- `camera-status-changed` - Update camera status
- `vip-user-entered` - Announce VIP entrance

### Server → Client
- `viewer-joined` - New viewer joined
- `viewer-left` - Viewer left
- `gift-animation` - Trigger gift animation
- `new-message` - New chat message
- `user-kicked-from-mic` - User kicked notification
- `mic-status-update` - Mic status update
- `camera-status-update` - Camera status update
- `vip-entrance` - VIP entrance effect

## Database Schema

### Users Collection
```javascript
{
  googleId: String,
  email: String (unique),
  displayName: String,
  profileImage: String,
  gender: String enum,
  premium: {
    isVIP: Boolean,
    level: Number (0-5),
    expiresAt: Date,
    premiumFeatures: Object
  },
  moderationPower: Number (0-3),
  statistics: Object,
  isActive: Boolean,
  isBanned: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Streams Collection
```javascript
{
  streamer: ObjectId (ref: User),
  title: String,
  description: String,
  category: String,
  streamKey: String (unique),
  status: enum ['idle', 'live', 'ended'],
  currentViewers: Number,
  peakViewers: Number,
  moderators: [ObjectId],
  bannedUsers: [ObjectId],
  totalGiftsReceived: Number,
  startTime: Date,
  endTime: Date,
  createdAt: Date,
  updatedAt: Date
}
```

## Performance Optimizations

1. **Real-time Efficiency**
   - Socket.io connection pooling
   - Redis caching for viewer counts
   - Optimized database queries with indexing

2. **Animation Performance**
   - GPU-accelerated GSAP animations
   - Particle effect pooling
   - Automatic cleanup of DOM elements

3. **Scalability**
   - Horizontal scaling with Redis pub/sub
   - Database query optimization
   - Connection pooling

## Security Features

- ✅ Helmet.js for HTTP headers
- ✅ CORS protection
- ✅ JWT token validation
- ✅ Password hashing with bcryptjs
- ✅ Input validation and sanitization
- ✅ Rate limiting (can be added)
- ✅ XSS protection

## Premium UI/UX Design

- Modern gradient backgrounds
- Smooth animations and transitions
- Responsive design (desktop-first)
- Dark theme optimized for streaming
- Premium status indicators
- Real-time notifications
- Intuitive moderation controls

## Contributing

1. Create a feature branch
2. Commit your changes
3. Push to the branch
4. Create a Pull Request

## License

MIT License - See LICENSE file for details

## Support

For issues and support, please open a GitHub issue or contact the development team.
