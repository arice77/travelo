import React, { useEffect, useState, Suspense, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, PlusCircle, Search, MapPin, DollarSign, X, Image, Target, Clock, Award, BookOpen, Loader, ArrowUp, Menu } from 'lucide-react';
import OptimizedImage from './components/OptimizedImage';
import worldMapPinLogo from './assets/worldmappin_claim_logo.png';
import worldMapPinIcon from './assets/worldmappin_globepin_trans.png';

// Lazy load modals
const AdModal = React.lazy(() => import('./components/AdModal'));
const GuidesModal = React.lazy(() => import('./components/GuidesModal'));

const POSTS_PER_PAGE = 9;

const HomePage = () => {
  const [recentPosts, setRecentPosts] = useState([]);
  const [username, setUsername] = useState(""); 
  const [searchTerm, setSearchTerm] = useState("");
  const [showAdModal, setShowAdModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [adFormData, setAdFormData] = useState({
    companyName: '',
    description: '',
    websiteUrl: '',
    adBudget: 10,
    image: null,
    targetAudience: '',
    duration: '24',
    category: '',
  });
  const [currentAd, setCurrentAd] = useState(null);
  const imageRegex = /\((https?:\/\/.*?\.(?:png|jpg|jpeg|gif))\)/;
  const navigate = useNavigate();
  const [imagePreview, setImagePreview] = useState(null);
  const [imageError, setImageError] = useState('');
  const [images, setImages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastFetchTime, setLastFetchTime] = useState(null);
  const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes cache
  const [selectedPosts, setSelectedPosts] = useState([]);
  const [showGuidesModal, setShowGuidesModal] = useState(false);
  const [guides, setGuides] = useState([]);
  const [selectedGuide, setSelectedGuide] = useState(null);
  const [visiblePosts, setVisiblePosts] = useState([]);
  const [page, setPage] = useState(1);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  // Define advertising plans
  const adPlans = [
    {
      name: 'Basic',
      price: 10,
      features: [
        'Basic ad placement',
        '24-hour duration',
        'Text-only ad',
        'Basic analytics'
      ],
      color: 'bg-blue-500'
    },
    {
      name: 'Premium',
      price: 25,
      features: [
        'Premium placement',
        '72-hour duration',
        'Image support',
        'Advanced analytics',
        'Target audience selection'
      ],
      color: 'bg-purple-500'
    },
    {
      name: 'Enterprise',
      price: 50,
      features: [
        'Top placement',
        '7-day duration',
        'Multiple images',
        'Full analytics suite',
        'Priority support',
        'Custom targeting',
        'Category selection'
      ],
      color: 'bg-green-500'
    }
  ];

  // Update visible posts when page changes
  useEffect(() => {
    const filtered = recentPosts.filter(post => 
      post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.body.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setVisiblePosts(filtered.slice(0, page * POSTS_PER_PAGE));
  }, [page, searchTerm, recentPosts]);

  // Initial data fetch
  useEffect(() => {
    const cachedPosts = localStorage.getItem('cachedPosts');
    const cachedTime = localStorage.getItem('lastFetchTime');
    
    if (cachedPosts && cachedTime) {
      const timeSinceLastFetch = Date.now() - parseInt(cachedTime);
      if (timeSinceLastFetch < CACHE_DURATION) {
        setRecentPosts(JSON.parse(cachedPosts));
        setIsLoading(false);
        setLastFetchTime(parseInt(cachedTime));
        return;
      }
    }
    
    fetchRecentPosts();
    fetchUsername();
  }, []); // Empty dependency array since this should only run once on mount

  // Check for existing ad on load
  useEffect(() => {
    const savedAd = localStorage.getItem('currentAd');
    if (savedAd) {
      const parsedAd = JSON.parse(savedAd);
      const expiryDate = new Date(parsedAd.expiresAt);
      
      // Only set the ad if it hasn't expired
      if (expiryDate > new Date()) {
        setCurrentAd(parsedAd);
      } else {
        localStorage.removeItem('currentAd');
      }
    }
  }, []); // Empty dependency array since this should only run once on mount

  // Add intersection observer for infinite scroll
  const observerTarget = useCallback(node => {
    if (!node || isLoadingMore) return;
    
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && recentPosts.length > visiblePosts.length) {
          setPage(prev => prev + 1);
        }
      },
      { threshold: 0.5 }
    );
    
    observer.observe(node);
    return () => observer.disconnect();
  }, [recentPosts.length, visiblePosts.length, isLoadingMore]);

  const filteredPosts = recentPosts.filter(post => 
    post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    post.body.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const fetchRecentPosts = async () => {
    // If we recently fetched posts, don't fetch again
    if (lastFetchTime && (Date.now() - lastFetchTime) < CACHE_DURATION) {
      return;
    }

    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch('https://api.hive.blog', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          jsonrpc: '2.0',
          method: 'condenser_api.get_discussions_by_created',
          params: [{ tag: 'travel', limit: 20 }],
          id: 1
        }),
      });

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error.message || 'Error fetching posts');
      }

      if (data.result) {
        const posts = data.result.filter(post => {
          try {
            if (!post.json_metadata) return false;
            const metadata = typeof post.json_metadata === 'string' 
              ? JSON.parse(post.json_metadata)
              : post.json_metadata;
            
            return metadata.image && metadata.image.length > 0;
          } catch (e) {
            console.log('Error parsing metadata for post:', post.title);
            return false;
          }
        });

        // Cache the posts and timestamp
        localStorage.setItem('cachedPosts', JSON.stringify(posts));
        localStorage.setItem('lastFetchTime', Date.now().toString());
        setLastFetchTime(Date.now());
        setRecentPosts(posts);
      }
    } catch (error) {
      console.error('Error fetching posts:', error);
      setError('Failed to load posts. Please try again later.');
      
      // If error occurs, try to load from cache if available
      const cachedPosts = localStorage.getItem('cachedPosts');
      if (cachedPosts) {
        setRecentPosts(JSON.parse(cachedPosts));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUsername = () => {
    const storedUsername = localStorage.getItem('username');
    if (storedUsername && storedUsername.trim() !== '') {
      setUsername(storedUsername.trim());
    } else {
      navigate('/');
    }
  };

  const handlePostClick = (post) => {
    navigate(`/post/${post.permlink}`, { 
      state: { 
        post: {
          ...post,
          json_metadata: typeof post.json_metadata === 'string' 
            ? post.json_metadata 
            : JSON.stringify(post.json_metadata)
        } 
      }
    });
  };

  const handlePlanSelect = (plan) => {
    setSelectedPlan(plan);
    setAdFormData(prev => ({
      ...prev,
      adBudget: plan.price,
      duration: plan.name === 'Basic' ? '24' : plan.name === 'Premium' ? '72' : '168'
    }));
  };

  const handleImageUpload = (e) => {
    if (selectedPlan?.name === 'Basic') {
      setImageError('Image upload is not available in Basic plan');
      return;
    }

    const files = Array.from(e.target.files);
    setImageError('');

    files.forEach(file => {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        setImageError('Image size should be less than 5MB');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        if (selectedPlan?.name === 'Enterprise') {
          setImages(prev => [...prev, reader.result]);
        } else {
          setImagePreview(reader.result);
          setAdFormData(prev => ({
            ...prev,
            image: reader.result
          }));
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index) => {
    if (selectedPlan?.name === 'Enterprise') {
      setImages(prev => prev.filter((_, i) => i !== index));
    } else {
      setImagePreview(null);
      setAdFormData(prev => ({
        ...prev,
        image: null
      }));
    }
  };

  const handleAdSubmit = async (e) => {
    e.preventDefault();
    
    // Get username directly from localStorage
    const storedUsername = localStorage.getItem('username');
    
    if (!selectedPlan) {
      alert('Please select an advertising plan');
      return;
    }

    if (!storedUsername || storedUsername.trim() === '') {
      alert('Please log in first to place an advertisement');
      navigate('/');
      return;
    }

    try {
      if (!window.hive_keychain) {
        alert('Hive Keychain extension not found. Please install it to proceed with payment.');
        return;
      }

      const formattedAmount = parseFloat(adFormData.adBudget).toFixed(3);
      const memo = `Ad payment for: ${adFormData.companyName} - ${selectedPlan.name} Plan`;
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
        return;
      }

      // Proceed with transfer
      window.hive_keychain.requestTransfer(
        cleanUsername,
        'abinsaji4', // recipient
        formattedAmount,
        memo,
        'HIVE',
        async (response) => {
          if (response.success) {
            try {
              const expiryTime = parseInt(adFormData.duration) * 60 * 60 * 1000;
              const newAd = {
                ...adFormData,
                plan: selectedPlan.name,
                expiresAt: new Date(Date.now() + expiryTime)
              };
              
              setCurrentAd(newAd);
              localStorage.setItem('currentAd', JSON.stringify(newAd));
              
              setShowAdModal(false);
              setAdFormData({
                companyName: '',
                description: '',
                websiteUrl: '',
                adBudget: 10,
                image: null,
                targetAudience: '',
                duration: '24',
                category: ''
              });
              setSelectedPlan(null);
              
              alert('Your ad has been successfully placed!');
            } catch (error) {
              console.error('Error saving ad data:', error);
              alert('Payment successful but there was an error saving your ad. Please contact support.');
            }
          } else {
            console.error('Keychain error:', response);
            if (response.error === 'user_cancel') {
              alert('Transaction cancelled by user.');
            } else if (response.message === 'Failed to fetch') {
              alert('Network error. Please check your internet connection and try again.');
            } else {
              alert('Payment failed: ' + (response.message || 'Unknown error'));
            }
          }
        }
      );
    } catch (error) {
      console.error('Error processing ad payment:', error);
      if (error.message === 'Failed to fetch') {
        alert('Network error. Please check your internet connection and try again.');
      } else {
        alert('There was an error processing your payment: ' + error.message);
      }
    }
  };

  const handleAdInputChange = (e) => {
    const { name, value } = e.target;
    setAdFormData(prev => ({
      ...prev,
      [name]: name === 'adBudget' ? parseFloat(value) : value
    }));
  };

  const handleGuidePurchase = async (guide) => {
    // Get username directly from localStorage
    const storedUsername = localStorage.getItem('username');

    if (!storedUsername || storedUsername.trim() === '') {
      alert('Please log in first to purchase guides');
      navigate('/');
      return;
    }

    if (!window.hive_keychain) {
      alert('Hive Keychain extension not found. Please install it to proceed with purchase.');
      return;
    }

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
        return;
      }

      const formattedAmount = parseFloat(guide.price).toFixed(3);
      const memo = `Purchase of guide: ${guide.title}`;
      
      window.hive_keychain.requestTransfer(
        cleanUsername,
        guide.author,
        formattedAmount,
        memo,
        'HIVE',
        response => {
          if (response.success) {
            // Store purchased guide access in localStorage
            const purchasedGuides = JSON.parse(localStorage.getItem('purchasedGuides') || '[]');
            purchasedGuides.push({
              id: guide.id,
              purchaseDate: new Date().toISOString()
            });
            localStorage.setItem('purchasedGuides', JSON.stringify(purchasedGuides));
            
            alert('Guide purchased successfully! You can now access the full content.');
            setShowGuidesModal(false);
          } else {
            console.error('Keychain error:', response);
            if (response.error === 'user_cancel') {
              alert('Transaction cancelled by user.');
            } else if (response.message === 'Failed to fetch') {
              alert('Network error. Please check your internet connection and try again.');
            } else {
              alert('Payment failed: ' + (response.message || 'Unknown error'));
            }
          }
        }
      );
    } catch (error) {
      console.error('Error processing guide purchase:', error);
      if (error.message === 'Failed to fetch') {
        alert('Network error. Please check your internet connection and try again.');
      } else {
        alert('There was an error processing your purchase: ' + error.message);
      }
    }
  };

  // Remove the massive styles object - we'll use Tailwind classes instead

  const [activeCategory, setActiveCategory] = useState('All');
  const categories = ['All', 'Adventure', 'Culture', 'Nature', 'Food'];

  // Premium Post Skeleton with Tailwind - Mobile Optimized
  const PostSkeleton = () => (
    <div className="bg-white/60 p-2 rounded-2xl sm:rounded-3xl shadow-lg border border-stone-200/50 backdrop-blur-sm">
      <div className="bg-stone-200 h-48 sm:h-52 rounded-xl sm:rounded-2xl animate-pulse" />
      <div className="p-3 sm:p-4">
        <div className="h-4 sm:h-5 bg-stone-200 rounded-lg w-4/5 mb-3 sm:mb-4 animate-pulse" />
        <div className="h-3 bg-stone-200 rounded-lg w-full mb-2 animate-pulse" />
        <div className="h-3 bg-stone-200 rounded-lg w-2/4 animate-pulse" />
      </div>
    </div>
  );

  const renderPosts = () => {
    if (isLoading && recentPosts.length === 0) {
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
          {Array(6).fill(null).map((_, index) => (
            <PostSkeleton key={index} />
          ))}
        </div>
      );
    }

    if (error && recentPosts.length === 0) {
      return (
        <div className="text-center py-12 sm:py-16 px-4">
          <p className="text-red-500 mb-6 text-base sm:text-lg">{error}</p>
          <button 
            onClick={() => {
              localStorage.removeItem('cachedPosts');
              localStorage.removeItem('lastFetchTime');
              setLastFetchTime(null);
              fetchRecentPosts();
            }}
            className="px-4 sm:px-6 py-2.5 sm:py-3 rounded-full font-bold text-white bg-gradient-to-r from-orange-500 to-amber-500 shadow-lg hover:shadow-xl hover:from-orange-600 hover:to-amber-600 transition-all duration-300 transform hover:scale-105 text-sm sm:text-base"
          >
            Try Again
          </button>
        </div>
      );
    }

    if (recentPosts.length === 0) {
      return (
        <div className="text-center py-12 sm:py-16 px-4">
          <p className="text-gray-600 text-base sm:text-lg">No posts found. Check back later for amazing travel stories!</p>
        </div>
      );
    }

    return (
      <>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
          {visiblePosts.map((post, index) => {
            let imageUrl = '';
            try {
              const metadata = JSON.parse(post.json_metadata);
              imageUrl = metadata.image && metadata.image[0];
            } catch (e) {
              console.error('Error parsing post metadata:', e);
            }

            return (
              <div 
                key={index} 
                className="bg-white/60 rounded-2xl sm:rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 cursor-pointer transform hover:-translate-y-2 group border border-stone-200/50 backdrop-blur-sm"
                onClick={() => handlePostClick(post)}
              >
                {imageUrl && (
                  <div className="relative overflow-hidden h-48 sm:h-52">
                    <OptimizedImage 
                      src={imageUrl} 
                      alt={post.title} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  </div>
                )}
                <div className="p-4 sm:p-6">
                  <h3 className="text-lg sm:text-xl font-bold text-stone-800 mb-2 sm:mb-3 line-clamp-2 h-12 sm:h-14 group-hover:text-orange-600 transition-colors duration-300">
                    {post.title}
                  </h3>
                  <p className="text-sm sm:text-base text-stone-600 mb-3 sm:mb-4 line-clamp-3 h-16 sm:h-20">
                    {post.body
                      .replace(/!\[.*?\]\(.*?\)/g, '')   // markdown images
                      .replace(/<[^>]*>/g, ' ')              // HTML tags
                      .replace(/https?:\/\/\S+/g, '')     // bare links (embeds)
                      .replace(/[#*_>`]+/g, ' ')            // markdown symbols
                      .replace(/\s+/g, ' ')
                      .trim()
                      .substring(0, 150)}...
                  </p>
                </div>
                <div className="flex justify-between items-center border-t border-stone-200/80 px-4 sm:px-6 py-3 sm:py-4 bg-stone-50/50">
                  <span className="text-xs sm:text-sm text-stone-500 font-medium">{new Date(post.created).toLocaleDateString()}</span>
                  <span className="text-orange-500 font-semibold text-xs sm:text-sm group-hover:text-orange-600 transition-colors duration-300 flex items-center gap-1">
                    Read more <span className="transform group-hover:translate-x-1 transition-transform duration-300">→</span>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
        {visiblePosts.length < filteredPosts.length && (
          <div ref={observerTarget} className="flex justify-center py-8 sm:py-10">
            <Loader size={24} className="sm:w-7 sm:h-7 animate-spin text-orange-500" />
          </div>
        )}
      </>
    );
  };

  // Scroll to top button with Tailwind - Mobile Optimized
  const ScrollToTop = () => {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
      const toggleVisibility = () => {
        if (window.pageYOffset > 300) {
          setIsVisible(true);
        } else {
          setIsVisible(false);
        }
      };

      window.addEventListener('scroll', toggleVisibility);
      return () => window.removeEventListener('scroll', toggleVisibility);
    }, []);

    return isVisible ? (
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="fixed bottom-16 sm:bottom-20 right-4 sm:right-6 bg-orange-500 hover:bg-orange-600 text-white w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 z-50 animate-fadeIn"
      >
        <ArrowUp size={16} className="sm:w-5 sm:h-5" />
      </button>
    ) : null;
  };

  // Enhanced Hero Section
  const renderHeroSection = () => (
    <div className="relative h-80 sm:h-96 md:h-[28rem] lg:h-96 flex items-center justify-center overflow-hidden">
      {/* Multi-layered Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-orange-400 via-amber-500 via-red-500 to-rose-500"></div>
      <div className="absolute inset-0 bg-gradient-to-tr from-yellow-400/30 via-orange-500/40 to-pink-500/30"></div>
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?ixlib=rb-4.0.3')] bg-cover bg-center mix-blend-soft-light opacity-50"></div>
      
      {/* Enhanced Floating Elements - Responsive sizes */}
      <div className="absolute top-8 left-4 sm:top-16 sm:left-8 w-24 h-24 sm:w-32 sm:h-32 md:w-40 md:h-40 bg-gradient-to-br from-orange-300/30 to-amber-300/20 rounded-full blur-2xl animate-pulse"></div>
      <div className="absolute bottom-8 right-4 sm:bottom-16 sm:right-8 w-32 h-32 sm:w-40 sm:h-40 md:w-56 md:h-56 bg-gradient-to-br from-rose-300/25 to-pink-300/15 rounded-full blur-3xl animate-pulse delay-1000"></div>
      <div className="absolute top-1/2 left-1/5 sm:left-1/4 w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 bg-gradient-to-br from-yellow-300/25 to-orange-300/15 rounded-full blur-xl animate-bounce"></div>
      <div className="absolute bottom-1/3 right-1/4 sm:right-1/3 w-16 h-16 sm:w-24 sm:h-24 md:w-32 md:h-32 bg-gradient-to-br from-amber-300/20 to-orange-300/10 rounded-full blur-xl animate-pulse delay-500"></div>

      {/* Enhanced Hero Content */}
      <div className="relative z-10 text-center px-4 sm:px-6 w-full">
        {/* Hero Logo & Content */}
        <div className="flex flex-col items-center space-y-4 sm:space-y-5">
          {/* Eye-Catching Logo Design */}
          <div className="relative group">
            <div className="absolute -inset-3 bg-white/25 rounded-3xl blur-xl group-hover:blur-2xl transition-all duration-500"></div>
            <div className="relative bg-white/95 backdrop-blur-xl p-5 sm:p-6 md:p-7 rounded-2xl sm:rounded-3xl shadow-2xl border border-white/60 transition-all duration-500 hover:scale-105 hover:bg-white hover:shadow-3xl">
              <img 
                src={worldMapPinLogo} 
                alt="WorldMapPin" 
                className="h-18 sm:h-20 md:h-24 lg:h-28 w-auto drop-shadow-lg transition-transform duration-500 group-hover:scale-110"
              />
            </div>
          </div>

          {/* Compact Description */}
          <div className="text-center space-y-2 sm:space-y-3">
            <h1 className="text-sm sm:text-base md:text-lg lg:text-xl font-semibold text-white/90 leading-relaxed max-w-lg mx-auto px-4">
              <span className="bg-gradient-to-r from-white via-yellow-100 to-white bg-clip-text text-transparent drop-shadow-sm">
                Discover incredible travel stories from adventurers around the globe
              </span>
            </h1>
            <div className="flex items-center justify-center space-x-2 text-white/60">
              <div className="w-8 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent"></div>
              <span className="text-xs font-medium tracking-wide">PIN YOUR WORLD</span>
              <div className="w-8 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent"></div>
            </div>
          </div>
        </div>

        {/* Premium Search Bar - Mobile Optimized */}
        <div className="max-w-2xl mx-auto px-4">
          <div className="relative bg-white/90 backdrop-blur-xl rounded-2xl sm:rounded-3xl shadow-2xl p-1.5 sm:p-2 transition-all duration-500 hover:bg-white focus-within:bg-white focus-within:scale-105 border border-white/20">
            <div className="flex items-center">
              <input 
                type="text" 
                placeholder="Search destinations, stories..." 
                className="flex-1 px-3 sm:px-4 md:px-6 py-2 sm:py-3 md:py-4 text-sm sm:text-base md:text-lg bg-transparent border-none outline-none text-gray-800 placeholder-gray-500 font-medium"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <button className="bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 hover:from-orange-600 hover:via-red-600 hover:to-pink-600 text-white px-4 sm:px-6 md:px-8 py-2 sm:py-3 md:py-4 rounded-xl sm:rounded-2xl transition-all duration-500 transform hover:scale-110 hover:-translate-y-0.5 shadow-lg hover:shadow-xl group">
                <Search size={16} className="sm:w-5 sm:h-5 md:w-6 md:h-6 group-hover:scale-125 group-hover:rotate-12 transition-transform duration-500" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Mobile Menu Component
  const MobileMenu = () => (
    <div className={`fixed inset-0 z-50 transition-all duration-300 ${showMobileMenu ? 'visible opacity-100' : 'invisible opacity-0'}`}>
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={() => setShowMobileMenu(false)}
      />
      
      {/* Menu Panel */}
      <div className={`absolute right-0 top-0 h-full w-72 bg-white/95 backdrop-blur-xl shadow-2xl transform transition-transform duration-300 ${showMobileMenu ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="p-6">
          {/* Close Button */}
          <div className="flex justify-end mb-8">
            <button 
              onClick={() => setShowMobileMenu(false)}
              className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors duration-200"
            >
              <X size={20} className="text-gray-600" />
            </button>
          </div>

          {/* Menu Items */}
          <nav className="space-y-4">
            <button 
              onClick={() => {
                navigate('/destinations');
                setShowMobileMenu(false);
              }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-gray-50 hover:bg-orange-50 text-gray-700 hover:text-orange-600 transition-all duration-300 font-medium"
            >
              <MapPin size={20} />
              <span>Destinations</span>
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
            
            <button 
              onClick={() => {
                navigate('/publish');
                setShowMobileMenu(false);
              }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-gray-50 hover:bg-orange-50 text-gray-700 hover:text-orange-600 transition-all duration-300 font-medium"
            >
              <PlusCircle size={20} />
              <span>Publish</span>
            </button>
            
            <div className="h-px bg-gray-200 my-4"></div>
            
            <button 
              onClick={() => {
                setShowAdModal(true);
                setShowMobileMenu(false);
              }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
            >
              <DollarSign size={20} />
              <span>Advertise</span>
            </button>
            
            <button 
              onClick={() => {
                setShowGuidesModal(true);
                setShowMobileMenu(false);
              }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
            >
              <BookOpen size={20} />
              <span>Guides</span>
            </button>
          </nav>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-25 to-rose-50 font-inter w-full relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-orange-100/40 via-transparent to-transparent"></div>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-amber-100/30 via-transparent to-transparent"></div>
      <ScrollToTop />
      
      {/* Premium Ad Banner - Mobile Optimized */}
      {currentAd && (
        <div className="bg-gradient-to-r from-orange-100 to-amber-100 border-b border-orange-200 px-4 sm:px-6 py-4 sm:py-6">
          <div className="w-full flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">
            {(currentAd.image || (currentAd.images && currentAd.images.length > 0)) && (
              <div className="flex-shrink-0 w-full sm:w-24 md:w-32 h-24 md:h-32 rounded-2xl overflow-hidden shadow-lg">
                <OptimizedImage 
                  src={currentAd.image || currentAd.images[0]} 
                  alt={currentAd.companyName}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <div className="text-lg sm:text-xl font-bold text-gray-800 mb-2">
                {currentAd.companyName} - {currentAd.plan} Plan
              </div>
              <div className="text-gray-600 mb-3 leading-relaxed text-sm sm:text-base">
                {currentAd.description}
              </div>
              {currentAd.targetAudience && (
                <div className="text-xs sm:text-sm text-gray-500 mb-2">
                  Target Audience: {currentAd.targetAudience}
                </div>
              )}
            </div>
            <a 
              href={currentAd.websiteUrl} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="w-full sm:w-auto bg-orange-500 hover:bg-orange-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl whitespace-nowrap text-center text-sm sm:text-base"
            >
              Learn More →
            </a>
          </div>
        </div>
      )}

      {/* Enhanced Hero Section */}
      {renderHeroSection()}

      {/* Enhanced Navigation - Mobile Optimized */}
      <nav className="bg-white/80 backdrop-blur-xl shadow-lg sticky top-0 z-40 border-b border-gradient-to-r from-orange-200/50 via-amber-200/50 to-rose-200/50 relative">
        <div className="absolute inset-0 bg-gradient-to-r from-orange-50/30 via-amber-50/20 to-rose-50/30"></div>
        <div className="w-full px-4 sm:px-6 py-3 sm:py-4">
          <div className="flex justify-between items-center relative z-10">
            {/* Enhanced Logo */}
            <div className="flex items-center space-x-3 sm:space-x-4 cursor-pointer group">
              <div className="bg-white/80 backdrop-blur-sm p-2 sm:p-3 rounded-xl sm:rounded-2xl group-hover:scale-110 group-hover:rotate-3 transition-all duration-500 shadow-lg group-hover:shadow-xl border border-white/40">
                <img 
                  src={worldMapPinIcon} 
                  alt="WorldMapPin Icon" 
                  className="h-8 sm:h-10 md:h-12 w-auto drop-shadow-sm"
                />
              </div>
              <div className="flex flex-col">
                <span className="text-xl sm:text-2xl md:text-3xl font-black bg-gradient-to-r from-orange-600 via-amber-600 to-orange-700 bg-clip-text text-transparent tracking-tight font-sans">
                  WORLDMAPPIN
                </span>
                <span className="text-xs sm:text-sm text-black font-semibold tracking-widest font-mono">PIN YOUR WORLD</span>
              </div>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-2">
              <button 
                onClick={() => navigate('/destinations')}
                className="px-3 lg:px-4 py-2 rounded-full font-semibold text-stone-600 bg-white/50 hover:bg-white border border-stone-200/60 shadow-sm hover:shadow-lg hover:text-orange-600 transition-all duration-300 transform hover:scale-105 flex items-center gap-2 backdrop-blur-sm text-sm lg:text-base"
              >
                <MapPin size={14} className="lg:w-4 lg:h-4" />
                <span>Destinations</span>
              </button>
              
              <button 
                onClick={() => navigate('/profile')}
                className="px-3 lg:px-4 py-2 rounded-full font-semibold text-stone-600 bg-white/50 hover:bg-white border border-stone-200/60 shadow-sm hover:shadow-lg hover:text-orange-600 transition-all duration-300 transform hover:scale-105 flex items-center gap-2 backdrop-blur-sm text-sm lg:text-base"
              >
                <User size={14} className="lg:w-4 lg:h-4" />
                <span>Profile</span>
              </button>
              
              <button 
                onClick={() => navigate('/publish')}
                className="px-3 lg:px-4 py-2 rounded-full font-semibold text-stone-600 bg-white/50 hover:bg-white border border-stone-200/60 shadow-sm hover:shadow-lg hover:text-orange-600 transition-all duration-300 transform hover:scale-105 flex items-center gap-2 backdrop-blur-sm text-sm lg:text-base"
              >
                <PlusCircle size={14} className="lg:w-4 lg:h-4" />
                <span>Publish</span>
              </button>
              
              <div className="w-px h-6 bg-gradient-to-b from-transparent via-stone-300 to-transparent mx-2"></div>
              
              <button 
                onClick={() => setShowAdModal(true)}
                className="px-3 lg:px-4 py-2 rounded-full font-semibold text-white bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 border border-orange-300 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 flex items-center gap-2 text-sm lg:text-base"
              >
                <DollarSign size={14} className="lg:w-4 lg:h-4" />
                <span>Advertise</span>
              </button>
              
              <button 
                onClick={() => setShowGuidesModal(true)}
                className="px-3 lg:px-4 py-2 rounded-full font-semibold text-white bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 border border-orange-300 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 flex items-center gap-2 text-sm lg:text-base"
              >
                <BookOpen size={14} className="lg:w-4 lg:h-4" />
                <span>Guides</span>
              </button>
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <button 
                onClick={() => setShowMobileMenu(true)}
                className="p-2.5 sm:p-3 rounded-2xl text-gray-600 hover:text-orange-600 hover:bg-gradient-to-r hover:from-orange-50 hover:to-amber-50 transition-all duration-300 border border-transparent hover:border-orange-200"
              >
                <Menu className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <MobileMenu />

      {/* Posts Section - Mobile Optimized */}
      <section className="py-12 sm:py-16 md:py-20 px-4 sm:px-6">
        <div className="w-full">
          {/* Enhanced Section Header */}
          <div className="text-center mb-12 sm:mb-16 md:mb-20 relative">
            <div className="absolute inset-0 bg-gradient-to-r from-orange-100/20 via-amber-100/30 to-rose-100/20 rounded-3xl blur-3xl"></div>
            <div className="relative z-10 py-6 sm:py-8">
              <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-gray-800 mb-4 sm:mb-6 md:mb-8 leading-tight px-4">
                <span className="bg-gradient-to-r from-orange-600 via-amber-600 via-red-600 to-rose-600 bg-clip-text text-transparent">
                  Featured
                </span>{' '}
                <span className="bg-gradient-to-r from-gray-700 to-gray-800 bg-clip-text text-transparent">Travel Stories</span>
              </h2>
              <p className="text-lg sm:text-xl md:text-2xl text-gray-600 max-w-4xl mx-auto leading-relaxed font-medium px-4">
                Embark on extraordinary journeys through the eyes of fellow travelers
              </p>
              <p className="text-base sm:text-lg text-orange-600 mt-2 font-medium px-4">
                From hidden gems to iconic destinations, discover the world one story at a time
              </p>
            </div>
          </div>

          {/* Posts Grid - Enhanced Mobile Layout */}
          {renderPosts()}
        </div>
      </section>

      {/* Enhanced Modals */}
      <Suspense fallback={
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-2xl flex items-center gap-4 mx-4">
            <Loader size={24} className="animate-spin text-orange-500" />
            <span className="text-gray-700 font-medium">Loading...</span>
          </div>
        </div>
      }>
        {showAdModal && (
          <AdModal 
            onClose={() => {
              setShowAdModal(false);
              // Check if a new ad was placed via test button
              const savedAd = localStorage.getItem('currentAd');
              if (savedAd) {
                const parsedAd = JSON.parse(savedAd);
                setCurrentAd(parsedAd);
              }
            }}
            adPlans={adPlans}
            selectedPlan={selectedPlan}
            onPlanSelect={handlePlanSelect}
            adFormData={adFormData}
            onInputChange={handleAdInputChange}
            onImageUpload={handleImageUpload}
            imagePreview={imagePreview}
            imageError={imageError}
            onSubmit={handleAdSubmit}
            images={images}
            removeImage={removeImage}
          />
        )}
        {showGuidesModal && (
          <GuidesModal 
            onClose={() => setShowGuidesModal(false)}
            onPurchase={handleGuidePurchase}
          />
        )}
      </Suspense>
    </div>
  );
};

export default HomePage;
