import React from 'react';
import { Phone, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

const EmergencyButton: React.FC = () => {
  const { showEmergencyModal, setShowEmergencyModal, isElderlyMode, showToast } = useApp();

  const emergencyContacts = [
    { name: '紧急联系人-李女士', phone: '139****6666', relation: '好友' },
    { name: '急救中心', phone: '120', relation: '官方' },
    { name: '报警电话', phone: '110', relation: '官方' },
  ];

  const handleCall = (phone: string, name: string) => {
    showToast(`正在呼叫 ${name}...`, 'info');
    window.location.href = `tel:${phone}`;
  };

  return (
    <>
      {/* 浮动紧急按钮 */}
      <button
        onClick={() => setShowEmergencyModal(true)}
        className={`
          fixed right-4 z-40 bg-danger text-white rounded-full shadow-lg 
          flex items-center justify-center transition-all hover:scale-105
          emergency-pulse
          ${isElderlyMode ? 'bottom-28 w-16 h-16' : 'bottom-24 w-14 h-14'}
        `}
      >
        <Phone className={`${isElderlyMode ? 'w-8 h-8' : 'w-6 h-6'}`} />
      </button>

      {/* 紧急呼叫弹窗 */}
      {showEmergencyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden animate-slide-up">
            {/* 头部 */}
            <div className="bg-danger p-6 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="bg-white/20 p-3 rounded-full">
                    <Phone className="w-8 h-8" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">紧急呼叫</h2>
                    <p className="text-white/80">选择联系人快速求助</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowEmergencyModal(false)}
                  className="p-2 bg-white/20 rounded-full hover:bg-white/30"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* 联系人列表 */}
            <div className="p-4 space-y-3">
              {emergencyContacts.map((contact, index) => (
                <button
                  key={index}
                  onClick={() => handleCall(contact.phone, contact.name)}
                  className="w-full flex items-center p-4 bg-gray-50 rounded-2xl hover:bg-primary-50 transition-all group"
                >
                  <div className="bg-primary-100 p-3 rounded-full mr-4 group-hover:bg-primary-200">
                    <Phone className="w-6 h-6 text-primary-600" />
                  </div>
                  <div className="flex-1 text-left">
                    <h3 className="font-semibold text-gray-900">{contact.name}</h3>
                    <p className="text-sm text-gray-500">{contact.relation}</p>
                  </div>
                  <div className="text-primary-600 font-bold">{contact.phone}</div>
                </button>
              ))}
            </div>

            {/* 取消按钮 */}
            <div className="p-4 border-t">
              <button
                onClick={() => setShowEmergencyModal(false)}
                className="w-full py-4 text-gray-600 font-medium hover:bg-gray-50 rounded-2xl transition-all"
              >
                取消
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default EmergencyButton;
