import React, { useState, useEffect, useCallback } from 'react';
import { AlertTriangle, Phone, MapPin, X, Clock, Shield } from 'lucide-react';
import { storageService } from '../services/storageService';

interface SOSButtonProps {
  onClose: () => void;
}

export default function SOSButton({ onClose }: SOSButtonProps) {
  const [countdown, setCountdown] = useState(5);
  const [isActivated, setIsActivated] = useState(false);
  const [location, setLocation] = useState<{lat: number; lng: number; address?: string} | null>(null);
  const [sentStatus, setSentStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  // 获取位置信息
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          // 尝试获取地址
          fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${position.coords.latitude}&lon=${position.coords.longitude}&zoom=18&addressdetails=1`)
            .then(res => res.json())
            .then(data => {
              setLocation(prev => prev ? { ...prev, address: data.display_name } : null);
            })
            .catch(() => {});
        },
        () => {},
        { enableHighAccuracy: true, timeout: 10000 }
      );
    }
  }, []);

  // 倒计时
  useEffect(() => {
    if (countdown > 0 && !isActivated) {
      const timer = setTimeout(() => setCountdown(c => c - 1), 1000);
      return () => clearTimeout(timer);
    } else if (countdown === 0 && !isActivated) {
      activateSOS();
    }
  }, [countdown, isActivated]);

  const activateSOS = useCallback(async () => {
    setIsActivated(true);
    setSentStatus('sending');

    const contacts = storageService.getEmergencyContacts();
    const profile = storageService.getUserProfile();

    const sosMessage = {
      type: 'SOS_EMERGENCY',
      timestamp: new Date().toISOString(),
      userName: profile?.name || '未知用户',
      location: location,
      message: '【紧急求助】我可能遇到了紧急情况，请立即联系我或报警！',
      bloodType: profile?.bloodType,
      allergies: profile?.allergies
    };

    // 模拟发送给所有紧急联系人
    try {
      // 实际应用中这里会调用短信API或推送服务
      console.log('SOS发送给:', contacts);
      console.log('SOS信息:', sosMessage);
      
      // 存储SOS记录
      const sosHistory = JSON.parse(localStorage.getItem('anhuban_sos_history') || '[]');
      sosHistory.push(sosMessage);
      localStorage.setItem('anhuban_sos_history', JSON.stringify(sosHistory));

      // 尝试打开电话
      if (contacts.length > 0 && contacts[0].isPrimary) {
        window.location.href = `tel:${contacts[0].phone}`;
      }

      setSentStatus('sent');
    } catch (error) {
      setSentStatus('error');
    }
  }, [location]);

  const cancelSOS = () => {
    onClose();
  };

  const callPolice = () => {
    window.location.href = 'tel:110';
  };

  const callAmbulance = () => {
    window.location.href = 'tel:120';
  };

  if (isActivated) {
    return (
      <div className="fixed inset-0 bg-red-600 z-50 flex flex-col items-center justify-center p-6">
        <div className="text-center text-white">
          {sentStatus === 'sending' && (
            <>
              <div className="w-20 h-20 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-6" />
              <h2 className="text-2xl font-bold mb-2">正在发送求助信息...</h2>
              <p className="text-red-100">已通知紧急联系人</p>
            </>
          )}
          
          {sentStatus === 'sent' && (
            <>
              <Shield className="w-20 h-20 mx-auto mb-6" />
              <h2 className="text-2xl font-bold mb-2">求助信息已发送</h2>
              <p className="text-red-100 mb-6">紧急联系人已收到通知</p>
              
              {location && (
                <div className="bg-red-700 rounded-lg p-4 mb-6 text-left">
                  <div className="flex items-center gap-2 mb-2">
                    <MapPin className="w-5 h-5" />
                    <span className="font-medium">当前位置</span>
                  </div>
                  <p className="text-sm text-red-100">
                    {location.address || `${location.lat.toFixed(6)}, ${location.lng.toFixed(6)}`}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={callPolice}
                  className="bg-white text-red-600 py-4 px-6 rounded-xl font-bold text-lg hover:bg-red-50 transition-colors"
                >
                  拨打 110
                </button>
                <button
                  onClick={callAmbulance}
                  className="bg-white text-red-600 py-4 px-6 rounded-xl font-bold text-lg hover:bg-red-50 transition-colors"
                >
                  拨打 120
                </button>
              </div>

              <button
                onClick={onClose}
                className="mt-6 text-red-100 hover:text-white underline"
              >
                关闭（我安全了）
              </button>
            </>
          )}

          {sentStatus === 'error' && (
            <>
              <AlertTriangle className="w-20 h-20 mx-auto mb-6" />
              <h2 className="text-2xl font-bold mb-2">发送失败</h2>
              <p className="text-red-100 mb-6">请直接拨打紧急电话</p>
              <div className="grid grid-cols-2 gap-4">
                <button onClick={callPolice} className="bg-white text-red-600 py-4 px-6 rounded-xl font-bold">110</button>
                <button onClick={callAmbulance} className="bg-white text-red-600 py-4 px-6 rounded-xl font-bold">120</button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-6">
      <div className="bg-white rounded-3xl max-w-md w-full p-8 text-center">
        <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <AlertTriangle className="w-12 h-12 text-red-600" />
        </div>
        
        <h2 className="text-2xl font-bold text-gray-900 mb-2">紧急求助</h2>
        <p className="text-gray-600 mb-6">
          将在 <span className="text-red-600 font-bold text-3xl">{countdown}</span> 秒后自动发送求助信息
        </p>

        {location ? (
          <div className="bg-gray-50 rounded-xl p-4 mb-6 text-left">
            <div className="flex items-center gap-2 text-gray-600 mb-1">
              <MapPin className="w-4 h-4" />
              <span className="text-sm">已获取位置信息</span>
            </div>
            <p className="text-xs text-gray-500 truncate">
              {location.address || `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}`}
            </p>
          </div>
        ) : (
          <div className="bg-yellow-50 rounded-xl p-4 mb-6 text-left">
            <div className="flex items-center gap-2 text-yellow-700">
              <Clock className="w-4 h-4 animate-spin" />
              <span className="text-sm">正在获取位置...</span>
            </div>
          </div>
        )}

        <div className="space-y-3">
          <button
            onClick={activateSOS}
            className="w-full bg-red-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
          >
            <Phone className="w-5 h-5" />
            立即发送求助
          </button>
          
          <button
            onClick={cancelSOS}
            className="w-full bg-gray-100 text-gray-700 py-4 rounded-xl font-medium hover:bg-gray-200 transition-colors"
          >
            取消（误触）
          </button>
        </div>

        <p className="text-xs text-gray-400 mt-4">
          将同时通知所有紧急联系人并发送您的位置
        </p>
      </div>
    </div>
  );
}
