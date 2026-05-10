import { useState, useEffect } from 'react';
import { useParams, useNavigate, Navigate, Link } from 'react-router-dom';
import { 
  FaSave, 
  FaArrowLeft, 
  FaImage, 
  FaVideo, 
  FaPlus,
  FaTrash,
  FaEye
} from 'react-icons/fa';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

const AdminNewsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, isMarshal } = useAuth();
  const isEditMode = !!id;

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    content: '',
    category: '',
    tags: [],
    isFeatured: false,
    status: 'published'
  });

  const [categories, setCategories] = useState([]);
  const [coverImage, setCoverImage] = useState(null);
  const [coverImagePreview, setCoverImagePreview] = useState('');
  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [videos, setVideos] = useState([]);
  const [videoUrl, setVideoUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(isEditMode);

  useEffect(() => {
    fetchCategories();
    if (isEditMode) {
      fetchNews();
    }
  }, [id]);

  const fetchCategories = async () => {
    try {
      const res = await axios.get('/api/categories');
      setCategories(res.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchNews = async () => {
    try {
      setFetchLoading(true);
      const res = await axios.get(`/api/news/${id}`);
      const news = res.data;
      
      setFormData({
        title: news.title,
        description: news.description,
        content: news.content,
        category: news.category?._id || news.category,
        tags: news.tags || [],
        isFeatured: news.isFeatured,
        status: news.status
      });

      if (news.coverImage) {
        setCoverImagePreview(news.coverImage);
      }

      if (news.images) {
        setImagePreviews(news.images);
      }

      if (news.videos) {
        setVideos(news.videos.filter(v => v.type === 'url'));
      }
    } catch (error) {
      console.error('Error fetching news:', error);
      toast.error('Haber yüklenirken hata oluştu');
      navigate('/admin');
    } finally {
      setFetchLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleContentChange = (value) => {
    setFormData(prev => ({ ...prev, content: value }));
  };

  const handleCoverImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCoverImage(file);
      setCoverImagePreview(URL.createObjectURL(file));
    }
  };

  const handleImagesChange = (e) => {
    const files = Array.from(e.target.files);
    setImages(prev => [...prev, ...files]);
    
    const newPreviews = files.map(file => URL.createObjectURL(file));
    setImagePreviews(prev => [...prev, ...newPreviews]);
  };

  const removeImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const addVideoUrl = () => {
    if (videoUrl.trim()) {
      setVideos(prev => [...prev, { type: 'url', url: videoUrl.trim() }]);
      setVideoUrl('');
    }
  };

  const removeVideo = (index) => {
    setVideos(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      toast.error('Başlık gereklidir');
      return;
    }
    if (!formData.category) {
      toast.error('Kategori seçmelisiniz');
      return;
    }
    if (!formData.description.trim()) {
      toast.error('Açıklama gereklidir');
      return;
    }

    setLoading(true);

    try {
      const data = new FormData();
      data.append('title', formData.title);
      data.append('description', formData.description);
      data.append('content', formData.content);
      data.append('category', formData.category);
      data.append('tags', JSON.stringify(formData.tags));
      data.append('isFeatured', formData.isFeatured);
      data.append('status', formData.status);
      
      if (coverImage) {
        data.append('coverImage', coverImage);
      }

      images.forEach((image, index) => {
        data.append('images', image);
      });

      const videoUrls = videos.map(v => v.url);
      data.append('videos', JSON.stringify(videoUrls));

      if (isEditMode) {
        await axios.put(`/api/news/${id}`, data, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('Haber güncellendi');
      } else {
        await axios.post('/api/news', data, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('Haber oluşturuldu');
      }

      navigate('/admin');
    } catch (error) {
      console.error('Error saving news:', error);
      toast.error(error.response?.data?.message || 'İşlem başarısız');
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated || !isMarshal) {
    return <Navigate to="/" replace />;
  }

  if (fetchLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent-600"></div>
      </div>
    );
  }

  const quillModules = {
    toolbar: [
      [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      [{ 'align': [] }],
      ['link', 'image'],
      ['clean']
    ],
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/admin')}
            className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
          >
            <FaArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {isEditMode ? 'Haber Düzenle' : 'Yeni Haber'}
          </h1>
        </div>
        
        <div className="flex items-center space-x-3">
          {isEditMode && (
            <Link
              to={`/haber/${formData.title ? formData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') : id}`}
              className="flex items-center space-x-2 px-4 py-2 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              <FaEye className="w-4 h-4" />
              <span className="hidden sm:inline">Görüntüle</span>
            </Link>
          )}
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="flex items-center space-x-2 px-6 py-2 bg-accent-600 hover:bg-accent-700 text-white rounded-lg disabled:opacity-50"
          >
            <FaSave className="w-4 h-4" />
            <span>{loading ? 'Kaydediliyor...' : 'Kaydet'}</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Başlık *
          </label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="Haber başlığını girin..."
            className="w-full px-4 py-3 rounded-lg bg-white dark:bg-dark-card border border-light-border dark:border-dark-border text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-accent-500"
          />
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Kategori *
          </label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            className="w-full px-4 py-3 rounded-lg bg-white dark:bg-dark-card border border-light-border dark:border-dark-border text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-accent-500"
          >
            <option value="">Kategori seçin...</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Açıklama *
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={3}
            placeholder="Haber açıklamasını girin..."
            className="w-full px-4 py-3 rounded-lg bg-white dark:bg-dark-card border border-light-border dark:border-dark-border text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-accent-500 resize-none"
          />
        </div>

        {/* Content Editor */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Haber İçeriği
          </label>
          <div className="bg-white dark:bg-dark-card rounded-lg border border-light-border dark:border-dark-border overflow-hidden">
            <textarea
              name="content"
              value={formData.content}
              onChange={handleChange}
              rows={15}
              placeholder="Haber içeriğini yazın... (HTML desteklidir)"
              className="w-full px-4 py-3 bg-white dark:bg-dark-card text-gray-900 dark:text-white focus:outline-none resize-none font-mono text-sm"
            />
          </div>
        </div>

        {/* Cover Image */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Kapak Fotoğrafı *
          </label>
          <div className="relative">
            <input
              type="file"
              accept="image/*"
              onChange={handleCoverImageChange}
              className="hidden"
              id="coverImage"
            />
            <label
              htmlFor="coverImage"
              className="flex items-center justify-center w-full h-64 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg cursor-pointer hover:border-accent-500 dark:hover:border-accent-500 transition-colors overflow-hidden"
            >
              {coverImagePreview ? (
                <img
                  src={coverImagePreview}
                  alt="Cover preview"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-center">
                  <FaImage className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    Kapak fotoğrafı yüklemek için tıklayın
                  </span>
                </div>
              )}
            </label>
            {coverImagePreview && (
              <button
                type="button"
                onClick={() => {
                  setCoverImage(null);
                  setCoverImagePreview('');
                }}
                className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full hover:bg-red-600"
              >
                <FaTrash className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Additional Images */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Ek Fotoğraflar
          </label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {imagePreviews.map((preview, index) => (
              <div key={index} className="relative aspect-square rounded-lg overflow-hidden">
                <img
                  src={preview}
                  alt={`Preview ${index + 1}`}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                >
                  <FaTrash className="w-3 h-3" />
                </button>
              </div>
            ))}
            <label className="flex items-center justify-center aspect-square border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg cursor-pointer hover:border-accent-500 dark:hover:border-accent-500 transition-colors">
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImagesChange}
                className="hidden"
              />
              <FaPlus className="w-8 h-8 text-gray-400" />
            </label>
          </div>
        </div>

        {/* Videos */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Videolar
          </label>
          <div className="flex space-x-2 mb-4">
            <input
              type="text"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="Video URL (YouTube, Vimeo vb.)"
              className="flex-1 px-4 py-2 rounded-lg bg-white dark:bg-dark-card border border-light-border dark:border-dark-border text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-accent-500"
            />
            <button
              type="button"
              onClick={addVideoUrl}
              className="px-4 py-2 bg-accent-600 hover:bg-accent-700 text-white rounded-lg"
            >
              <FaPlus className="w-4 h-4" />
            </button>
          </div>
          
          {videos.length > 0 && (
            <div className="space-y-2">
              {videos.map((video, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    <FaVideo className="w-5 h-5 text-gray-400" />
                    <span className="text-sm text-gray-700 dark:text-gray-300 truncate max-w-md">
                      {video.url}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeVideo(index)}
                    className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
                  >
                    <FaTrash className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Tags */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Etiketler
          </label>
          <input
            type="text"
            value={formData.tags.join(', ')}
            onChange={(e) => {
              const tags = e.target.value.split(',').map(t => t.trim()).filter(t => t);
              setFormData(prev => ({ ...prev, tags }));
            }}
            placeholder="Etiketleri virgülle ayırarak yazın..."
            className="w-full px-4 py-3 rounded-lg bg-white dark:bg-dark-card border border-light-border dark:border-dark-border text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-accent-500"
          />
        </div>

        {/* Settings */}
        <div className="flex items-center space-x-6">
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              name="isFeatured"
              checked={formData.isFeatured}
              onChange={handleChange}
              className="w-4 h-4 rounded border-gray-300 text-accent-600 focus:ring-accent-500"
            />
            <span className="text-sm text-gray-700 dark:text-gray-300">
              Öne çıkan haber olarak işaretle
            </span>
          </label>

          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="px-4 py-2 rounded-lg bg-white dark:bg-dark-card border border-light-border dark:border-dark-border text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-accent-500"
          >
            <option value="published">Yayınla</option>
            <option value="draft">Taslak olarak kaydet</option>
          </select>
        </div>
      </form>
    </div>
  );
};

export default AdminNewsPage;
