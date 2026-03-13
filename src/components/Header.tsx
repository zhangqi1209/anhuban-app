import React from 'react';
import { Shield, Mic, User } from 'lucide-react';
import { useApp } from '../context/AppContext';

const Header: React.FC = () => {
  const { user, isElderlyMode, toggleElderlyMode, setVoiceStatus, voiceStatus } = useApp();

  const handleVoiceClick = () => {
    if (voiceStatus === 'idle') {
      setVoiceStatus('listening');
      // 模拟语音识别
      setTimeout(() => {
        setVoiceStatus('processing');
        setTimeout(() => {
          setVoiceStatus('idle');
        }, 1500);
      }, 2000);
    } else {
      setVoiceStatus('idle');
    }
  };

  return (
    <header className="bg-gradient-to-r from-primary-600 to-secondary-600 text-white sticky top-0 z-50 shadow-lg">
      <div className="max-w-lg mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center space-x-2">
            <div className="bg-white/20 p-2 rounded-xl">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <h1 className={`font-bold ${isElderlyMode ? 'text-2xl' : 'text-xl'}`}>安护伴</h1>
              <p className={`text-white/80 ${isElderlyMode ? 'text-base' : 'text-xs'}`}>守护家人 · 安心相伴</p>
            </div>
          </div>

          {/* 右侧按钮 */}
          <div className="flex items-center space-x-2">
            {/* 语音按钮 */}
            <button
              onClick={handleVoiceClick}
              className={`p-2 rounded-full transition-all ${
                voiceStatus === 'listening' 
                  ? 'bg-red-500 animate-pulse' 
                  : 'bg-white/20 hover:bg-white/30'
              }`}
            >
              <Mic className={`w-5 h-5 ${voiceStatus === 'listening' ? 'animate-bounce' : ''}`} />
            </button>

            {/* 爸妈模式切换 */}
            <button
              onClick={toggleElderlyMode}
              className={`p-2 rounded-full transition-all ${
                isElderlyMode ? 'bg-yellow-400 text-yellow-900' : 'bg-white/20 hover:bg-white/30'
              }`}
              title={isElderlyMode ? '退出爸妈模式' : '切换爸妈模式'}
            >
              <span className="text-sm font-medium">
                {isElderlyMode ? '爸妈' : '标准'}
              </span>
            </button>

            {/* 用户头像 */}
            <button className="p-2 bg-white/20 rounded-full hover:bg-white/30 transition-all">
              {user?.avatar ? (
                <img src={user.avatar} alt="avatar" className="w-5 h-5 rounded-full" />
              ) : (
                <User className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
