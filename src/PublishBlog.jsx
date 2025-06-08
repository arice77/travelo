import React, { useState, useEffect } from 'react';
import { publishBlogPostOnHive } from './Publish';
import { marked } from 'marked';
import { Image, Upload, Check, AlertTriangle, X, Edit, Eye, FileText, Tag, Save, Send, Camera, AlignLeft, Home, ArrowLeft, User, Menu } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import worldMapPinLogo from './assets/worldmappin_claim_logo.png';

const BlogPostPage = () => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState('');
  const [tagArray, setTagArray] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [charCount, setCharCount] = useState(0);
  const [isPreview, setIsPreview] = useState(false);
  const [featuredImage, setFeaturedImage] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [saveAsDraft, setSaveAsDraft] = useState(false);
  const [category, setCategory] = useState('travel');
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const navigate = useNavigate();
  
  const MAX_CONTENT_LENGTH = 64000; // Hive's limit
  const MAX_EXCERPT_LENGTH = 160; // Common SEO recommendation

  const categories = [
    'travel', 'photography', 'food', 'lifestyle', 
    'technology', 'crypto', 'finance', 'health', 
    'education', 'art', 'music', 'gaming', 'sports'
  ];
  
  useEffect(() => {
    // Parse tags whenever the tags input changes
    const parsed = tags.split(',')
      .map(tag => tag.trim().toLowerCase())
      .filter(tag => tag !== '');
    setTagArray(parsed);
    
    // Update character count
    setCharCount(content.length);
  }, [tags, content]);

  // Generate avatar for user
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

  // Mobile Menu Component
  const MobileMenu = () => (
    <div className={`fixed inset-0 z-50 transition-all duration-300 ${showMobileMenu ? 'visible opacity-100' : 'invisible opacity-0'}`}>
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={() => setShowMobileMenu(false)}
      />
      <div className={`absolute right-0 top-0 h-full w-72 bg-white/95 backdrop-blur-xl shadow-2xl transform transition-transform duration-300 ${showMobileMenu ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="p-6">
          <div className="flex justify-end mb-8">
            <button 
              onClick={() => setShowMobileMenu(false)}
              className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors duration-200"
            >
              <X size={20} className="text-gray-600" />
            </button>
          </div>
          <nav className="space-y-4">
            <button 
              onClick={() => {
                navigate('/home');
                setShowMobileMenu(false);
              }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-gray-50 hover:bg-orange-50 text-gray-700 hover:text-orange-600 transition-all duration-300 font-medium"
            >
              <img 
                src={worldMapPinLogo} 
                alt="WorldMapPin Logo" 
                className="h-5 w-auto"
              />
              <span>Home</span>
            </button>
            <button 
              onClick={() => {
                navigate('/profile');
                setShowMobileMenu(false);
              }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-gray-50 hover:bg-orange-50 text-gray-700 hover:text-orange-600 transition-all duration-300 font-medium"
            >
              <User size={20} />
              <span>Profile</span>
            </button>
          </nav>
        </div>
      </div>
    </div>
  );

  // For handling image uploads
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    
    if (!file) return;
    
    if (file.size > 5 * 1024 * 1024) { // 5MB limit
      setMessage('Error: Image size should be less than 5MB');
      return;
    }
    
    const reader = new FileReader();
    reader.onload = () => {
      setFeaturedImage(reader.result);
    };
    reader.readAsDataURL(file);
  };
  
  const handleExternalImage = () => {
    if (!imageUrl) {
      setMessage('Error: Please enter an image URL');
      return;
    }
    
    if (!imageUrl.match(/\.(jpeg|jpg|gif|png)$/i)) {
      setMessage('Error: URL does not point to a valid image format');
      return;
    }
    
    setFeaturedImage(imageUrl);
    setImageUrl('');
    setMessage('');
  };
  
  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    setMessage('');
    
    if (content.length > MAX_CONTENT_LENGTH) {
      setMessage('Error: Content exceeds maximum length');
      setLoading(false);
      return;
    }
    
    const blogDetails = {
      title,
      content,
      tags: tagArray,
      featuredImage,
      excerpt: excerpt || title,
      category,
      isDraft: saveAsDraft
    };
    
    try {
      // If it's a draft, we would save differently
      if (saveAsDraft) {
        // Mock function - in a real app, this would save to local storage or a database
        localStorage.setItem('hiveBlogDraft', JSON.stringify(blogDetails));
        setMessage('Draft saved successfully!');
      } else {
        await publishBlogPostOnHive(blogDetails);
        setMessage('Blog post successfully published on the blockchain!');
        setTitle('');
        setContent('');
        setTags('');
        setFeaturedImage('');
        setExcerpt('');
        setSaveAsDraft(false);
        setIsPreview(false);
      }
    } catch (error) {
      setMessage('Error: ' + error.message);
    } finally {
      setLoading(false);
      // Scroll to the message to make it visible
      window.scrollTo({
        top: document.body.scrollHeight,
        behavior: 'smooth'
      });
    }
  };
  
  const togglePreview = () => {
    setIsPreview(!isPreview);
    // Scroll to top when switching views
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  // Create HTML from markdown for preview
  const createMarkup = () => {
    return {__html: marked(content || '*No content yet. Switch to Edit Mode to add content.*')};
  };
  
  const getCharCountClass = (count, max) => {
    const percentage = (count / max) * 100;
    if (percentage > 90) return 'text-red-600 font-semibold';
    if (percentage > 75) return 'text-orange-600 font-semibold';
    return 'text-gray-500';
  };

  const loadDraft = () => {
    const savedDraft = localStorage.getItem('hiveBlogDraft');
    if (savedDraft) {
      const draft = JSON.parse(savedDraft);
      setTitle(draft.title || '');
      setContent(draft.content || '');
      setTags(draft.tags ? draft.tags.join(', ') : '');
      setFeaturedImage(draft.featuredImage || '');
      setExcerpt(draft.excerpt || '');
      setCategory(draft.category || 'travel');
      setMessage('Draft loaded successfully!');
      setIsPreview(false); // Switch to edit mode
    } else {
      setMessage('Error: No saved drafts found.');
    }
  };

  const username = localStorage.getItem('username') || 'User';
  const avatar = generateAvatar(username);

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-25 to-rose-50 font-inter relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-orange-100/40 via-transparent to-transparent"></div>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-amber-100/30 via-transparent to-transparent"></div>

      {/* Enhanced Mobile-Optimized Navigation Bar */}
      <nav className="bg-white/80 backdrop-blur-xl shadow-lg sticky top-0 z-40 border-b border-gradient-to-r from-orange-200/50 via-amber-200/50 to-rose-200/50 relative mt-1">
        <div className="absolute inset-0 bg-gradient-to-r from-orange-50/30 via-amber-50/20 to-rose-50/30"></div>
        <div className="w-full px-4 sm:px-6 py-3 sm:py-4">
          <div className="flex justify-between items-center relative z-10">
            {/* Enhanced Logo */}
            <div className="flex items-center space-x-2 sm:space-x-3 cursor-pointer group" onClick={() => navigate('/')}>
              <div className="bg-white/80 backdrop-blur-sm p-2 sm:p-3 rounded-xl sm:rounded-2xl group-hover:scale-110 group-hover:rotate-3 transition-all duration-500 shadow-lg group-hover:shadow-xl border border-white/40">
                <img 
                  src={worldMapPinLogo} 
                  alt="WorldMapPin Logo" 
                  className="h-6 sm:h-8 md:h-10 w-auto drop-shadow-sm"
                />
              </div>
              <div className="flex flex-col">
                <span className="text-xs text-orange-500/70 font-medium tracking-wide hidden sm:block">Explore • Discover • Share</span>
              </div>
            </div>

            {/* Desktop Navigation Items */}
            <div className="hidden md:flex items-center gap-4">
              <button 
                onClick={() => navigate('/home')}
                className="flex items-center gap-2 px-4 lg:px-6 py-2.5 lg:py-3 rounded-full font-semibold text-white bg-gradient-to-r from-orange-500 to-amber-500 shadow-lg hover:shadow-xl hover:from-orange-600 hover:to-amber-600 transition-all duration-300 transform hover:scale-105 text-sm lg:text-base"
              >
                <Home size={16} className="lg:w-5 lg:h-5" />
                <span>Home</span>
              </button>
              
              <button 
                onClick={() => navigate('/profile')}
                className="flex items-center gap-2 px-3 lg:px-4 py-2 rounded-full font-semibold text-gray-700 hover:text-orange-600 transition-all duration-300 hover:bg-orange-100/50 bg-transparent border-none text-sm lg:text-base"
              >
                <div 
                  className="w-6 h-6 lg:w-8 lg:h-8 rounded-full flex items-center justify-center text-white font-bold text-xs lg:text-sm shadow-sm"
                  style={{ backgroundColor: avatar.color }}
                >
                  {avatar.letter}
                </div>
                <span>{username}</span>
              </button>
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <button 
                onClick={() => setShowMobileMenu(true)}
                className="p-2.5 rounded-2xl text-gray-600 hover:text-orange-600 hover:bg-gradient-to-r hover:from-orange-50 hover:to-amber-50 transition-all duration-300 border border-transparent hover:border-orange-200"
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <MobileMenu />
      
      {/* Enhanced Mobile-Optimized Hero Section */}
      <section className="relative py-8 sm:py-12 md:py-16 px-4 sm:px-6 text-center bg-gradient-to-br from-orange-500 via-amber-500 to-rose-500 text-white overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white/10 via-transparent to-black/20"></div>
        <div className="relative z-10 max-w-4xl mx-auto">
          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-black mb-3 sm:mb-4 leading-tight">
            Share Your Travel Experience
          </h1>
          <p className="text-base sm:text-lg md:text-xl lg:text-2xl opacity-90 mb-6 sm:mb-8 font-medium px-2">
            Create and publish your travel stories to inspire adventurers around the world
          </p>
          
          <div className="flex flex-wrap justify-center gap-4 sm:gap-6 md:gap-8 mt-6 sm:mt-8">
            <div className="flex flex-col items-center gap-2 sm:gap-3">
              <div className="bg-white/20 backdrop-blur-sm p-3 sm:p-4 rounded-full">
                <Camera size={20} className="sm:w-6 sm:h-6" />
              </div>
              <span className="font-medium text-sm sm:text-base">Showcase Photos</span>
            </div>
            <div className="flex flex-col items-center gap-2 sm:gap-3">
              <div className="bg-white/20 backdrop-blur-sm p-3 sm:p-4 rounded-full">
                <AlignLeft size={20} className="sm:w-6 sm:h-6" />
              </div>
              <span className="font-medium text-sm sm:text-base">Tell Your Story</span>
            </div>
            <div className="flex flex-col items-center gap-2 sm:gap-3">
              <div className="bg-white/20 backdrop-blur-sm p-3 sm:p-4 rounded-full">
                <img 
                  src={worldMapPinLogo} 
                  alt="WorldMapPin" 
                  className="h-5 sm:h-6 w-auto opacity-90"
                />
              </div>
              <span className="font-medium text-sm sm:text-base">Global Audience</span>
            </div>
          </div>
        </div>
      </section>
      
      {/* Main Content - Mobile Optimized */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 md:py-12 relative z-10">
        <div className="bg-white/80 backdrop-blur-lg shadow-2xl border border-orange-200/50 rounded-2xl sm:rounded-3xl overflow-hidden">
          {/* Action Toolbar - Mobile Optimized */}
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 sm:gap-0 px-4 sm:px-6 md:px-8 py-4 bg-gradient-to-r from-orange-50/50 via-amber-50/30 to-rose-50/50 border-b border-orange-200/50">
            <h2 className="text-lg sm:text-xl font-bold text-gray-800">Create Blog Post</h2>
            <div className="flex flex-wrap gap-2 sm:gap-3">
              <button 
                onClick={togglePreview} 
                className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full font-semibold transition-all duration-300 transform hover:scale-105 text-sm sm:text-base ${
                  isPreview 
                    ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-lg' 
                    : 'bg-white text-gray-700 border border-orange-200 hover:bg-orange-50'
                }`}
              >
                {isPreview ? <Edit size={16} className="sm:w-5 sm:h-5" /> : <Eye size={16} className="sm:w-5 sm:h-5" />}
                {isPreview ? 'Edit' : 'Preview'}
              </button>
              <button 
                onClick={loadDraft} 
                className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full font-semibold bg-white text-gray-700 border border-orange-200 hover:bg-orange-50 transition-all duration-300 transform hover:scale-105 text-sm sm:text-base"
              >
                <FileText size={16} className="sm:w-5 sm:h-5" />
                <span className="hidden sm:inline">Load </span>Draft
              </button>
            </div>
          </div>
          
          {/* Form or Preview based on state - Mobile Optimized */}
          {!isPreview ? (
            <form onSubmit={handleSubmit} className="p-4 sm:p-6 md:p-8">
              {/* Blog Details Section - Mobile Optimized */}
              <div className="mb-6 sm:mb-8">
                <h3 className="text-base sm:text-lg font-bold text-gray-800 mb-4 sm:mb-6 pb-2 sm:pb-3 border-b border-orange-200/50">Blog Details</h3>
                
                <div className="mb-4 sm:mb-6">
                  <label htmlFor="title" className="block text-sm font-semibold text-gray-700 mb-2">Title</label>
                  <input
                    type="text"
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    placeholder="Enter an engaging title for your blog post"
                    className="w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl border border-orange-200/50 bg-orange-50/30 text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all duration-300 text-sm sm:text-base"
                    maxLength={255}
                  />
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                  <div>
                    <label htmlFor="excerpt" className="block text-sm font-semibold text-gray-700 mb-2">
                      Excerpt <span className="text-gray-500 font-normal">(optional)</span>
                    </label>
                    <textarea
                      id="excerpt"
                      value={excerpt}
                      onChange={(e) => setExcerpt(e.target.value)}
                      placeholder="Add a short description for your post (good for SEO)"
                      className="w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl border border-orange-200/50 bg-orange-50/30 text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all duration-300 resize-none text-sm sm:text-base"
                      rows={3}
                      maxLength={MAX_EXCERPT_LENGTH}
                    />
                    <div className={`text-xs mt-1 text-right ${getCharCountClass(excerpt.length, MAX_EXCERPT_LENGTH)}`}>
                      {excerpt.length} / {MAX_EXCERPT_LENGTH} characters
                    </div>
                  </div>
                  
                  <div className="space-y-3 sm:space-y-4">
                    <div>
                      <label htmlFor="category" className="block text-sm font-semibold text-gray-700 mb-2">Category</label>
                      <select
                        id="category"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl border border-orange-200/50 bg-orange-50/30 text-gray-800 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all duration-300 text-sm sm:text-base"
                      >
                        {categories.map(cat => (
                          <option key={cat} value={cat}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</option>
                        ))}
                      </select>
                    </div>
                    
                    <div>
                      <label htmlFor="tags" className="block text-sm font-semibold text-gray-700 mb-2">Tags (comma separated)</label>
                      <div className="relative">
                        <Tag size={16} className="sm:w-5 sm:h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-orange-500" />
                        <input
                          type="text"
                          id="tags"
                          value={tags}
                          onChange={(e) => setTags(e.target.value)}
                          placeholder="travel, photography, adventure"
                          className="w-full pl-8 sm:pl-10 pr-3 sm:pr-4 py-2.5 sm:py-3 rounded-xl border border-orange-200/50 bg-orange-50/30 text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all duration-300 text-sm sm:text-base"
                        />
                      </div>
                      
                      {tagArray.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-3">
                          {tagArray.map((tag, index) => (
                            <span key={index} className="px-2 sm:px-3 py-1 bg-gradient-to-r from-orange-100 to-amber-100 text-orange-700 rounded-full text-xs sm:text-sm font-semibold border border-orange-200/50 shadow-sm">
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Featured Image Section - Mobile Optimized */}
              <div className="mb-6 sm:mb-8">
                <h3 className="text-base sm:text-lg font-bold text-gray-800 mb-4 sm:mb-6 pb-2 sm:pb-3 border-b border-orange-200/50">Featured Image</h3>
                
                <div className="space-y-3 sm:space-y-4">
                  {!featuredImage ? (
                    <div 
                      onClick={() => document.getElementById('file-upload').click()}
                      className="border-2 border-dashed border-orange-300 rounded-xl sm:rounded-2xl p-6 sm:p-8 text-center cursor-pointer hover:border-orange-400 hover:bg-orange-50/50 transition-all duration-300"
                    >
                      <input
                        id="file-upload"
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                      <Image size={24} className="sm:w-8 sm:h-8 mx-auto mb-3 sm:mb-4 text-orange-500" />
                      <p className="text-base sm:text-lg font-semibold text-gray-700 mb-2">Drag & drop an image here or click to browse</p>
                      <p className="text-xs sm:text-sm text-gray-500">Supports: JPG, PNG, GIF (Max 5MB)</p>
                    </div>
                  ) : (
                    <div className="relative rounded-xl sm:rounded-2xl overflow-hidden shadow-lg">
                      <img src={featuredImage} alt="Featured" className="w-full h-48 sm:h-56 md:h-64 object-cover" />
                      <button 
                        type="button" 
                        onClick={() => setFeaturedImage('')}
                        className="absolute top-3 sm:top-4 right-3 sm:right-4 bg-red-500/80 hover:bg-red-600 text-white p-2 rounded-full transition-all duration-300 transform hover:scale-110"
                      >
                        <X size={14} className="sm:w-4 sm:h-4" />
                      </button>
                    </div>
                  )}
                  
                  <div className="flex items-center gap-4">
                    <div className="flex-1 h-px bg-orange-200"></div>
                    <span className="text-xs sm:text-sm font-semibold text-gray-500">OR</span>
                    <div className="flex-1 h-px bg-orange-200"></div>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      placeholder="Enter image URL"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      className="flex-1 px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl border border-orange-200/50 bg-orange-50/30 text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all duration-300 text-sm sm:text-base"
                    />
                    <button 
                      type="button" 
                      onClick={handleExternalImage} 
                      className="px-4 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold rounded-xl hover:from-orange-600 hover:to-amber-600 transition-all duration-300 transform hover:scale-105 shadow-lg text-sm sm:text-base"
                    >
                      Use URL
                    </button>
                  </div>
                </div>
              </div>
              
              {/* Blog Content Section - Mobile Optimized */}
              <div className="mb-6 sm:mb-8">
                <h3 className="text-base sm:text-lg font-bold text-gray-800 mb-4 sm:mb-6 pb-2 sm:pb-3 border-b border-orange-200/50">Blog Content</h3>
                
                <div className="mb-4">
                  <label htmlFor="content" className="block text-sm font-semibold text-gray-700 mb-2">Content</label>
                  
                  {/* Editor Toolbar - Mobile Optimized */}
                  <div className="flex flex-wrap gap-1.5 sm:gap-2 p-2 sm:p-3 bg-orange-50/50 rounded-xl border border-orange-200/50 mb-3 sm:mb-4">
                    <button type="button" onClick={() => setContent(content + '# ')} className="px-2 sm:px-3 py-1 bg-white border border-orange-200 rounded-lg text-xs sm:text-sm font-semibold text-gray-700 hover:bg-orange-50 hover:text-orange-700 transition-colors">H1</button>
                    <button type="button" onClick={() => setContent(content + '## ')} className="px-2 sm:px-3 py-1 bg-white border border-orange-200 rounded-lg text-xs sm:text-sm font-semibold text-gray-700 hover:bg-orange-50 hover:text-orange-700 transition-colors">H2</button>
                    <button type="button" onClick={() => setContent(content + '### ')} className="px-2 sm:px-3 py-1 bg-white border border-orange-200 rounded-lg text-xs sm:text-sm font-semibold text-gray-700 hover:bg-orange-50 hover:text-orange-700 transition-colors">H3</button>
                    <button type="button" onClick={() => setContent(content + '**Bold**')} className="px-2 sm:px-3 py-1 bg-white border border-orange-200 rounded-lg text-xs sm:text-sm font-bold text-gray-700 hover:bg-orange-50 hover:text-orange-700 transition-colors">B</button>
                    <button type="button" onClick={() => setContent(content + '*Italic*')} className="px-2 sm:px-3 py-1 bg-white border border-orange-200 rounded-lg text-xs sm:text-sm italic text-gray-700 hover:bg-orange-50 hover:text-orange-700 transition-colors">I</button>
                    <button type="button" onClick={() => setContent(content + '[Link](https://example.com)')} className="px-2 sm:px-3 py-1 bg-white border border-orange-200 rounded-lg text-xs sm:text-sm font-semibold text-gray-700 hover:bg-orange-50 hover:text-orange-700 transition-colors">Link</button>
                    <button type="button" onClick={() => setContent(content + '![Alt text](image-url)')} className="px-2 sm:px-3 py-1 bg-white border border-orange-200 rounded-lg text-xs sm:text-sm font-semibold text-gray-700 hover:bg-orange-50 hover:text-orange-700 transition-colors">Img</button>
                    <button type="button" onClick={() => setContent(content + '\n- List item\n- List item\n')} className="px-2 sm:px-3 py-1 bg-white border border-orange-200 rounded-lg text-xs sm:text-sm font-semibold text-gray-700 hover:bg-orange-50 hover:text-orange-700 transition-colors">List</button>
                    <button type="button" onClick={() => setContent(content + '\n> Blockquote\n')} className="px-2 sm:px-3 py-1 bg-white border border-orange-200 rounded-lg text-xs sm:text-sm font-semibold text-gray-700 hover:bg-orange-50 hover:text-orange-700 transition-colors">Quote</button>
                    <button type="button" onClick={() => setContent(content + '\n```\ncode block\n```\n')} className="px-2 sm:px-3 py-1 bg-white border border-orange-200 rounded-lg text-xs sm:text-sm font-semibold text-gray-700 hover:bg-orange-50 hover:text-orange-700 transition-colors">Code</button>
                  </div>
                  
                  <textarea
                    id="content"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    required
                    placeholder="Share your travel story — describe the sights, sounds, and experiences that made this journey special..."
                    className="w-full px-3 sm:px-4 py-3 rounded-xl border border-orange-200/50 bg-orange-50/30 text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all duration-300 resize-none font-mono text-xs sm:text-sm leading-relaxed"
                    rows={12}
                  />
                  <div className={`text-xs mt-1 text-right ${getCharCountClass(charCount, MAX_CONTENT_LENGTH)}`}>
                    {charCount} / {MAX_CONTENT_LENGTH} characters
                  </div>
                </div>
              </div>
              
              {/* Publish Options - Mobile Optimized */}
              <div className="mb-6 sm:mb-8">
                <label className="flex items-center gap-3 p-3 sm:p-4 bg-orange-50/50 rounded-xl border border-orange-200/50 cursor-pointer hover:bg-orange-100/50 transition-colors">
                  <input
                    type="checkbox"
                    checked={saveAsDraft}
                    onChange={(e) => setSaveAsDraft(e.target.checked)}
                    className="w-4 h-4 sm:w-5 sm:h-5 text-orange-600 rounded focus:ring-orange-500"
                  />
                  <span className="font-semibold text-gray-700 text-sm sm:text-base">Save as draft for later</span>
                </label>
              </div>
              
              {/* Submit Button - Mobile Optimized */}
              <button 
                type="submit" 
                disabled={loading || (!title && !saveAsDraft) || (!content && !saveAsDraft)} 
                className={`w-full flex items-center justify-center gap-2 sm:gap-3 px-4 sm:px-6 py-3 sm:py-4 rounded-xl font-bold text-base sm:text-lg transition-all duration-300 transform ${
                  loading || (!title && !saveAsDraft) || (!content && !saveAsDraft)
                    ? 'bg-gray-400 cursor-not-allowed opacity-50'
                    : 'bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 hover:scale-105 shadow-lg hover:shadow-xl text-white'
                }`}
              >
                {loading ? (
                  <>Publishing...</>
                ) : saveAsDraft ? (
                  <><Save size={18} className="sm:w-5 sm:h-5" /> Save Draft</>
                ) : (
                  <><Send size={18} className="sm:w-5 sm:h-5" /> Publish Blog Post</>
                )}
              </button>
            </form>
          ) : (
            <div className="p-4 sm:p-6 md:p-8">
              {/* Preview Header - Mobile Optimized */}
              <div className="mb-6 sm:mb-8">
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-gray-800 mb-3 sm:mb-4 leading-tight">
                  {title || 'Untitled Post'}
                </h1>
                {featuredImage && (
                  <div className="mb-4 sm:mb-6 rounded-xl sm:rounded-2xl overflow-hidden shadow-lg">
                    <img src={featuredImage} alt="Featured" className="w-full h-48 sm:h-56 md:h-64 lg:h-80 object-cover" />
                  </div>
                )}
                {excerpt && (
                  <p className="text-sm sm:text-base md:text-lg text-gray-600 mb-4 font-medium italic border-l-4 border-orange-400 pl-3 sm:pl-4 bg-orange-50/50 p-3 sm:p-4 rounded-r-xl">
                    {excerpt}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs sm:text-sm text-gray-500 mb-4">
                  <span className="px-2 sm:px-3 py-1 bg-gradient-to-r from-orange-100 to-amber-100 text-orange-700 rounded-full font-semibold text-xs sm:text-sm">
                    {category.toUpperCase()}
                  </span>
                  <span>{new Date().toLocaleDateString()}</span>
                  <span>By {username}</span>
                </div>
                {tagArray.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {tagArray.map((tag, index) => (
                      <span key={index} className="px-2 sm:px-3 py-1 bg-gradient-to-r from-orange-100 to-amber-100 text-orange-700 rounded-full text-xs sm:text-sm font-semibold">
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              
              {/* Preview Content - Mobile Optimized */}
              <div 
                className="prose prose-sm sm:prose-base lg:prose-lg max-w-none mb-6 sm:mb-8 text-gray-700 leading-relaxed"
                dangerouslySetInnerHTML={createMarkup()}
              />
              
              {/* Preview Actions - Mobile Optimized */}
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                <button 
                  onClick={togglePreview}
                  className="flex items-center justify-center gap-2 sm:gap-3 px-4 sm:px-6 py-2.5 sm:py-3 bg-white border border-orange-300 text-gray-700 font-semibold rounded-xl hover:bg-orange-50 transition-all duration-300 transform hover:scale-105 text-sm sm:text-base"
                >
                  <Edit size={16} className="sm:w-5 sm:h-5" /> Edit Content
                </button>
                <button 
                  onClick={handleSubmit}
                  disabled={loading || !title || !content} 
                  className={`flex items-center justify-center gap-2 sm:gap-3 px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl font-bold transition-all duration-300 transform text-sm sm:text-base ${
                    loading || !title || !content
                      ? 'bg-gray-400 cursor-not-allowed opacity-50 text-white'
                      : 'bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 hover:scale-105 shadow-lg hover:shadow-xl text-white'
                  }`}
                >
                  {loading ? 'Publishing...' : <><Send size={16} className="sm:w-5 sm:h-5" /> Publish Blog Post</>}
                </button>
              </div>
            </div>
          )}
          
          {/* Message display - Mobile Optimized */}
          {message && (
            <div className={`mx-4 sm:mx-6 md:mx-8 mb-4 sm:mb-6 p-3 sm:p-4 rounded-xl flex items-center gap-2 sm:gap-3 font-semibold text-sm sm:text-base ${
              message.includes('Error') 
                ? 'bg-red-50 border border-red-200 text-red-700' 
                : 'bg-green-50 border border-green-200 text-green-700'
            }`}>
              {message.includes('Error') ? <AlertTriangle size={18} className="sm:w-5 sm:h-5" /> : <Check size={18} className="sm:w-5 sm:h-5" />}
              {message}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BlogPostPage; 