import React, { useState } from 'react';
import { X, BookOpen, Star, MapPin, Clock, DollarSign, User, Filter, Search, Download, Eye, ShoppingCart } from 'lucide-react';
import worldMapPinLogo from '../assets/worldmappin_claim_logo.png';
import worldMapPinIcon from '../assets/worldmappin_globepin_trans.png';

const GuidesModal = ({ onClose, guides: propGuides, onPurchase }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [priceRange, setPriceRange] = useState('All');

  // Mock guides data if not provided
  const mockGuides = [
    {
      id: 1,
      title: "Complete Guide to Backpacking Southeast Asia",
      author: "traveler123",
      description: "A comprehensive 50-page guide covering everything from budget planning to hidden gems across Thailand, Vietnam, Cambodia, and Laos.",
      price: 15,
      rating: 4.8,
      reviews: 127,
      duration: "2-3 weeks",
      category: "Adventure",
      image: "https://images.unsplash.com/photo-1528127269322-539801943592?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
      preview: "This guide includes detailed itineraries, budget breakdowns, accommodation recommendations, and insider tips for making the most of your Southeast Asian adventure...",
      pages: 50,
      downloads: 892
    },
    {
      id: 2,
      title: "Food Lover's Guide to Tokyo",
      author: "foodieexplorer",
      description: "Discover authentic local eateries, street food spots, and hidden culinary gems in Tokyo with this insider's guide.",
      price: 12,
      rating: 4.9,
      reviews: 203,
      duration: "1 week",
      category: "Food",
      image: "https://images.unsplash.com/photo-1554797589-7241bb691973?w=400",
      preview: "From hole-in-the-wall ramen shops to exclusive sushi experiences, this guide reveals Tokyo's best-kept culinary secrets...",
      pages: 35,
      downloads: 1247
    },
    {
      id: 3,
      title: "Digital Nomad's Guide to Bali",
      author: "nomadlife",
      description: "Work remotely from paradise with this comprehensive guide to Bali's best coworking spaces, wifi spots, and affordable living.",
      price: 20,
      rating: 4.7,
      reviews: 89,
      duration: "1-6 months",
      category: "Digital Nomad",
      image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400",
      preview: "Everything you need to know about living and working in Bali, from visa requirements to the best neighborhoods for nomads...",
      pages: 42,
      downloads: 456
    },
    {
      id: 4,
      title: "Photography Guide to Iceland",
      author: "icelandpro",
      description: "Capture Iceland's stunning landscapes with this detailed photography guide including exact locations and best shooting times.",
      price: 25,
      rating: 4.9,
      reviews: 156,
      duration: "10-14 days",
      category: "Photography",
      image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400",
      preview: "Learn the secrets of photographing Iceland's waterfalls, northern lights, and dramatic landscapes from a professional photographer...",
      pages: 68,
      downloads: 634
    },
    {
      id: 5,
      title: "Budget Travel Europe: $30/Day",
      author: "budgetbackpacker",
      description: "Travel across Europe on a shoestring budget with this detailed guide to cheap accommodations, transportation, and food.",
      price: 10,
      rating: 4.6,
      reviews: 298,
      duration: "1-3 months",
      category: "Budget",
      image: "https://images.unsplash.com/photo-1467269204594-9661b134dd2b?w=400",
      preview: "Discover how to explore 15 European countries for under $30 per day, including money-saving tips and free activities...",
      pages: 38,
      downloads: 1832
    },
    {
      id: 6,
      title: "Solo Female Travel Safety Guide",
      author: "safetravels",
      description: "Essential safety tips and strategies for women traveling alone, covering destinations worldwide.",
      price: 18,
      rating: 4.8,
      reviews: 445,
      duration: "Any",
      category: "Safety",
      image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=400",
      preview: "Stay safe while exploring the world solo with practical advice from experienced female travelers...",
      pages: 45,
      downloads: 2156
    }
  ];

  const guides = propGuides || mockGuides;
  const categories = ['All', 'Adventure', 'Food', 'Digital Nomad', 'Photography', 'Budget', 'Safety', 'Culture'];
  const priceRanges = ['All', 'Under $15', '$15-$25', 'Over $25'];

  const filteredGuides = guides.filter(guide => {
    const matchesSearch = guide.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         guide.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || guide.category === selectedCategory;
    const matchesPrice = priceRange === 'All' || 
                        (priceRange === 'Under $15' && guide.price < 15) ||
                        (priceRange === '$15-$25' && guide.price >= 15 && guide.price <= 25) ||
                        (priceRange === 'Over $25' && guide.price > 25);
    
    return matchesSearch && matchesCategory && matchesPrice;
  });

  const isPurchased = (guideId) => {
    const purchased = JSON.parse(localStorage.getItem('purchasedGuides') || '[]');
    return purchased.some(p => p.id === guideId);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-orange-200/50 w-full max-w-6xl max-h-[90vh] overflow-hidden relative">
        {/* Background Elements */}
        <div className="absolute inset-0 bg-gradient-to-br from-orange-50/50 via-amber-50/30 to-rose-50/40"></div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-orange-100/30 to-amber-100/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-br from-amber-100/20 to-rose-100/15 rounded-full blur-2xl"></div>
        
        {/* Header */}
        <div className="relative z-10 flex items-center justify-between p-6 border-b border-orange-200/50">
          <div className="flex items-center gap-4">
            <div className="bg-white/80 backdrop-blur-sm p-3 rounded-2xl shadow-lg border border-white/40">
              <img 
                src={worldMapPinIcon} 
                alt="WorldMapPin Icon" 
                className="h-6 w-6 drop-shadow-sm"
              />
            </div>
            <div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
                Travel Guides Marketplace
              </h2>
              <p className="text-gray-600">Expert guides from experienced travelers</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-full bg-transparent hover:bg-orange-50 text-gray-500 hover:text-orange-600 transition-all duration-300 transform hover:scale-110 focus:outline-none focus:ring-0"
          >
            <X size={24} />
          </button>
        </div>

        {/* Filters */}
        <div className="relative z-10 p-6 border-b border-orange-200/50 bg-gradient-to-r from-orange-50/50 to-amber-50/30">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search guides..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-orange-200/50 bg-white/80 text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all duration-300"
              />
            </div>

            {/* Category Filter */}
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="pl-10 pr-8 py-3 rounded-xl border border-orange-200/50 bg-white/80 text-gray-800 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all duration-300 appearance-none cursor-pointer"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Price Filter */}
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              <select
                value={priceRange}
                onChange={(e) => setPriceRange(e.target.value)}
                className="pl-10 pr-8 py-3 rounded-xl border border-orange-200/50 bg-white/80 text-gray-800 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all duration-300 appearance-none cursor-pointer"
              >
                {priceRanges.map(range => (
                  <option key={range} value={range}>{range}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Guides Grid */}
        <div className="relative z-10 p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {filteredGuides.length === 0 ? (
            <div className="text-center py-12">
              <BookOpen size={48} className="mx-auto mb-4 text-gray-400" />
              <p className="text-xl text-gray-600 mb-2">No guides found</p>
              <p className="text-gray-500">Try adjusting your search or filters</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredGuides.map((guide) => (
                <div key={guide.id} className="bg-white/70 rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-orange-200/30">
                  {/* Guide Image */}
                  <div className="relative h-48 overflow-hidden">
                    <img 
                      src={guide.image} 
                      alt={guide.title}
                      className="w-full h-full object-cover transition-transform duration-300 hover:scale-110"
                    />
                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full">
                      <div className="flex items-center gap-1">
                        <Star className="text-yellow-500 fill-current" size={14} />
                        <span className="text-sm font-semibold">{guide.rating}</span>
                        <span className="text-xs text-gray-500">({guide.reviews})</span>
                      </div>
                    </div>
                    <div className="absolute top-4 left-4 bg-gradient-to-r from-orange-500 to-amber-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                      {guide.category}
                    </div>
                  </div>

                  {/* Guide Content */}
                  <div className="p-6">
                    <h3 className="text-lg font-bold text-gray-800 mb-2 line-clamp-2 h-14">
                      {guide.title}
                    </h3>
                    
                    <div className="flex items-center gap-2 mb-3 text-sm text-gray-600">
                      <User size={14} />
                      <span>by {guide.author}</span>
                    </div>

                    <p className="text-gray-600 text-sm mb-4 line-clamp-3 h-16">
                      {guide.description}
                    </p>

                    {/* Guide Stats */}
                    <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                      <div className="flex items-center gap-1">
                        <Clock size={12} />
                        <span>{guide.duration}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Download size={12} />
                        <span>{guide.downloads}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <BookOpen size={12} />
                        <span>{guide.pages} pages</span>
                      </div>
                    </div>

                    {/* Price and Action */}
                    <div className="flex items-center justify-between">
                      <div className="text-2xl font-black text-orange-600">
                        ${guide.price}
                      </div>
                      
                      {isPurchased(guide.id) ? (
                        <div className="flex items-center gap-2 px-4 py-2 bg-green-100 text-green-700 rounded-xl border border-green-200">
                          <Eye size={16} />
                          <span className="font-semibold">Owned</span>
                        </div>
                      ) : (
                        <button
                          onClick={() => onPurchase(guide)}
                          className="px-4 py-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-semibold rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center gap-2"
                        >
                          <ShoppingCart size={16} />
                          Buy Now
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="relative z-10 p-6 border-t border-orange-200/50 bg-gradient-to-r from-orange-50/50 to-amber-50/30">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-sm text-gray-600">
              Showing {filteredGuides.length} of {guides.length} guides
            </div>
            <div className="flex items-center gap-4 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <Shield className="text-green-500" size={16} />
                <span>Secure payments via Hive Keychain</span>
              </div>
              <div className="flex items-center gap-2">
                <Download className="text-blue-500" size={16} />
                <span>Instant download after purchase</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Shield icon component (since it's not in lucide-react by default)
const Shield = ({ className, size }) => (
  <svg 
    className={className} 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  </svg>
);

export default GuidesModal;