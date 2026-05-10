import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  FaHeart, 
  FaComment, 
  FaReply, 
  FaTrash, 
  FaCheck,
  FaCheckDouble,
  FaBell,
  FaNewspaper
} from 'react-icons/fa';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import axios from 'axios';
import { useSocket } from '../context/SocketContext';
import toast from 'react-hot-toast';

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const { clearNotificationCount } = useSocket();

  useEffect(() => {
    fetchNotifications();
    clearNotificationCount();
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await axios.get('/api/notifications');
      setNotifications(res.data);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id) => {
    try {
      await axios.put(`/api/notifications/${id}/read`);
      setNotifications(prev =>
        prev.map(n => n._id === id ? { ...n, isRead: true, readAt: new Date() } : n)
      );
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await axios.put('/api/notifications/read-all');
      setNotifications(prev =>
        prev.map(n => ({ ...n, isRead: true, readAt: new Date() }))
      );
      toast.success('Tüm bildirimler okundu olarak işaretlendi');
    } catch (error) {
      toast.error('İşlem başarısız');
    }
  };

  const deleteNotification = async (id) => {
    try {
      await axios.delete(`/api/notifications/${id}`);
      setNotifications(prev => prev.filter(n => n._id !== id));
      toast.success('Bildirim silindi');
    } catch (error) {
      toast.error('Silme işlemi başarısız');
    }
  };

  const deleteAllRead = async () => {
    try {
      await axios.delete('/api/notifications/read/all');
      setNotifications(prev => prev.filter(n => !n.isRead));
      toast.success('Okunan bildirimler silindi');
    } catch (error) {
      toast.error('Silme işlemi başarısız');
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'like':
        return <FaHeart className="w-5 h-5 text-red-500" />;
      case 'comment':
        return <FaComment className="w-5 h-5 text-blue-500" />;
      case 'reply':
        return <FaReply className="w-5 h-5 text-green-500" />;
      case 'news_published':
        return <FaNewspaper className="w-5 h-5 text-accent-500" />;
      default:
        return <FaBell className="w-5 h-5 text-gray-500" />;
    }
  };

  const getNotificationLink = (notification) => {
    switch (notification.type) {
      case 'like':
      case 'comment':
      case 'reply':
        return `/haber/${notification.relatedId?.slug || ''}`;
      case 'news_published':
        return `/haber/${notification.relatedId?.slug || ''}`;
      default:
        return '#';
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Bildirimler
          </h1>
          {unreadCount > 0 && (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {unreadCount} okunmamış bildirim
            </p>
          )}
        </div>
        
        <div className="flex items-center space-x-2">
          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="flex items-center space-x-2 px-4 py-2 text-sm text-accent-600 dark:text-accent-400 hover:bg-accent-50 dark:hover:bg-accent-900/20 rounded-lg transition-colors"
            >
              <FaCheckDouble className="w-4 h-4" />
              <span>Tümünü Okundu İşaretle</span>
            </button>
          )}
          {notifications.some(n => n.isRead) && (
            <button
              onClick={deleteAllRead}
              className="flex items-center space-x-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
            >
              <FaTrash className="w-4 h-4" />
              <span>Okunanları Sil</span>
            </button>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {notifications.map((notification) => (
          <div
            key={notification._id}
            className={`flex items-start space-x-4 p-4 rounded-xl transition-colors ${
              notification.isRead
                ? 'bg-white dark:bg-dark-card border border-light-border dark:border-dark-border'
                : 'bg-accent-50 dark:bg-accent-900/10 border border-accent-200 dark:border-accent-800'
            }`}
          >
            <div className="flex-shrink-0 p-3 bg-white dark:bg-dark-card rounded-full shadow-sm">
              {getNotificationIcon(notification.type)}
            </div>
            
            <div className="flex-1 min-w-0">
              <Link
                to={getNotificationLink(notification)}
                onClick={() => !notification.isRead && markAsRead(notification._id)}
                className="block"
              >
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  {notification.title}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  {notification.message}
                </p>
                <div className="flex items-center mt-2 text-xs text-gray-500 dark:text-gray-400">
                  <img
                    src={notification.sender?.avatar || `https://ui-avatars.com/api/?name=${notification.sender?.username}`}
                    alt={notification.sender?.username}
                    className="w-5 h-5 rounded-full mr-2"
                  />
                  <span>{notification.sender?.username}</span>
                  <span className="mx-2">•</span>
                  <span>{format(new Date(notification.createdAt), 'd MMM yyyy, HH:mm', { locale: tr })}</span>
                </div>
              </Link>
            </div>

            <div className="flex items-center space-x-2">
              {!notification.isRead && (
                <button
                  onClick={() => markAsRead(notification._id)}
                  className="p-2 text-accent-600 dark:text-accent-400 hover:bg-accent-100 dark:hover:bg-accent-900/20 rounded-lg"
                  title="Okundu olarak işaretle"
                >
                  <FaCheck className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={() => deleteNotification(notification._id)}
                className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
                title="Sil"
              >
                <FaTrash className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {notifications.length === 0 && (
        <div className="text-center py-12">
          <FaBell className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400">
            Henüz bildiriminiz yok
          </p>
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;
