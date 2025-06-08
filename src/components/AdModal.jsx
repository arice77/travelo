import React from 'react';
import { X, DollarSign, Target, Clock, Award, Image, Upload, Check, AlertTriangle } from 'lucide-react';
import worldMapPinLogo from '../assets/worldmappin_claim_logo.png';
import worldMapPinIcon from '../assets/worldmappin_globepin_trans.png';

const AdModal = ({ 
  onClose, 
  adPlans, 
  selectedPlan, 
  onPlanSelect, 
  adFormData, 
  onInputChange, 
  onImageUpload, 
  imagePreview, 
  imageError, 
  onSubmit,
  images,
  removeImage 
}) => {
  
  const categories = [
    'Travel', 'Food', 'Adventure', 'Culture', 'Photography', 
    'Accommodation', 'Transportation', 'Tours', 'Technology', 'Other'
  ];

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-orange-200/50 w-full max-w-4xl max-h-[90vh] overflow-hidden relative">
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
                Create Advertisement
              </h2>
              <p className="text-gray-600">Promote your business to travel enthusiasts</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-full bg-transparent hover:bg-orange-50 text-gray-500 hover:text-orange-600 transition-all duration-300 transform hover:scale-110 focus:outline-none focus:ring-0"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="relative z-10 p-6 overflow-y-auto max-h-[calc(90vh-80px)]">
          {/* Step 1: Plan Selection */}
          <div className="mb-8">
            <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <Award className="text-orange-500" size={20} />
              Choose Your Plan
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {adPlans.map((plan, index) => (
                <div 
                  key={index}
                  onClick={() => onPlanSelect(plan)}
                  className={`p-6 rounded-2xl border-2 cursor-pointer transition-all duration-300 transform hover:scale-105 hover:shadow-lg ${
                    selectedPlan?.name === plan.name 
                      ? 'border-orange-400 bg-gradient-to-br from-orange-50 to-amber-50 shadow-lg' 
                      : 'border-gray-200 bg-white/60 hover:border-orange-300'
                  }`}
                >
                  <div className="text-center">
                    <div className={`w-12 h-12 mx-auto mb-4 rounded-full flex items-center justify-center ${
                      plan.name === 'Basic' ? 'bg-blue-500' :
                      plan.name === 'Premium' ? 'bg-purple-500' : 'bg-green-500'
                    }`}>
                      <DollarSign className="text-white" size={24} />
                    </div>
                    <h4 className="text-xl font-bold text-gray-800 mb-2">{plan.name}</h4>
                    <div className="text-3xl font-black text-orange-600 mb-4">${plan.price}</div>
                    <ul className="text-sm text-gray-600 space-y-2">
                      {plan.features.map((feature, idx) => (
                        <li key={idx} className="flex items-center gap-2">
                          <Check size={16} className="text-green-500 flex-shrink-0" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Step 2: Ad Details Form */}
          {selectedPlan && (
            <form onSubmit={onSubmit} className="space-y-6">
              <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <Target className="text-orange-500" size={20} />
                Ad Details - {selectedPlan.name} Plan
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Company Name *</label>
                  <input
                    type="text"
                    name="companyName"
                    value={adFormData.companyName}
                    onChange={onInputChange}
                    required
                    placeholder="Your company name"
                    className="w-full px-4 py-3 rounded-xl border border-orange-200/50 bg-orange-50/30 text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all duration-300"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Website URL *</label>
                  <input
                    type="url"
                    name="websiteUrl"
                    value={adFormData.websiteUrl}
                    onChange={onInputChange}
                    required
                    placeholder="https://yourwebsite.com"
                    className="w-full px-4 py-3 rounded-xl border border-orange-200/50 bg-orange-50/30 text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all duration-300"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Description *</label>
                <textarea
                  name="description"
                  value={adFormData.description}
                  onChange={onInputChange}
                  required
                  placeholder="Describe your business or offer"
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border border-orange-200/50 bg-orange-50/30 text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all duration-300 resize-none"
                />
              </div>

              {selectedPlan.name !== 'Basic' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {selectedPlan.features.includes('Target audience selection') && (
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Target Audience</label>
                      <input
                        type="text"
                        name="targetAudience"
                        value={adFormData.targetAudience}
                        onChange={onInputChange}
                        placeholder="e.g., Adventure travelers, Food enthusiasts"
                        className="w-full px-4 py-3 rounded-xl border border-orange-200/50 bg-orange-50/30 text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all duration-300"
                      />
                    </div>
                  )}

                  {selectedPlan.features.includes('Category selection') && (
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Category</label>
                      <select
                        name="category"
                        value={adFormData.category}
                        onChange={onInputChange}
                        className="w-full px-4 py-3 rounded-xl border border-orange-200/50 bg-orange-50/30 text-gray-800 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all duration-300"
                      >
                        <option value="">Select category</option>
                        {categories.map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              )}

              {/* Image Upload Section */}
              {selectedPlan.name !== 'Basic' && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                    <Image size={16} />
                    {selectedPlan.name === 'Enterprise' ? 'Images (Multiple allowed)' : 'Image'}
                  </label>
                  
                  {!imagePreview && images.length === 0 && (
                    <div className="border-2 border-dashed border-orange-300 rounded-2xl p-8 text-center cursor-pointer hover:border-orange-400 hover:bg-orange-50/50 transition-all duration-300">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={onImageUpload}
                        multiple={selectedPlan.name === 'Enterprise'}
                        className="hidden"
                        id="image-upload"
                      />
                      <label htmlFor="image-upload" className="cursor-pointer">
                        <Upload size={32} className="mx-auto mb-4 text-orange-500" />
                        <p className="text-lg font-semibold text-gray-700 mb-2">Upload Image</p>
                        <p className="text-sm text-gray-500">PNG, JPG, GIF up to 5MB</p>
                      </label>
                    </div>
                  )}

                  {/* Image Preview */}
                  {imagePreview && (
                    <div className="relative rounded-2xl overflow-hidden shadow-lg">
                      <img src={imagePreview} alt="Preview" className="w-full h-64 object-cover" />
                      <button
                        type="button"
                        onClick={() => removeImage(0)}
                        className="absolute top-4 right-4 bg-red-500/80 hover:bg-red-600 text-white p-2 rounded-full transition-all duration-300 transform hover:scale-110"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  )}

                  {/* Multiple Images for Enterprise */}
                  {images.length > 0 && (
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {images.map((img, index) => (
                        <div key={index} className="relative rounded-xl overflow-hidden shadow-lg">
                          <img src={img} alt={`Preview ${index + 1}`} className="w-full h-32 object-cover" />
                          <button
                            type="button"
                            onClick={() => removeImage(index)}
                            className="absolute top-2 right-2 bg-red-500/80 hover:bg-red-600 text-white p-1 rounded-full transition-all duration-300 transform hover:scale-110"
                          >
                            <X size={12} />
                          </button>
                        </div>
                      ))}
                      {selectedPlan.name === 'Enterprise' && images.length < 5 && (
                        <div className="border-2 border-dashed border-orange-300 rounded-xl p-4 text-center cursor-pointer hover:border-orange-400 hover:bg-orange-50/50 transition-all duration-300">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={onImageUpload}
                            className="hidden"
                            id="additional-image-upload"
                          />
                          <label htmlFor="additional-image-upload" className="cursor-pointer">
                            <Upload size={24} className="mx-auto mb-2 text-orange-500" />
                            <p className="text-sm text-gray-600">Add More</p>
                          </label>
                        </div>
                      )}
                    </div>
                  )}

                  {imageError && (
                    <div className="flex items-center gap-2 text-red-600 text-sm mt-2">
                      <AlertTriangle size={16} />
                      {imageError}
                    </div>
                  )}
                </div>
              )}

              {/* Duration and Budget */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                    <Clock size={16} />
                    Duration
                  </label>
                  <input
                    type="text"
                    value={`${adFormData.duration} hours`}
                    readOnly
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-gray-600"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Budget (HIVE)</label>
                  <input
                    type="number"
                    name="adBudget"
                    value={adFormData.adBudget}
                    readOnly
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-gray-600"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex gap-4 pt-6 pb-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-all duration-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-6 py-4 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
                >
                  <DollarSign size={20} />
                  Pay ${selectedPlan.price} & Publish Ad
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdModal; 