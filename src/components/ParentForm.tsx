import React, { useState, useEffect } from 'react';
import { X, ChevronRight, Check, User, Phone, MapPin, Heart, Calendar, FileText } from 'lucide-react';
import { storageService, type ParentInfo } from '../services/storageService';

interface ParentFormProps {
  parent?: ParentInfo | null;
  onClose: () => void;
  onSuccess: (parent: ParentInfo) => void;
}

const ParentForm: React.FC<ParentFormProps> = ({ parent, onClose, onSuccess }) => {
  const isEditing = !!parent;
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    relationship: 'father' as 'father' | 'mother' | 'other',
    birthDate: '',
    phone: '',
    address: '',
    idCard: '',
    medicalHistory: [] as string[],
    allergies: [] as string[],
    medications: [] as string[],
    preferredHospital: '',
    insuranceInfo: '',
    carePreferences: {
      nursingHome: false,
      homeCare: true,
      liveInCare: false
    }
  });

  // 编辑模式时加载现有数据
  useEffect(() => {
    if (parent) {
      setFormData({
        name: parent.name,
        relationship: parent.relationship,
        birthDate: parent.birthDate,
        phone: parent.phone,
        address: parent.address,
        idCard: parent.idCard || '',
        medicalHistory: parent.medicalHistory,
        allergies: parent.allergies,
        medications: parent.medications,
        preferredHospital: parent.preferredHospital,
        insuranceInfo: parent.insuranceInfo,
        carePreferences: parent.carePreferences
      });
    }
  }, [parent]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleArrayInputChange = (field: 'medicalHistory' | 'allergies' | 'medications', value: string) => {
    const items = value.split(/[,，]/).map(s => s.trim()).filter(Boolean);
    setFormData(prev => ({ ...prev, [field]: items }));
  };

  const handleCarePreferenceChange = (key: keyof typeof formData.carePreferences) => {
    setFormData(prev => ({
      ...prev,
      carePreferences: {
        ...prev.carePreferences,
        [key]: !prev.carePreferences[key]
      }
    }));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    
    try {
      let result: ParentInfo;
      
      if (isEditing && parent) {
        const updated = storageService.updateParent(parent.id, formData);
        if (updated) {
          result = updated;
        } else {
          throw new Error('更新失败');
        }
      } else {
        result = storageService.addParent(formData);
      }
      
      onSuccess(result);
    } catch (error) {
      console.error('保存失败:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const steps = [
    { id: 1, title: '基本信息', icon: User },
    { id: 2, title: '健康信息', icon: Heart },
    { id: 3, title: '照护偏好', icon: MapPin }
  ];

  const canProceed = () => {
    if (step === 1) {
      return formData.name && formData.phone && formData.birthDate;
    }
    return true;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div className="bg-white rounded-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-slide-up">
        {/* 头部 */}
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">
            {isEditing ? '编辑父母信息' : '添加父母信息'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* 步骤指示器 */}
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            {steps.map((s, idx) => {
              const Icon = s.icon;
              const isActive = step === s.id;
              const isCompleted = step > s.id;
              
              return (
                <React.Fragment key={s.id}>
                  <div className="flex flex-col items-center">
                    <div className={`
                      w-10 h-10 rounded-full flex items-center justify-center mb-1
                      ${isActive ? 'bg-primary-600 text-white' : ''}
                      ${isCompleted ? 'bg-green-500 text-white' : ''}
                      ${!isActive && !isCompleted ? 'bg-gray-100 text-gray-400' : ''}
                    `}>
                      {isCompleted ? (
                        <Check className="w-5 h-5" />
                      ) : (
                        <Icon className="w-5 h-5" />
                      )}
                    </div>
                    <span className={`text-xs ${isActive ? 'text-primary-600 font-medium' : 'text-gray-400'}`}>
                      {s.title}
                    </span>
                  </div>
                  {idx < steps.length - 1 && (
                    <div className={`flex-1 h-0.5 mx-2 ${step > s.id ? 'bg-green-500' : 'bg-gray-200'}`} />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* 表单内容 */}
        <div className="px-6 pb-6">
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  姓名 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="请输入姓名"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">关系</label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { value: 'father', label: '父亲' },
                    { value: 'mother', label: '母亲' },
                    { value: 'other', label: '其他' }
                  ].map((option) => (
                    <button
                      key={option.value}
                      onClick={() => handleInputChange('relationship', option.value)}
                      className={`
                        py-3 rounded-xl border-2 font-medium transition-all
                        ${formData.relationship === option.value
                          ? 'border-primary-500 bg-primary-50 text-primary-700'
                          : 'border-gray-200 text-gray-600 hover:border-gray-300'
                        }
                      `}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  出生日期 <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="date"
                    value={formData.birthDate}
                    onChange={(e) => handleInputChange('birthDate', e.target.value)}
                    className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  联系电话 <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="请输入手机号"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">居住地址</label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={formData.address}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="请输入居住地址"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">身份证号</label>
                <input
                  type="text"
                  value={formData.idCard}
                  onChange={(e) => handleInputChange('idCard', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="请输入身份证号（选填）"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">既往病史</label>
                <textarea
                  value={formData.medicalHistory.join('，')}
                  onChange={(e) => handleArrayInputChange('medicalHistory', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  rows={3}
                  placeholder="如有高血压、糖尿病等，请用逗号分隔"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">过敏史</label>
                <textarea
                  value={formData.allergies.join('，')}
                  onChange={(e) => handleArrayInputChange('allergies', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  rows={2}
                  placeholder="如有药物或食物过敏，请用逗号分隔"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">常用药物</label>
                <textarea
                  value={formData.medications.join('，')}
                  onChange={(e) => handleArrayInputChange('medications', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  rows={2}
                  placeholder="请填写日常服用的药物，用逗号分隔"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">首选医院</label>
                <input
                  type="text"
                  value={formData.preferredHospital}
                  onChange={(e) => handleInputChange('preferredHospital', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="请输入常去或信任的医院"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">医保信息</label>
                <input
                  type="text"
                  value={formData.insuranceInfo}
                  onChange={(e) => handleInputChange('insuranceInfo', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="如：城镇职工医保、城乡居民医保等"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">照护偏好</label>
                <div className="space-y-3">
                  <label className="flex items-center p-4 border-2 border-gray-200 rounded-xl cursor-pointer hover:border-primary-300 transition-all">
                    <input
                      type="checkbox"
                      checked={formData.carePreferences.homeCare}
                      onChange={() => handleCarePreferenceChange('homeCare')}
                      className="w-5 h-5 text-primary-600 rounded mr-3"
                    />
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">居家养老</p>
                      <p className="text-sm text-gray-500">在自己家中接受照料</p>
                    </div>
                  </label>

                  <label className="flex items-center p-4 border-2 border-gray-200 rounded-xl cursor-pointer hover:border-primary-300 transition-all">
                    <input
                      type="checkbox"
                      checked={formData.carePreferences.liveInCare}
                      onChange={() => handleCarePreferenceChange('liveInCare')}
                      className="w-5 h-5 text-primary-600 rounded mr-3"
                    />
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">住家护工</p>
                      <p className="text-sm text-gray-500">聘请专业护工居家照料</p>
                    </div>
                  </label>

                  <label className="flex items-center p-4 border-2 border-gray-200 rounded-xl cursor-pointer hover:border-primary-300 transition-all">
                    <input
                      type="checkbox"
                      checked={formData.carePreferences.nursingHome}
                      onChange={() => handleCarePreferenceChange('nursingHome')}
                      className="w-5 h-5 text-primary-600 rounded mr-3"
                    />
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">养老机构</p>
                      <p className="text-sm text-gray-500">入住专业养老院/护理院</p>
                    </div>
                  </label>
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-xl">
                <div className="flex items-start">
                  <FileText className="w-5 h-5 text-blue-600 mr-2 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-blue-800">信息用途说明</p>
                    <p className="text-xs text-blue-700 mt-1">
                      这些信息将用于紧急情况下的医疗决策参考，仅存储在您的设备上，不会上传至服务器。
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 底部按钮 */}
          <div className="flex space-x-3 mt-6">
            {step > 1 ? (
              <button
                onClick={() => setStep(step - 1)}
                className="flex-1 py-3 border border-gray-300 rounded-xl font-medium text-gray-700 hover:bg-gray-50"
              >
                上一步
              </button>
            ) : (
              <button
                onClick={onClose}
                className="flex-1 py-3 border border-gray-300 rounded-xl font-medium text-gray-700 hover:bg-gray-50"
              >
                取消
              </button>
            )}
            
            {step < 3 ? (
              <button
                onClick={() => setStep(step + 1)}
                disabled={!canProceed()}
                className="flex-1 py-3 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                下一步
                <ChevronRight className="w-5 h-5 ml-1" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex-1 py-3 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 disabled:opacity-50 flex items-center justify-center"
              >
                {isSubmitting ? (
                  <span className="flex items-center">
                    <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    保存中...
                  </span>
                ) : (
                  <span className="flex items-center">
                    <Check className="w-5 h-5 mr-1" />
                    {isEditing ? '保存修改' : '完成添加'}
                  </span>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ParentForm;
