import type { 
  NursingHome, 
  FraudCase, 
  ParentRecord,
  EmergencyRecord,
  Reminder,
  User
} from '../types';

// 模拟用户数据
export const mockUser: User = {
  id: 'user_001',
  name: '张先生',
  phone: '138****8888',
  avatar: '',
  isAuthenticated: true,
  isElderlyMode: false,
  createdAt: '2024-01-15'
};

// 模拟养老机构数据
export const mockNursingHomes: NursingHome[] = [
  {
    id: 'nh_001',
    name: '阳光康养中心',
    address: '北京市朝阳区阳光大街100号',
    phone: '010-12345678',
    rating: 4.5,
    isLicensed: true,
    licenseNumber: '京民证字第12345号',
    beds: 200,
    priceRange: { min: 5000, max: 12000 },
    facilities: ['医务室', '康复中心', '餐厅', '活动室', '花园'],
    violations: [],
    reviews: [
      { rating: 5, comment: '环境很好，护理人员很专业', date: '2024-01-10' },
      { rating: 4, comment: '设施齐全，就是价格稍贵', date: '2024-02-15' }
    ]
  },
  {
    id: 'nh_002',
    name: '爱心养老院',
    address: '北京市海淀区爱心路88号',
    phone: '010-87654321',
    rating: 3.8,
    isLicensed: true,
    licenseNumber: '京民证字第67890号',
    beds: 150,
    priceRange: { min: 3500, max: 8000 },
    facilities: ['医务室', '餐厅', '棋牌室'],
    violations: [
      { date: '2023-08-15', description: '消防设施检查不合格', severity: 'medium' }
    ],
    reviews: [
      { rating: 3, comment: '性价比还可以，但服务有待提升', date: '2024-01-20' }
    ]
  },
  {
    id: 'nh_003',
    name: '康乐老年公寓',
    address: '北京市丰台区康乐街66号',
    phone: '010-55556666',
    rating: 4.2,
    isLicensed: true,
    licenseNumber: '京民证字第11111号',
    beds: 180,
    priceRange: { min: 4500, max: 10000 },
    facilities: ['医务室', '康复中心', '餐厅', '图书馆', '健身房'],
    violations: [],
    reviews: [
      { rating: 4, comment: '整体不错，老人住得开心', date: '2024-03-01' }
    ]
  }
];

// 模拟诈骗案例数据
export const mockFraudCases: FraudCase[] = [
  {
    id: 'fraud_001',
    name: '虚假保健品诈骗',
    type: 'health_product',
    description: '以免费体检、健康讲座为名，推销高价虚假保健品',
    warningSigns: [
      '声称包治百病',
      '免费体检后推销产品',
      '价格远高于市场价',
      '要求一次性大量购买'
    ],
    cases: [
      { title: '某品牌蜂胶诈骗案', amount: 50000, date: '2024-01-15', location: '北京市朝阳区' },
      { title: '虚假抗癌保健品案', amount: 120000, date: '2024-02-20', location: '上海市浦东新区' }
    ],
    prevention: [
      '不轻信免费体检',
      '购买前咨询医生',
      '核实产品批准文号',
      '保留购买凭证'
    ],
    reportChannels: ['110报警', '12315消费者投诉', '12337养老诈骗举报']
  },
  {
    id: 'fraud_002',
    name: '以房养老骗局',
    type: 'property',
    description: '诱导老人将房产抵押，承诺高额回报，实则骗取房产',
    warningSigns: [
      '承诺高额回报',
      '要求抵押房产',
      '合同条款复杂难懂',
      '催促快速签约'
    ],
    cases: [
      { title: '某公司以房养老诈骗案', amount: 3000000, date: '2023-11-10', location: '北京市海淀区' }
    ],
    prevention: [
      '不轻信高回报承诺',
      '签约前咨询律师',
      '仔细阅读合同条款',
      '与家人商量'
    ],
    reportChannels: ['110报警', '12348法律援助', '住房和城乡建设部门']
  },
  {
    id: 'fraud_003',
    name: '虚假投资理财',
    type: 'investment',
    description: '以高收益理财产品为诱饵，骗取老年人积蓄',
    warningSigns: [
      '承诺保本高收益',
      '要求先交手续费',
      '无法提供正规资质',
      '通过社交软件联系'
    ],
    cases: [
      { title: '虚假养老理财案', amount: 80000, date: '2024-03-05', location: '广州市天河区' }
    ],
    prevention: [
      '选择正规金融机构',
      '不轻信高收益承诺',
      '核实机构资质',
      '小额试水'
    ],
    reportChannels: ['110报警', '12378银行保险投诉', '证监会举报']
  }
];

// 模拟爸妈备案数据
export const mockParentRecords: ParentRecord[] = [
  {
    id: 'parent_001',
    userId: 'user_001',
    parentName: '张父',
    relationship: 'father',
    birthDate: '1955-03-15',
    phone: '136****1234',
    address: '北京市朝阳区某某小区',
    medicalHistory: ['高血压', '糖尿病'],
    allergies: ['青霉素'],
    medications: ['降压药', '降糖药'],
    preferredHospital: '朝阳医院',
    insuranceInfo: '城镇职工医保',
    carePreferences: {
      nursingHome: false,
      homeCare: true,
      liveInCare: false
    },
    updatedAt: '2024-03-01'
  },
  {
    id: 'parent_002',
    userId: 'user_001',
    parentName: '张母',
    relationship: 'mother',
    birthDate: '1958-07-20',
    phone: '136****5678',
    address: '北京市朝阳区某某小区',
    medicalHistory: ['关节炎'],
    allergies: [],
    medications: ['钙片', '维生素'],
    preferredHospital: '朝阳医院',
    insuranceInfo: '城镇居民医保',
    carePreferences: {
      nursingHome: false,
      homeCare: true,
      liveInCare: false
    },
    updatedAt: '2024-03-01'
  }
];

// 模拟应急备案数据
export const mockEmergencyRecords: EmergencyRecord[] = [
  {
    id: 'emergency_001',
    userId: 'user_001',
    type: 'medical',
    contacts: [
      { id: 'contact_001', name: '李女士', relationship: '好友', phone: '139****6666', isPrimary: true },
      { id: 'contact_002', name: '王先生', relationship: '同事', phone: '137****8888', isPrimary: false }
    ],
    medicalInfo: {
      bloodType: 'A型',
      allergies: ['青霉素', '磺胺'],
      medications: ['维生素D'],
      conditions: ['轻度近视']
    },
    updatedAt: '2024-03-10',
    isActive: true
  }
];

// 模拟提醒数据
export const mockReminders: Reminder[] = [
  {
    id: 'reminder_001',
    userId: 'user_001',
    title: '带父母体检',
    description: '每年定期体检',
    type: 'medical_checkup',
    frequency: 'yearly',
    nextDate: '2024-06-15',
    isActive: true,
    notifyParent: true
  },
  {
    id: 'reminder_002',
    userId: 'user_001',
    title: '看望父母',
    description: '周末回家看看',
    type: 'visit_parent',
    frequency: 'weekly',
    nextDate: '2024-03-16',
    isActive: true,
    notifyParent: false
  },
  {
    id: 'reminder_003',
    userId: 'user_001',
    title: '提醒父母防诈骗',
    description: '提醒父母注意防范养老诈骗',
    type: 'fraud_prevention',
    frequency: 'monthly',
    nextDate: '2024-04-01',
    isActive: true,
    notifyParent: true
  }
];




