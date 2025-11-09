# Study with AI

A modern, real-time chat application powered by AI (OpenAI or Ollama) that provides streaming responses similar to ChatGPT. Built with React, Express, and TypeScript.

## ✨ Features

- 🤖 **AI-Powered Chat**: Interact with AI models (OpenAI GPT or Ollama Llama)
- ⚡ **Real-Time Streaming**: Experience ChatGPT-like streaming responses using Server-Sent Events (SSE)
- 💬 **Chat History**: Save and manage multiple chat conversations
- 🔐 **Authentication**: Secure JWT-based authentication system
- 🎨 **Modern UI**: Beautiful, responsive interface built with React and Tailwind CSS
- 📱 **Mobile Responsive**: Works seamlessly on desktop and mobile devices

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI library
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling framework

### Backend
- **Node.js** - Runtime environment
- **Express 5** - Web framework
- **TypeScript** - Type-safe JavaScript
- **OpenAI SDK** - AI integration (supports both OpenAI and Ollama)
- **JWT** - Authentication tokens
- **Cookie Parser** - Session management

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **Ollama** (optional, if using local AI models)
  - Install from [ollama.ai](https://ollama.ai)
  - Pull the model: `ollama pull llama3.2`

## 🚀 Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd study-with-ai
   ```

2. **Install backend dependencies**
   ```bash
   cd backend-nodejs
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd ../client
   npm install
   ```

## ⚙️ Environment Configuration

### Backend Environment Variables

Create a `.env` file in the `backend-nodejs` directory:

```env
# Server Configuration
PORT=4050
JWT_SECRET=your-secret-key-here
CORS_ORIGIN=http://localhost:5173

# AI Configuration (choose one or both)
OPENAI_API_KEY=your-openai-api-key-here
GEMINI_API_KEY=your-gemini-api-key-here
```

### Environment Variables Explained

- `PORT` - Backend server port (default: 4050)
- `JWT_SECRET` - Secret key for JWT token signing
- `CORS_ORIGIN` - Frontend URL for CORS configuration
- `OPENAI_API_KEY` - OpenAI API key (if using OpenAI)
- `GEMINI_API_KEY` - Google Gemini API key (if using Gemini)

## 🏃 Running the Application

### Start the Backend Server

```bash
cd backend-nodejs
npm run dev
```

The backend will start on `http://localhost:4050`

### Start the Frontend Development Server

```bash
cd client
npm run dev
```

The frontend will start on `http://localhost:5173`

### Using Ollama (Local AI)

If you want to use Ollama instead of OpenAI:

1. **Start Ollama service** (if not already running)
   ```bash
   ollama serve
   ```

2. **Pull the model** (if not already pulled)
   ```bash
   ollama pull llama3.2
   ```

3. The backend is already configured to use Ollama when calling `chatWithLama32()` method.

## 📡 API Endpoints

### Authentication
- `POST /auth/register` - Register a new user
- `POST /auth/login` - Login user
- `POST /auth/logout` - Logout user

### Chat
- `POST /chat` - Create a new chat
- `GET /chat` - Get all chats for the user
- `GET /chat/:chatId` - Get messages for a specific chat
- `PUT /chat/:chatId` - Send a message (non-streaming)
- `POST /chat/:chatId/stream` - Send a message with streaming response

## 🏗️ Project Structure

```
study-with-ai/
├── backend-nodejs/          # Backend server
│   ├── src/
│   │   ├── config/          # Configuration files
│   │   ├── controller/      # Request handlers
│   │   ├── middlewares/     # Express middlewares
│   │   ├── route/           # API routes
│   │   ├── service/         # Business logic
│   │   └── types/           # TypeScript type definitions
│   ├── db.json              # Chat data storage
│   ├── users.json           # User data storage
│   └── package.json
│
└── client/                  # Frontend application
    ├── src/
    │   ├── components/      # React components
    │   │   ├── Chat.jsx     # Main chat interface
    │   │   └── Login.jsx    # Authentication component
    │   ├── App.jsx          # Main app component
    │   └── main.jsx         # Entry point
    └── package.json
```

## 🔄 How Streaming Works

The application uses **Server-Sent Events (SSE)** to stream AI responses in real-time:

1. **Frontend** sends a POST request to `/chat/:chatId/stream`
2. **Backend** sets up SSE headers and connects to OpenAI/Ollama
3. **AI responses** are streamed chunk by chunk from the AI service
4. **Backend** forwards each chunk to the frontend via SSE
5. **Frontend** receives chunks and updates the UI in real-time
6. **Complete response** is saved to the database after streaming finishes

### Why SSE over WebSockets?

- **Simpler**: Works over HTTP, no need for separate protocol
- **One-way**: Perfect for server-to-client streaming
- **Built-in**: Native browser support via EventSource API
- **Efficient**: Lower overhead than WebSockets for this use case

## 🐛 Troubleshooting

### Connection Error with Ollama

If you see `ECONNREFUSED ::1:11434`:

1. **Check if Ollama is running**
   ```bash
   lsof -i :11434
   ```

2. **Start Ollama** (if not running)
   ```bash
   ollama serve
   ```

3. **Verify the model is available**
   ```bash
   ollama list
   ```

4. **Pull the model** (if missing)
   ```bash
   ollama pull llama3.2
   ```

### CORS Issues

If you encounter CORS errors:

1. Check that `CORS_ORIGIN` in `.env` matches your frontend URL
2. Ensure credentials are included in requests
3. Verify backend CORS configuration in `src/index.ts`

### Streaming Not Working

1. Check browser console for errors
2. Verify the backend is sending SSE headers correctly
3. Ensure the AI service (OpenAI/Ollama) is responding
4. Check network tab to see if chunks are being received

## 📝 Development Notes

- The backend uses `db.json` and `users.json` for data storage (consider migrating to a database for production)
- Authentication tokens are stored in HTTP-only cookies
- Streaming endpoint saves the complete response after streaming finishes
- The frontend automatically scrolls to the latest message

## 🔒 Security Considerations

- Use strong `JWT_SECRET` in production
- Store API keys securely (never commit `.env` files)
- Implement rate limiting for production
- Use HTTPS in production
- Consider migrating from JSON files to a proper database

## 📄 License

ISC

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Support

For issues and questions, please open an issue on the repository.

---

**Happy Studying! 🎓**

