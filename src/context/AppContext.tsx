import React, { createContext, useContext, useState, useCallback } from 'react';
import type { User, TabType, VoiceStatus } from '../types';
import { mockUser } from '../data/mockData';

interface AppContextType {
  // 用户状态
  user: User | null;
  setUser: (user: User | null) => void;
  
  // 当前标签页
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  
  // 爸妈模式
  isElderlyMode: boolean;
  toggleElderlyMode: () => void;
  
  // 语音状态
  voiceStatus: VoiceStatus;
  setVoiceStatus: (status: VoiceStatus) => void;
  
  // 紧急呼叫
  showEmergencyModal: boolean;
  setShowEmergencyModal: (show: boolean) => void;
  
  // 搜索查询
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  
  // 加载状态
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  
  // 提示消息
  toast: { message: string; type: 'success' | 'error' | 'info' } | null;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  hideToast: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(mockUser);
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [isElderlyMode, setIsElderlyMode] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState<VoiceStatus>('idle');
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const toggleElderlyMode = useCallback(() => {
    setIsElderlyMode(prev => !prev);
  }, []);

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3000);
  }, []);

  const hideToast = useCallback(() => {
    setToast(null);
  }, []);

  return (
    <AppContext.Provider
      value={{
        user,
        setUser,
        activeTab,
        setActiveTab,
        isElderlyMode,
        toggleElderlyMode,
        voiceStatus,
        setVoiceStatus,
        showEmergencyModal,
        setShowEmergencyModal,
        searchQuery,
        setSearchQuery,
        isLoading,
        setIsLoading,
        toast,
        showToast,
        hideToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
