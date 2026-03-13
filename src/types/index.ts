// 用户相关类型
export interface User {
  id: string;
  name?: string;
  nickname?: string;
  phone: string;
  avatar?: string;
  isAuthenticated: boolean;
  isElderlyMode: boolean;
  createdAt: string;
}

// 应急备案类型
export interface EmergencyContact {
  id: string;
  name: string;
  relationship: string;
  phone: string;
  isPrimary: boolean;
}

export interface EmergencyRecord {
  id: string;
  userId: string;
  type: 'medical' | 'property' | 'guardian';
  contacts: EmergencyContact[];
  medicalInfo?: {
    bloodType?: string;
    allergies?: string[];
    medications?: string[];
    conditions?: string[];
  };
  propertyInfo?: {
    bankAccounts?: string[];
    properties?: string[];
    emergencyAccessCode?: string;
  };
  updatedAt: string;
  isActive: boolean;
}

// 养老机构查询类型
export interface NursingHome {
  id: string;
  name: string;
  address: string;
  phone: string;
  rating: number;
  isLicensed: boolean;
  licenseNumber?: string;
  beds: number;
  priceRange: {
    min: number;
    max: number;
  };
  facilities: string[];
  violations: {
    date: string;
    description: string;
    severity: 'low' | 'medium' | 'high';
  }[];
  reviews: {
    rating: number;
    comment: string;
    date: string;
  }[];
}

// 诈骗查询类型
export interface FraudCase {
  id: string;
  name: string;
  type: 'health_product' | 'property' | 'investment' | 'telecom' | 'other';
  description: string;
  warningSigns: string[];
  cases: {
    title: string;
    amount: number;
    date: string;
    location: string;
  }[];
  prevention: string[];
  reportChannels: string[];
}

// 爸妈备案类型
export interface ParentRecord {
  id: string;
  userId: string;
  parentName: string;
  relationship: 'father' | 'mother' | 'other';
  birthDate?: string;
  phone?: string;
  address?: string;
  medicalHistory?: string[];
  allergies?: string[];
  medications?: string[];
  preferredHospital?: string;
  insuranceInfo?: string;
  documents?: {
    name: string;
    url: string;
    type: string;
  }[];
  carePreferences?: {
    nursingHome?: boolean;
    homeCare?: boolean;
    liveInCare?: boolean;
  };
  updatedAt: string;
}

// 提醒类型
export interface Reminder {
  id: string;
  userId: string;
  title: string;
  description?: string;
  type: 'medical_checkup' | 'visit_parent' | 'medication' | 'fraud_prevention' | 'custom';
  frequency: 'once' | 'daily' | 'weekly' | 'monthly' | 'yearly';
  nextDate: string;
  isActive: boolean;
  notifyParent: boolean;
}

// 会员类型
export interface Membership {
  id: string;
  userId: string;
  type: 'free' | 'basic' | 'premium';
  startDate: string;
  endDate?: string;
  benefits: string[];
  monthlyConsultations: number;
  usedConsultations: number;
}

// 导航类型
export type TabType = 'home';

// 查询类型
export type QueryType = 
  | 'nursing_home' 
  | 'guardian_agreement' 
  | 'emergency_record' 
  | 'fraud_case';

// 语音状态
export type VoiceStatus = 'idle' | 'listening' | 'processing' | 'speaking';
