// 本地存储服务 - 所有数据保存在用户本地，保护隐私

const STORAGE_KEYS = {
  USER_PROFILE: 'anhuban_user_profile',
  PARENTS_DATA: 'anhuban_parents_data',
  EMERGENCY_CONTACTS: 'anhuban_emergency_contacts',
  REMINDERS: 'anhuban_reminders',
  FRAUD_CASES: 'anhuban_fraud_cases',
  SETTINGS: 'anhuban_settings'
};

// 用户资料
export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  idCard: string;
  address: string;
  bloodType?: string;
  allergies?: string[];
  medicalConditions?: string[];
  emergencyContact?: {
    name: string;
    phone: string;
    relationship: string;
  };
  createdAt: string;
  updatedAt: string;
}

// 父母信息
export interface ParentInfo {
  id: string;
  name: string;
  relationship: 'father' | 'mother' | 'other';
  birthDate: string;
  phone: string;
  address: string;
  idCard?: string;
  medicalHistory: string[];
  allergies: string[];
  medications: string[];
  preferredHospital: string;
  insuranceInfo: string;
  carePreferences: {
    nursingHome: boolean;
    homeCare: boolean;
    liveInCare: boolean;
  };
  documents?: {
    name: string;
    type: string;
    data: string; // base64
    uploadDate: string;
  }[];
  createdAt: string;
  updatedAt: string;
}

// 应急联系人
export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
  isPrimary: boolean;
  priority: number;
}

// 提醒事项
export interface ReminderItem {
  id: string;
  title: string;
  description: string;
  type: 'medical_checkup' | 'visit_parent' | 'medication' | 'fraud_prevention' | 'custom';
  frequency: 'once' | 'daily' | 'weekly' | 'monthly' | 'yearly';
  nextDate: string;
  isActive: boolean;
  notifyParent: boolean;
  notifyEmergencyContact: boolean;
}

class StorageService {
  // 通用存储方法
  private setItem<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('Storage error:', error);
      throw new Error('存储失败，可能是存储空间不足');
    }
  }

  private getItem<T>(key: string, defaultValue: T): T {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.error('Read error:', error);
      return defaultValue;
    }
  }

  private removeItem(key: string): void {
    localStorage.removeItem(key);
  }

  // 用户资料管理
  saveUserProfile(profile: UserProfile): void {
    this.setItem(STORAGE_KEYS.USER_PROFILE, profile);
  }

  getUserProfile(): UserProfile | null {
    return this.getItem<UserProfile | null>(STORAGE_KEYS.USER_PROFILE, null);
  }

  updateUserProfile(updates: Partial<UserProfile>): UserProfile | null {
    const current = this.getUserProfile();
    if (!current) return null;
    
    const updated = {
      ...current,
      ...updates,
      updatedAt: new Date().toISOString()
    };
    this.saveUserProfile(updated);
    return updated;
  }

  // 父母信息管理
  saveParentsData(parents: ParentInfo[]): void {
    this.setItem(STORAGE_KEYS.PARENTS_DATA, parents);
  }

  getParentsData(): ParentInfo[] {
    return this.getItem<ParentInfo[]>(STORAGE_KEYS.PARENTS_DATA, []);
  }

  addParent(parent: Omit<ParentInfo, 'id' | 'createdAt' | 'updatedAt'>): ParentInfo {
    const parents = this.getParentsData();
    const newParent: ParentInfo = {
      ...parent,
      id: `parent_${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    parents.push(newParent);
    this.saveParentsData(parents);
    return newParent;
  }

  updateParent(id: string, updates: Partial<ParentInfo>): ParentInfo | null {
    const parents = this.getParentsData();
    const index = parents.findIndex(p => p.id === id);
    if (index === -1) return null;
    
    parents[index] = {
      ...parents[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    this.saveParentsData(parents);
    return parents[index];
  }

  deleteParent(id: string): boolean {
    const parents = this.getParentsData();
    const filtered = parents.filter(p => p.id !== id);
    if (filtered.length === parents.length) return false;
    this.saveParentsData(filtered);
    return true;
  }

  // 应急联系人管理
  saveEmergencyContacts(contacts: EmergencyContact[]): void {
    this.setItem(STORAGE_KEYS.EMERGENCY_CONTACTS, contacts);
  }

  getEmergencyContacts(): EmergencyContact[] {
    return this.getItem<EmergencyContact[]>(STORAGE_KEYS.EMERGENCY_CONTACTS, []);
  }

  addEmergencyContact(
    contact: Omit<EmergencyContact, 'id'>
  ): EmergencyContact {
    const contacts = this.getEmergencyContacts();
    const newContact: EmergencyContact = {
      ...contact,
      id: `contact_${Date.now()}`
    };
    contacts.push(newContact);
    this.saveEmergencyContacts(contacts);
    return newContact;
  }

  updateEmergencyContact(id: string, updates: Partial<EmergencyContact>): EmergencyContact | null {
    const contacts = this.getEmergencyContacts();
    const index = contacts.findIndex(c => c.id === id);
    if (index === -1) return null;
    
    contacts[index] = { ...contacts[index], ...updates };
    this.saveEmergencyContacts(contacts);
    return contacts[index];
  }

  deleteEmergencyContact(id: string): boolean {
    const contacts = this.getEmergencyContacts();
    const filtered = contacts.filter(c => c.id !== id);
    if (filtered.length === contacts.length) return false;
    this.saveEmergencyContacts(filtered);
    return true;
  }

  // 获取主要应急联系人
  getPrimaryEmergencyContact(): EmergencyContact | null {
    const contacts = this.getEmergencyContacts();
    return contacts.find(c => c.isPrimary) || contacts[0] || null;
  }

  // 提醒事项管理
  saveReminders(reminders: ReminderItem[]): void {
    this.setItem(STORAGE_KEYS.REMINDERS, reminders);
  }

  getReminders(): ReminderItem[] {
    return this.getItem<ReminderItem[]>(STORAGE_KEYS.REMINDERS, []);
  }

  addReminder(reminder: Omit<ReminderItem, 'id'>): ReminderItem {
    const reminders = this.getReminders();
    const newReminder: ReminderItem = {
      ...reminder,
      id: `reminder_${Date.now()}`
    };
    reminders.push(newReminder);
    this.saveReminders(reminders);
    return newReminder;
  }

  updateReminder(id: string, updates: Partial<ReminderItem>): ReminderItem | null {
    const reminders = this.getReminders();
    const index = reminders.findIndex(r => r.id === id);
    if (index === -1) return null;
    
    reminders[index] = { ...reminders[index], ...updates };
    this.saveReminders(reminders);
    return reminders[index];
  }

  deleteReminder(id: string): boolean {
    const reminders = this.getReminders();
    const filtered = reminders.filter(r => r.id !== id);
    if (filtered.length === reminders.length) return false;
    this.saveReminders(filtered);
    return true;
  }

  // 获取今日提醒
  getTodayReminders(): ReminderItem[] {
    const reminders = this.getReminders();
    const today = new Date().toISOString().split('T')[0];
    return reminders.filter(r => {
      if (!r.isActive) return false;
      const reminderDate = r.nextDate.split('T')[0];
      return reminderDate <= today;
    });
  }

  // 导出所有数据（用于备份）
  exportAllData(): string {
    const data = {
      userProfile: this.getUserProfile(),
      parents: this.getParentsData(),
      emergencyContacts: this.getEmergencyContacts(),
      reminders: this.getReminders(),
      exportDate: new Date().toISOString()
    };
    return JSON.stringify(data, null, 2);
  }

  // 导入数据
  importAllData(jsonData: string): boolean {
    try {
      const data = JSON.parse(jsonData);
      
      if (data.userProfile) this.saveUserProfile(data.userProfile);
      if (data.parents) this.saveParentsData(data.parents);
      if (data.emergencyContacts) this.saveEmergencyContacts(data.emergencyContacts);
      if (data.reminders) this.saveReminders(data.reminders);
      
      return true;
    } catch (error) {
      console.error('Import error:', error);
      return false;
    }
  }

  // 清除所有数据
  clearAllData(): void {
    Object.values(STORAGE_KEYS).forEach(key => {
      this.removeItem(key);
    });
  }

  // 获取存储统计
  getStorageStats(): { used: number; total: number; percentage: number } {
    let used = 0;
    for (let key in localStorage) {
      if (localStorage.hasOwnProperty(key)) {
        used += localStorage[key].length * 2; // UTF-16 encoding
      }
    }
    
    // 估算总容量（通常为5-10MB）
    const total = 5 * 1024 * 1024; // 5MB
    return {
      used,
      total,
      percentage: Math.round((used / total) * 100)
    };
  }
}

export const storageService = new StorageService();
export default storageService;
