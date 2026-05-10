import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { 
  FaUser, 
  FaEnvelope, 
  FaCalendar, 
  FaEdit,
  FaHeart,
  FaBookmark,
  FaNewspaper,
  FaComment,
  FaThumbsUp,
  FaCamera,
  FaCog
} from 'react-icons/fa';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const ProfilePage = () => {
  const { id } = useParams();
  const { user: currentUser, isAuthenticated, updateProfile } = useAuth();
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [activeTab, setActiveTab] = useState('saved');
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ username: '', email: '' });

  const isOwnProfile = !id || id === currentUser?._id;
  const profileUser = isOwnProfile ? currentUser : user;

  useEffect(() => {
    if (id && id !== currentUser?._id) {
      fetchUserProfile();
    } else {
      setUser(currentUser);
      setLoading(false);
    }
    if (isOwnProfile) {
      fetchStats();
    }
  }, [id, currentUser]);

  useEffect(() => {
    if (profileUser) {
      setEditForm({
        username: profileUser.username,
        email: profileUser.email
      });
    }
  }, [profileUser]);

  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      const [userRes, statsRes] = await Promise.all([
        axios.get(`/api/users/${id}`),
        axios.get(`/api/users/${id}/stats`)
      ]);
      setUser(userRes.data);
      setStats(statsRes.data);
    } catch (error) {
      console.error('Error fetching user profile:', error);
      toast.error('Kullanıcı bulunamadı');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await axios.get(`/api/users/${currentUser._id}/stats`);
      setStats(res.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('avatar', file);

    try {
      const res = await axios.post('/api/upload/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      await updateProfile({ avatar: res.data.url });
      toast.success('Profil fotoğrafı güncellendi');
    } catch (error) {
      toast.error('Yükleme başarısız');
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    const result = await updateProfile(editForm);
    if (result.success) {
      setEditing(false);
    }
  };

  if (loading || !profileUser) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent-600"></div>
      </div>
    );
  }

  const tabs = [
    { id: 'saved', label: 'Kaydedilenler', icon: FaBookmark, data: profileUser.savedNews },
    { id: 'liked', label: 'Beğenilenler', icon: FaHeart, data: profileUser.likedNews },
  ];

  if (profileUser.role !== 'user') {
    tabs.unshift({ id: 'published', label: 'Yayınlanan Haberler', icon: FaNewspaper, data: null });
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Profile Header */}
      <div className="bg-white dark:bg-dark-card rounded-2xl shadow-sm border border-light-border dark:border-dark-border overflow-hidden mb-8">
        <div className="h-32 bg-gradient-to-r from-accent-600 to-accent-400"></div>
        <div className="px-8 pb-8">
          <div className="relative -mt-16 mb-4 flex justify-between items-end">
            <div className="relative">
              <img
                src={profileUser.avatar || `https://ui-avatars.com/api/?name=${profileUser.username}&background=6366f1&color=fff&size=128`}
                alt={profileUser.username}
                className="w-32 h-32 rounded-full border-4 border-white dark:border-dark-card object-cover"
              />
              {isOwnProfile && (
                <label className="absolute bottom-0 right-0 p-2 bg-accent-600 text-white rounded-full cursor-pointer hover:bg-accent-700 transition-colors shadow-lg">
                  <FaCamera className="w-4 h-4" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="hidden"
                  />
                </label>
              )}
            </div>
            
            {isOwnProfile && (
              <button
                onClick={() => setEditing(!editing)}
                className="flex items-center space-x-2 px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              >
                <FaEdit className="w-4 h-4" />
                <span>{editing ? 'İptal' : 'Düzenle'}</span>
              </button>
            )}
          </div>

          {editing ? (
            <form onSubmit={handleEditSubmit} className="space-y-4 max-w-md">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Kullanıcı Adı
                </label>
                <input
                  type="text"
                  value={editForm.username}
                  onChange={(e) => setEditForm({ ...editForm, username: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-accent-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  E-posta
                </label>
                <input
                  type="email"
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-accent-500"
                />
              </div>
              <div className="flex space-x-2">
                <button
                  type="submit"
                  className="px-4 py-2 bg-accent-600 hover:bg-accent-700 text-white rounded-lg"
                >
                  Kaydet
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg"
                >
                  İptal
                </button>
              </div>
            </form>
          ) : (
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                {profileUser.username}
              </h1>
              <p className="text-gray-500 dark:text-gray-400">{profileUser.email}</p>
              <div className="flex items-center mt-2 space-x-2">
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                  profileUser.role === 'admin' 
                    ? 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200'
                    : profileUser.role === 'marshal'
                    ? 'bg-accent-100 dark:bg-accent-900/30 text-accent-800 dark:text-accent-200'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200'
                }`}>
                  {profileUser.role === 'admin' ? 'Admin' : profileUser.role === 'marshal' ? 'Mareşal' : 'Üye'}
                </span>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  <FaCalendar className="inline w-4 h-4 mr-1" />
                  {format(new Date(profileUser.createdAt), 'd MMMM yyyy', { locale: tr })} tarihinde katıldı
                </span>
              </div>
            </div>
          )}

          {/* Stats */}
          {stats && (
            <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-light-border dark:border-dark-border">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900 dark:text-white">{stats.publishedNews}</div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Haber</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalComments}</div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Yorum</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalLikesReceived}</div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Beğeni</div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Tabs */}
      {isOwnProfile && (
        <div className="flex space-x-1 mb-6 border-b border-light-border dark:border-dark-border">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-accent-600 text-accent-600 dark:text-accent-400'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {tab.data && (
                <span className="ml-2 px-2 py-0.5 text-xs bg-gray-100 dark:bg-gray-800 rounded-full">
                  {tab.data.length}
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Tab Content */}
      {isOwnProfile && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activeTab === 'saved' && profileUser.savedNews?.map((news) => (
            <NewsCard key={news._id} news={news} />
          ))}
          {activeTab === 'liked' && profileUser.likedNews?.map((news) => (
            <NewsCard key={news._id} news={news} />
          ))}
        </div>
      )}

      {isOwnProfile && ((activeTab === 'saved' && !profileUser.savedNews?.length) || (activeTab === 'liked' && !profileUser.likedNews?.length)) && (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          {activeTab === 'saved' ? (
            <>
              <FaBookmark className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Henüz kaydedilmiş haber bulunmuyor.</p>
            </>
          ) : (
            <>
              <FaHeart className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Henüz beğenilen haber bulunmuyor.</p>
            </>
          )}
        </div>
      )}
    </div>
  );
};

const NewsCard = ({ news }) => (
  <Link
    to={`/haber/${news.slug}`}
    className="bg-white dark:bg-dark-card rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow border border-light-border dark:border-dark-border"
  >
    <div className="aspect-video">
      <img
        src={news.coverImage || 'https://via.placeholder.com/400x225'}
        alt={news.title}
        className="w-full h-full object-cover"
      />
    </div>
    <div className="p-4">
      <span 
        className="text-xs font-medium px-2 py-1 rounded-full"
        style={{ backgroundColor: news.category?.color + '20', color: news.category?.color }}
      >
        {news.category?.name}
      </span>
      <h3 className="font-semibold text-gray-900 dark:text-white mt-2 line-clamp-2">
        {news.title}
      </h3>
      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
        {news.description}
      </p>
      <div className="flex items-center justify-between mt-3 text-xs text-gray-500 dark:text-gray-400">
        <span>{format(new Date(news.createdAt), 'd MMM yyyy', { locale: tr })}</span>
        <span>{news.views} görüntülenme</span>
      </div>
    </div>
  </Link>
);

export default ProfilePage;
