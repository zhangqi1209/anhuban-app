import React, { useState } from 'react';
import { Search, Mic, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface SearchBoxProps {
  placeholder?: string;
  onSearch?: (query: string) => void;
  className?: string;
}

const SearchBox: React.FC<SearchBoxProps> = ({ 
  placeholder = '输入关键词查询...', 
  onSearch,
  className = ''
}) => {
  const { isElderlyMode, setVoiceStatus, showToast } = useApp();
  const [query, setQuery] = useState('');
  const [isListening, setIsListening] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch?.(query.trim());
    }
  };

  const handleVoiceSearch = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      showToast('您的设备不支持语音输入', 'error');
      return;
    }

    if (isListening) {
      setIsListening(false);
      setVoiceStatus('idle');
      return;
    }

    setIsListening(true);
    setVoiceStatus('listening');

    // 模拟语音输入
    setTimeout(() => {
      setVoiceStatus('processing');
      setTimeout(() => {
        const mockVoiceInput = '查询养老机构';
        setQuery(mockVoiceInput);
        setIsListening(false);
        setVoiceStatus('idle');
        onSearch?.(mockVoiceInput);
        showToast('语音识别成功', 'success');
      }, 1500);
    }, 2000);
  };

  const clearQuery = () => {
    setQuery('');
  };

  return (
    <form onSubmit={handleSubmit} className={`relative ${className}`}>
      <div className={`
        relative flex items-center bg-white rounded-2xl shadow-md border-2 transition-all
        ${isListening ? 'border-red-400 ring-2 ring-red-100' : 'border-gray-200 focus-within:border-primary-400 focus-within:ring-2 focus-within:ring-primary-100'}
      `}>
        <Search className={`absolute left-4 text-gray-400 ${isElderlyMode ? 'w-6 h-6' : 'w-5 h-5'}`} />
        
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          className={`
            w-full bg-transparent outline-none text-gray-700 placeholder-gray-400
            ${isElderlyMode ? 'py-4 pl-14 pr-24 text-lg' : 'py-3 pl-12 pr-20 text-base'}
          `}
        />

        {/* 清除按钮 */}
        {query && (
          <button
            type="button"
            onClick={clearQuery}
            className="absolute right-14 p-1 text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* 语音按钮 */}
        <button
          type="button"
          onClick={handleVoiceSearch}
          className={`
            absolute right-3 p-2 rounded-xl transition-all
            ${isListening 
              ? 'bg-red-500 text-white animate-pulse' 
              : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
            }
          `}
        >
          <Mic className={`${isElderlyMode ? 'w-6 h-6' : 'w-5 h-5'} ${isListening ? 'animate-bounce' : ''}`} />
        </button>
      </div>

      {/* 语音输入提示 */}
      {isListening && (
        <div className="absolute top-full left-0 right-0 mt-2 p-3 bg-red-50 rounded-xl border border-red-200">
          <div className="flex items-center justify-center space-x-2">
            <div className="flex items-end space-x-1 h-6">
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className="w-1 bg-red-500 rounded-full sound-wave"
                  style={{ animationDelay: `${i * 0.1}s` }}
                />
              ))}
            </div>
            <span className="text-red-600 font-medium">正在聆听...</span>
          </div>
        </div>
      )}
    </form>
  );
};

export default SearchBox;
