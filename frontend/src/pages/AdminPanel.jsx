import { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { 
  FaUsers, 
  FaNewspaper, 
  FaChartBar, 
  FaCog,
  FaPlus,
  FaEdit,
  FaTrash,
  FaSearch,
  FaCheck,
  FaTimes,
  FaUserShield,
  FaUser,
  FaStar
} from 'react-icons/fa';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const AdminPanel = () => {
  const { user, isAuthenticated, isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [users, setUsers] = useState([]);
  const [news, setNews] = useState([]);
  const [categories, setCategories] = useState([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalNews: 0,
    totalComments: 0,
    totalViews: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isAdmin) {
      fetchData();
    }
  }, [isAdmin]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [usersRes, newsRes, categoriesRes] = await Promise.all([
        axios.get('/api/users'),
        axios.get('/api/news?limit=100'),
        axios.get('/api/categories')
      ]);

      setUsers(usersRes.data);
      setNews(newsRes.data.news);
      setCategories(categoriesRes.data);

      // Calculate stats
      const totalViews = newsRes.data.news.reduce((acc, item) => acc + item.views, 0);
      setStats({
        totalUsers: usersRes.data.length,
        totalNews: newsRes.data.total,
        totalViews,
        totalComments: 0 // Would need separate endpoint
      });
    } catch (error) {
      console.error('Error fetching admin data:', error);
      toast.error('Veriler yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await axios.put(`/api/users/${userId}/role`, { role: newRole });
      toast.success('Rol güncellendi');
      fetchData();
    } catch (error) {
      toast.error('Rol güncellenirken hata oluştu');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!confirm('Bu kullanıcıyı silmek istediğinize emin misiniz?')) return;
    // Note: You'd need to add a delete user endpoint
    toast.info('Kullanıcı silme özelliği devre dışı');
  };

  const handleDeleteNews = async (newsId) => {
    if (!confirm('Bu haberi silmek istediğinize emin misiniz?')) return;
    try {
      await axios.delete(`/api/news/${newsId}`);
      toast.success('Haber silindi');
      fetchData();
    } catch (error) {
      toast.error('Haber silinirken hata oluştu');
    }
  };

  const handleToggleFeatured = async (newsId, currentStatus) => {
    try {
      await axios.put(`/api/news/${newsId}`, { isFeatured: !currentStatus });
      toast.success(currentStatus ? 'Öne çıkarılma kaldırıldı' : 'Haber öne çıkarıldı');
      fetchData();
    } catch (error) {
      toast.error('İşlem başarısız');
    }
  };

  if (!isAuthenticated) {
    return <Navigate to="/giris" replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
        Admin Panel
      </h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          icon={FaUsers}
          label="Toplam Kullanıcı"
          value={stats.totalUsers}
          color="blue"
        />
        <StatCard
          icon={FaNewspaper}
          label="Toplam Haber"
          value={stats.totalNews}
          color="green"
        />
        <StatCard
          icon={FaChartBar}
          label="Toplam Görüntülenme"
          value={stats.totalViews.toLocaleString()}
          color="purple"
        />
        <StatCard
          icon={FaStar}
          label="Öne Çıkan Haberler"
          value={news.filter(n => n.isFeatured).length}
          color="yellow"
        />
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 mb-6 border-b border-light-border dark:border-dark-border">
        {[
          { id: 'overview', label: 'Genel Bakış', icon: FaChartBar },
          { id: 'users', label: 'Kullanıcılar', icon: FaUsers },
          { id: 'news', label: 'Haberler', icon: FaNewspaper },
          { id: 'categories', label: 'Kategoriler', icon: FaCog },
        ].map((tab) => (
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
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="bg-white dark:bg-dark-card rounded-xl border border-light-border dark:border-dark-border overflow-hidden">
        {activeTab === 'overview' && (
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Son Eklenen Haberler
            </h3>
            <div className="space-y-4">
              {news.slice(0, 5).map((item) => (
                <div key={item._id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <img
                      src={item.coverImage}
                      alt={item.title}
                      className="w-16 h-16 rounded-lg object-cover"
                    />
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white line-clamp-1">
                        {item.title}
                      </h4>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {item.author?.username} • {format(new Date(item.createdAt), 'd MMM yyyy', { locale: tr })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {item.isFeatured && (
                      <span className="px-2 py-1 text-xs bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-200 rounded-full">
                        Öne Çıkan
                      </span>
                    )}
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {item.views} görüntülenme
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Kullanıcı
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    E-posta
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Rol
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Katılım Tarihi
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    İşlemler
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-border dark:divide-dark-border">
                {users.map((userItem) => (
                  <tr key={userItem._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <img
                          src={userItem.avatar || `https://ui-avatars.com/api/?name=${userItem.username}`}
                          alt={userItem.username}
                          className="w-10 h-10 rounded-full"
                        />
                        <span className="font-medium text-gray-900 dark:text-white">
                          {userItem.username}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600 dark:text-gray-400">
                      {userItem.email}
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={userItem.role}
                        onChange={(e) => handleRoleChange(userItem._id, e.target.value)}
                        disabled={userItem._id === user._id}
                        className="px-3 py-1 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-sm border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-accent-500"
                      >
                        <option value="user">Üye</option>
                        <option value="marshal">Mareşal</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 text-gray-500 dark:text-gray-400">
                      {format(new Date(userItem.createdAt), 'd MMM yyyy', { locale: tr })}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleDeleteUser(userItem._id)}
                        disabled={userItem._id === user._id}
                        className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg disabled:opacity-50"
                      >
                        <FaTrash className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'news' && (
          <div>
            <div className="p-4 border-b border-light-border dark:border-dark-border">
              <Link
                to="/haber-yonetimi/yeni"
                className="inline-flex items-center space-x-2 px-4 py-2 bg-accent-600 hover:bg-accent-700 text-white rounded-lg"
              >
                <FaPlus className="w-4 h-4" />
                <span>Yeni Haber</span>
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Haber
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Yazar
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Görüntülenme
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Durum
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      İşlemler
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-border dark:divide-dark-border">
                  {news.map((item) => (
                    <tr key={item._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-3">
                          <img
                            src={item.coverImage}
                            alt={item.title}
                            className="w-16 h-12 rounded object-cover"
                          />
                          <div>
                            <h4 className="font-medium text-gray-900 dark:text-white line-clamp-1">
                              {item.title}
                            </h4>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {format(new Date(item.createdAt), 'd MMM yyyy', { locale: tr })}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-600 dark:text-gray-400">
                        {item.author?.username}
                      </td>
                      <td className="px-6 py-4 text-gray-600 dark:text-gray-400">
                        {item.views}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleToggleFeatured(item._id, item.isFeatured)}
                            className={`p-2 rounded-lg ${
                              item.isFeatured
                                ? 'text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20'
                                : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                            }`}
                          >
                            <FaStar className="w-4 h-4" />
                          </button>
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            item.status === 'published'
                              ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200'
                              : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200'
                          }`}>
                            {item.status === 'published' ? 'Yayında' : 'Taslak'}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <Link
                            to={`/haber/${item.slug}`}
                            className="p-2 text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 rounded-lg"
                          >
                            <FaSearch className="w-4 h-4" />
                          </Link>
                          <Link
                            to={`/haber-yonetimi/duzenle/${item._id}`}
                            className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg"
                          >
                            <FaEdit className="w-4 h-4" />
                          </Link>
                          <button
                            onClick={() => handleDeleteNews(item._id)}
                            className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
                          >
                            <FaTrash className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'categories' && (
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Kategoriler
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories.map((category) => (
                <div
                  key={category._id}
                  className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: category.color }}
                    />
                    <span className="font-medium text-gray-900 dark:text-white">
                      {category.name}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {news.filter(n => n.category?._id === category._id).length} haber
                    </span>
                    <button className="p-2 text-gray-400 hover:text-blue-600">
                      <FaEdit className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const StatCard = ({ icon: Icon, label, value, color }) => {
  const colors = {
    blue: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400',
    green: 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400',
    purple: 'bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400',
    yellow: 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400',
  };

  return (
    <div className="bg-white dark:bg-dark-card rounded-xl p-6 border border-light-border dark:border-dark-border">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{value}</p>
        </div>
        <div className={`p-3 rounded-lg ${colors[color]}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
