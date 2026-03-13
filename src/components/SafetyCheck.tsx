import React, { useState, useEffect } from 'react';
import { CheckCircle, Clock, Bell, Settings, X, AlertTriangle } from 'lucide-react';
import { storageService } from '../services/storageService';

interface SafetyCheckProps {
  onClose: () => void;
}

interface SafetyCheckSettings {
  enabled: boolean;
  checkTime: string;
  reminderInterval: number; // 分钟
  autoAlert: boolean;
  autoAlertDelay: number; // 分钟
}

export default function SafetyCheck({ onClose }: SafetyCheckProps) {
  const [settings, setSettings] = useState<SafetyCheckSettings>({
    enabled: true,
    checkTime: '22:00',
    reminderInterval: 30,
    autoAlert: true,
    autoAlertDelay: 60
  });
  const [showSettings, setShowSettings] = useState(false);
  const [checkedToday, setCheckedToday] = useState(false);
  const [lastCheckTime, setLastCheckTime] = useState<string | null>(null);
  const [nextCheckTime, setNextCheckTime] = useState<Date | null>(null);
  const [timeRemaining, setTimeRemaining] = useState<string>('');

  // 加载设置和状态
  useEffect(() => {
    const saved = localStorage.getItem('anhuban_safety_check_settings');
    if (saved) {
      setSettings(JSON.parse(saved));
    }

    const today = new Date().toDateString();
    const lastCheck = localStorage.getItem('anhuban_last_safety_check');
    if (lastCheck) {
      const checkDate = new Date(lastCheck);
      setCheckedToday(checkDate.toDateString() === today);
      setLastCheckTime(lastCheck);
    }
  }, []);

  // 计算下次检查时间
  useEffect(() => {
    if (!settings.enabled) return;

    const [hours, minutes] = settings.checkTime.split(':').map(Number);
    const now = new Date();
    const checkTime = new Date();
    checkTime.setHours(hours, minutes, 0, 0);

    if (checkTime <= now) {
      checkTime.setDate(checkTime.getDate() + 1);
    }

    setNextCheckTime(checkTime);
  }, [settings]);

  // 倒计时
  useEffect(() => {
    if (!nextCheckTime) return;

    const updateTimer = () => {
      const now = new Date();
      const diff = nextCheckTime.getTime() - now.getTime();

      if (diff <= 0) {
        setTimeRemaining('时间到了');
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      setTimeRemaining(`${hours}小时${minutes}分钟`);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 60000);
    return () => clearInterval(interval);
  }, [nextCheckTime]);

  const handleCheckIn = () => {
    const now = new Date().toISOString();
    localStorage.setItem('anhuban_last_safety_check', now);
    setCheckedToday(true);
    setLastCheckTime(now);
  };

  const saveSettings = () => {
    localStorage.setItem('anhuban_safety_check_settings', JSON.stringify(settings));
    setShowSettings(false);
  };

  const formatLastCheck = () => {
    if (!lastCheckTime) return '从未确认';
    const date = new Date(lastCheckTime);
    return `${date.getMonth() + 1}月${date.getDate()}日 ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  };

  if (showSettings) {
    return (
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl max-w-md w-full p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">安全确认设置</h2>
            <button onClick={() => setShowSettings(false)} className="p-2 hover:bg-gray-100 rounded-full">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-gray-700">启用每日安全确认</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.enabled}
                  onChange={(e) => setSettings({ ...settings, enabled: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">每日确认时间</label>
              <input
                type="time"
                value={settings.checkTime}
                onChange={(e) => setSettings({ ...settings, checkTime: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">提醒间隔（分钟）</label>
              <select
                value={settings.reminderInterval}
                onChange={(e) => setSettings({ ...settings, reminderInterval: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value={15}>15分钟</option>
                <option value={30}>30分钟</option>
                <option value={60}>1小时</option>
              </select>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <span className="text-gray-700">超时自动报警</span>
                <p className="text-sm text-gray-500">未确认时自动通知紧急联系人</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.autoAlert}
                  onChange={(e) => setSettings({ ...settings, autoAlert: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            {settings.autoAlert && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">自动报警延迟（分钟）</label>
                <select
                  value={settings.autoAlertDelay}
                  onChange={(e) => setSettings({ ...settings, autoAlertDelay: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value={30}>30分钟</option>
                  <option value={60}>1小时</option>
                  <option value={120}>2小时</option>
                  <option value={180}>3小时</option>
                </select>
              </div>
            )}
          </div>

          <button
            onClick={saveSettings}
            className="w-full mt-6 bg-blue-600 text-white py-3 rounded-xl font-medium hover:bg-blue-700 transition-colors"
          >
            保存设置
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">每日安全确认</h2>
          <div className="flex gap-2">
            <button 
              onClick={() => setShowSettings(true)}
              className="p-2 hover:bg-gray-100 rounded-full"
            >
              <Settings className="w-5 h-5 text-gray-500" />
            </button>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {checkedToday ? (
          <div className="text-center py-8">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">今日已确认</h3>
            <p className="text-gray-500 mb-4">上次确认：{formatLastCheck()}</p>
            <div className="bg-gray-50 rounded-xl p-4">
              <div className="flex items-center justify-center gap-2 text-gray-600">
                <Clock className="w-4 h-4" />
                <span>下次确认：{settings.checkTime}</span>
              </div>
              <p className="text-sm text-gray-400 mt-1">还有 {timeRemaining}</p>
            </div>
          </div>
        ) : (
          <div className="text-center py-4">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Bell className="w-10 h-10 text-blue-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">确认您今日安全</h3>
            <p className="text-gray-500 mb-6">
              点击确认按钮，让关心您的人知道您一切安好
            </p>

            {settings.autoAlert && (
              <div className="bg-yellow-50 rounded-xl p-4 mb-6 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-yellow-800">
                  如果在 <strong>{settings.checkTime}</strong> 后 <strong>{settings.autoAlertDelay}分钟</strong> 仍未确认，
                  系统将自动通知您的紧急联系人
                </p>
              </div>
            )}

            <button
              onClick={handleCheckIn}
              className="w-full bg-green-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
            >
              <CheckCircle className="w-6 h-6" />
              我很好，确认安全
            </button>
          </div>
        )}

        <div className="mt-6 pt-6 border-t border-gray-200">
          <h4 className="text-sm font-medium text-gray-700 mb-3">紧急联系人</h4>
          <div className="space-y-2">
            {storageService.getEmergencyContacts().slice(0, 3).map(contact => (
              <div key={contact.id} className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
                <div>
                  <span className="font-medium text-gray-800">{contact.name}</span>
                  <span className="text-sm text-gray-500 ml-2">{contact.relationship}</span>
                </div>
                <span className="text-sm text-gray-600">{contact.phone}</span>
              </div>
            ))}
            {storageService.getEmergencyContacts().length === 0 && (
              <p className="text-sm text-gray-400 text-center py-2">暂无紧急联系人</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
