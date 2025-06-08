import React, { useState } from 'react';
import { toast } from 'react-toastify'; 
import { KeychainSDK, KeychainKeyTypes } from 'keychain-sdk'; 
import { useNavigate } from 'react-router-dom';
import { Loader, ExternalLink } from 'lucide-react';
import worldMapPinLogo from './assets/worldmappin_claim_logo.png';
import 'react-toastify/dist/ReactToastify.css';

const LoginPage = () => {
  const [username, setUsername] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const navigate = useNavigate(); 

  const handleHiveKeyChainLogin = async () => {
    if (!window.hive_keychain) {
      toast.error('Please install Hive Keychain extension!');
      return;
    }
    if (!username) {
      toast.error('Enter your Hive Username!');
      return;
    }

    setIsLoggingIn(true);

    try {
      const keychain = new KeychainSDK(window);
      const loginParams = {
        data: {
          username,
          message: 'Login Request',
          method: KeychainKeyTypes.posting,
          title: 'Login',
        },
      };

      const login = await keychain.login(loginParams.data);
      if (login.success) {
        toast.success('Login successful!');
        console.log('Login successful:', { login });

        localStorage.setItem('username', username);
        localStorage.setItem('publicKey', login.data.key);

        navigate('/home');
      } else {
        toast.error('Login failed. Please try again.');
      }
    } catch (error) {
      console.error('Error while Hive Keychain Login:', error);
      toast.error('An error occurred. Please try again later.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-25 to-rose-50 font-inter w-full relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-orange-100/40 via-transparent to-transparent"></div>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-amber-100/30 via-transparent to-transparent"></div>
      
      {/* Floating Elements */}
      <div className="absolute top-16 left-8 w-32 h-32 md:w-40 md:h-40 bg-gradient-to-br from-orange-300/30 to-amber-300/20 rounded-full blur-2xl animate-pulse"></div>
      <div className="absolute bottom-16 right-8 w-40 h-40 md:w-56 md:h-56 bg-gradient-to-br from-rose-300/25 to-pink-300/15 rounded-full blur-3xl animate-pulse delay-1000"></div>
      <div className="absolute top-1/2 left-1/4 w-20 h-20 md:w-28 md:h-28 bg-gradient-to-br from-yellow-300/25 to-orange-300/15 rounded-full blur-xl animate-bounce"></div>
      <div className="absolute bottom-1/3 right-1/3 w-24 h-24 md:w-32 md:h-32 bg-gradient-to-br from-amber-300/20 to-orange-300/10 rounded-full blur-xl animate-pulse delay-500"></div>

      {/* Main Content */}
      <div className="flex justify-center items-center min-h-screen p-4 md:p-6 relative z-10">
        <div className="w-full max-w-md md:max-w-lg lg:max-w-xl">
          {/* Login Card */}
          <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 overflow-hidden">
            {/* Header Section */}
            <div className="bg-gradient-to-r from-orange-400 via-amber-500 to-rose-500 p-6 md:p-8 text-center relative">
              <div className="absolute inset-0 bg-gradient-to-tr from-yellow-400/30 via-orange-500/40 to-pink-500/30"></div>
              <div className="relative z-10">
                {/* Logo */}
                <div className="flex justify-center mb-6">
                  <div className="bg-white/80 backdrop-blur-md p-3 rounded-xl shadow-lg border border-white/40">
                    <img 
                      src={worldMapPinLogo} 
                      alt="WorldMapPin Logo" 
                      className="h-14 md:h-16 lg:h-18 w-auto drop-shadow-md"
                    />
                  </div>
                </div>
                
                <p className="text-white/90 text-lg md:text-xl font-medium">
                  Capture • Share • Explore
                </p>
              </div>
            </div>

            {/* Form Section */}
            <div className="p-6 md:p-8 lg:p-10">
              <div className="text-center mb-8">
                <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-2">
                  Welcome Back
                </h2>
                <p className="text-gray-600 text-sm md:text-base">
                  Sign in to continue your journey
                </p>
              </div>

              {/* Login Form */}
              <div className="space-y-6">
                {/* Username Input */}
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Enter your Hive Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleHiveKeyChainLogin();
                      }
                    }}
                    disabled={isLoggingIn}
                    className={`w-full px-4 md:px-6 py-3 md:py-4 text-base md:text-lg bg-white/90 backdrop-blur-sm border-2 border-orange-200 rounded-2xl transition-all duration-300 focus:outline-none focus:border-orange-500 focus:bg-white focus:scale-105 placeholder-gray-500 text-gray-800 font-medium shadow-lg ${
                      isLoggingIn ? 'opacity-60 cursor-not-allowed bg-gray-50' : 'hover:border-orange-300 hover:bg-white'
                    }`}
                  />
                </div>

                {/* Login Button */}
                <button
                  onClick={handleHiveKeyChainLogin}
                  disabled={isLoggingIn}
                  className={`w-full py-3 md:py-4 px-6 text-base md:text-lg font-bold rounded-2xl transition-all duration-500 transform shadow-lg ${
                    isLoggingIn
                      ? 'bg-gradient-to-r from-gray-400 to-gray-500 cursor-not-allowed'
                      : 'bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 hover:from-orange-600 hover:via-amber-600 hover:to-orange-700 hover:scale-105 hover:shadow-xl active:scale-95'
                  } text-white`}
                >
                  {isLoggingIn ? (
                    <div className="flex items-center justify-center gap-3">
                      <Loader size={20} className="animate-spin" />
                      <span>Connecting...</span>
                    </div>
                  ) : (
                    'Login with Hive Keychain'
                  )}
                </button>

                {/* Help Text */}
                {!isLoggingIn && (
                  <div className="text-center pt-4">
                    <p className="text-gray-600 text-sm md:text-base mb-4">
                      New to WorldMapPin? Get started with Hive Keychain
                    </p>
                    <a
                      href="https://hivekeychain.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl text-sm md:text-base"
                    >
                      <ExternalLink size={16} />
                      Get Started
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="text-center mt-8 px-4">
            <p className="text-gray-500 text-xs md:text-sm">
              © 2024 WorldMapPin. Discover the world through stories.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;