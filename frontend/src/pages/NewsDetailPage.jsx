import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  FaEye, 
  FaClock, 
  FaHeart, 
  FaRegHeart,
  FaBookmark,
  FaRegBookmark,
  FaShare,
  FaFacebook,
  FaTwitter,
  FaWhatsapp,
  FaTelegram,
  FaComment,
  FaReply,
  FaEdit,
  FaTrash,
  FaCheck
} from 'react-icons/fa';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import axios from 'axios';
import ReactPlayer from 'react-player';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import toast from 'react-hot-toast';

const NewsDetailPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isMarshal } = useAuth();
  const { socket } = useSocket();
  
  const [news, setNews] = useState(null);
  const [comments, setComments] = useState([]);
  const [relatedNews, setRelatedNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [replyTo, setReplyTo] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [editingComment, setEditingComment] = useState(null);
  const [editText, setEditText] = useState('');

  useEffect(() => {
    fetchNews();
  }, [slug]);

  const fetchNews = async () => {
    try {
      setLoading(true);
      const [newsRes, relatedRes] = await Promise.all([
        axios.get(`/api/news/slug/${slug}`),
        axios.get(`/api/news/slug/${slug}/related`)
      ]);

      setNews(newsRes.data);
      setComments(newsRes.data.comments || []);
      setRelatedNews(relatedRes.data);
    } catch (error) {
      console.error('Error fetching news:', error);
      toast.error('Haber bulunamadı');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    if (!isAuthenticated) {
      toast.error('Beğenmek için giriş yapmalısınız');
      return;
    }
    try {
      await axios.post(`/api/news/${news._id}/like`);
      fetchNews();
    } catch (error) {
      console.error('Error liking news:', error);
    }
  };

  const handleSave = async () => {
    if (!isAuthenticated) {
      toast.error('Kaydetmek için giriş yapmalısınız');
      return;
    }
    try {
      await axios.post(`/api/users/save-news/${news._id}`);
      toast.success(isSaved ? 'Haber kaydedilenlerden çıkarıldı' : 'Haber kaydedildi');
      fetchNews();
    } catch (error) {
      console.error('Error saving news:', error);
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Yorum yapmak için giriş yapmalısınız');
      return;
    }
    if (!commentText.trim()) return;

    try {
      await axios.post('/api/comments', {
        content: commentText,
        newsId: news._id
      });
      setCommentText('');
      fetchNews();
      toast.success('Yorumunuz eklendi');
    } catch (error) {
      console.error('Error posting comment:', error);
    }
  };

  const handleReply = async (e, commentId) => {
    e.preventDefault();
    if (!replyText.trim()) return;

    try {
      await axios.post(`/api/comments/${commentId}/reply`, {
        content: replyText
      });
      setReplyText('');
      setReplyTo(null);
      fetchNews();
      toast.success('Yanıtınız eklendi');
    } catch (error) {
      console.error('Error posting reply:', error);
    }
  };

  const handleLikeComment = async (commentId) => {
    if (!isAuthenticated) {
      toast.error('Beğenmek için giriş yapmalısınız');
      return;
    }
    try {
      await axios.post(`/api/comments/${commentId}/like`);
      fetchNews();
    } catch (error) {
      console.error('Error liking comment:', error);
    }
  };

  const handleEditComment = async (e, commentId) => {
    e.preventDefault();
    if (!editText.trim()) return;

    try {
      await axios.put(`/api/comments/${commentId}`, {
        content: editText
      });
      setEditingComment(null);
      setEditText('');
      fetchNews();
      toast.success('Yorum güncellendi');
    } catch (error) {
      console.error('Error editing comment:', error);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!confirm('Yorumu silmek istediğinize emin misiniz?')) return;

    try {
      await axios.delete(`/api/comments/${commentId}`);
      fetchNews();
      toast.success('Yorum silindi');
    } catch (error) {
      console.error('Error deleting comment:', error);
    }
  };

  const isLiked = news?.likes?.some(id => id === user?._id || id === user?._id?.toString());
  const isSaved = user?.savedNews?.some(id => id === news?._id || id === news?._id?.toString());

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent-600"></div>
      </div>
    );
  }

  if (!news) return null;

  return (
    <article className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Category & Meta */}
      <div className="flex items-center space-x-3 mb-4">
        <Link
          to={`/kategori/${news.category?.slug}`}
          className="px-3 py-1 text-sm font-medium rounded-full text-white"
          style={{ backgroundColor: news.category?.color || '#6366f1' }}
        >
          {news.category?.name}
        </Link>
        <span className="text-sm text-gray-500 dark:text-gray-400 flex items-center">
          <FaClock className="w-4 h-4 mr-1" />
          {format(new Date(news.createdAt), 'd MMMM yyyy, HH:mm', { locale: tr })}
        </span>
        <span className="text-sm text-gray-500 dark:text-gray-400 flex items-center">
          <FaEye className="w-4 h-4 mr-1" />
          {news.views} görüntülenme
        </span>
      </div>

      {/* Title */}
      <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
        {news.title}
      </h1>

      {/* Author */}
      <div className="flex items-center justify-between py-6 border-y border-light-border dark:border-dark-border mb-8">
        <div className="flex items-center space-x-3">
          <img
            src={news.author?.avatar || `https://ui-avatars.com/api/?name=${news.author?.username}`}
            alt={news.author?.username}
            className="w-12 h-12 rounded-full"
          />
          <div>
            <Link 
              to={`/yazar/${news.author?._id}`}
              className="font-semibold text-gray-900 dark:text-white hover:text-accent-600 dark:hover:text-accent-400"
            >
              {news.author?.username}
            </Link>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {news.author?.role === 'admin' ? 'Admin' : news.author?.role === 'marshal' ? 'Mareşal' : 'Yazar'}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-2">
          <button
            onClick={handleLike}
            className={`flex items-center space-x-1 px-4 py-2 rounded-lg transition-colors ${
              isLiked
                ? 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            {isLiked ? <FaHeart className="w-5 h-5" /> : <FaRegHeart className="w-5 h-5" />}
            <span>{news.likes?.length || 0}</span>
          </button>

          <button
            onClick={handleSave}
            className={`flex items-center space-x-1 px-4 py-2 rounded-lg transition-colors ${
              isSaved
                ? 'bg-accent-50 dark:bg-accent-900/20 text-accent-600 dark:text-accent-400'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            {isSaved ? <FaBookmark className="w-5 h-5" /> : <FaRegBookmark className="w-5 h-5" />}
            <span>Kaydet</span>
          </button>

          <div className="relative group">
            <button className="flex items-center space-x-1 px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
              <FaShare className="w-5 h-5" />
              <span>Paylaş</span>
            </button>
            <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-dark-card rounded-lg shadow-xl border border-light-border dark:border-dark-border py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
              <button 
                onClick={() => window.open(`https://facebook.com/sharer/sharer.php?u=${window.location.href}`, '_blank')}
                className="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <FaFacebook className="w-4 h-4 mr-3 text-blue-600" />
                Facebook
              </button>
              <button 
                onClick={() => window.open(`https://twitter.com/intent/tweet?url=${window.location.href}&text=${news.title}`, '_blank')}
                className="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <FaTwitter className="w-4 h-4 mr-3 text-blue-400" />
                Twitter
              </button>
              <button 
                onClick={() => window.open(`https://wa.me/?text=${news.title} ${window.location.href}`, '_blank')}
                className="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <FaWhatsapp className="w-4 h-4 mr-3 text-green-500" />
                WhatsApp
              </button>
              <button 
                onClick={() => window.open(`https://t.me/share/url?url=${window.location.href}&text=${news.title}`, '_blank')}
                className="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <FaTelegram className="w-4 h-4 mr-3 text-blue-500" />
                Telegram
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Cover Image */}
      <div className="mb-8">
        <img
          src={news.coverImage || 'https://via.placeholder.com/1200x600'}
          alt={news.title}
          className="w-full h-96 lg:h-[500px] object-cover rounded-2xl"
        />
      </div>

      {/* Description */}
      <p className="text-xl text-gray-600 dark:text-gray-400 mb-8 leading-relaxed font-medium">
        {news.description}
      </p>

      {/* Content */}
      <div 
        className="prose dark:prose-invert max-w-none mb-12 text-gray-700 dark:text-gray-300"
        dangerouslySetInnerHTML={{ __html: news.content }}
      />

      {/* Images Gallery */}
      {news.images?.length > 0 && (
        <div className="mb-12">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Galeri</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {news.images.map((image, index) => (
              <div key={index} className="aspect-square rounded-xl overflow-hidden">
                <img
                  src={image}
                  alt={`${news.title} - ${index + 1}`}
                  className="w-full h-full object-cover hover:scale-105 transition-transform cursor-pointer"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Videos */}
      {news.videos?.length > 0 && (
        <div className="mb-12">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Videolar</h3>
          <div className="space-y-6">
            {news.videos.map((video, index) => (
              <div key={index} className="aspect-video rounded-xl overflow-hidden bg-black">
                {video.type === 'url' ? (
                  <ReactPlayer
                    url={video.url}
                    width="100%"
                    height="100%"
                    controls
                  />
                ) : (
                  <video
                    src={video.url}
                    controls
                    className="w-full h-full"
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tags */}
      {news.tags?.length > 0 && (
        <div className="mb-12">
          <div className="flex flex-wrap gap-2">
            {news.tags.map((tag, index) => (
              <span
                key={index}
                className="px-3 py-1 text-sm bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-full"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Comments Section */}
      <div className="border-t border-light-border dark:border-dark-border pt-8">
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
          <FaComment className="mr-2" />
          Yorumlar ({comments.length})
        </h3>

        {/* Comment Form */}
        {isAuthenticated ? (
          <form onSubmit={handleComment} className="mb-8">
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Yorumunuzu yazın..."
              rows={4}
              className="w-full px-4 py-3 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-accent-500 resize-none"
            />
            <div className="flex justify-end mt-3">
              <button
                type="submit"
                disabled={!commentText.trim()}
                className="px-6 py-2 bg-accent-600 hover:bg-accent-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Yorum Yap
              </button>
            </div>
          </form>
        ) : (
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 mb-8 text-center">
            <p className="text-gray-600 dark:text-gray-400">
              Yorum yapmak için{' '}
              <Link to="/giris" className="text-accent-600 dark:text-accent-400 hover:underline">
                giriş yapın
              </Link>
            </p>
          </div>
        )}

        {/* Comments List */}
        <div className="space-y-6">
          {comments.map((comment) => (
            <div key={comment._id} className="flex space-x-3">
              <img
                src={comment.author?.avatar || `https://ui-avatars.com/api/?name=${comment.author?.username}`}
                alt={comment.author?.username}
                className="w-10 h-10 rounded-full flex-shrink-0"
              />
              <div className="flex-1">
                <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <Link 
                        to={`/yazar/${comment.author?._id}`}
                        className="font-semibold text-gray-900 dark:text-white hover:text-accent-600 dark:hover:text-accent-400"
                      >
                        {comment.author?.username}
                      </Link>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {format(new Date(comment.createdAt), 'd MMM yyyy, HH:mm', { locale: tr })}
                      </span>
                      {comment.isEdited && (
                        <span className="text-xs text-gray-400">(düzenlendi)</span>
                      )}
                    </div>
                    {(user?._id === comment.author?._id || user?.role === 'admin') && (
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => {
                            setEditingComment(comment._id);
                            setEditText(comment.content);
                          }}
                          className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                        >
                          <FaEdit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteComment(comment._id)}
                          className="text-gray-400 hover:text-red-500"
                        >
                          <FaTrash className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  {editingComment === comment._id ? (
                    <form onSubmit={(e) => handleEditComment(e, comment._id)}>
                      <textarea
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        rows={3}
                        className="w-full px-3 py-2 rounded bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-accent-500 resize-none mb-2"
                      />
                      <div className="flex justify-end space-x-2">
                        <button
                          type="button"
                          onClick={() => setEditingComment(null)}
                          className="px-3 py-1 text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 rounded"
                        >
                          İptal
                        </button>
                        <button
                          type="submit"
                          className="px-3 py-1 text-sm text-white bg-accent-600 hover:bg-accent-700 rounded"
                        >
                          <FaCheck className="w-4 h-4" />
                        </button>
                      </div>
                    </form>
                  ) : (
                    <p className="text-gray-700 dark:text-gray-300">{comment.content}</p>
                  )}

                  <div className="flex items-center space-x-4 mt-3">
                    <button
                      onClick={() => handleLikeComment(comment._id)}
                      className={`flex items-center space-x-1 text-sm ${
                        comment.likes?.includes(user?._id)
                          ? 'text-red-500'
                          : 'text-gray-500 dark:text-gray-400 hover:text-red-500'
                      }`}
                    >
                      <FaHeart className="w-4 h-4" />
                      <span>{comment.likes?.length || 0}</span>
                    </button>
                    {isAuthenticated && (
                      <button
                        onClick={() => setReplyTo(replyTo === comment._id ? null : comment._id)}
                        className="flex items-center space-x-1 text-sm text-gray-500 dark:text-gray-400 hover:text-accent-600 dark:hover:text-accent-400"
                      >
                        <FaReply className="w-4 h-4" />
                        <span>Yanıtla</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Reply Form */}
                {replyTo === comment._id && (
                  <form onSubmit={(e) => handleReply(e, comment._id)} className="mt-3 ml-4">
                    <textarea
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Yanıtınızı yazın..."
                      rows={3}
                      className="w-full px-4 py-3 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-accent-500 resize-none"
                    />
                    <div className="flex justify-end mt-2 space-x-2">
                      <button
                        type="button"
                        onClick={() => setReplyTo(null)}
                        className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
                      >
                        İptal
                      </button>
                      <button
                        type="submit"
                        disabled={!replyText.trim()}
                        className="px-4 py-2 text-sm text-white bg-accent-600 hover:bg-accent-700 rounded-lg disabled:opacity-50"
                      >
                        Yanıtla
                      </button>
                    </div>
                  </form>
                )}

                {/* Replies */}
                {comment.replies?.length > 0 && (
                  <div className="mt-4 ml-4 space-y-3">
                    {comment.replies.map((reply) => (
                      <div key={reply._id} className="flex space-x-3">
                        <img
                          src={reply.author?.avatar || `https://ui-avatars.com/api/?name=${reply.author?.username}`}
                          alt={reply.author?.username}
                          className="w-8 h-8 rounded-full"
                        />
                        <div className="flex-1 bg-gray-100 dark:bg-gray-700/50 rounded-lg p-3">
                          <div className="flex items-center space-x-2 mb-1">
                            <span className="font-semibold text-gray-900 dark:text-white text-sm">
                              {reply.author?.username}
                            </span>
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                              {format(new Date(reply.createdAt), 'd MMM', { locale: tr })}
                            </span>
                          </div>
                          <p className="text-sm text-gray-700 dark:text-gray-300">{reply.content}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {comments.length === 0 && (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            Henüz yorum yapılmamış. İlk yorumu siz yapın!
          </div>
        )}
      </div>

      {/* Related News */}
      {relatedNews.length > 0 && (
        <div className="border-t border-light-border dark:border-dark-border pt-8 mt-8">
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
            İlgili Haberler
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedNews.map((item) => (
              <Link
                key={item._id}
                to={`/haber/${item.slug}`}
                className="group"
              >
                <div className="aspect-video rounded-xl overflow-hidden mb-3">
                  <img
                    src={item.coverImage || 'https://via.placeholder.com/400x225'}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                </div>
                <span 
                  className="text-xs font-medium px-2 py-1 rounded-full"
                  style={{ backgroundColor: item.category?.color + '20', color: item.category?.color }}
                >
                  {item.category?.name}
                </span>
                <h4 className="font-semibold text-gray-900 dark:text-white mt-2 line-clamp-2 group-hover:text-accent-600 dark:group-hover:text-accent-400 transition-colors">
                  {item.title}
                </h4>
              </Link>
            ))}
          </div>
        </div>
      )}
    </article>
  );
};

export default NewsDetailPage;
