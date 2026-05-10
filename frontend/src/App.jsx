import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { SocketProvider } from './context/SocketContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import NewsDetailPage from './pages/NewsDetailPage';
import ProfilePage from './pages/ProfilePage';
import AdminPanel from './pages/AdminPanel';
import AdminNewsPage from './pages/AdminNewsPage';
import NotificationsPage from './pages/NotificationsPage';
import MessagesPage from './pages/MessagesPage';

// Category Page Component
const CategoryPage = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-8">
        Kategoriler
      </h1>
      <div className="text-gray-500 dark:text-gray-400">
        Kategori sayfası yakında eklenecek...
      </div>
    </div>
  );
};

// News List Page Component
const NewsListPage = () => {
  return <HomePage />;
};

// About Page Component
const AboutPage = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
        Hakkımızda
      </h1>
      <div className="prose dark:prose-invert max-w-none text-gray-700 dark:text-gray-300">
        <p className="mb-4">
          KANSIZLAR, güncel haberleri ve gelişmeleri hızlı ve doğru şekilde 
          takipçilerine ulaştıran modern bir haber platformudur.
        </p>
        <p className="mb-4">
          Amacımız, okuyucularımıza tarafsız, objektif ve kaliteli haber 
          sunmaktır. Editörlerimiz ve yazarlarımız, her haberi titizlikle 
          kontrol ederek en doğru bilgiyi sizlere aktarmak için çalışmaktadır.
        </p>
        <p>
          KANSIZLAR ailesine katıldığınız için teşekkür ederiz.
        </p>
      </div>
    </div>
  );
};

// Contact Page Component
const ContactPage = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
        İletişim
      </h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Bize Ulaşın
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Sorularınız, önerileriniz veya işbirliği talepleriniz için 
            bizimle iletişime geçebilirsiniz.
          </p>
          <ul className="space-y-3 text-gray-600 dark:text-gray-400">
            <li>E-posta: info@kansizlar.com</li>
            <li>Telefon: +90 212 000 00 00</li>
            <li>Adres: İstanbul, Türkiye</li>
          </ul>
        </div>
        <div>
          <form className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Adınız
              </label>
              <input
                type="text"
                className="w-full px-4 py-2 rounded-lg bg-white dark:bg-dark-card border border-light-border dark:border-dark-border text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-accent-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                E-posta
              </label>
              <input
                type="email"
                className="w-full px-4 py-2 rounded-lg bg-white dark:bg-dark-card border border-light-border dark:border-dark-border text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-accent-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Mesajınız
              </label>
              <textarea
                rows={4}
                className="w-full px-4 py-2 rounded-lg bg-white dark:bg-dark-card border border-light-border dark:border-dark-border text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-accent-500"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2 bg-accent-600 hover:bg-accent-700 text-white rounded-lg font-medium"
            >
              Gönder
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <SocketProvider>
          <Routes>
            <Route path="/" element={<Layout />}>
              {/* Public Routes */}
              <Route index element={<HomePage />} />
              <Route path="haberler" element={<NewsListPage />} />
              <Route path="haber/:slug" element={<NewsDetailPage />} />
              <Route path="kategoriler" element={<CategoryPage />} />
              <Route path="hakkimizda" element={<AboutPage />} />
              <Route path="iletisim" element={<ContactPage />} />
              
              {/* Auth Routes */}
              <Route path="giris" element={<LoginPage />} />
              <Route path="kayit" element={<RegisterPage />} />
              
              {/* Protected Routes */}
              <Route
                path="profil"
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="yazar/:id"
                element={<ProfilePage />}
              />
              <Route
                path="bildirimler"
                element={
                  <ProtectedRoute>
                    <NotificationsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="mesajlar"
                element={
                  <ProtectedRoute>
                    <MessagesPage />
                  </ProtectedRoute>
                }
              />
              
              {/* Marshal/Admin Routes */}
              <Route
                path="haber-yonetimi"
                element={
                  <ProtectedRoute requireMarshal>
                    <Navigate to="/admin" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="haber-yonetimi/yeni"
                element={
                  <ProtectedRoute requireMarshal>
                    <AdminNewsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="haber-yonetimi/duzenle/:id"
                element={
                  <ProtectedRoute requireMarshal>
                    <AdminNewsPage />
                  </ProtectedRoute>
                }
              />
              
              {/* Admin Routes */}
              <Route
                path="admin"
                element={
                  <ProtectedRoute requireAdmin>
                    <AdminPanel />
                  </ProtectedRoute>
                }
              />
              
              {/* Catch All */}
              <Route
                path="*"
                element={
                  <div className="min-h-screen flex items-center justify-center">
                    <div className="text-center">
                      <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
                        404
                      </h1>
                      <p className="text-gray-600 dark:text-gray-400">
                        Sayfa bulunamadı
                      </p>
                    </div>
                  </div>
                }
              />
            </Route>
          </Routes>
        </SocketProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
