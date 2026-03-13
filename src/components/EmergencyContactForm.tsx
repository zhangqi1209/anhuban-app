import React, { useState } from 'react';
import { X, Plus, Trash2, Phone, User, Heart, AlertCircle, Check } from 'lucide-react';
import { storageService, type EmergencyContact } from '../services/storageService';

interface EmergencyContactFormProps {
  contacts: EmergencyContact[];
  onClose: () => void;
  onUpdate: (contacts: EmergencyContact[]) => void;
}

const EmergencyContactForm: React.FC<EmergencyContactFormProps> = ({ 
  contacts, 
  onClose, 
  onUpdate 
}) => {
  const [localContacts, setLocalContacts] = useState<EmergencyContact[]>(contacts);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newContact, setNewContact] = useState({
    name: '',
    phone: '',
    relationship: '',
    priority: 1
  });

  const handleAddContact = () => {
    if (!newContact.name || !newContact.phone) return;
    
    const contact = storageService.addEmergencyContact({
      name: newContact.name,
      phone: newContact.phone,
      relationship: newContact.relationship,
      priority: localContacts.length + 1,
      isPrimary: localContacts.length === 0
    });
    
    const updated = [...localContacts, contact];
    setLocalContacts(updated);
    onUpdate(updated);
    
    setNewContact({ name: '', phone: '', relationship: '', priority: 1 });
    setShowAddForm(false);
  };

  const handleDeleteContact = (id: string) => {
    storageService.deleteEmergencyContact(id);
    const updated = localContacts.filter(c => c.id !== id);
    setLocalContacts(updated);
    onUpdate(updated);
  };

  const handleCall = (phone: string) => {
    window.location.href = `tel:${phone}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div className="bg-white rounded-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-slide-up">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">应急联系人</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-6">
          {/* 现有联系人列表 */}
          {localContacts.length > 0 ? (
            <div className="space-y-3 mb-6">
              {localContacts
                .sort((a, b) => a.priority - b.priority)
                .map((contact, index) => (
                <div 
                  key={contact.id} 
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-xl"
                >
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center mr-3">
                      <span className="text-primary-600 font-bold">{index + 1}</span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{contact.name}</p>
                      <p className="text-sm text-gray-500">
                        {contact.relationship} · {contact.phone}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleCall(contact.phone)}
                      className="p-2 bg-green-100 text-green-600 rounded-lg hover:bg-green-200"
                      title="拨打电话"
                    >
                      <Phone className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteContact(contact.id)}
                      className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200"
                      title="删除"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 mb-6">
              <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">还没有添加应急联系人</p>
              <p className="text-sm text-gray-400 mt-1">建议添加至少2位紧急联系人</p>
            </div>
          )}

          {/* 添加新联系人表单 */}
          {showAddForm ? (
            <div className="bg-gray-50 rounded-xl p-4 space-y-4">
              <h3 className="font-medium text-gray-900">添加联系人</h3>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">姓名</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={newContact.name}
                    onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
                    className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="请输入姓名"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">电话</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="tel"
                    value={newContact.phone}
                    onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
                    className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="请输入手机号"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">关系</label>
                <select
                  value={newContact.relationship}
                  onChange={(e) => setNewContact({ ...newContact, relationship: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="">请选择关系</option>
                  <option value="父母">父母</option>
                  <option value="子女">子女</option>
                  <option value="配偶">配偶</option>
                  <option value="兄弟姐妹">兄弟姐妹</option>
                  <option value="朋友">朋友</option>
                  <option value="同事">同事</option>
                  <option value="其他">其他</option>
                </select>
              </div>

              <div className="flex space-x-2 pt-2">
                <button
                  onClick={() => setShowAddForm(false)}
                  className="flex-1 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100"
                >
                  取消
                </button>
                <button
                  onClick={handleAddContact}
                  disabled={!newContact.name || !newContact.phone}
                  className="flex-1 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50"
                >
                  添加
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowAddForm(true)}
              className="w-full py-3 border-2 border-dashed border-primary-300 rounded-xl flex items-center justify-center text-primary-600 hover:bg-primary-50"
            >
              <Plus className="w-5 h-5 mr-2" />
              添加应急联系人
            </button>
          )}

          {/* 提示信息 */}
          <div className="mt-6 bg-amber-50 p-4 rounded-xl">
            <div className="flex items-start">
              <AlertCircle className="w-5 h-5 text-amber-600 mr-2 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-amber-800">温馨提示</p>
                <p className="text-xs text-amber-700 mt-1">
                  应急联系人将在紧急情况下被通知。建议添加2-3位不同关系的联系人，以确保在紧急情况下能够及时联系到您身边的人。
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 bg-white border-t px-6 py-4">
          <button
            onClick={onClose}
            className="w-full py-3 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700"
          >
            完成
          </button>
        </div>
      </div>
    </div>
  );
};

export default EmergencyContactForm;
