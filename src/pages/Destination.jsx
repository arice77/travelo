import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Globe, ArrowLeft, MapPin, Users, Home, User, PlusCircle, Menu, X } from 'lucide-react';
import MapView from '../components/MapView';
import CityInfoPanel from '../components/CityInfoPanel';
import citiesData from '../data/cities.json';
import worldMapPinLogo from '../assets/worldmappin_claim_logo.png';
import worldMapPinIcon from '../assets/worldmappin_globepin_trans.png';

/**
 * Destination Page Component
 * Main page that displays an interactive world map with city destinations
 * Manages state for selected cities and info panel visibility
 */
const Destination = () => {
  // State management
  const [cities, setCities] = useState([]);
  const [selectedCity, setSelectedCity] = useState(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [mapController, setMapController] = useState(null);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const navigate = useNavigate();

  /**
   * Load cities data on component mount
   */
  useEffect(() => {
    try {
      // Simulate loading delay for better UX
      setTimeout(() => {
        setCities(citiesData);
        setIsLoading(false);
      }, 500);
    } catch (err) {
      setError('Failed to load cities data');
      setIsLoading(false);
    }
  }, []);

  /**
   * Handle marker click - opens info panel with selected city
   * @param {Object} city - The clicked city object
   */
  const handleMarkerClick = (city) => {
    setSelectedCity(city);
    setIsPanelOpen(true);
  };

  /**
   * Handle random city selection - zooms to random city and opens info panel
   * @param {Object} city - The randomly selected city object
   */
  const handleRandomCity = (city) => {
    setSelectedCity(city);
    setIsPanelOpen(true);
    
    // Add a small delay to ensure the panel opens smoothly
    setTimeout(() => {
      // You could add map zoom/pan logic here if needed
      // For now, the marker click will handle the positioning
    }, 100);
  };

  /**
   * Handle closing the info panel
   */
  const handleClosePanel = () => {
    setIsPanelOpen(false);
    // Keep selectedCity for potential future use, just close the panel
  };

  /**
   * Handle closing panel and resetting map view
   */
  const handleClosePanelAndReset = () => {
    // Reset map to initial position
    if (mapController) {
      mapController.resetView();
    }
  };

  /**
   * Mobile Menu Component
   */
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
                navigate('/home');
                setShowMobileMenu(false);
              }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-gray-50 hover:bg-orange-50 text-gray-700 hover:text-orange-600 transition-all duration-300 font-medium"
            >
              <Home size={20} />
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
            
            <button 
              onClick={() => {
                navigate('/publish');
                setShowMobileMenu(false);
              }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
            >
              <PlusCircle size={20} />
              <span>Publish Story</span>
            </button>
          </nav>

          {/* Stats in Mobile Menu */}
          <div className="mt-8 p-4 bg-orange-50/50 rounded-xl border border-orange-200/50">
            <div className="text-center mb-3">
              <h3 className="font-bold text-gray-800 text-sm uppercase tracking-wide">Quick Stats</h3>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-2xl font-black bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
                  {cities.length}
                </div>
                <div className="text-xs text-gray-600 font-medium uppercase tracking-wide">Cities</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-black bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
                  {new Set(cities.map(city => city.country)).size}
                </div>
                <div className="text-xs text-gray-600 font-medium uppercase tracking-wide">Countries</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  /**
   * Handle escape key press to close panel
   */
  useEffect(() => {
    const handleKeyPress = (event) => {
      if (event.key === 'Escape' && isPanelOpen) {
        handleClosePanel();
      }
    };

    document.addEventListener('keydown', handleKeyPress);
    return () => {
      document.removeEventListener('keydown', handleKeyPress);
    };
  }, [isPanelOpen]);

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-25 to-rose-50 flex items-center justify-center relative overflow-hidden">
        {/* Background Elements */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-orange-100/40 via-transparent to-transparent"></div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-amber-100/30 via-transparent to-transparent"></div>
        
        {/* Floating Elements - Mobile Optimized */}
        <div className="absolute top-8 sm:top-16 left-4 sm:left-8 w-24 h-24 sm:w-40 sm:h-40 bg-gradient-to-br from-orange-300/30 to-amber-300/20 rounded-full blur-2xl animate-pulse"></div>
        <div className="absolute bottom-8 sm:bottom-16 right-4 sm:right-8 w-32 h-32 sm:w-56 sm:h-56 bg-gradient-to-br from-rose-300/25 to-pink-300/15 rounded-full blur-3xl animate-pulse delay-1000"></div>
        
        <div className="text-center bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-6 sm:p-12 shadow-2xl border border-white/20 max-w-sm sm:max-w-md mx-4">
          <div className="bg-gradient-to-br from-orange-500 via-amber-500 to-orange-600 p-3 sm:p-4 rounded-xl sm:rounded-2xl mb-4 sm:mb-6 inline-block shadow-lg">
            <img 
              src={worldMapPinIcon} 
              alt="WorldMapPin Icon" 
              className="w-6 h-6 sm:w-8 sm:h-8 drop-shadow-sm animate-bounce"
            />
          </div>
          <h2 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-orange-600 via-amber-600 to-orange-700 bg-clip-text text-transparent mb-3 sm:mb-4">
            Loading Destinations
          </h2>
          <div className="animate-spin rounded-full h-6 w-6 sm:h-8 sm:w-8 border-b-2 border-orange-500 mx-auto mb-3 sm:mb-4"></div>
          <p className="text-gray-600 font-medium text-sm sm:text-base">Discovering amazing places around the world...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-25 to-rose-50 flex items-center justify-center relative overflow-hidden">
        {/* Background Elements */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-orange-100/40 via-transparent to-transparent"></div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-amber-100/30 via-transparent to-transparent"></div>
        
        <div className="text-center bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-6 sm:p-12 shadow-2xl border border-white/20 max-w-sm sm:max-w-md mx-4">
          <div className="text-red-500 text-4xl sm:text-6xl mb-4 sm:mb-6">🗺️</div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3 sm:mb-4">Oops! Something went wrong</h2>
          <p className="text-gray-600 mb-4 sm:mb-6 text-sm sm:text-base">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-6 sm:px-8 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl text-sm sm:text-base"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-screen bg-gradient-to-br from-orange-50 via-amber-25 to-rose-50 overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-orange-100/40 via-transparent to-transparent"></div>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-amber-100/30 via-transparent to-transparent"></div>
      
      {/* Floating Elements - Mobile Optimized */}
      <div className="absolute top-8 sm:top-16 left-4 sm:left-8 w-24 h-24 sm:w-40 sm:h-40 bg-gradient-to-br from-orange-300/20 to-amber-300/15 rounded-full blur-2xl animate-pulse"></div>
      <div className="absolute bottom-8 sm:bottom-16 right-4 sm:right-8 w-20 h-20 sm:w-32 sm:h-32 bg-gradient-to-br from-rose-300/15 to-pink-300/10 rounded-full blur-xl animate-pulse delay-1000"></div>

      {/* Enhanced Mobile-Optimized Navigation Header */}
      <nav className="absolute top-0 left-0 right-0 z-[1000] bg-white/80 backdrop-blur-xl shadow-lg border-b border-gradient-to-r from-orange-200/50 via-amber-200/50 to-rose-200/50">
        <div className="absolute inset-0 bg-gradient-to-r from-orange-50/30 via-amber-50/20 to-rose-50/30"></div>
        <div className="relative z-10 px-3 sm:px-4 py-2.5 sm:py-3 md:px-6 md:py-4">
          <div className="flex items-center justify-between">
            {/* Left Section - Logo & Back - Mobile Optimized */}
            <div className="flex items-center space-x-2 sm:space-x-4">
              <button 
                onClick={() => navigate('/home')}
                className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl text-orange-600 bg-gradient-to-r from-orange-50 to-amber-50 hover:from-orange-100 hover:to-amber-100 transition-all duration-300 border border-orange-200 hover:border-orange-300 shadow-sm hover:shadow-lg transform hover:scale-110"
              >
                <ArrowLeft size={16} className="sm:w-5 sm:h-5" />
              </button>
              
              <div className="flex items-center space-x-2 sm:space-x-3 cursor-pointer group" onClick={() => navigate('/home')}>
                <div className="bg-white/80 backdrop-blur-sm p-1.5 sm:p-2 rounded-lg sm:rounded-xl group-hover:scale-110 group-hover:rotate-3 transition-all duration-500 shadow-lg group-hover:shadow-xl border border-white/40">
                  <img 
                    src={worldMapPinIcon} 
                    alt="WorldMapPin Icon" 
                    className="w-6 h-6 sm:w-8 sm:h-8 drop-shadow-sm"
                  />
                </div>
                <div className="flex flex-col">
                  <span className="text-base sm:text-lg md:text-xl font-black bg-gradient-to-r from-orange-600 via-amber-600 to-orange-700 bg-clip-text text-transparent tracking-tight font-sans">
                    WORLDMAPPIN
                  </span>
                  <span className="text-xs text-orange-500/70 font-medium tracking-wide hidden sm:block">Destinations</span>
                </div>
              </div>
            </div>

            {/* Center Section - Page Title - Hidden on Mobile */}
            <div className="hidden lg:flex flex-col items-center">
              <h1 className="text-xl xl:text-2xl font-bold bg-gradient-to-r from-gray-700 to-gray-800 bg-clip-text text-transparent">
                Explore Destinations
              </h1>
              <p className="text-xs xl:text-sm text-gray-600 mt-1">
                Discover amazing cities around the world
              </p>
            </div>

            {/* Right Section - Navigation & Stats - Mobile Optimized */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Desktop Navigation Items */}
              <div className="hidden md:flex items-center gap-2">
                <button 
                  onClick={() => navigate('/home')}
                  className="px-2 lg:px-3 py-1.5 lg:py-2 rounded-lg lg:rounded-xl font-semibold text-stone-600 bg-white/50 hover:bg-white border border-stone-200/60 shadow-sm hover:shadow-lg hover:text-orange-600 transition-all duration-300 transform hover:scale-105 flex items-center gap-1.5 lg:gap-2 backdrop-blur-sm text-sm lg:text-base"
                >
                  <Home size={12} className="lg:w-4 lg:h-4" />
                  <span className="hidden lg:inline">Home</span>
                </button>
                
                <button 
                  onClick={() => navigate('/profile')}
                  className="px-2 lg:px-3 py-1.5 lg:py-2 rounded-lg lg:rounded-xl font-semibold text-stone-600 bg-white/50 hover:bg-white border border-stone-200/60 shadow-sm hover:shadow-lg hover:text-orange-600 transition-all duration-300 transform hover:scale-105 flex items-center gap-1.5 lg:gap-2 backdrop-blur-sm text-sm lg:text-base"
                >
                  <User size={12} className="lg:w-4 lg:h-4" />
                  <span className="hidden lg:inline">Profile</span>
                </button>
                
                <button 
                  onClick={() => navigate('/publish')}
                  className="px-2 lg:px-3 py-1.5 lg:py-2 rounded-lg lg:rounded-xl font-semibold text-white bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 border border-orange-300 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 flex items-center gap-1.5 lg:gap-2 text-sm lg:text-base"
                >
                  <PlusCircle size={12} className="lg:w-4 lg:h-4" />
                  <span className="hidden lg:inline">Publish</span>
                </button>
              </div>

              {/* Mobile City Counter */}
              <div className="bg-white/70 backdrop-blur-sm rounded-xl sm:rounded-2xl px-2 sm:px-3 md:px-4 py-1.5 sm:py-2 md:py-3 border border-white/20 shadow-lg">
                <div className="text-center">
                  <div className="text-sm sm:text-base md:text-xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
                    {cities.length}
                  </div>
                  <div className="text-xs text-gray-500 uppercase tracking-wide font-medium">
                    Cities
                  </div>
                </div>
              </div>

              {/* Mobile Menu Button */}
              <div className="md:hidden">
                <button 
                  onClick={() => setShowMobileMenu(true)}
                  className="p-2 rounded-xl text-gray-600 hover:text-orange-600 hover:bg-gradient-to-r hover:from-orange-50 hover:to-amber-50 transition-all duration-300 border border-transparent hover:border-orange-200"
                >
                  <Menu className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <MobileMenu />

      {/* Map Container - Mobile Optimized */}
      <div className="absolute top-16 sm:top-18 md:top-20 lg:top-24 left-0 right-0 bottom-0 rounded-t-2xl sm:rounded-t-3xl overflow-hidden shadow-2xl border-t border-white/20">
        <MapView
          cities={cities}
          onMarkerClick={handleMarkerClick}
          selectedCity={selectedCity}
          onRandomCity={handleRandomCity}
          onMapReady={setMapController}
        />
      </div>

      {/* City Info Panel */}
      <CityInfoPanel
        city={selectedCity}
        isOpen={isPanelOpen}
        onClose={handleClosePanel}
        onCloseAndReset={handleClosePanelAndReset}
      />

      {/* Enhanced Mobile-Optimized Quick Stats Footer */}
      <div className={`
        absolute bottom-3 sm:bottom-4 md:bottom-6 left-3 sm:left-4 md:left-6 z-[1000] 
        transition-all duration-500 transform
        ${isPanelOpen ? 'opacity-0 translate-y-4 md:opacity-100 md:translate-y-0' : 'opacity-100 translate-y-0'}
      `}>
        <div className="bg-white/80 backdrop-blur-xl rounded-xl sm:rounded-2xl p-3 sm:p-4 shadow-2xl border border-white/20 min-w-[160px] sm:min-w-[200px]">
          <div className="flex items-center gap-1.5 sm:gap-2 mb-2 sm:mb-3">
            <div className="bg-gradient-to-br from-orange-500 to-amber-500 p-1.5 sm:p-2 rounded-lg sm:rounded-xl">
              <Users size={12} className="sm:w-4 sm:h-4 text-white" />
            </div>
            <div className="text-xs sm:text-sm font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent uppercase tracking-wide">
              Quick Stats
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:gap-4">
            <div className="text-center">
              <div className="text-lg sm:text-xl md:text-2xl font-black bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
                {cities.length}
              </div>
              <div className="text-xs text-gray-600 font-medium uppercase tracking-wide">Cities</div>
            </div>
            <div className="text-center">
              <div className="text-lg sm:text-xl md:text-2xl font-black bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
                {new Set(cities.map(city => city.country)).size}
              </div>
              <div className="text-xs text-gray-600 font-medium uppercase tracking-wide">Countries</div>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Mobile-Optimized Help Hint */}
      {!selectedCity && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none z-[500] animate-fadeIn">
          <div className="bg-white/90 backdrop-blur-xl rounded-xl sm:rounded-2xl px-4 sm:px-6 md:px-8 py-4 sm:py-5 md:py-6 shadow-2xl border border-white/20 max-w-xs sm:max-w-sm md:max-w-md mx-3 sm:mx-4 text-center">
            <div className="bg-white/80 backdrop-blur-sm p-3 sm:p-4 rounded-xl sm:rounded-2xl mb-3 sm:mb-4 inline-block shadow-lg border border-white/40">
              <img 
                src={worldMapPinLogo} 
                alt="WorldMapPin Logo" 
                className="h-8 sm:h-10 md:h-12 w-auto drop-shadow-sm"
              />
            </div>
            <p className="text-gray-800 font-bold text-base sm:text-lg mb-2 sm:mb-3">
              🗺️ Discover Amazing Destinations!
            </p>
            <p className="text-gray-600 font-medium mb-1.5 sm:mb-2 text-sm sm:text-base">
              Click on any marker to explore a destination
            </p>
            <p className="text-xs sm:text-sm text-orange-600 font-medium">
              Or use the "Random City" button to discover something new
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Destination; 