import React, { useState, useRef, useEffect } from 'react'

const Chat = ({ userId }) => {
  const [chats, setChats] = useState([])
  const [selectedChatId, setSelectedChatId] = useState(null)
  const [messages, setMessages] = useState([])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isLoadingChats, setIsLoadingChats] = useState(false)
  const [isCreatingChat, setIsCreatingChat] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  const API_BASE = 'http://localhost:4050/chat'

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    fetchChats()
  }, [])

  useEffect(() => {
    if (selectedChatId) {
      fetchChatMessages(selectedChatId)
      // Close sidebar on mobile when chat is selected
      if (window.innerWidth < 768) {
        setSidebarOpen(false)
      }
    } else {
      setMessages([])
    }
  }, [selectedChatId])

  const fetchChats = async () => {
    setIsLoadingChats(true)
    try {
      const response = await fetch(API_BASE, {
        credentials: 'include'
      })
      if (response.ok) {
        const data = await response.json()
        setChats(data.chats || [])
      }
    } catch (error) {
      console.error('Error fetching chats:', error)
    } finally {
      setIsLoadingChats(false)
    }
  }

  const fetchChatMessages = async (chatId) => {
    try {
      const response = await fetch(`${API_BASE}/${chatId}`, {
        credentials: 'include'
      })
      if (response.ok) {
        const data = await response.json()
        if (data.chat && data.chat.messages) {
          const formattedMessages = data.chat.messages.map((msg, index) => ({
            id: index + 1,
            text: msg.content,
            sender: msg.role === 'user' ? 'user' : 'ai'
          }))
          setMessages(formattedMessages)
        } else {
          setMessages([])
        }
      }
    } catch (error) {
      console.error('Error fetching chat messages:', error)
    }
  }

  const createNewChat = async () => {
    setIsCreatingChat(true)
    try {
      const response = await fetch(API_BASE, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({})
      })
      if (response.ok) {
        const data = await response.json()
        await fetchChats()
        setSelectedChatId(data.chatId)
      }
    } catch (error) {
      console.error('Error creating chat:', error)
    } finally {
      setIsCreatingChat(false)
    }
  }

  const handleSend = async () => {
    if (!inputValue.trim() || isLoading || !selectedChatId) return

    const userMessage = {
      id: messages.length + 1,
      text: inputValue.trim(),
      sender: 'user'
    }

    setMessages(prev => [...prev, userMessage])
    const messageText = inputValue.trim()
    setInputValue('')
    setIsLoading(true)

    // Create AI message placeholder for streaming
    const aiMessageId = messages.length + 2
    const aiMessage = {
      id: aiMessageId,
      text: '',
      sender: 'ai'
    }
    setMessages(prev => [...prev, aiMessage])

    try {
      const response = await fetch(`${API_BASE}/${selectedChatId}/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({ message: messageText })
      })

      if (!response.ok) {
        throw new Error('Stream request failed')
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        
        if (done) {
          setIsLoading(false)
          await fetchChats()
          break
        }

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n\n')
        buffer = lines.pop() || ''

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6))
              
              if (data.error) {
                setMessages(prev => prev.map(msg => 
                  msg.id === aiMessageId 
                    ? { ...msg, text: `Error: ${data.error}` }
                    : msg
                ))
                setIsLoading(false)
                return
              }

              if (data.done) {
                setIsLoading(false)
                await fetchChats()
                continue
              }

              // Update the AI message with streaming content
              if (data.content) {
                setMessages(prev => prev.map(msg => 
                  msg.id === aiMessageId 
                    ? { ...msg, text: msg.text + data.content }
                    : msg
                ))
              }
            } catch (e) {
              console.error('Error parsing SSE data:', e)
            }
          }
        }
      }
    } catch (error) {
      console.error('Error sending message:', error)
      setMessages(prev => prev.filter(msg => msg.id !== userMessage.id && msg.id !== aiMessageId))
      alert('Error sending message. Please try again.')
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleChatClick = (chatId) => {
    setSelectedChatId(chatId)
  }

  const getChatTitle = (chat) => {
    if (!chat.title || chat.title.trim() === '' || chat.title === 'No title') {
      return 'New Chat'
    }
    return chat.title
  }

  return (
    <div className="flex h-full w-full bg-slate-900 text-slate-100 relative overflow-hidden">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`
        w-72 border-r border-slate-700 bg-slate-800 flex flex-col h-full
        fixed md:relative inset-y-0 left-0 z-50 md:z-auto
        transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="p-4 border-b border-slate-700">
          <div className="flex items-center justify-between mb-3 md:mb-0">
            <h2 className="text-lg font-semibold text-slate-200 md:hidden">Chats</h2>
            <button
              onClick={() => setSidebarOpen(false)}
              className="md:hidden p-1 rounded-lg hover:bg-slate-700 text-slate-400"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <button 
            className="w-full px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-semibold rounded-lg transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none text-sm md:text-base"
            onClick={createNewChat}
            disabled={isCreatingChat}
          >
            {isCreatingChat ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Creating...
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                <span className="hidden sm:inline">New Chat</span>
                <span className="sm:hidden">New</span>
              </span>
            )}
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-2">
          {isLoadingChats ? (
            <div className="text-center py-8 text-slate-400">
              <svg className="animate-spin h-6 w-6 mx-auto mb-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <p className="text-sm">Loading chats...</p>
            </div>
          ) : chats.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-sm">No chats yet</div>
          ) : (
            <div className="space-y-1">
              {chats.map((chat) => (
                <div
                  key={chat.id}
                  className={`p-3 rounded-lg cursor-pointer transition-all duration-200 ${
                    selectedChatId === chat.id
                      ? 'bg-gradient-to-r from-purple-600/20 to-indigo-600/20 border border-purple-500/50'
                      : 'bg-slate-700/50 hover:bg-slate-700 border border-transparent'
                  }`}
                  onClick={() => handleChatClick(chat.id)}
                >
                  <div className="text-sm font-medium text-slate-200 truncate flex items-center gap-2">
                    <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                    <span className="truncate">{getChatTitle(chat)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-slate-900 w-full md:w-auto h-full min-w-0">
        {selectedChatId ? (
          <>
            <div className="p-3 md:p-4 border-b border-slate-700 bg-slate-800/50 backdrop-blur-sm sticky top-0 z-10 flex items-center gap-3 md:hidden">
              <button
                onClick={() => setSidebarOpen(true)}
                className="p-2 rounded-lg hover:bg-slate-700 text-slate-400"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <h1 className="text-lg font-bold bg-gradient-to-r from-purple-400 to-indigo-400 bg-clip-text text-transparent">
                Study with AI
              </h1>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
              {messages.length === 0 ? (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center text-slate-400 px-4">
                    <svg className="w-12 h-12 md:w-16 md:h-16 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                    <p className="text-base md:text-lg">Start a conversation by typing a message below</p>
                  </div>
                </div>
              ) : (
                messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] md:max-w-[80%] rounded-2xl px-3 py-2 md:px-4 md:py-3 ${
                        message.sender === 'user'
                          ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white'
                          : 'bg-slate-800 text-slate-100 border border-slate-700'
                      }`}
                    >
                      <div className="whitespace-pre-wrap break-words text-sm md:text-base">{message.text}</div>
                    </div>
                  </div>
                ))
              )}
              
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-slate-800 border border-slate-700 rounded-2xl px-4 py-3">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                      <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                      <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                    </div>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>

            <div className="p-3 md:p-4 border-t border-slate-700 bg-slate-800/50 backdrop-blur-sm">
              <div className="flex items-end gap-2 md:gap-3 bg-slate-700/50 border border-slate-600 rounded-xl md:rounded-2xl p-2 md:p-3 focus-within:border-purple-500 focus-within:ring-2 focus-within:ring-purple-500/20 transition-all">
                <textarea
                  ref={inputRef}
                  className="flex-1 bg-transparent border-none outline-none resize-none text-slate-100 placeholder-slate-400 max-h-32 overflow-y-auto text-sm md:text-base"
                  placeholder="Type your message..."
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={handleKeyPress}
                  rows={1}
                />
                <button
                  className="p-2 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-110 active:scale-95 flex-shrink-0"
                  onClick={handleSend}
                  disabled={!inputValue.trim() || isLoading}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center h-full w-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
            <div className="text-center p-4 md:p-8 w-full">
              <div className="mb-4 md:mb-6">
                <div className="w-16 h-16 md:w-24 md:h-24 mx-auto mb-4 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-2xl md:rounded-3xl flex items-center justify-center shadow-2xl">
                  <svg className="w-8 h-8 md:w-12 md:h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                </div>
              </div>
              <h2 className="text-2xl md:text-3xl font-bold mb-2 bg-gradient-to-r from-purple-400 to-indigo-400 bg-clip-text text-transparent">
                Welcome to Study with AI
              </h2>
              <p className="text-slate-400 mb-6 md:mb-8 text-base md:text-lg">Create a new chat to get started</p>
              <button 
                className="px-6 py-2.5 md:px-8 md:py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-semibold rounded-xl transition-all duration-200 transform hover:scale-105 active:scale-95 shadow-xl hover:shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none text-sm md:text-base"
                onClick={createNewChat}
                disabled={isCreatingChat}
              >
                {isCreatingChat ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Creating...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Create Chat
                  </span>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Chat
