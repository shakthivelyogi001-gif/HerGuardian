# Women Safety Software System

A comprehensive, production-ready mobile & web application that enables women to quickly alert trusted contacts, share real-time location, detect distress using AI, and function in low-network conditions.

## 🎯 Overview

This system provides a complete solution for personal safety with:

- **SOS Panic Button**: One-tap emergency alerts to trusted contacts
- **Real-time Location Sharing**: Live GPS tracking with Socket.io broadcasts
- **AI-Based Distress Detection**: Audio & accelerometer analysis for automatic alerts
- **Safe Route Planning**: Heatmap of incidents to suggest safer routes
- **Offline Mode**: Queue alerts locally with auto-retry
- **Guardian Dashboard**: Web portal for monitoring protected users

---

## 📁 Project Structure

```
women-safety/
├── client/                           # React Native mobile app
│   ├── src/
│   │   ├── screens/                  # Main app screens
│   │   ├── components/               # Reusable UI components
│   │   ├── services/                 # API & Socket integrations
│   │   ├── context/                  # State management
│   │   ├── hooks/                    # Custom React hooks
│   │   └── utils/                    # Helper functions
│   ├── App.js                        # Root component
│   └── package.json
│
├── web-dashboard/                    # React.js admin dashboard
│   ├── src/
│   │   ├── pages/                    # Dashboard pages
│   │   ├── components/               # Dashboard components
│   │   └── services/                 # API service layer
│   ├── App.js
│   └── package.json
│
├── server/                           # Node.js + Express backend
│   ├── src/
│   │   ├── routes/                   # API route definitions
│   │   ├── models/                   # MongoDB schemas
│   │   ├── controllers/              # Request handlers
│   │   ├── services/                 # Business logic
│   │   ├── middleware/               # Auth, rate-limiting
│   │   ├── config/                   # Database, Firebase
│   │   └── utils/                    # Validators, encryption
│   ├── tests/                        # Jest test suite
│   ├── src/index.js                  # Server entry point
│   └── package.json
│
├── ai-service/                       # Python FastAPI microservice
│   ├── main.py                       # AI service server
│   ├── requirements.txt
│   └── Dockerfile
│
├── docker-compose.yml                # Full stack deployment
└── README.md                         # This file
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+
- **Python** 3.11+
- **MongoDB Atlas** (cloud) or local MongoDB
- **Docker & Docker Compose** (optional)
- **Twilio Account** (SMS alerts)
- **Firebase Account** (push notifications)

### 1. Clone & Setup

```bash
cd /Users/yogesh/Desktop/W

# Install server dependencies
cd server
npm install
cp .env.example .env  # Configure your environment variables
cd ..

# Install mobile app dependencies
cd client
npm install
cd ..

# Install dashboard dependencies
cd web-dashboard
npm install
cd ..

# Setup Python AI service
cd ai-service
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cd ..
```

### 2. Configure Environment Variables

Create `.env` in server directory:

```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/women-safety
NODE_ENV=development
PORT=5000
JWT_SECRET=your_secret_key_here
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
TWILIO_PHONE_NUMBER=+1234567890
FIREBASE_PROJECT_ID=your_firebase_project
FIREBASE_PRIVATE_KEY=your_firebase_key
FIREBASE_CLIENT_EMAIL=your_firebase_email
GOOGLE_MAPS_API_KEY=your_google_maps_key
ENCRYPTION_KEY=your_32_char_encryption_key
```

### 3. Start Services

#### Using Docker Compose (Recommended)

```bash
docker-compose up -d
```

Services will be available at:
- **API Server**: http://localhost:5000
- **Web Dashboard**: http://localhost:3000
- **AI Service**: http://localhost:8000

#### Manual Start (Development)

```bash
# Terminal 1: Start server
cd server
npm run dev

# Terminal 2: Start AI service
cd ai-service
python main.py

# Terminal 3: Start web dashboard
cd web-dashboard
npm start

# Terminal 4: Start React Native app
cd client
npm start
```

---

## 📡 API Endpoints

### Authentication

```
POST   /api/auth/register          Register new user
POST   /api/auth/login             Login & get JWT
POST   /api/auth/device-token      Update FCM token
GET    /api/auth/profile           Get user profile
DELETE /api/auth/account           Delete account (GDPR)
```

### SOS Alerts

```
POST   /api/sos/trigger            Trigger SOS alert
GET    /api/sos/history            Get past SOS events
GET    /api/sos/:sosEventId        Get SOS event details
POST   /api/sos/:sosEventId/acknowledge  Acknowledge alert
POST   /api/sos/:sosEventId/cancel Cancel alert
```

### Location

```
POST   /api/location/update        Update user location
GET    /api/location/live/:userId  Get live location
GET    /api/location/history       Get location history (24h)
POST   /api/location/sharing/start Start sharing location
POST   /api/location/sharing/stop  Stop sharing location
GET    /api/location/heatmap       Get incident heatmap
POST   /api/location/incident/report Report unsafe area
```

### Trusted Contacts

```
POST   /api/contacts/add           Add trusted contact
GET    /api/contacts               List all contacts
PUT    /api/contacts/:contactId    Update contact
DELETE /api/contacts/:contactId    Delete contact
POST   /api/contacts/verify-permission Verify contact permission
```

---

## 🔐 Security Features

✅ **JWT Authentication** with bcrypt password hashing
✅ **AES-256 Encryption** for location data at rest
✅ **Rate Limiting** on SOS endpoint (1 alert/minute)
✅ **HTTPS-only** connections (production)
✅ **Helmet.js** security headers
✅ **CORS Protection** with whitelisting
✅ **Input Validation** using Joi schema
✅ **Role-based Access Control** (User, Guardian, Admin)
✅ **GDPR Compliance** with data deletion endpoint

---

## 🤖 AI Distress Detection

The Python FastAPI service analyzes:

### Audio Analysis
- Frequency spectrum for screaming detection
- Spectral centroid for voice quality
- Zero-crossing rate for consonants
- Loudness analysis

### Accelerometer Analysis
- Sudden acceleration detection
- Variance in movement patterns
- Fall detection algorithms

### Endpoints

```
POST   /detect-distress/audio       Upload audio file
POST   /detect-distress/accelerometer Analyze accel data
POST   /analyze-combined            Combined signal analysis
GET    /model-info                  Get model information
```

---

## 💬 Real-time Features (Socket.io)

### Socket Events

```javascript
// User joins real-time stream
socket.emit('join', userId);

// Broadcast location update
socket.emit('location-update', {
  userId,
  latitude,
  longitude,
  accuracy,
  timestamp
});

// Send SOS alert notification
socket.emit('sos-alert', {
  userId,
  contactIds,
  location
});

// Listen for SOS notifications
socket.on('sos-notification', (data) => {
  // User received SOS alert
});
```

---

## 📊 Database Models

### User
```javascript
{
  name, email, phone, passwordHash,
  trustedContacts: [{contactId, priority}],
  deviceToken, role, sosSettings,
  privacySettings, isActive, createdAt
}
```

### SOSEvent
```javascript
{
  userId, timestamp, location: {lat, lng, address},
  status, notifiedContacts: [{phone, name, status}],
  triggerType, deviceInfo, notes, encryptedLocation
}
```

### LocationHistory
```javascript
{
  userId, coordinates: [{lat, lng, timestamp, accuracy}],
  isActive, startTime, endTime, trustedContacts,
  totalDistance, createdAt
}
```

### Incident
```javascript
{
  reportedBy, location: {lat, lng},
  category, description, severity, timestamp,
  verified, numberOfReports, isAnonymous
}
```

### Contact
```javascript
{
  userId, name, phone, email, relationship,
  priority, canViewLocation, canReceiveAlerts,
  isVerified, permissionToken
}
```

---

## 🧪 Testing

```bash
cd server

# Run all tests
npm test

# Run with coverage
npm test -- --coverage

# Watch mode
npm run test:watch
```

Test coverage includes:
- ✅ SOS trigger validation
- ✅ Location sharing rate limiting
- ✅ Coordinate validation
- ✅ Encryption/decryption
- ✅ Authentication flows

---

## 🚀 Deployment

### Production Checklist

- [ ] Update all `.env` variables
- [ ] Enable HTTPS/SSL certificates
- [ ] Set `NODE_ENV=production`
- [ ] Enable MongoDB authentication
- [ ] Configure Twilio credentials
- [ ] Setup Firebase service account
- [ ] Enable CORS for production domains
- [ ] Configure backup strategy
- [ ] Setup monitoring & logging
- [ ] Test offline mode
- [ ] Perform load testing

### Deploy to AWS/Azure/GCP

```bash
# Build Docker images
docker-compose build

# Push to registry
docker push your-registry/women-safety-server:latest
docker push your-registry/women-safety-ai:latest
docker push your-registry/women-safety-dashboard:latest

# Deploy with compose or Kubernetes
docker-compose -f docker-compose.prod.yml up -d
```

---

## 📱 Mobile App Features

### Home Screen
- Emergency SOS panic button
- Quick action cards
- Recent alert history
- Safety tips

### Location Sharing
- Real-time GPS tracking
- Live map view
- Route history
- Report unsafe areas

### Trusted Contacts
- Add/manage up to 5 contacts
- Set priority levels
- View contact status
- Send test alerts

### Settings
- SOS configuration
- Privacy controls
- Push notifications
- Account management

---

## 💻 Dashboard Features

### Overview
- Total active users
- Active SOS alerts
- Resolved alerts
- Reported incidents

### Live Map
- User locations
- SOS alert markers
- Incident heatmap
- Danger zones

### Incidents
- Verified reports
- Category breakdown
- Location clustering
- Timeline view

### SOS History
- Alert timeline
- Contact status
- Response times
- Pattern analysis

---

## 🔄 Offline Mode

When network unavailable:

1. Queue alerts locally (AsyncStorage)
2. Continue updating location (internal buffer)
3. Auto-retry with exponential backoff
4. Sync when connection restores
5. Maintain last known location for emergency

---

## 📞 Support & Contacts

- **Emergency**: Call 911 or local emergency services
- **Repository Issues**: [GitHub Issues]
- **Email Support**: support@womensafety.app
- **24/7 Hotline**: +1-800-SAFE-NOW

---

## 📜 License

This project is licensed under the MIT License - see LICENSE.md for details.

---

## 🙏 Acknowledgments

- **Inspired by**: Real-world safety needs of women globally
- **Built with**: React Native, Express, MongoDB, FastAPI
- **Supported by**: Open-source community

---

## ⚠️ Disclaimer

This application is designed to enhance personal safety but should not replace professional emergency services. Always call your local emergency number in critical situations.

---

**Stay Safe. Stay Connected. 🛡️**

Generated: 2024 | Version 1.0.0
