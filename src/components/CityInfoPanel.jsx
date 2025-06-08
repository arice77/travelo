import React, { useState } from 'react';
import { X, MapPin, Globe, Star, Camera, Navigation, Users, Clock, ExternalLink, Calendar, MessageCircle, Heart, Send, CheckCircle, ImageIcon, ChevronLeft, ChevronRight, Upload, Plus } from 'lucide-react';

/**
 * CityInfoPanel Component
 * Renders a responsive info panel displaying detailed city information
 * with social features: posts, check-ins, and photo gallery
 * 
 * @param {Object} city - The selected city object with all properties
 * @param {boolean} isOpen - Boolean to control panel visibility
 * @param {Function} onClose - Callback function to close the panel
 */
const CityInfoPanel = ({ city, isOpen, onClose, onCloseAndReset }) => {
  // State management
  const [activeTab, setActiveTab] = useState('details');
  const [newPost, setNewPost] = useState('');
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [newComment, setNewComment] = useState('');
  const [commentPostId, setCommentPostId] = useState(null);
  
  // Don't render if panel is not open or no city is selected
  if (!isOpen || !city) return null;

  // Mock current user - in real app this would come from auth context
  const currentUser = {
    id: 'current_user',
    name: localStorage.getItem('username') || 'Anonymous User',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&w=100&q=80'
  };

  // Format population number with commas
  const formatPopulation = (population) => {
    return new Intl.NumberFormat().format(population);
  };

  // Get tag color based on tag type
  const getTagColor = (tag) => {
    const tagColors = {
      urban: 'bg-blue-100 text-blue-800',
      culture: 'bg-purple-100 text-purple-800',
      art: 'bg-pink-100 text-pink-800',
      historic: 'bg-amber-100 text-amber-800',
      nature: 'bg-green-100 text-green-800',
      beaches: 'bg-cyan-100 text-cyan-800',
      food: 'bg-red-100 text-red-800',
      technology: 'bg-gray-100 text-gray-800',
      romance: 'bg-rose-100 text-rose-800',
      entertainment: 'bg-indigo-100 text-indigo-800',
      luxury: 'bg-yellow-100 text-yellow-800',
      festival: 'bg-violet-100 text-violet-800',
      mountains: 'bg-stone-100 text-stone-800',
      desert: 'bg-orange-100 text-orange-800',
      architecture: 'bg-slate-100 text-slate-800'
    };
    return tagColors[tag] || 'bg-gray-100 text-gray-800';
  };

  // Format time ago
  const timeAgo = (timestamp) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInSeconds = Math.floor((now - time) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    return `${Math.floor(diffInSeconds / 86400)}d ago`;
  };

  // Handle post submission
  const handlePostSubmit = () => {
    if (!newPost.trim()) return;
    
    const post = {
      id: `post_${Date.now()}`,
      user: currentUser,
      content: newPost,
      timestamp: new Date().toISOString(),
      likes: 0,
      comments: []
    };
    
    // In real app, this would be an API call
    city.posts.unshift(post);
    setNewPost('');
    alert('Post added successfully!');
  };

  // Handle check-in
  const handleCheckIn = () => {
    if (isCheckedIn) return;
    
    const checkIn = {
      userId: currentUser.id,
      userName: currentUser.name,
      avatar: currentUser.avatar
    };
    
    // In real app, this would be an API call
    city.visitedBy.push(checkIn);
    setIsCheckedIn(true);
    alert('Checked in successfully!');
  };

  // Handle like
  const handleLike = (postId) => {
    const post = city.posts.find(p => p.id === postId);
    if (post) {
      post.likes += 1;
      // Force re-render by creating new array
      city.posts = [...city.posts];
    }
  };

  // Handle comment
  const handleComment = (postId) => {
    if (!newComment.trim()) return;
    
    const comment = {
      user: currentUser.id,
      name: currentUser.name,
      comment: newComment,
      timestamp: new Date().toISOString()
    };
    
    const post = city.posts.find(p => p.id === postId);
    if (post) {
      post.comments.push(comment);
      setNewComment('');
      setCommentPostId(null);
    }
  };

  return (
    <>
      {/* Enhanced Backdrop overlay */}
      <div 
        className="fixed inset-0 bg-gradient-to-br from-black/60 via-orange-900/30 to-amber-900/40 backdrop-blur-sm z-[2000] md:hidden"
        onClick={onClose}
      />
      
      {/* Enhanced Info Panel */}
      <div className={`
        fixed bottom-0 left-0 right-0 
        md:fixed md:top-4 md:right-4 md:bottom-4 md:left-auto
        md:w-[460px] md:max-w-[90vw]
        bg-white/95 backdrop-blur-xl rounded-t-3xl md:rounded-3xl 
        shadow-2xl border border-white/20 z-[2001]
        transform transition-all duration-500 ease-out
        max-h-[90vh] md:max-h-[calc(100vh-2rem)]
        flex flex-col
        ${isOpen ? 'translate-y-0 scale-100' : 'translate-y-full md:translate-y-0 md:translate-x-full md:scale-95'}
      `}>
        {/* Enhanced Panel Header with Tabs */}
        <div className="relative flex-shrink-0">
          <div className="absolute inset-0 bg-gradient-to-r from-orange-500/20 via-amber-500/20 to-rose-500/20 rounded-t-3xl md:rounded-t-3xl"></div>
          <div className="relative border-b border-gradient-to-r from-orange-200/50 via-amber-200/50 to-rose-200/50">
            {/* Header */}
            <div className="flex items-center justify-between p-6 pb-4">
              <div className="flex items-center space-x-3">
                <div className="bg-gradient-to-br from-orange-500 via-amber-500 to-orange-600 p-2 rounded-xl shadow-lg">
                  <MapPin className="w-5 h-5 text-white" />
                </div>
                <h2 className="text-xl font-bold bg-gradient-to-r from-orange-600 via-amber-600 to-orange-700 bg-clip-text text-transparent">
                  {city.name}
                </h2>
              </div>
              
              {/* Enhanced Close Button */}
              <button
                onClick={() => {
                  onClose();
                  if (onCloseAndReset) {
                    onCloseAndReset();
                  }
                }}
                className="p-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 rounded-xl transition-all duration-300 transform hover:scale-110 border border-orange-300 hover:border-orange-400 shadow-lg hover:shadow-xl"
                aria-label="Close panel"
              >
                <X className="w-5 h-5 text-white transition-colors duration-300" />
              </button>
            </div>

            {/* Tab Navigation */}
            <div className="flex space-x-2 px-4 pb-2">
              {[
                { id: 'details', label: 'Details', icon: Globe },
                { id: 'posts', label: 'Posts', icon: MessageCircle },
                { id: 'checkins', label: 'Check-ins', icon: Users },
                { id: 'photos', label: 'Photos', icon: ImageIcon }
              ].map(tab => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center space-x-1.5 px-3 py-2 rounded-xl font-medium transition-all duration-300 whitespace-nowrap flex-shrink-0 border ${
                      activeTab === tab.id
                        ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-lg border-orange-400'
                        : 'bg-white/80 text-orange-600 border-orange-200 hover:bg-white hover:text-orange-700 hover:border-orange-300 shadow-sm'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-xs md:text-sm font-semibold">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Enhanced Panel Content with Scrolling */}
        <div className="flex-1 overflow-y-auto min-h-0">
          <div className="p-4 md:p-6">
            
            {/* Details Tab */}
            {activeTab === 'details' && (
              <div className="space-y-6">
                {/* Hero Image */}
                {city.imageUrl && (
                  <div className="relative rounded-2xl overflow-hidden shadow-xl bg-gradient-to-br from-orange-100 to-amber-100">
                    <img 
                      src={city.imageUrl} 
                      alt={city.name}
                      className="w-full h-48 object-cover"
                      onError={(e) => {
                        console.log(`Failed to load image for ${city.name}:`, city.imageUrl);
                        e.target.style.display = 'none';
                      }}
                      onLoad={(e) => {
                        console.log(`Successfully loaded image for ${city.name}`);
                      }}
                    />
                    {/* Fallback content */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center text-orange-700">
                        <Camera size={32} className="mx-auto mb-2 opacity-50" />
                        <p className="text-sm font-medium opacity-75">{city.name}</p>
                      </div>
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"></div>
                    <div className="absolute bottom-4 left-4 text-white">
                      <h1 className="text-2xl font-black mb-1 drop-shadow-lg">
                        {city.name}
                      </h1>
                      <div className="flex items-center space-x-2">
                        <Globe className="w-4 h-4" />
                        <span className="text-sm font-medium">{city.country}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Tagline */}
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-orange-100/50 via-amber-100/60 to-rose-100/50 rounded-2xl blur-sm"></div>
                  <div className="relative bg-gradient-to-r from-orange-50/80 via-amber-50/90 to-rose-50/80 backdrop-blur-sm p-5 rounded-2xl border border-gradient-to-r from-orange-200/50 via-amber-200/50 to-rose-200/50">
                    <div className="flex items-center justify-center mb-2">
                      <Star className="w-5 h-5 text-orange-500 mr-2" />
                      <span className="text-sm font-bold text-orange-700 uppercase tracking-wide">Featured</span>
                    </div>
                    <p className="text-orange-800 font-bold text-center text-lg leading-relaxed">
                      "{city.tagline}"
                    </p>
                  </div>
                </div>

                {/* Description */}
                {city.description && (
                  <div className="bg-white/60 backdrop-blur-sm p-5 rounded-2xl border border-white/30 shadow-lg">
                    <p className="text-gray-700 leading-relaxed">
                      {city.description}
                    </p>
                  </div>
                )}

                {/* Tags */}
                {city.tags && city.tags.length > 0 && (
                  <div className="bg-white/60 backdrop-blur-sm p-5 rounded-2xl border border-white/30 shadow-lg">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="bg-gradient-to-br from-orange-500 to-amber-500 p-2 rounded-xl">
                        <Star className="w-4 h-4 text-white" />
                      </div>
                      <h3 className="text-sm font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent uppercase tracking-wide">
                        Highlights
                      </h3>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {city.tags.map((tag, index) => (
                        <span 
                          key={index}
                          className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide ${getTagColor(tag)}`}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-4">
                  {/* Population */}
                  {city.population && (
                    <div className="bg-white/60 backdrop-blur-sm p-4 rounded-2xl border border-white/30 shadow-lg text-center">
                      <Users className="w-6 h-6 text-orange-500 mx-auto mb-2" />
                      <div className="text-lg font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
                        {formatPopulation(city.population)}
                      </div>
                      <div className="text-xs text-gray-500 uppercase tracking-wide font-medium">Population</div>
                    </div>
                  )}

                  {/* Timezone */}
                  {city.timezone && (
                    <div className="bg-white/60 backdrop-blur-sm p-4 rounded-2xl border border-white/30 shadow-lg text-center">
                      <Clock className="w-6 h-6 text-orange-500 mx-auto mb-2" />
                      <div className="text-sm font-bold text-gray-800">
                        {city.timezone}
                      </div>
                      <div className="text-xs text-gray-500 uppercase tracking-wide font-medium">Timezone</div>
                    </div>
                  )}
                </div>

                {/* Best Time to Visit */}
                {city.bestTimeToVisit && (
                  <div className="bg-white/60 backdrop-blur-sm p-5 rounded-2xl border border-white/30 shadow-lg">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="bg-gradient-to-br from-orange-500 to-amber-500 p-2 rounded-xl">
                        <Calendar className="w-4 h-4 text-white" />
                      </div>
                      <h3 className="text-sm font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent uppercase tracking-wide">
                        Best Time to Visit
                      </h3>
                    </div>
                    <p className="text-gray-700 font-medium">
                      {city.bestTimeToVisit}
                    </p>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex space-x-3 pt-2">
                  {city.website && (
                    <button 
                      onClick={() => window.open(city.website, '_blank')}
                      className="flex-1 bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 hover:from-orange-600 hover:via-amber-600 hover:to-orange-700 text-white py-3 px-4 rounded-2xl font-bold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center justify-center gap-2 text-sm md:text-base"
                    >
                      <ExternalLink size={16} />
                      <span className="truncate">Visit Website</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Posts Tab */}
            {activeTab === 'posts' && (
              <div className="space-y-4">
                {/* Add Post Section */}
                <div className="bg-white/60 backdrop-blur-sm p-4 rounded-2xl border border-white/30 shadow-lg">
                  <div className="flex items-start space-x-3">
                    <img 
                      src={currentUser.avatar} 
                      alt={currentUser.name}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <div className="flex-1">
                      <textarea
                        value={newPost}
                        onChange={(e) => setNewPost(e.target.value)}
                        placeholder={`Share your experience in ${city.name}...`}
                        className="w-full p-3 border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                        rows="3"
                      />
                      <div className="flex justify-end mt-2">
                        <button
                          onClick={handlePostSubmit}
                          disabled={!newPost.trim()}
                          className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 disabled:from-gray-300 disabled:to-gray-400 text-white rounded-xl font-medium transition-all duration-300 disabled:cursor-not-allowed text-sm"
                        >
                          <Send className="w-4 h-4" />
                          <span>Post</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Posts Feed */}
                <div className="space-y-4">
                  {city.posts && city.posts.length > 0 ? (
                    city.posts.map((post) => (
                      <div key={post.id} className="bg-white/60 backdrop-blur-sm p-4 rounded-2xl border border-white/30 shadow-lg">
                        {/* Post Header */}
                        <div className="flex items-center space-x-3 mb-3">
                          <img 
                            src={post.user.avatar} 
                            alt={post.user.name}
                            className="w-10 h-10 rounded-full object-cover"
                          />
                          <div className="flex-1">
                            <div className="font-semibold text-gray-800">{post.user.name}</div>
                            <div className="text-sm text-gray-500">{timeAgo(post.timestamp)}</div>
                          </div>
                        </div>

                        {/* Post Content */}
                        <p className="text-gray-700 mb-3">{post.content}</p>

                        {/* Post Actions */}
                        <div className="flex items-center justify-between border-t border-gray-200 pt-3">
                          <div className="flex items-center space-x-4">
                            <button
                              onClick={() => handleLike(post.id)}
                              className="flex items-center space-x-2 text-gray-500 hover:text-red-500 transition-colors duration-300"
                            >
                              <Heart className="w-4 h-4" />
                              <span className="text-sm">{post.likes}</span>
                            </button>
                            <button
                              onClick={() => setCommentPostId(commentPostId === post.id ? null : post.id)}
                              className="flex items-center space-x-2 text-gray-500 hover:text-blue-500 transition-colors duration-300"
                            >
                              <MessageCircle className="w-4 h-4" />
                              <span className="text-sm">{post.comments.length}</span>
                            </button>
                          </div>
                        </div>

                        {/* Comments */}
                        {post.comments.length > 0 && (
                          <div className="mt-3 space-y-2 border-t border-gray-200 pt-3">
                            {post.comments.map((comment, index) => (
                              <div key={index} className="text-sm">
                                <span className="font-semibold text-gray-800">{comment.name}</span>
                                <span className="text-gray-600 ml-2">{comment.comment}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Add Comment */}
                        {commentPostId === post.id && (
                          <div className="mt-3 border-t border-gray-200 pt-3">
                            <div className="flex items-center space-x-2">
                              <input
                                type="text"
                                value={newComment}
                                onChange={(e) => setNewComment(e.target.value)}
                                placeholder="Add a comment..."
                                className="flex-1 p-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                              />
                              <button
                                onClick={() => handleComment(post.id)}
                                disabled={!newComment.trim()}
                                className="p-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 disabled:from-gray-300 disabled:to-gray-400 text-white rounded-xl transition-all duration-300 disabled:cursor-not-allowed"
                              >
                                <Send className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <MessageCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No posts yet. Be the first to share your experience!</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Check-ins Tab */}
            {activeTab === 'checkins' && (
              <div className="space-y-4">
                {/* Check-in Button */}
                <div className="bg-white/60 backdrop-blur-sm p-4 rounded-2xl border border-white/30 shadow-lg">
                  <div className="text-center">
                    <div className="mb-4">
                      <CheckCircle className="w-12 h-12 mx-auto text-green-500 mb-2" />
                      <h3 className="text-lg font-bold text-gray-800">Visit {city.name}</h3>
                      <p className="text-gray-600">Mark that you've been to this amazing destination</p>
                    </div>
                    <button
                      onClick={handleCheckIn}
                      disabled={isCheckedIn}
                      className={`px-6 py-3 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 text-sm md:text-base ${
                        isCheckedIn
                          ? 'bg-green-100 text-green-800 cursor-not-allowed'
                          : 'bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white shadow-lg hover:shadow-xl'
                      }`}
                    >
                      {isCheckedIn ? '✓ Checked In' : 'Check In Here'}
                    </button>
                  </div>
                </div>

                {/* Visitors List */}
                <div className="bg-white/60 backdrop-blur-sm p-4 rounded-2xl border border-white/30 shadow-lg">
                  <div className="flex items-center gap-2 mb-4">
                    <Users className="w-5 h-5 text-orange-500" />
                    <h3 className="text-lg font-bold text-gray-800">
                      {city.visitedBy?.length || 0} visitors
                    </h3>
                  </div>
                  
                  {city.visitedBy && city.visitedBy.length > 0 ? (
                    <div className="space-y-3">
                      {city.visitedBy.map((visitor, index) => (
                        <div key={index} className="flex items-center space-x-3 p-3 bg-orange-50 rounded-xl">
                          <img 
                            src={visitor.avatar} 
                            alt={visitor.userName}
                            className="w-10 h-10 rounded-full object-cover"
                          />
                          <div className="flex-1">
                            <div className="font-semibold text-gray-800">{visitor.userName}</div>
                            <div className="text-sm text-gray-500">Visited this destination</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6 text-gray-500">
                      <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No check-ins yet. Be the first to visit!</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Photos Tab */}
            {activeTab === 'photos' && (
              <div className="space-y-4">
                {/* Upload Photo Section */}
                <div className="bg-white/60 backdrop-blur-sm p-4 rounded-2xl border border-white/30 shadow-lg">
                  <div className="text-center">
                    <Upload className="w-12 h-12 mx-auto text-orange-500 mb-2" />
                    <h3 className="text-lg font-bold text-gray-800 mb-2">Share Your Photos</h3>
                    <p className="text-gray-600 mb-4">Upload photos from your visit to {city.name}</p>
                    <button className="px-6 py-3 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl text-sm md:text-base">
                      <Plus className="w-4 h-4 inline mr-2" />
                      Add Photo
                    </button>
                  </div>
                </div>

                {/* Photo Gallery */}
                {city.photos && city.photos.length > 0 ? (
                  <div>
                    {/* Current Photo */}
                    <div className="bg-white/60 backdrop-blur-sm rounded-2xl border border-white/30 shadow-lg overflow-hidden mb-4">
                      <div className="relative">
                        <img 
                          src={city.photos[photoIndex]?.url} 
                          alt={`${city.name} photo ${photoIndex + 1}`}
                          className="w-full h-64 object-cover"
                        />
                        
                        {/* Navigation Arrows */}
                        {city.photos.length > 1 && (
                          <>
                            <button
                              onClick={() => setPhotoIndex(photoIndex > 0 ? photoIndex - 1 : city.photos.length - 1)}
                              className="absolute left-2 top-1/2 transform -translate-y-1/2 p-2 bg-black/50 text-white rounded-full hover:bg-black/70 transition-all duration-300"
                            >
                              <ChevronLeft className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setPhotoIndex(photoIndex < city.photos.length - 1 ? photoIndex + 1 : 0)}
                              className="absolute right-2 top-1/2 transform -translate-y-1/2 p-2 bg-black/50 text-white rounded-full hover:bg-black/70 transition-all duration-300"
                            >
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </>
                        )}

                        {/* Photo Counter */}
                        <div className="absolute bottom-2 right-2 bg-black/50 text-white px-3 py-1 rounded-full text-sm">
                          {photoIndex + 1} / {city.photos.length}
                        </div>
                      </div>
                      
                      {/* Photo Info */}
                      <div className="p-4">
                        <div className="text-sm text-gray-600">
                          Uploaded by <span className="font-semibold">{city.photos[photoIndex]?.uploadedBy?.userName}</span>
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {timeAgo(city.photos[photoIndex]?.timestamp)}
                        </div>
                      </div>
                    </div>

                    {/* Photo Thumbnails */}
                    {city.photos.length > 1 && (
                      <div className="flex space-x-2 overflow-x-auto pb-2">
                        {city.photos.map((photo, index) => (
                          <button
                            key={photo.id}
                            onClick={() => setPhotoIndex(index)}
                            className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all duration-300 ${
                              index === photoIndex ? 'border-orange-500' : 'border-transparent'
                            }`}
                          >
                            <img 
                              src={photo.url} 
                              alt={`Thumbnail ${index + 1}`}
                              className="w-full h-full object-cover"
                            />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <ImageIcon className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No photos yet. Share the first photo of this destination!</p>
                  </div>
                )}
              </div>
            )}

          </div>
        </div>

        {/* Enhanced Mobile Handle Bar */}
        <div className="md:hidden flex justify-center py-3 flex-shrink-0">
          <div className="w-16 h-1.5 bg-gradient-to-r from-orange-300 via-amber-300 to-orange-300 rounded-full shadow-sm"></div>
        </div>
      </div>
    </>
  );
};

export default CityInfoPanel; 