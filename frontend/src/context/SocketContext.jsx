import { createContext, useContext, useEffect, useState } from 'react';
import io from 'socket.io-client';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const SocketContext = createContext();

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated && user) {
      const newSocket = io('http://localhost:5000');
      
      newSocket.emit('join', user._id);
      
      newSocket.on('notification', (notification) => {
        setNotifications(prev => [notification, ...prev]);
        setUnreadCount(prev => prev + 1);
        
        toast(notification.title, {
          icon: '🔔',
          duration: 4000,
        });
      });

      newSocket.on('new_message', (message) => {
        if (message.sender._id !== user._id) {
          setUnreadMessages(prev => prev + 1);
          toast(`${message.sender.username}: Yeni mesaj`, {
            icon: '💬',
            duration: 4000,
          });
        }
      });

      setSocket(newSocket);

      return () => {
        newSocket.close();
      };
    }
  }, [isAuthenticated, user]);

  // Fetch initial unread counts
  useEffect(() => {
    if (isAuthenticated) {
      fetchUnreadCounts();
    }
  }, [isAuthenticated]);

  const fetchUnreadCounts = async () => {
    try {
      const [notifRes, msgRes] = await Promise.all([
        fetch('/api/notifications/unread/count', {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        }),
        fetch('/api/messages/unread/count', {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        })
      ]);

      const notifData = await notifRes.json();
      const msgData = await msgRes.json();

      setUnreadCount(notifData.count);
      setUnreadMessages(msgData.count);
    } catch (error) {
      console.error('Error fetching unread counts:', error);
    }
  };

  const clearNotificationCount = () => {
    setUnreadCount(0);
  };

  const clearMessageCount = () => {
    setUnreadMessages(0);
  };

  const value = {
    socket,
    notifications,
    unreadCount,
    unreadMessages,
    clearNotificationCount,
    clearMessageCount,
    fetchUnreadCounts
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};
