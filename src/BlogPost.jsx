import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { KeychainSDK } from 'keychain-sdk';
import { Heart, Send, Clock, Share2, User, Calendar, MapPin, Camera, ArrowLeft, Menu, X } from 'lucide-react';
import worldMapPinLogo from './assets/worldmappin_claim_logo.png';
import { 
  calculateReadingTime, 
  extractTags, 
  processBlogContent, 
  formatDate, 
  generateAvatar, 
  getOptimizedImageSources 
} from './utils/blogUtils';

const BlogPost = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { post } = location.state || { post: {} };

  const [transferAmount, setTransferAmount] = useState('');
  const [transferCurrency, setTransferCurrency] = useState('HIVE');
  const [isTransferring, setIsTransferring] = useState(false);
  const [isUpvoted, setIsUpvoted] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [imagesLoaded, setImagesLoaded] = useState({});
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const articleRef = useRef(null);
  const imageObserver = useRef(null);

  const username = localStorage.getItem('username');

  // Set up scroll progress tracking
  useEffect(() => {
    const handleScroll = () => {
      if (!articleRef.current) return;
      
      const totalHeight = articleRef.current.scrollHeight - articleRef.current.clientHeight;
      const progress = (window.scrollY / totalHeight) * 100;
      setScrollProgress(Math.min(progress, 100));
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Set up image loading with Intersection Observer
  useEffect(() => {
    if ('IntersectionObserver' in window) {
      imageObserver.current = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const img = entry.target;
            const src = img.getAttribute('data-src');
            if (src) {
              img.src = src;
              img.classList.remove('opacity-0');
              img.classList.add('opacity-100');
              imageObserver.current.unobserve(img);
            }
          }
        });
      }, {
        rootMargin: '50px',
        threshold: 0.1
      });
    }

    return () => {
      if (imageObserver.current) {
        imageObserver.current.disconnect();
      }
    };
  }, []);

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
                navigate('/');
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

  if (!post || !post.body) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-25 to-rose-50 flex items-center justify-center p-4">
        <div className="text-center p-8 sm:p-12 bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl border border-orange-200/50 max-w-md mx-auto">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4">Post not found</h2>
          <p className="text-gray-600 mb-6 text-sm sm:text-base">The blog post you're looking for doesn't exist.</p>
          <button 
            onClick={() => navigate('/')}
            className="px-4 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold rounded-full hover:from-orange-600 hover:to-amber-600 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl text-sm sm:text-base"
          >
            ← Back to Home
          </button>
        </div>
      </div>
    );
  }

  const handleUpvote = async () => {
    const storedUsername = localStorage.getItem('username');

    if (!storedUsername || storedUsername.trim() === '') {
      alert('Please log in first to upvote');
      navigate('/');
      return;
    }

    if (!window.hive_keychain) {
      alert('Hive Keychain extension not found. Please install it to proceed.');
      return;
    }

    try {
      const keychain = new KeychainSDK(window);
      const voteWeight = 10000; // 100% upvote
      
      const voteData = {
        username: storedUsername.trim(),
        permlink: post.permlink,
        author: post.author,
        weight: voteWeight,
        remark: 'Blog post vote'
      };

      // First check if post exists and user hasn't already voted
      try {
        const response = await fetch('https://api.hive.blog', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            jsonrpc: '2.0',
            method: 'condenser_api.get_active_votes',
            params: [post.author, post.permlink],
            id: 1
          }),
        });

        const votesData = await response.json();
        if (votesData.result) {
          const hasVoted = votesData.result.some(vote => vote.voter === storedUsername);
          if (hasVoted) {
            alert('You have already voted on this post!');
            return;
          }
        }
      } catch (error) {
        console.error('Error checking vote status:', error);
      }

      // Proceed with voting
      const vote = await keychain.vote(voteData);
      
      if (vote.success) {
        setIsUpvoted(true);
        alert('Upvote successful!');
      } else {
        if (vote.error && vote.error.message) {
          alert(`Upvote failed: ${vote.error.message}`);
        } else if (vote.message) {
          alert(`Upvote failed: ${vote.message}`);
        } else {
          alert('Upvote failed. Please try again.');
        }
      }
    } catch (error) {
      console.error('Error while upvoting:', error);
      if (error.message === 'Failed to fetch') {
        alert('Network error. Please check your internet connection and try again.');
      } else {
        alert(`Error while upvoting: ${error.message}`);
      }
    }
  };

  const handleTransfer = async () => {
    const storedUsername = localStorage.getItem('username');

    if (!storedUsername || storedUsername.trim() === '') {
      alert('Please log in first to send tips');
      navigate('/');
      return;
    }

    if (!transferAmount || parseFloat(transferAmount) <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    if (!window.hive_keychain) {
      alert('Hive Keychain extension not found. Please install it to proceed with transfer.');
      return;
    }

    setIsTransferring(true);

    try {
      const cleanUsername = storedUsername.trim();
      
      // First verify the account exists
      try {
        const response = await fetch('https://api.hive.blog', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            jsonrpc: '2.0',
            method: 'condenser_api.get_accounts',
            params: [[cleanUsername]],
            id: 1
          }),
        });

        const accountData = await response.json();
        if (!accountData.result || accountData.result.length === 0) {
          throw new Error('Account not found or network error');
        }
      } catch (error) {
        console.error('Error verifying account:', error);
        alert('Unable to verify account. Please check your connection and try again.');
        setIsTransferring(false);
        return;
      }

      const formattedAmount = parseFloat(transferAmount).toFixed(3);
      const memo = `Tip for: ${post.title} by ${post.author}`;
      
      window.hive_keychain.requestTransfer(
        cleanUsername,
        post.author,
        formattedAmount,
        memo,
        transferCurrency,
        response => {
          if (response.success) {
            alert(`Successfully sent ${formattedAmount} ${transferCurrency} to ${post.author}!`);
            setTransferAmount('');
          } else {
            console.error('Keychain error:', response);
            if (response.error === 'user_cancel') {
              alert('Transaction cancelled by user.');
            } else if (response.message === 'Failed to fetch') {
              alert('Network error. Please check your internet connection and try again.');
            } else {
              alert('Transfer failed: ' + (response.message || 'Unknown error'));
            }
          }
          setIsTransferring(false);
        }
      );
    } catch (error) {
      console.error('Error processing transfer:', error);
      if (error.message === 'Failed to fetch') {
        alert('Network error. Please check your internet connection and try again.');
      } else {
        alert('There was an error processing your transfer: ' + error.message);
      }
      setIsTransferring(false);
    }
  };
  
  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: post.title,
        text: `Check out this post by ${post.author}`,
        url: window.location.href,
      })
      .catch(error => console.log('Error sharing:', error));
    } else {
      navigator.clipboard.writeText(window.location.href)
        .then(() => alert('Link copied to clipboard!'))
        .catch(err => console.error('Could not copy text: ', err));
    }
  };

  const formattedDate = formatDate(post.created);
  const processedContent = processBlogContent(post.body);
  const avatar = generateAvatar(post.author);
  const tags = extractTags(post.body);
  const readingTime = calculateReadingTime(post.body);

  // Create a reference handler for lazy loading images
  const handleImageRef = (img) => {
    if (img && imageObserver.current) {
      imageObserver.current.observe(img);
    }
  };

  // Image loading state tracker
  const handleImageLoad = (imgId) => {
    setImagesLoaded(prev => ({
      ...prev,
      [imgId]: true
    }));
  };

  // Enhanced mobile-optimized content renderer
  const renderContent = (sections) => {
    return sections.map((section, index) => {
      switch (section.type) {
        case 'heading':
          const HeadingTag = `h${Math.min(section.level, 6)}`;
          const headingClasses = {
            1: "text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-gray-800 mt-8 sm:mt-12 md:mt-16 mb-4 sm:mb-6 md:mb-8 leading-tight bg-gradient-to-r from-orange-600 via-amber-600 to-orange-700 bg-clip-text text-transparent",
            2: "text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-gray-800 mt-6 sm:mt-8 md:mt-12 mb-3 sm:mb-4 md:mb-6 leading-tight",
            3: "text-lg sm:text-xl md:text-2xl lg:text-3xl font-semibold text-gray-800 mt-5 sm:mt-6 md:mt-10 mb-3 sm:mb-4 md:mb-5 leading-tight",
            4: "text-base sm:text-lg md:text-xl lg:text-2xl font-semibold text-gray-800 mt-4 sm:mt-6 md:mt-8 mb-2 sm:mb-3 md:mb-4",
            5: "text-sm sm:text-base md:text-lg lg:text-xl font-semibold text-gray-800 mt-3 sm:mt-4 md:mt-6 mb-2 sm:mb-3",
            6: "text-sm sm:text-base md:text-lg font-semibold text-gray-800 mt-2 sm:mt-3 md:mt-4 mb-1 sm:mb-2"
          };
          return (
            <HeadingTag 
              key={index} 
              className={headingClasses[section.level] || headingClasses[6]}
              dangerouslySetInnerHTML={{ __html: section.content }} 
            />
          );
        case 'paragraph':
          return (
            <p 
              key={index} 
              className="text-sm sm:text-base md:text-lg text-gray-700 leading-relaxed mb-4 sm:mb-6 font-medium"
              dangerouslySetInnerHTML={{ __html: section.content }} 
            />
          );
        case 'divider':
          return (
            <hr 
              key={index} 
              className="my-6 sm:my-8 md:my-12 border-0 h-px bg-gradient-to-r from-transparent via-orange-300 to-transparent" 
            />
          );
        case 'imageGroup':
          return (
            <div key={index} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-6 my-6 sm:my-8 md:my-12">
              {section.images.map((img, imgIndex) => {
                const imgId = `img-${index}-${imgIndex}`;
                const isLoaded = imagesLoaded[imgId];
                const imgOptions = getOptimizedImageSources(img.url);
                
                return (
                  <div key={imgIndex} className="group cursor-pointer">
                    <div className="relative overflow-hidden rounded-xl sm:rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 bg-white/60 backdrop-blur-sm border border-orange-200/50">
                      {!isLoaded && (
                        <div className="flex items-center justify-center h-48 sm:h-56 md:h-64 bg-gradient-to-br from-orange-100 to-amber-100 animate-pulse">
                          <Camera size={24} className="sm:w-8 sm:h-8 text-orange-400" />
                        </div>
                      )}
                      <img
                        className={`w-full h-48 sm:h-56 md:h-64 object-cover transition-all duration-700 group-hover:scale-110 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
                        ref={handleImageRef}
                        data-src={img.url}
                        src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1 1'%3E%3C/svg%3E"
                        alt={img.alt || "Blog image"}
                        onLoad={() => handleImageLoad(imgId)}
                        {...imgOptions}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                      {img.alt && (
                        <div className="p-3 sm:p-4 bg-white/90 backdrop-blur-sm">
                          <p className="text-xs sm:text-sm text-gray-600 text-center font-medium">
                            {img.alt}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          );
        case 'iframe':
          return (
            <div 
              key={index} 
              className="relative my-6 sm:my-8 md:my-12 rounded-xl sm:rounded-2xl overflow-hidden shadow-lg"
              dangerouslySetInnerHTML={{ __html: section.content }} 
            />
          );
        default:
          return null;
      }
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-25 to-rose-50 font-inter relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-orange-100/40 via-transparent to-transparent"></div>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-amber-100/30 via-transparent to-transparent"></div>
      
      {/* Reading progress indicator */}
      <div className="fixed top-0 left-0 w-full h-1 bg-orange-100/50 z-50">
        <div 
          className="h-full bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 transition-all duration-300 shadow-lg" 
          style={{ width: `${scrollProgress}%` }}
        ></div>
      </div>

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

            {/* Desktop Back Button */}
            <button 
              onClick={() => navigate('/')}
              className="hidden md:flex items-center gap-2 px-4 lg:px-6 py-2.5 lg:py-3 rounded-full font-semibold text-white bg-gradient-to-r from-orange-500 to-amber-500 shadow-lg hover:shadow-xl hover:from-orange-600 hover:to-amber-600 transition-all duration-300 transform hover:scale-105 text-sm lg:text-base"
            >
              <ArrowLeft size={16} className="lg:w-5 lg:h-5" />
              <span>Back to Home</span>
            </button>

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
      
      <article ref={articleRef} className="w-full max-w-5xl mx-auto bg-white/80 backdrop-blur-lg shadow-2xl border border-orange-200/50 relative z-10 my-4 sm:my-6 md:my-8 rounded-2xl sm:rounded-3xl overflow-hidden">
        {/* Enhanced Mobile-Optimized Header */}
        <header className="px-4 sm:px-6 md:px-8 lg:px-12 py-6 sm:py-8 md:py-12 bg-gradient-to-br from-white via-orange-50/30 to-amber-50/20 border-b border-orange-200/50 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-orange-100/20 via-transparent to-transparent"></div>
          <div className="relative z-10">
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-black text-gray-800 mb-4 sm:mb-6 md:mb-8 leading-tight">
              <span className="bg-gradient-to-r from-orange-600 via-amber-600 via-red-600 to-rose-600 bg-clip-text text-transparent">
                {post.title}
              </span>
            </h1>
            
            <div className="flex flex-col gap-4 sm:gap-6">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
                <div className="flex items-center gap-3 sm:gap-4">
                  <div 
                    className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-full flex items-center justify-center text-white font-bold text-lg sm:text-xl shadow-lg" 
                    style={{ backgroundColor: avatar.color }}
                  >
                    {avatar.letter}
                  </div>
                  <div>
                    <div className="text-lg sm:text-xl font-bold text-gray-800">{post.author}</div>
                    <div className="text-sm sm:text-base text-gray-600 font-medium">{formattedDate}</div>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 text-orange-600 font-semibold text-sm sm:text-base">
                  <Clock size={16} className="sm:w-5 sm:h-5" />
                  <span>{readingTime} min read</span>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-2 sm:gap-3">
                {tags.map(tag => (
                  <span 
                    key={tag} 
                    className="px-3 sm:px-4 py-1.5 sm:py-2 bg-gradient-to-r from-orange-100 to-amber-100 text-orange-700 rounded-full text-xs sm:text-sm font-semibold border border-orange-200/50 shadow-sm hover:shadow-md transition-shadow duration-300"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </header>

        {/* Enhanced Mobile-Optimized Content */}
        <div className="px-4 sm:px-6 md:px-8 lg:px-12 py-6 sm:py-8 md:py-12 max-w-4xl mx-auto">
          {renderContent(processedContent)}
        </div>

        {/* Enhanced Mobile-Optimized Action Bar */}
        <div className="px-4 sm:px-6 md:px-8 lg:px-12 py-6 sm:py-8 bg-gradient-to-r from-orange-50/50 via-amber-50/30 to-rose-50/50 border-t border-orange-200/50 backdrop-blur-sm">
          <div className="flex flex-col gap-6">
            <div className="flex flex-wrap gap-3 sm:gap-4">
              <button 
                onClick={handleUpvote} 
                className={`flex items-center gap-2 sm:gap-3 px-4 sm:px-6 py-2.5 sm:py-3 rounded-full font-bold text-white transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl text-sm sm:text-base ${
                  isUpvoted 
                    ? 'bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600' 
                    : 'bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600'
                }`}
              >
                <Heart size={16} className={`sm:w-5 sm:h-5 ${isUpvoted ? 'fill-current' : ''}`} /> 
                {isUpvoted ? 'Upvoted' : 'Upvote'}
              </button>
              
              <button 
                onClick={handleShare} 
                className="flex items-center gap-2 sm:gap-3 px-4 sm:px-6 py-2.5 sm:py-3 rounded-full font-bold text-white bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl text-sm sm:text-base"
              >
                <Share2 size={16} className="sm:w-5 sm:h-5" /> 
                Share
              </button>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 p-4 bg-white/60 backdrop-blur-sm rounded-xl sm:rounded-2xl border border-orange-200/50 shadow-lg">
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 flex-1">
                <input
                  type="number"
                  placeholder="Amount"
                  value={transferAmount}
                  onChange={(e) => setTransferAmount(e.target.value)}
                  disabled={isTransferring}
                  className={`px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl border border-orange-300/50 bg-white/80 backdrop-blur-sm text-gray-800 font-medium placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all duration-300 w-full sm:w-32 text-sm sm:text-base ${
                    isTransferring ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white focus:bg-white'
                  }`}
                />
                <select
                  value={transferCurrency}
                  onChange={(e) => setTransferCurrency(e.target.value)}
                  disabled={isTransferring}
                  className={`px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl border border-orange-300/50 bg-white/80 backdrop-blur-sm text-gray-800 font-medium focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all duration-300 text-sm sm:text-base ${
                    isTransferring ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white focus:bg-white'
                  }`}
                >
                  <option value="HIVE">HIVE</option>
                  <option value="HBD">HBD</option>
                </select>
              </div>
              <button
                onClick={handleTransfer}
                disabled={isTransferring || !transferAmount}
                className={`flex items-center justify-center gap-2 sm:gap-3 px-4 sm:px-6 py-2.5 sm:py-3 rounded-full font-bold text-white transition-all duration-300 transform shadow-lg w-full sm:w-auto text-sm sm:text-base ${
                  isTransferring || !transferAmount 
                    ? 'bg-gray-400 cursor-not-allowed opacity-50' 
                    : 'bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 hover:scale-105 hover:shadow-xl'
                }`}
              >
                <Send size={16} className="sm:w-5 sm:h-5" />
                {isTransferring ? 'Sending...' : 'Send Tip'}
              </button>
            </div>
          </div>
        </div>
        
        {/* Enhanced Mobile-Optimized Footer */}
        <div className="px-4 sm:px-6 md:px-8 lg:px-12 py-6 sm:py-8 text-center bg-gradient-to-r from-orange-100/50 via-amber-100/30 to-rose-100/50 border-t border-orange-200/50">
          <p className="text-sm sm:text-base md:text-lg text-gray-700 font-medium">
            Thanks for reading! Follow <span className="font-bold text-orange-600">{post.author}</span> for more amazing content.
          </p>
        </div>
      </article>
    </div>
  );
};

export default BlogPost;