import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { 
  FaPaperPlane, 
  FaSearch,
  FaTrash,
  FaCheck,
  FaCheckDouble,
  FaChevronLeft,
  FaPlus
} from 'react-icons/fa';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import toast from 'react-hot-toast';

const MessagesPage = () => {
  const { user } = useAuth();
  const { socket, clearMessageCount } = useSocket();
  const [conversations, setConversations] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewMessageModal, setShowNewMessageModal] = useState(false);
  const [users, setUsers] = useState([]);
  const messagesEndRef = useRef(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [showConversationList, setShowConversationList] = useState(true);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    fetchConversations();
    clearMessageCount();
  }, []);

  useEffect(() => {
    if (socket) {
      socket.on('new_message', (message) => {
        if (selectedUser && message.sender._id === selectedUser._id) {
          setMessages(prev => [...prev, message]);
          scrollToBottom();
        }
        fetchConversations();
      });

      return () => {
        socket.off('new_message');
      };
    }
  }, [socket, selectedUser]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchConversations = async () => {
    try {
      const res = await axios.get('/api/messages/conversations');
      setConversations(res.data);
    } catch (error) {
      console.error('Error fetching conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (userId) => {
    try {
      const res = await axios.get(`/api/messages/${userId}`);
      setMessages(res.data);
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await axios.get('/api/users');
      setUsers(res.data.filter(u => u._id !== user._id));
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleSelectUser = (conversationUser) => {
    setSelectedUser(conversationUser);
    fetchMessages(conversationUser._id);
    if (isMobile) {
      setShowConversationList(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedUser) return;

    try {
      const res = await axios.post('/api/messages', {
        recipientId: selectedUser._id,
        content: newMessage.trim()
      });

      setMessages(prev => [...prev, res.data]);
      setNewMessage('');
      fetchConversations();
    } catch (error) {
      toast.error('Mesaj gönderilemedi');
    }
  };

  const handleDeleteConversation = async () => {
    if (!selectedUser) return;
    if (!confirm('Bu konuşmayı silmek istediğinize emin misiniz?')) return;

    try {
      await axios.delete(`/api/messages/${selectedUser._id}`);
      setSelectedUser(null);
      fetchConversations();
      toast.success('Konuşma silindi');
    } catch (error) {
      toast.error('Silme işlemi başarısız');
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const openNewMessageModal = () => {
    fetchUsers();
    setShowNewMessageModal(true);
  };

  const filteredConversations = conversations.filter(conv =>
    conv.user.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredUsers = users.filter(u =>
    u.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex h-[calc(100vh-200px)] bg-white dark:bg-dark-card rounded-2xl shadow-sm border border-light-border dark:border-dark-border overflow-hidden">
        {/* Conversation List */}
        {(!isMobile || showConversationList) && (
          <div className={`${isMobile ? 'w-full' : 'w-80'} flex-shrink-0 border-r border-light-border dark:border-dark-border`}>
            <div className="p-4 border-b border-light-border dark:border-dark-border">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  Mesajlar
                </h2>
                <button
                  onClick={openNewMessageModal}
                  className="p-2 bg-accent-600 hover:bg-accent-700 text-white rounded-lg"
                >
                  <FaPlus className="w-4 h-4" />
                </button>
              </div>
              <div className="relative">
                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Ara..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-accent-500"
                />
              </div>
            </div>

            <div className="overflow-y-auto h-[calc(100%-100px)]">
              {filteredConversations.length === 0 ? (
                <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                  Henüz mesajınız yok
                </div>
              ) : (
                filteredConversations.map((conversation) => (
                  <button
                    key={conversation.user._id}
                    onClick={() => handleSelectUser(conversation.user)}
                    className={`w-full flex items-center space-x-3 p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${
                      selectedUser?._id === conversation.user._id
                        ? 'bg-gray-50 dark:bg-gray-800 border-l-4 border-accent-600'
                        : ''
                    }`}
                  >
                    <div className="relative">
                      <img
                        src={conversation.user.avatar || `https://ui-avatars.com/api/?name=${conversation.user.username}`}
                        alt={conversation.user.username}
                        className="w-12 h-12 rounded-full"
                      />
                      {conversation.unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                          {conversation.unreadCount > 9 ? '9+' : conversation.unreadCount}
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0 text-left">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-gray-900 dark:text-white truncate">
                          {conversation.user.username}
                        </span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {format(new Date(conversation.lastMessage.createdAt), 'HH:mm')}
                        </span>
                      </div>
                      <p className={`text-sm truncate ${
                        conversation.unreadCount > 0
                          ? 'font-medium text-gray-900 dark:text-white'
                          : 'text-gray-500 dark:text-gray-400'
                      }`}>
                        {conversation.lastMessage.content}
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        )}

        {/* Message Area */}
        {(!isMobile || !showConversationList) && (
          <div className="flex-1 flex flex-col">
            {selectedUser ? (
              <>
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-light-border dark:border-dark-border">
                  <div className="flex items-center space-x-3">
                    {isMobile && (
                      <button
                        onClick={() => setShowConversationList(true)}
                        className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
                      >
                        <FaChevronLeft className="w-5 h-5" />
                      </button>
                    )}
                    <img
                      src={selectedUser.avatar || `https://ui-avatars.com/api/?name=${selectedUser.username}`}
                      alt={selectedUser.username}
                      className="w-10 h-10 rounded-full"
                    />
                    <div>
                      <Link
                        to={`/yazar/${selectedUser._id}`}
                        className="font-medium text-gray-900 dark:text-white hover:text-accent-600 dark:hover:text-accent-400"
                      >
                        {selectedUser.username}
                      </Link>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {selectedUser.role === 'admin' ? 'Admin' : selectedUser.role === 'marshal' ? 'Mareşal' : 'Üye'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleDeleteConversation}
                    className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
                  >
                    <FaTrash className="w-4 h-4" />
                  </button>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {messages.map((message, index) => {
                    const isOwn = message.sender._id === user._id;
                    const showDate = index === 0 || 
                      new Date(message.createdAt).toDateString() !== 
                      new Date(messages[index - 1].createdAt).toDateString();

                    return (
                      <div key={message._id}>
                        {showDate && (
                          <div className="flex justify-center my-4">
                            <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-full">
                              {format(new Date(message.createdAt), 'd MMMM yyyy', { locale: tr })}
                            </span>
                          </div>
                        )}
                        <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-[70%] ${isOwn ? 'order-2' : 'order-1'}`}>
                            <div
                              className={`px-4 py-2 rounded-2xl ${
                                isOwn
                                  ? 'bg-accent-600 text-white rounded-br-none'
                                  : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-bl-none'
                              }`}
                            >
                              <p>{message.content}</p>
                            </div>
                            <div className={`flex items-center mt-1 text-xs text-gray-500 dark:text-gray-400 ${isOwn ? 'justify-end' : ''}`}>
                              <span>{format(new Date(message.createdAt), 'HH:mm')}</span>
                              {isOwn && (
                                <span className="ml-1">
                                  {message.isRead ? (
                                    <FaCheckDouble className="w-3 h-3 text-accent-500" />
                                  ) : (
                                    <FaCheck className="w-3 h-3" />
                                  )}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <form onSubmit={handleSendMessage} className="p-4 border-t border-light-border dark:border-dark-border">
                  <div className="flex items-center space-x-2">
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Mesajınızı yazın..."
                      className="flex-1 px-4 py-3 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-accent-500"
                    />
                    <button
                      type="submit"
                      disabled={!newMessage.trim()}
                      className="p-3 bg-accent-600 hover:bg-accent-700 text-white rounded-lg disabled:opacity-50"
                    >
                      <FaPaperPlane className="w-5 h-5" />
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <p className="text-gray-500 dark:text-gray-400">
                    Mesajlaşmak için bir konuşma seçin
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* New Message Modal */}
      {showNewMessageModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white dark:bg-dark-card rounded-xl p-6 w-full max-w-md m-4">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
              Yeni Mesaj
            </h3>
            <input
              type="text"
              placeholder="Kullanıcı ara..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white mb-4 focus:outline-none focus:ring-2 focus:ring-accent-500"
            />
            <div className="max-h-60 overflow-y-auto space-y-2">
              {filteredUsers.map((u) => (
                <button
                  key={u._id}
                  onClick={() => {
                    handleSelectUser(u);
                    setShowNewMessageModal(false);
                    setSearchQuery('');
                  }}
                  className="w-full flex items-center space-x-3 p-3 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg text-left"
                >
                  <img
                    src={u.avatar || `https://ui-avatars.com/api/?name=${u.username}`}
                    alt={u.username}
                    className="w-10 h-10 rounded-full"
                  />
                  <div>
                    <span className="font-medium text-gray-900 dark:text-white block">
                      {u.username}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {u.role === 'admin' ? 'Admin' : u.role === 'marshal' ? 'Mareşal' : 'Üye'}
                    </span>
                  </div>
                </button>
              ))}
            </div>
            <button
              onClick={() => {
                setShowNewMessageModal(false);
                setSearchQuery('');
              }}
              className="w-full mt-4 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
            >
              İptal
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MessagesPage;
