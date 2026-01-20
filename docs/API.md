# 📚 API Documentation | Assisi Concierge

Base URL: `https://assisi-concierge.vercel.app/api`

---

## 🤖 AI & Chat

### POST /api/chat
Send a message to the AI Concierge.

**Request Body:**
```json
{
  "message": "Where can I eat pizza in Assisi?",
  "chatId": "optional-session-id",
  "language": "en"
}
```

**Response:**
```json
{
  "response": "Here are the best pizzerias in Assisi...",
  "intent": "restaurant"
}
```

### POST /api/audio/generate
Generate audio guide narration using TTS.

**Request Body:**
```json
{
  "text": "Welcome to the Basilica of Saint Francis...",
  "language": "en"
}
```

**Response:** Audio file (MP3)

---

## 📍 Places & Map

### GET /api/places/search
Search for places in Assisi.

**Query Parameters:**
- `type` (required): `restaurant`, `church`, `museum`, `hotel`
- `keyword` (optional): Search term

**Response:**
```json
{
  "data": [
    {
      "name": "Trattoria Pallotta",
      "lat": 43.0748,
      "lng": 12.6158,
      "rating": 4.5
    }
  ]
}
```

**Cache:** 1 hour (`s-maxage=3600`)

### GET /api/predict/wait-time
Get crowd prediction for a location.

**Query Parameters:**
- `placeId`: Google Place ID or internal ID
- `day` (optional): Day of week (0-6)
- `hour` (optional): Hour (0-23)

---

## 💳 Payments & Bookings

### POST /api/checkout
Create a Stripe checkout session.

**Request Body:**
```json
{
  "experienceId": "exp-123",
  "quantity": 2
}
```

**Response:**
```json
{
  "url": "https://checkout.stripe.com/..."
}
```

### POST /api/webhooks/stripe
Stripe webhook endpoint for payment confirmations.

**Headers:**
- `Stripe-Signature`: Required for verification

---

## 👤 User Data

### GET /api/user/favorites
Get user's saved favorites (authenticated).

### POST /api/user/favorites
Add a place to favorites.

**Request Body:**
```json
{
  "placeId": "ext-1",
  "placeName": "Basilica di San Francesco",
  "placeType": "church"
}
```

### GET /api/user/chats/sessions
Get chat history sessions.

### GET /api/user/chats/messages
Get messages for a specific chat session.

---

## 🏪 Merchants

### GET /api/merchants/dashboard
Get merchant analytics (authenticated, partner role).

### POST /api/merchants/knowledge
Add/update merchant knowledge for AI training.

**Request Body:**
```json
{
  "type": "menu",
  "content": "Today's special: Umbrian truffle pasta"
}
```

---

## 📊 Analytics & Admin

### POST /api/analytics
Track analytics event.

**Request Body:**
```json
{
  "event_type": "page_view",
  "category": "engagement",
  "label": "homepage"
}
```

### GET /api/admin/stats
Get global statistics (admin only).

### GET /api/admin/partners
List all partners (admin only).

---

## 🔐 Authentication

Authentication is handled via Supabase Auth with:
- **Magic Link** (email)
- **Password**
- **Google OAuth**

Session cookies are managed automatically by `@supabase/ssr`.

Protected routes require the `Authorization` header or valid session cookie.

---

## ⚠️ Error Responses

All endpoints return errors in this format:
```json
{
  "error": "Error message here",
  "code": "ERROR_CODE"
}
```

Common status codes:
- `400` - Bad Request (missing params)
- `401` - Unauthorized
- `403` - Forbidden
- `429` - Rate Limited
- `500` - Server Error

---

*Last updated: 2026-01-10*
