import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, Search, User, LogOut, Calendar, Clock, Eye, Heart, MessageCircle, ImageIcon, Camera } from 'lucide-react';
import worldMapPinLogo from './assets/worldmappin_claim_logo.png';

const Profile = () => {
  const [userPosts, setUserPosts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [imagesLoaded, setImagesLoaded] = useState({});
  const [imageErrors, setImageErrors] = useState({});
  const username = localStorage.getItem('username') || 'User';
  const navigate = useNavigate();

  // Enhanced image regex to catch more formats
  const imageRegex = /!\[.*?\]\((https?:\/\/.*?\.(?:png|jpg|jpeg|gif|webp|svg))\)|<img[^>]*src=["'](https?:\/\/.*?\.(?:png|jpg|jpeg|gif|webp|svg))["'][^>]*>|\((https?:\/\/.*?\.(?:png|jpg|jpeg|gif|webp|svg))\)/i;

  useEffect(() => {
    fetchUserPosts();
  }, []);

  const fetchUserPosts = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('https://api.hive.blog', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          jsonrpc: '2.0',
          method: 'condenser_api.get_discussions_by_blog',
          params: [{
            tag: username,
            limit: 10,
          }],
          id: 1,
        }),
      });
      const data = await response.json();
      if (data.result) {
        setUserPosts(data.result);
      }
    } catch (error) {
      console.error('Error fetching user posts:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePostClick = (post) => {
    navigate(`/post/${post.title}`, { state: { post } });
  };

  const handleLogout = () => {
    localStorage.removeItem('username');
    localStorage.removeItem('publicKey');
    navigate('/');
  };

  const extractFirstImage = (body) => {
    const match = imageRegex.exec(body);
    return match ? (match[1] || match[2] || match[3]) : null;
  };

  const generateAvatar = (username) => {
    const colors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
      '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9'
    ];
    const colorIndex = username.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % colors.length;
    return {
      color: colors[colorIndex],
      letter: username.charAt(0).toUpperCase()
    };
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const calculateReadingTime = (text) => {
    const wordsPerMinute = 200;
    const words = text.split(' ').length;
    return Math.ceil(words / wordsPerMinute);
  };

  const handleImageLoad = (postIndex) => {
    setImagesLoaded(prev => ({ ...prev, [postIndex]: true }));
  };

  const handleImageError = (postIndex) => {
    setImageErrors(prev => ({ ...prev, [postIndex]: true }));
  };

  const filteredPosts = userPosts.filter(post => 
    post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    post.body.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const avatar = generateAvatar(username);

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-25 to-rose-50 font-inter relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-orange-100/40 via-transparent to-transparent"></div>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-amber-100/30 via-transparent to-transparent"></div>

      {/* Enhanced Navigation Bar */}
      <nav className="bg-white/80 backdrop-blur-xl shadow-lg sticky top-0 z-40 border-b border-gradient-to-r from-orange-200/50 via-amber-200/50 to-rose-200/50 relative mt-1">
        <div className="absolute inset-0 bg-gradient-to-r from-orange-50/30 via-amber-50/20 to-rose-50/30"></div>
        <div className="w-full px-6 py-4">
          <div className="flex justify-between items-center relative z-10">
            {/* Enhanced Logo */}
            <div className="flex items-center space-x-3 cursor-pointer group" onClick={() => navigate('/')}>
              <div className="bg-white/80 backdrop-blur-sm p-3 rounded-2xl group-hover:scale-110 group-hover:rotate-3 transition-all duration-500 shadow-lg group-hover:shadow-xl border border-white/40">
                <img 
                  src={worldMapPinLogo} 
                  alt="WorldMapPin Logo" 
                  className="h-8 w-auto drop-shadow-sm"
                />
              </div>
              <div className="flex flex-col">
                <span className="text-xs text-orange-500/70 font-medium tracking-wide">Explore • Discover • Share</span>
              </div>
            </div>

            {/* Navigation Items */}
            <div className="flex items-center gap-4">
              <button 
                onClick={() => navigate('/home')}
                className="flex items-center gap-2 px-6 py-3 rounded-full font-semibold text-white bg-gradient-to-r from-orange-500 to-amber-500 shadow-lg hover:shadow-xl hover:from-orange-600 hover:to-amber-600 transition-all duration-300 transform hover:scale-105"
              >
                <Home size={18} />
                <span className="hidden sm:inline">Home</span>
              </button>
              
              <button 
                onClick={handleLogout}
                className="flex items-center gap-2 px-6 py-3 rounded-full font-semibold text-white bg-gradient-to-r from-red-500 to-rose-500 shadow-lg hover:shadow-xl hover:from-red-600 hover:to-rose-600 transition-all duration-300 transform hover:scale-105"
              >
                <LogOut size={18} />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Enhanced Hero Section */}
      <section className="relative py-16 px-6 text-center bg-gradient-to-br from-orange-500 via-amber-500 to-rose-500 text-white overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white/10 via-transparent to-black/20"></div>
        <div className="relative z-10 max-w-4xl mx-auto">
          <div className="flex flex-col items-center mb-8">
            <div 
              className="w-24 h-24 rounded-full flex items-center justify-center text-white font-bold text-3xl shadow-2xl ring-4 ring-white/30 mb-4"
              style={{ backgroundColor: avatar.color }}
            >
              {avatar.letter}
            </div>
            <h1 className="text-4xl md:text-6xl font-black mb-4 leading-tight">
              {username}'s Travel Journal
            </h1>
            <p className="text-xl md:text-2xl opacity-90 mb-8 font-medium">
              Explore the stories and adventures you've shared with the world
            </p>
          </div>

          {/* Enhanced Search */}
          <div className="max-w-md mx-auto">
            <div className="relative bg-white/20 backdrop-blur-sm rounded-full p-2 border border-white/30">
              <div className="flex items-center">
                <input 
                  type="text" 
                  placeholder="Search your posts..." 
                  className="flex-1 px-6 py-3 bg-transparent text-white placeholder-white/70 border-none outline-none font-medium"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <button className="bg-white/20 hover:bg-white/30 p-3 rounded-full transition-all duration-300 transform hover:scale-110">
                  <Search size={20} className="text-white" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Posts Section */}
      <section className="py-16 px-6 relative z-10">
        <div className="max-w-7xl mx-auto">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(6)].map((_, index) => (
                <div key={index} className="bg-white/80 backdrop-blur-sm rounded-3xl overflow-hidden shadow-lg border border-orange-200/50">
                  <div className="h-48 bg-gradient-to-br from-orange-100 to-amber-100 animate-pulse"></div>
                  <div className="p-6">
                    <div className="h-6 bg-gradient-to-r from-orange-200 to-amber-200 rounded-full mb-4 animate-pulse"></div>
                    <div className="space-y-2">
                      <div className="h-4 bg-gradient-to-r from-orange-100 to-amber-100 rounded-full animate-pulse"></div>
                      <div className="h-4 bg-gradient-to-r from-orange-100 to-amber-100 rounded-full w-3/4 animate-pulse"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="text-center py-16">
              <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl border border-orange-200/50 max-w-md mx-auto p-12">
                <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-orange-500 to-amber-500 rounded-full flex items-center justify-center">
                  <Search size={32} className="text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-4">No posts found</h3>
                <p className="text-gray-600">
                  {searchTerm ? 'Try a different search term' : 'Start sharing your travel stories!'}
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredPosts.map((post, index) => {
                const imageUrl = extractFirstImage(post.body);
                const isLoaded = imagesLoaded[index];
                const hasError = imageErrors[index];
                const readingTime = calculateReadingTime(post.body);
                
                return (
                  <div 
                    key={index} 
                    className="group bg-white/80 backdrop-blur-sm rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl border border-orange-200/50 transition-all duration-500 transform hover:-translate-y-2 cursor-pointer"
                    onClick={() => handlePostClick(post)}
                  >
                    {/* Image Section */}
                    <div className="relative h-48 overflow-hidden">
                      {imageUrl ? (
                        <>
                          {!isLoaded && !hasError && (
                            <div className="flex items-center justify-center h-full bg-gradient-to-br from-orange-100 to-amber-100 animate-pulse">
                              <div className="flex flex-col items-center gap-3">
                                <Camera size={24} className="text-orange-400 animate-bounce" />
                                <div className="text-sm text-orange-600 font-medium">Loading...</div>
                              </div>
                            </div>
                          )}
                          
                          {hasError && (
                            <div className="flex items-center justify-center h-full bg-gradient-to-br from-gray-100 to-gray-200">
                              <div className="flex flex-col items-center gap-3 text-gray-500">
                                <ImageIcon size={24} />
                                <div className="text-sm font-medium">No image</div>
                              </div>
                            </div>
                          )}
                          
                          <img 
                            src={imageUrl} 
                            alt="Post thumbnail" 
                            className={`w-full h-full object-cover transition-all duration-700 group-hover:scale-110 ${
                              isLoaded ? 'opacity-100' : 'opacity-0'
                            }`}
                            onLoad={() => handleImageLoad(index)}
                            onError={() => handleImageError(index)}
                            loading="lazy"
                          />
                        </>
                      ) : (
                        <div className="flex items-center justify-center h-full bg-gradient-to-br from-orange-100 to-amber-100">
                          <div className="flex flex-col items-center gap-3 text-orange-600">
                            <img 
                              src={worldMapPinLogo} 
                              alt="WorldMapPin Logo" 
                              className="h-8 w-auto opacity-60"
                            />
                            <div className="text-sm font-medium">Travel Story</div>
                          </div>
                        </div>
                      )}
                      
                      {/* Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    </div>

                    {/* Content Section */}
                    <div className="p-6">
                      <h3 className="text-xl font-bold text-gray-800 mb-3 line-clamp-2 group-hover:text-orange-600 transition-colors duration-300">
                        {post.title}
                      </h3>
                      
                      <p className="text-gray-600 mb-4 line-clamp-3 leading-relaxed">
                        {post.body.replace(/[#*\[\]()]/g, '').substring(0, 120)}...
                      </p>

                      <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-1">
                            <Calendar size={14} />
                            <span>{formatDate(post.created)}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock size={14} />
                            <span>{readingTime} min read</span>
                          </div>
                        </div>
                      </div>

                      {/* Stats */}
                      <div className="flex items-center justify-between pt-4 border-t border-orange-200/50">
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <div className="flex items-center gap-1">
                            <Heart size={14} />
                            <span>{post.net_votes || 0}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <MessageCircle size={14} />
                            <span>{post.children || 0}</span>
                          </div>
                        </div>
                        
                        <span className="text-orange-600 font-semibold text-sm group-hover:text-orange-700 transition-colors duration-300">
                          Read more →
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Profile;