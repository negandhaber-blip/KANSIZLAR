import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { 
  FaEye, 
  FaClock, 
  FaFire, 
  FaChevronRight,
  FaBookmark,
  FaRegBookmark,
  FaHeart,
  FaRegHeart
} from 'react-icons/fa';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const HomePage = () => {
  const [featuredNews, setFeaturedNews] = useState([]);
  const [latestNews, setLatestNews] = useState([]);
  const [popularNews, setPopularNews] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get('search');
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    fetchData();
  }, [searchQuery]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [featuredRes, latestRes, popularRes, categoriesRes] = await Promise.all([
        axios.get('/api/news/featured/list'),
        axios.get(`/api/news?page=1&limit=12${searchQuery ? `&search=${searchQuery}` : ''}`),
        axios.get('/api/news?page=1&limit=5'),
        axios.get('/api/categories')
      ]);

      setFeaturedNews(featuredRes.data);
      setLatestNews(latestRes.data.news);
      setPopularNews(popularRes.data.news.slice(0, 5));
      setCategories(categoriesRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async (newsId) => {
    if (!isAuthenticated) {
      toast.error('Beğenmek için giriş yapmalısınız');
      return;
    }
    try {
      await axios.post(`/api/news/${newsId}/like`);
      fetchData();
    } catch (error) {
      console.error('Error liking news:', error);
    }
  };

  const handleSave = async (newsId) => {
    if (!isAuthenticated) {
      toast.error('Kaydetmek için giriş yapmalısınız');
      return;
    }
    try {
      await axios.post(`/api/users/save-news/${newsId}`);
      toast.success('Haber kaydedildi');
      fetchData();
    } catch (error) {
      console.error('Error saving news:', error);
    }
  };

  const isLiked = (news) => {
    return user?.likedNews?.some(id => id === news._id || id === news._id.toString());
  };

  const isSaved = (news) => {
    return user?.savedNews?.some(id => id === news._id || id === news._id.toString());
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Search Results Header */}
      {searchQuery && (
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            &quot;{searchQuery}&quot; için arama sonuçları
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            {latestNews.length} sonuç bulundu
          </p>
        </div>
      )}

      {/* Featured News Section */}
      {!searchQuery && featuredNews.length > 0 && (
        <section className="mb-12">
          <div className="flex items-center space-x-2 mb-6">
            <FaFire className="text-red-500 w-5 h-5" />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Öne Çıkan Haberler
            </h2>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Main Featured */}
            <Link 
              to={`/haber/${featuredNews[0]?.slug}`}
              className="group relative h-96 lg:h-[500px] rounded-2xl overflow-hidden"
            >
              <img
                src={featuredNews[0]?.coverImage || 'https://via.placeholder.com/800x600'}
                alt={featuredNews[0]?.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <span 
                  className="inline-block px-3 py-1 text-xs font-medium rounded-full mb-3"
                  style={{ backgroundColor: featuredNews[0]?.category?.color || '#6366f1', color: '#fff' }}
                >
                  {featuredNews[0]?.category?.name}
                </span>
                <h3 className="text-2xl font-bold text-white mb-2 line-clamp-2">
                  {featuredNews[0]?.title}
                </h3>
                <p className="text-gray-300 text-sm line-clamp-2 mb-3">
                  {featuredNews[0]?.description}
                </p>
                <div className="flex items-center text-sm text-gray-400">
                  <img
                    src={featuredNews[0]?.author?.avatar || `https://ui-avatars.com/api/?name=${featuredNews[0]?.author?.username}`}
                    alt={featuredNews[0]?.author?.username}
                    className="w-6 h-6 rounded-full mr-2"
                  />
                  <span>{featuredNews[0]?.author?.username}</span>
                  <span className="mx-2">•</span>
                  <FaClock className="w-3 h-3 mr-1" />
                  <span>{format(new Date(featuredNews[0]?.createdAt), 'd MMMM yyyy', { locale: tr })}</span>
                </div>
              </div>
            </Link>

            {/* Secondary Featured */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {featuredNews.slice(1, 5).map((news) => (
                <Link
                  key={news._id}
                  to={`/haber/${news.slug}`}
                  className="group relative h-48 lg:h-[242px] rounded-xl overflow-hidden"
                >
                  <img
                    src={news.coverImage || 'https://via.placeholder.com/400x300'}
                    alt={news.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <span 
                      className="inline-block px-2 py-0.5 text-xs font-medium rounded-full mb-2"
                      style={{ backgroundColor: news.category?.color || '#6366f1', color: '#fff' }}
                    >
                      {news.category?.name}
                    </span>
                    <h3 className="text-sm font-semibold text-white line-clamp-2">
                      {news.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content - Latest News */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              {searchQuery ? 'Arama Sonuçları' : 'Son Haberler'}
            </h2>
            {!searchQuery && (
              <Link
                to="/haberler"
                className="flex items-center text-accent-600 dark:text-accent-400 hover:text-accent-700 dark:hover:text-accent-300 transition-colors"
              >
                Tümünü Gör
                <FaChevronRight className="w-4 h-4 ml-1" />
              </Link>
            )}
          </div>

          <div className="space-y-6">
            {latestNews.map((news) => (
              <article
                key={news._id}
                className="bg-white dark:bg-dark-card rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow border border-light-border dark:border-dark-border"
              >
                <div className="flex flex-col md:flex-row">
                  <Link to={`/haber/${news.slug}`} className="md:w-1/3 img-zoom">
                    <img
                      src={news.coverImage || 'https://via.placeholder.com/400x300'}
                      alt={news.title}
                      className="w-full h-48 md:h-full object-cover"
                    />
                  </Link>
                  <div className="flex-1 p-6">
                    <div className="flex items-center space-x-2 mb-3">
                      <span 
                        className="px-2 py-1 text-xs font-medium rounded-full"
                        style={{ backgroundColor: news.category?.color + '20' || '#6366f120', color: news.category?.color || '#6366f1' }}
                      >
                        {news.category?.name}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center">
                        <FaClock className="w-3 h-3 mr-1" />
                        {format(new Date(news.createdAt), 'd MMM', { locale: tr })}
                      </span>
                    </div>

                    <Link to={`/haber/${news.slug}`}>
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 hover:text-accent-600 dark:hover:text-accent-400 transition-colors line-clamp-2">
                        {news.title}
                      </h3>
                    </Link>

                    <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-4">
                      {news.description}
                    </p>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <img
                          src={news.author?.avatar || `https://ui-avatars.com/api/?name=${news.author?.username}`}
                          alt={news.author?.username}
                          className="w-8 h-8 rounded-full"
                        />
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {news.author?.username}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {news.author?.role === 'admin' ? 'Admin' : news.author?.role === 'marshal' ? 'Mareşal' : 'Yazar'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3">
                        <span className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                          <FaEye className="w-4 h-4 mr-1" />
                          {news.views}
                        </span>
                        
                        <button
                          onClick={() => handleLike(news._id)}
                          className={`p-2 rounded-lg transition-colors ${
                            isLiked(news)
                              ? 'text-red-500 bg-red-50 dark:bg-red-900/20'
                              : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                          }`}
                        >
                          {isLiked(news) ? <FaHeart className="w-4 h-4" /> : <FaRegHeart className="w-4 h-4" />}
                        </button>

                        <button
                          onClick={() => handleSave(news._id)}
                          className={`p-2 rounded-lg transition-colors ${
                            isSaved(news)
                              ? 'text-accent-500 bg-accent-50 dark:bg-accent-900/20'
                              : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                          }`}
                        >
                          {isSaved(news) ? <FaBookmark className="w-4 h-4" /> : <FaRegBookmark className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {latestNews.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500 dark:text-gray-400">
                {searchQuery ? 'Arama sonucu bulunamadı.' : 'Henüz haber bulunmuyor.'}
              </p>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-8">
          {/* Categories */}
          <div className="bg-white dark:bg-dark-card rounded-xl p-6 border border-light-border dark:border-dark-border">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
              Kategoriler
            </h3>
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <Link
                  key={category._id}
                  to={`/kategori/${category.slug}`}
                  className="px-3 py-1.5 text-sm font-medium rounded-lg transition-colors"
                  style={{ 
                    backgroundColor: category.color + '20', 
                    color: category.color 
                  }}
                >
                  {category.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Popular News */}
          {!searchQuery && (
            <div className="bg-white dark:bg-dark-card rounded-xl p-6 border border-light-border dark:border-dark-border">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                Popüler Haberler
              </h3>
              <div className="space-y-4">
                {popularNews.map((news, index) => (
                  <Link
                    key={news._id}
                    to={`/haber/${news.slug}`}
                    className="flex items-start space-x-3 group"
                  >
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-accent-100 dark:bg-accent-900/30 text-accent-600 dark:text-accent-400 text-xs font-bold flex items-center justify-center">
                      {index + 1}
                    </span>
                    <div className="flex-1">
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white group-hover:text-accent-600 dark:group-hover:text-accent-400 transition-colors line-clamp-2">
                        {news.title}
                      </h4>
                      <div className="flex items-center mt-1 text-xs text-gray-500 dark:text-gray-400">
                        <FaEye className="w-3 h-3 mr-1" />
                        {news.views} görüntülenme
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HomePage;
