import React, { useState, useRef, useEffect } from 'react';
import { 
  Search, 
  MoreVertical, 
  Phone, 
  Video, 
  Smile, 
  Paperclip, 
  Send, 
  Check, 
  CheckCheck,
  FileText,
  Settings,
  Circle,
  BellOff,
  Trash2,
  Archive,
  AlertCircle,
  Shield,
  User,
  Reply,
  Forward,
  Copy
} from 'lucide-react';
import {
  LiveKitRoom,
  VideoConference,
} from '@livekit/components-react';
import '@livekit/components-styles';

interface Message {
  id: string;
  senderId: string;
  text: string;
  timestamp: string;
  status: 'sent' | 'delivered' | 'read';
  type: 'text' | 'image' | 'file';
  attachment?: {
    name: string;
    size: string;
    url: string;
  };
}

interface Conversation {
  id: string;
  name: string;
  avatar: string;
  initials: string;
  color: string;
  status: 'online' | 'offline' | 'away';
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  isGroup?: boolean;
  isMuted?: boolean;
  isArchived?: boolean;
}

const MOCK_CONVERSATIONS: Conversation[] = [
  {
    id: '1',
    name: 'Sarah Chen',
    avatar: '',
    initials: 'SC',
    color: 'bg-workly-accent',
    status: 'online',
    lastMessage: 'The new design system tokens are ready for review!',
    lastMessageTime: '10:24 AM',
    unreadCount: 2,
    isMuted: false,
    isArchived: false
  },
  {
    id: '2',
    name: 'Jason Wright',
    avatar: '',
    initials: 'JW',
    color: 'bg-workly-orange',
    status: 'offline',
    lastMessage: 'Let me know when the meeting starts.',
    lastMessageTime: 'Yesterday',
    unreadCount: 0,
    isMuted: false,
    isArchived: false
  },
  {
    id: '3',
    name: 'Engineering Team',
    avatar: '',
    initials: 'ET',
    color: 'bg-workly-green',
    status: 'away',
    lastMessage: 'Alex: We just deployed the rate limiting fix.',
    lastMessageTime: 'Tuesday',
    unreadCount: 5,
    isGroup: true,
    isMuted: true,
    isArchived: false
  },
  {
    id: '4',
    name: 'Marcus Palm',
    avatar: '',
    initials: 'MP',
    color: 'bg-blue-500',
    status: 'online',
    lastMessage: 'Sending over the database schema docs.',
    lastMessageTime: 'Monday',
    unreadCount: 0,
    isMuted: false,
    isArchived: false
  }
];

const MOCK_MESSAGES: Record<string, Message[]> = {
  '1': [
    {
      id: 'm1',
      senderId: 'user',
      text: "Hey Sarah, how's the progress on the design tokens?",
      timestamp: '10:15 AM',
      status: 'read',
      type: 'text'
    },
    {
      id: 'm2',
      senderId: '1',
      text: "Almost done! Just refining the spacing variables.",
      timestamp: '10:18 AM',
      status: 'read',
      type: 'text'
    },
    {
      id: 'm3',
      senderId: '1',
      text: "The new design system tokens are ready for review!",
      timestamp: '10:24 AM',
      status: 'read',
      type: 'text'
    }
  ]
};

export default function Chat() {
  const [conversations, setConversations] = useState<Conversation[]>(MOCK_CONVERSATIONS);
  const [selectedConvId, setSelectedConvId] = useState<string>('1');
  const [searchQuery, setSearchQuery] = useState('');
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState<Record<string, Message[]>>(MOCK_MESSAGES);
  const [isTyping, setIsTyping] = useState(true);
  const [inCall, setInCall] = useState(false);
  const [roomToken, setRoomToken] = useState<string>('');
  const [showHeaderMenu, setShowHeaderMenu] = useState(false);
  const [activeMessageMenu, setActiveMessageMenu] = useState<string | null>(null);
  const [activeConvMenu, setActiveConvMenu] = useState<string | null>(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [localSearchQuery, setLocalSearchQuery] = useState('');
  const [showLocalSearch, setShowLocalSearch] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const selectedConversation = conversations.find((c: Conversation) => c.id === selectedConvId) || conversations[0];

  const handleToggleMute = () => {
    setConversations(prev => prev.map(c => 
      c.id === selectedConvId ? { ...c, isMuted: !c.isMuted } : c
    ));
    setShowHeaderMenu(false);
  };

  const handleArchiveChat = () => {
    setConversations(prev => prev.map(c => 
      c.id === selectedConvId ? { ...c, isArchived: true } : c
    ));
    // Optionally deselect if archived
    setShowHeaderMenu(false);
    alert(`Conversation with ${selectedConversation.name} archived.`);
  };

  const handleDeleteConversation = () => {
    if (confirm(`Are you sure you want to delete the conversation with ${selectedConversation.name}?`)) {
      setConversations(prev => prev.filter(c => c.id !== selectedConvId));
      if (conversations.length > 1) {
        setSelectedConvId(conversations.find(c => c.id !== selectedConvId)?.id || '');
      }
      setShowHeaderMenu(false);
    }
  };

  const serverUrl = 'wss://livekit.feendesk.com'; 

  const handleStartCall = async () => {
    // Generate a random room name or use the conversation ID
    const roomName = `room-${selectedConvId}`;
    const username = 'Sarah Chen'; // Current user

    try {
      const response = await fetch(`http://localhost:4000/livekit/token?room=${roomName}&username=${username}`);
      const data = await response.json();
      if (data.token) {
        setRoomToken(data.token);
        setInCall(true);
      }
    } catch (error) {
      console.error('Failed to get LiveKit token:', error);
      // Fallback for demo if no server running
      setInCall(true); 
    }
  };

  const filteredConversations = conversations.filter((c: Conversation) => 
    !c.isArchived && (
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.lastMessage.toLowerCase().includes(searchQuery.toLowerCase())
    )
  );
  const activeMessages = (messages[selectedConvId] || []).filter((m: Message) => 
    m.text.toLowerCase().includes(localSearchQuery.toLowerCase())
  );

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [selectedConvId, messages, isTyping]);

  useEffect(() => {
    // Simulate typing indicator for new conversations
    setIsTyping(true);
    const timer = setTimeout(() => setIsTyping(false), 3000);
    return () => clearTimeout(timer);
  }, [selectedConvId]);

  const handleSendMessage = () => {
    if (!inputText.trim()) return;
    
    const newMessage: Message = {
      id: `m${Date.now()}`,
      senderId: 'user',
      text: inputText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'sent',
      type: 'text'
    };

    setMessages((prev: Record<string, Message[]>) => ({
      ...prev,
      [selectedConvId]: [...(prev[selectedConvId] || []), newMessage]
    }));

    setConversations((prev: Conversation[]) => prev.map((c: Conversation) => 
      c.id === selectedConvId 
        ? { ...c, lastMessage: inputText, lastMessageTime: 'Just now' }
        : c
    ));

    setInputText('');

    // Simulate response
    setTimeout(() => {
      setMessages((prev: Record<string, Message[]>) => {
        const convMessages = prev[selectedConvId];
        if (!convMessages) return prev;
        return {
          ...prev,
          [selectedConvId]: convMessages.map((m: Message) => m.id === newMessage.id ? { ...m, status: 'read' as const } : m)
        };
      });
    }, 1500);
  };

  return (
    <div className="flex h-full animate-fade-in-up bg-workly-bg/20 backdrop-blur-xl rounded-3xl border border-gray-800/50 overflow-hidden shadow-2xl">
      {/* Sidebar - Conversation List */}
      <div className="w-[350px] border-r border-gray-800/50 flex flex-col bg-workly-surface/30 relative z-20">
        <div className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-display font-bold text-white tracking-tight">Messages</h2>
            <button className="p-2 hover:bg-white/5 rounded-xl transition-colors text-gray-400 cursor-pointer">
              <Settings size={20} />
            </button>
          </div>

          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-workly-accent transition-colors" size={18} />
            <input 
              type="text"
              placeholder="Search conversations..."
              className="w-full bg-workly-bg/50 border border-gray-800 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-workly-accent/30 focus:border-workly-accent/50 transition-all placeholder-gray-600"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3 pb-6 custom-scrollbar space-y-1">
          {filteredConversations.map((conv: Conversation) => (
            <button
              key={conv.id}
              onClick={() => setSelectedConvId(conv.id)}
              className={`w-full p-3 rounded-2xl flex items-center gap-4 transition-all duration-300 group cursor-pointer ${
                selectedConvId === conv.id 
                  ? 'bg-workly-accent/10 border border-workly-accent/20' 
                  : 'hover:bg-white/5 border border-transparent'
              }`}
            >
              <div className="relative">
                <div className={`w-12 h-12 rounded-2xl ${conv.color} flex items-center justify-center text-sm font-bold text-white shadow-lg overflow-hidden`}>
                  {conv.avatar ? <img src={conv.avatar} alt={conv.name} /> : conv.initials}
                </div>
                <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-4 border-workly-surface flex items-center justify-center ${
                  conv.status === 'online' ? 'bg-workly-green' : 
                  conv.status === 'away' ? 'bg-workly-orange' : 'bg-gray-600'
                }`}>
                  {conv.isMuted ? (
                    <BellOff size={6} className="text-white/80" fill="currentColor" />
                  ) : (
                    <Circle size={6} className="text-white/50" fill="currentColor" />
                  )}
                </div>
              </div>

              <div className="flex-1 text-left min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <span className={`font-semibold truncate ${selectedConvId === conv.id ? 'text-white' : 'text-gray-200 group-hover:text-white'}`}>
                    {conv.name}
                  </span>
              <div className="flex flex-col items-end gap-2 ml-2">
                <span className="text-[10px] text-gray-500 whitespace-nowrap">{conv.lastMessageTime}</span>
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  {conv.unreadCount > 0 && (
                    <div className="bg-workly-accent text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center shadow-lg shadow-workly-accent/20">
                      {conv.unreadCount}
                    </div>
                  )}
                  <div className="relative">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveConvMenu(activeConvMenu === conv.id ? null : conv.id);
                      }}
                      className={`p-1 text-gray-500 hover:text-white rounded-md hover:bg-white/10 transition-all cursor-pointer ${activeConvMenu === conv.id ? 'bg-white/10 text-white opacity-100' : ''}`}
                    >
                      <MoreVertical size={14} />
                    </button>

                    {activeConvMenu === conv.id && (
                      <>
                        <div className="fixed inset-0 z-40" onClick={(e) => { e.stopPropagation(); setActiveConvMenu(null); }} />
                        <div className="absolute right-0 mt-1 w-40 rounded-xl bg-[#1A1D23] border border-gray-800 shadow-2xl p-1.5 z-50 animate-in fade-in zoom-in duration-150 origin-top-right">
                          <button className="w-full flex items-center gap-2 px-2 py-1.5 text-xs text-gray-300 hover:text-white hover:bg-white/5 rounded-lg transition-all cursor-pointer">
                            <Archive size={12} /> Archive
                          </button>
                          <button className="w-full flex items-center gap-2 px-2 py-1.5 text-xs text-gray-300 hover:text-white hover:bg-white/5 rounded-lg transition-all cursor-pointer">
                            <BellOff size={12} /> Mute
                          </button>
                          <div className="h-px bg-gray-800/50 my-1" />
                          <button className="w-full flex items-center gap-2 px-2 py-1.5 text-xs text-red-500/80 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all cursor-pointer">
                            <Trash2 size={12} /> Delete
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
                </div>
                <p className={`text-xs truncate ${conv.unreadCount > 0 ? 'text-gray-300 font-medium' : 'text-gray-500'}`}>
                  {conv.lastMessage}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Main Messaging Area */}
      <div className="flex-1 flex flex-col bg-workly-bg/10 relative">
        {/* Chat Header */}
        <div className="px-8 py-4 border-b border-gray-800/50 flex items-center justify-between bg-workly-surface/20 backdrop-blur-md relative z-30">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className={`w-10 h-10 rounded-xl ${selectedConversation.color} flex items-center justify-center text-sm font-bold text-white shadow-lg`}>
                {selectedConversation.initials}
              </div>
              <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-workly-surface ${
                selectedConversation.status === 'online' ? 'bg-workly-green' : 
                selectedConversation.status === 'away' ? 'bg-workly-orange' : 'bg-gray-600'
              }`} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-white">{selectedConversation.name}</h3>
                {selectedConversation.isMuted && <BellOff size={14} className="text-gray-500" />}
              </div>
              <p className="text-[10px] text-gray-500 flex items-center gap-1 uppercase tracking-wider font-semibold">
                {selectedConversation.status === 'online' ? (
                  <>Active Now</>
                ) : (
                  <>Last seen 2h ago</>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button 
              onClick={handleStartCall}
              className="p-2.5 text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-all cursor-pointer"
            >
              <Phone size={20} />
            </button>
            <button 
              onClick={handleStartCall}
              className="p-2.5 text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-all cursor-pointer"
            >
              <Video size={20} />
            </button>
            <div className="w-px h-6 bg-gray-800/50 mx-2" />
            <div className="relative">
              <button 
                onClick={() => setShowHeaderMenu(!showHeaderMenu)}
                className={`p-2.5 text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-all cursor-pointer ${showHeaderMenu ? 'bg-white/10 text-white' : ''}`}
              >
                <MoreVertical size={20} />
              </button>

              {showHeaderMenu && (
                <>
                  <div 
                    className="fixed inset-0 z-40" 
                    onClick={() => setShowHeaderMenu(false)}
                  />
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-[#0F1115]/95 backdrop-blur-2xl border border-gray-800 shadow-2xl p-2 z-50 animate-in fade-in zoom-in duration-200 origin-top-right">
                    <div className="px-3 py-2 text-[10px] font-bold text-gray-500 uppercase tracking-widest border-b border-gray-800/50 mb-1">
                      Conversation Options
                    </div>
                    
                    <button 
                      onClick={() => { setShowProfileModal(true); setShowHeaderMenu(false); }}
                      className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/5 rounded-xl transition-all cursor-pointer group"
                    >
                      <User size={16} className="text-gray-500 group-hover:text-workly-accent" />
                      View Profile
                    </button>
                    
                    <button 
                      onClick={() => { setShowLocalSearch(true); setShowHeaderMenu(false); }}
                      className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/5 rounded-xl transition-all cursor-pointer group"
                    >
                      <Search size={16} className="text-gray-500 group-hover:text-workly-accent" />
                      Search Messages
                    </button>

                    <button 
                      onClick={handleToggleMute}
                      className="w-full flex items-center justify-between px-3 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/5 rounded-xl transition-all cursor-pointer group"
                    >
                      <div className="flex items-center gap-3">
                        <BellOff size={16} className={selectedConversation.isMuted ? "text-orange-400" : "text-gray-500 group-hover:text-orange-400"} />
                        {selectedConversation.isMuted ? "Unmute" : "Mute Notifications"}
                      </div>
                      {selectedConversation.isMuted && <div className="w-1.5 h-1.5 rounded-full bg-orange-400 shadow-lg shadow-orange-400/20" />}
                    </button>

                    <div className="h-px bg-gray-800/50 my-1" />

                    <button 
                      onClick={handleArchiveChat}
                      className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/5 rounded-xl transition-all cursor-pointer group"
                    >
                      <Archive size={16} className="text-gray-500 group-hover:text-blue-400" />
                      Archive Chat
                    </button>

                    <button 
                      onClick={handleDeleteConversation}
                      className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-red-500/80 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all cursor-pointer group"
                    >
                      <Trash2 size={16} className="text-red-500/50 group-hover:text-red-500" />
                      Delete Conversation
                    </button>

                    <div className="mt-1 flex items-center gap-2 px-3 py-2 bg-gray-900/50 rounded-lg border border-white/5">
                      <Shield size={12} className="text-workly-green" />
                      <span className="text-[10px] text-gray-500 font-medium">End-to-end encrypted</span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Message List */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar space-y-6 relative">
          {showLocalSearch && (
            <div className="sticky top-0 left-0 right-0 z-10 animate-in slide-in-from-top-4 duration-300">
              <div className="bg-workly-surface/80 backdrop-blur-xl border border-gray-800 rounded-2xl p-2 flex items-center gap-2 shadow-2xl">
                <Search size={16} className="text-gray-500 ml-2" />
                <input 
                  autoFocus
                  type="text"
                  placeholder="Search in conversation..."
                  className="flex-1 bg-transparent py-1.5 text-xs text-white focus:outline-none"
                  value={localSearchQuery}
                  onChange={(e) => setLocalSearchQuery(e.target.value)}
                />
                <button 
                  onClick={() => { setShowLocalSearch(false); setLocalSearchQuery(''); }}
                  className="p-1 px-2.5 text-[10px] font-bold text-gray-500 hover:text-white transition-colors uppercase tracking-widest"
                >
                  Close
                </button>
              </div>
            </div>
          )}
          <div className="flex justify-center flex-col items-center gap-2 py-4">
            <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-gray-600 bg-gray-900/50 px-3 py-1 rounded-full border border-white/5">
              Today, March 6
            </span>
          </div>

          {activeMessages.map((msg: Message, idx: number) => (
            <div 
              key={msg.id} 
              className={`flex ${msg.senderId === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in group/msg relative ${activeMessageMenu === msg.id ? 'z-40' : 'z-10'}`}
              style={{ animationDelay: `${idx * 0.1}s` }}
            >
              <div className={`max-w-[70%] flex flex-col ${msg.senderId === 'user' ? 'items-end' : 'items-start'}`}>
                <div className="flex items-center gap-2 mb-1">
                  <div className={`relative px-5 py-3.5 rounded-3xl text-sm leading-relaxed shadow-xl ${
                    msg.senderId === 'user' 
                      ? 'bg-workly-accent text-white rounded-tr-sm shadow-workly-accent/20' 
                      : 'bg-workly-card/80 text-gray-200 border border-gray-800 rounded-tl-sm'
                  }`}>
                    {msg.text}
                  </div>
                  
                  <div className={`opacity-0 group-hover/msg:opacity-100 transition-opacity flex items-center gap-1 ${msg.senderId === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                    <button 
                      onClick={() => setActiveMessageMenu(activeMessageMenu === msg.id ? null : msg.id)}
                      className="p-1.5 text-gray-500 hover:text-white hover:bg-white/5 rounded-lg transition-all cursor-pointer"
                    >
                      <MoreVertical size={14} />
                    </button>
                    {activeMessageMenu === msg.id && (
                      <>
                        <div className="fixed inset-0 z-40" onClick={() => setActiveMessageMenu(null)} />
                        <div className={`absolute bottom-full mb-2 w-40 rounded-xl bg-[#1A1D23] border border-gray-800 shadow-2xl p-1.5 z-50 animate-in fade-in slide-in-from-bottom-2 ${msg.senderId === 'user' ? 'right-0' : 'left-0'}`}>
                          <button className="w-full flex items-center gap-3 px-2 py-2 text-xs text-gray-300 hover:text-white hover:bg-white/5 rounded-lg transition-all cursor-pointer group">
                            <Reply size={14} className="text-gray-500 group-hover:text-workly-accent" />
                            Reply
                          </button>
                          <button className="w-full flex items-center gap-3 px-2 py-2 text-xs text-gray-300 hover:text-white hover:bg-white/5 rounded-lg transition-all cursor-pointer group">
                            <Forward size={14} className="text-gray-500 group-hover:text-blue-400" />
                            Forward
                          </button>
                          <button className="w-full flex items-center gap-3 px-2 py-2 text-xs text-gray-300 hover:text-white hover:bg-white/5 rounded-lg transition-all cursor-pointer group">
                            <Copy size={14} className="text-gray-500 group-hover:text-workly-green" />
                            Copy Text
                          </button>
                          <div className="h-px bg-gray-800/50 my-1.5" />
                          <button className="w-full flex items-center gap-3 px-2 py-2 text-xs text-red-500/80 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all cursor-pointer group">
                            <Trash2 size={14} className="text-red-500/50 group-hover:text-red-500" />
                            Delete Message
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-2 px-1">
                  <span className="text-[10px] text-gray-600 font-medium">{msg.timestamp}</span>
                  {msg.senderId === 'user' && (
                    <span className="text-workly-accent">
                      {msg.status === 'read' ? <CheckCheck size={12} /> : msg.status === 'delivered' ? <CheckCheck size={12} className="text-gray-500" /> : <Check size={12} />}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex justify-start animate-fade-in">
              <div className="bg-workly-card/80 px-4 py-3 rounded-2xl border border-gray-800 rounded-tl-sm flex gap-1.5 items-center">
                <div className="w-1.5 h-1.5 rounded-full bg-gray-500 animate-bounce" style={{ animationDelay: '0s' }} />
                <div className="w-1.5 h-1.5 rounded-full bg-gray-500 animate-bounce" style={{ animationDelay: '0.1s' }} />
                <div className="w-1.5 h-1.5 rounded-full bg-gray-500 animate-bounce" style={{ animationDelay: '0.2s' }} />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Typing Area */}
        <div className="p-6 bg-workly-surface/20 backdrop-blur-xl border-t border-gray-800/50">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3 bg-workly-bg/40 border border-gray-800 rounded-2xl p-2 px-4 focus-within:ring-2 focus-within:ring-workly-accent/30 focus-within:border-workly-accent/50 transition-all shadow-inner">
              <button className="p-2 text-gray-500 hover:text-workly-accent transition-colors cursor-pointer">
                <Paperclip size={20} />
              </button>
              <input 
                type="text"
                placeholder={`Type a message to ${selectedConversation.name || 'someone'}...`}
                className="flex-1 bg-transparent py-3 text-sm text-white focus:outline-none placeholder-gray-600"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              />
              <div className="flex items-center gap-1">
                <button className="p-2 text-gray-500 hover:text-yellow-400 transition-colors cursor-pointer">
                  <Smile size={20} />
                </button>
                <button 
                  onClick={handleSendMessage}
                  disabled={!inputText.trim()}
                  className={`p-2.5 rounded-xl transition-all shadow-lg cursor-pointer ${
                    inputText.trim() 
                      ? 'bg-workly-accent text-white hover:scale-105 active:scale-95 shadow-workly-accent/30' 
                      : 'bg-gray-800 text-gray-600 cursor-not-allowed !cursor-not-allowed'
                  }`}
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
            
            {isTyping && (
              <div className="flex items-center gap-2 px-2">
                <div className="flex gap-1">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="w-1.5 h-1.5 rounded-full bg-workly-accent animate-bounce" style={{ animationDelay: `${i * 0.1}s` }} />
                  ))}
                </div>
                <span className="text-[10px] text-gray-500 font-medium">{selectedConversation.name} is typing...</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Profile Modal */}
      {showProfileModal && (
        <div className="absolute inset-0 z-[100] flex items-center justify-center p-8 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="fixed inset-0" onClick={() => setShowProfileModal(false)} />
          <div className="w-full max-w-md bg-[#0F1115] border border-gray-800 rounded-[32px] overflow-hidden shadow-2xl z-[101] animate-in zoom-in-95 duration-300">
            <div className={`h-32 ${selectedConversation.color} relative`}>
              <button 
                onClick={() => setShowProfileModal(false)}
                className="absolute top-4 right-4 p-2 bg-black/20 hover:bg-black/40 text-white rounded-full backdrop-blur-md transition-all cursor-pointer"
              >
                <Search className="rotate-45" size={20} />
              </button>
            </div>
            <div className="px-8 pb-8 -mt-12 text-center">
              <div className="relative inline-block">
                <div className={`w-24 h-24 rounded-3xl ${selectedConversation.color} border-4 border-[#0F1115] flex items-center justify-center text-3xl font-bold text-white shadow-2xl mx-auto mb-4`}>
                  {selectedConversation.initials}
                </div>
                <div className={`absolute bottom-5 right-1 w-6 h-6 rounded-full border-4 border-[#0F1115] ${
                  selectedConversation.status === 'online' ? 'bg-workly-green' : 
                  selectedConversation.status === 'away' ? 'bg-workly-orange' : 'bg-gray-600'
                }`} />
              </div>
              <h2 className="text-2xl font-bold text-white mb-1">{selectedConversation.name}</h2>
              <p className="text-sm text-gray-500 mb-6 uppercase tracking-[0.2em] font-bold">Product Designer @ Workly</p>
              
              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                  <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold mb-1">Status</p>
                  <p className="text-xs text-white font-medium">{selectedConversation.status === 'online' ? 'Active Now' : 'Away'}</p>
                </div>
                <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                  <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold mb-1">Local Time</p>
                  <p className="text-xs text-white font-medium">1:24 PM</p>
                </div>
              </div>

              <div className="space-y-3">
                <button className="w-full py-3.5 bg-workly-accent text-white rounded-2xl font-bold text-sm shadow-lg shadow-workly-accent/20 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer">
                  Send Message
                </button>
                <button className="w-full py-3.5 bg-white/5 text-white border border-white/10 rounded-2xl font-bold text-sm hover:bg-white/10 transition-all cursor-pointer">
                  Schedule Meeting
                </button>
              </div>
              
              <div className="mt-8 flex items-center justify-center gap-2 text-gray-600">
                <AlertCircle size={14} />
                <span className="text-[10px] uppercase tracking-widest font-bold">Encrypted Connection</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LiveKit Call Overlay */}
      {inCall && (
        <div className="absolute inset-0 z-50 bg-black/95 animate-fade-in flex flex-col">
          <div className="p-4 flex items-center justify-between border-b border-white/10 bg-black/40 backdrop-blur-md">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-workly-accent flex items-center justify-center font-bold text-white">Call</div>
              <div>
                <h4 className="text-sm font-bold text-white">Video Call: {selectedConversation.name}</h4>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Encrypted • Real-time</p>
              </div>
            </div>
            <button 
              onClick={() => setInCall(false)}
              className="px-4 py-2 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-xl transition-all text-xs font-bold cursor-pointer"
            >
              Leave Call
            </button>
          </div>
          
          <div className="flex-1 relative">
            {roomToken ? (
              <LiveKitRoom
                video={true}
                audio={true}
                connect={true}
                token={roomToken}
                serverUrl={serverUrl}
                onDisconnected={() => setInCall(false)}
                onError={(e) => console.error('LiveKit Room Error:', e)}
                className="h-full"
                options={{
                  adaptiveStream: true,
                  dynacast: true,
                }}
              >
                <VideoConference />
              </LiveKitRoom>
            ) : (
              <div className="flex flex-col items-center justify-center h-full gap-4">
                <div className="w-12 h-12 border-4 border-workly-accent/20 border-t-workly-accent rounded-full animate-spin" />
                <p className="text-gray-400 text-sm animate-pulse">Connecting to LiveKit servers...</p>
                <p className="text-[10px] text-gray-600 max-w-[200px] text-center uppercase tracking-widest font-bold">
                  Ensure LIVEKIT_URL is configured in your environment
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
