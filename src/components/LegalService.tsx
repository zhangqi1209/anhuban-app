import React, { useState } from 'react';
import { 
  Book, FileText, MessageCircle, Search, ChevronRight, 
  X, Scale, Shield, Home, Heart, Users, AlertCircle,
  Phone, MapPin, Calendar, User, FileCheck, Info,
  ClipboardList, Download, Copy, CheckCircle, Gavel,
  Building, Stethoscope, Wallet, HelpCircle
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface LegalServiceProps {
  isOpen: boolean;
  onClose: () => void;
  theme: {
    bg: string;
    card: string;
    text: string;
    textSecondary: string;
    border: string;
  };
}

// ========== 独居/老人专属法律内容 ==========

// 1. 意定监护专区（基于您提供的上海律协指引）
const guardianshipGuide = {
  title: '意定监护完全指南',
  subtitle: '为自己提前安排守护者',
  sections: [
    {
      id: 'what',
      title: '什么是意定监护？',
      icon: HelpCircle,
      content: `意定监护是指具有完全民事行为能力的成年人，可以与其近亲属、其他愿意担任监护人的个人或者组织事先协商，以书面形式确定自己的监护人。

在您丧失或部分丧失民事行为能力时，由该监护人履行监护职责。`,
      keyPoints: [
        '适用于所有成年人（不仅是老年人）',
        '优先于法定监护',
        '必须以书面形式',
        '建议公证增强效力'
      ]
    },
    {
      id: 'why',
      title: '为什么需要意定监护？',
      icon: Heart,
      content: '',
      scenarios: [
        { title: '独居无子女', desc: '没有法定监护人，需要提前指定信任的人' },
        { title: '与亲属关系不睦', desc: '不希望法定监护人照顾自己' },
        { title: '希望朋友照顾', desc: '更信任朋友而非亲属' },
        { title: '特殊取向群体', desc: '需要伴侣或朋友作为监护人' }
      ]
    },
    {
      id: 'who',
      title: '谁可以做监护人？',
      icon: Users,
      content: '',
      options: [
        { type: '近亲属', examples: '配偶、父母、子女、兄弟姐妹', pros: '血缘关系，通常更可靠', cons: '可能存在利益冲突' },
        { type: '朋友', examples: '多年好友、邻居', pros: '自己信任的人', cons: '需要充分沟通' },
        { type: '专业机构', examples: '居委会、养老院、社会组织', pros: '专业、持续', cons: '费用较高' },
        { type: '律师/公证员', examples: '委托律师担任', pros: '专业中立', cons: '费用最高' }
      ]
    },
    {
      id: 'how',
      title: '如何办理？',
      icon: FileCheck,
      steps: [
        { step: 1, title: '选择监护人', desc: '与信任的人充分沟通，获得对方同意' },
        { step: 2, title: '确定监护范围', desc: '医疗决定、财产管理、生活照料等' },
        { step: 3, title: '起草协议', desc: '使用标准模板或请律师起草' },
        { step: 4, title: '公证（建议）', desc: '到公证处办理，增强法律效力' },
        { step: 5, title: '指定监督人', desc: '可选，监督监护人履职' },
        { step: 6, title: '妥善保管', desc: '多份存档，告知相关人员' }
      ]
    },
    {
      id: 'scope',
      title: '监护范围包括什么？',
      icon: Shield,
      items: [
        { icon: Stethoscope, title: '医疗事务', desc: '手术签字、治疗方案选择、转院决定' },
        { icon: Wallet, title: '财产管理', desc: '银行账户管理、房产处置、投资理财' },
        { icon: Home, title: '生活照料', desc: '选择养老院、聘请护工、日常护理' },
        { icon: Gavel, title: '法律事务', desc: '诉讼代理、合同签署、权益维护' }
      ]
    },
    {
      id: 'template',
      title: '意定监护协议模板',
      icon: FileText,
      template: `意定监护协议书

甲方（委托人）：___________
身份证号：_______________
住址：___________________
联系电话：_______________

乙方（监护人）：___________
身份证号：_______________
住址：___________________
联系电话：_______________

鉴于甲方具有完全民事行为能力，为确保甲方在丧失或部分丧失民事行为能力时得到妥善监护，双方经协商一致，达成如下协议：

第一条 监护启动条件
当甲方经医疗机构诊断或司法鉴定确认丧失或部分丧失民事行为能力时，本协议生效。

第二条 监护范围
1. 医疗事务：为甲方选择医疗机构、决定治疗方案、签署手术同意书等；
2. 财产管理：管理甲方的银行存款、房产、投资等财产；
3. 生活照料：安排甲方的日常生活、选择养老机构或护理人员；
4. 法律事务：代理甲方参与诉讼、签署法律文件。

第三条 监护人的权利与义务
1. 监护人应当按照最有利于被监护人的原则履行监护职责；
2. 监护人应当定期向监督人报告监护情况；
3. 监护人不得处分被监护人的财产，除非为维护被监护人利益所必需。

第四条 监督人
双方指定___________为监督人，监督监护人履行监护职责。

第五条 协议的变更与解除
本协议经双方协商一致可以变更或解除。

第六条 争议解决
因本协议产生的争议，双方应协商解决；协商不成的，可向甲方住所地人民法院提起诉讼。

第七条 生效
本协议自双方签字之日起成立，自监护启动条件成就时生效。

甲方（签字）：___________  日期：____年__月__日
乙方（签字）：___________  日期：____年__月__日

见证人（可选）：
姓名：___________  身份证号：_______________
签字：___________  日期：____年__月__日`
    }
  ]
};

// 2. 独居老人常见法律问题
const elderlyLegalQA = [
  {
    category: '养老保障',
    icon: Home,
    questions: [
      {
        q: '子女不赡养老人怎么办？',
        a: '成年子女对父母有赡养义务。如子女不履行赡养义务，老人可以：1）向居委会、村委会或子女单位反映；2）申请人民调解；3）向法院起诉，要求支付赡养费。法院会根据当地生活水平、子女经济能力判决赡养费金额。'
      },
      {
        q: '想去养老院，子女不同意怎么办？',
        a: '老年人有权自主选择养老方式。根据《老年人权益保障法》，赡养人应当尊重老年人意愿，不得干涉老年人离婚、再婚及婚后的生活。老人可以自主决定入住养老院。'
      },
      {
        q: '养老金被子女拿走了怎么办？',
        a: '养老金属于个人财产，任何人不得侵占。可以向子女要求返还，拒不返还的可以向法院起诉。情节严重的可能构成侵占罪。'
      }
    ]
  },
  {
    category: '医疗决策',
    icon: Stethoscope,
    questions: [
      {
        q: '昏迷时谁可以签字做手术？',
        a: '如果提前办理了意定监护，由指定的监护人签字。如果没有，按照法定顺序：配偶→成年子女→父母→其他近亲属。建议提前办理意定监护，确保由自己信任的人做决定。'
      },
      {
        q: '不想过度抢救，怎么提前说明？',
        a: '可以签署"生前预嘱"或"医疗指示"，明确自己在生命末期的治疗意愿。建议：1）书面形式；2）有见证人；3）告知家人；4）随身携带或在医院备案。'
      },
      {
        q: '医保卡可以借给别人用吗？',
        a: '不可以。医保卡只能本人使用，借给他人使用属于骗保行为，可能面临：1）医保部门处罚；2）追回医保基金；3）情节严重的追究刑事责任。'
      }
    ]
  },
  {
    category: '财产保护',
    icon: Wallet,
    questions: [
      {
        q: '怎样防止被骗养老钱？',
        a: '1）大额支出前与家人或信任的人商量；2）不轻易签署任何文件；3）不轻信高收益投资；4）重要财产（房产）不要轻易过户；5）可以设立遗嘱信托或指定财产管理人。'
      },
      {
        q: '想把房子留给照顾我的保姆，可以吗？',
        a: '可以。可以通过遗嘱将房产留给非法定继承人（包括保姆）。建议：1）自书遗嘱或公证遗嘱；2）明确房产信息；3）如有多个继承人，可能涉及特留份问题，建议咨询律师。'
      },
      {
        q: '子女要我把房子过户给他们，该答应吗？',
        a: '建议谨慎。过户后房产属于子女，您将失去所有权。如果必须过户，可以：1）保留居住权（设立居住权登记）；2）签订协议约定赡养义务；3）保留部分产权。'
      }
    ]
  },
  {
    category: '防诈骗',
    icon: Shield,
    questions: [
      {
        q: '被电话诈骗了怎么办？',
        a: '1）立即报警（110）；2）保存通话记录、转账凭证；3）联系银行冻结账户；4）向反诈中心举报（96110）。注意：被骗后24小时内是追回资金的黄金时间。'
      },
      {
        q: '保健品推销骗了我很多钱，能要回来吗？',
        a: '可以维权。1）保存购买凭证、宣传资料；2）向市场监管部门投诉（12315）；3）如涉嫌诈骗，向公安机关报案；4）向法院起诉要求撤销合同、返还价款。'
      },
      {
        q: '"以房养老"项目可信吗？',
        a: '要高度警惕。很多"以房养老"是骗局，可能导致房产被骗走。正规的以房养老：1）通过正规金融机构；2）办理抵押登记而非过户；3）保留房屋居住权。建议咨询律师或银行。'
      }
    ]
  },
  {
    category: '独居安全',
    icon: User,
    questions: [
      {
        q: '独居老人突发疾病，怎么确保有人知道？',
        a: '1）安装智能监测设备（跌倒检测、长时间未活动报警）；2）与邻居建立互助关系；3）使用报平安APP定时报平安；4）设置紧急联系人；5）随身携带急救卡（写明病史、用药、联系人）。'
      },
      {
        q: '去世后宠物怎么办？',
        a: '可以在遗嘱中指定宠物监护人，并为其留下必要的抚养费用。也可以：1）提前联系宠物救助机构；2）委托信任的朋友照顾；3）设立宠物信托（国内较少见）。'
      },
      {
        q: '不想麻烦子女，怎么安排后事？',
        a: '可以：1）预立遗嘱，明确丧葬意愿；2）与殡仪馆签订服务协议；3）委托意定监护人或朋友处理后事；4）设立专项费用用于丧葬支出。'
      }
    ]
  }
];

// 3. 实用工具
const legalTools = [
  {
    id: 'emergency-card',
    name: '急救信息卡',
    icon: ClipboardList,
    description: '生成随身携带的急救卡片',
    fields: ['姓名', '血型', '过敏史', '慢性病', '常用药', '紧急联系人', '医保卡号']
  },
  {
    id: 'guardianship-check',
    name: '意定监护自查',
    icon: FileCheck,
    description: '检查是否具备办理条件',
    checklist: [
      '年满18周岁',
      '具有完全民事行为能力',
      '已选定信任的监护人',
      '监护人同意担任',
      '确定监护范围',
      '准备身份证件'
    ]
  },
  {
    id: 'property-list',
    name: '财产清单',
    icon: Wallet,
    description: '记录个人财产信息',
    categories: ['房产', '存款', '投资', '保险', '贵重物品', '债权债务']
  },
  {
    id: 'medical-record',
    name: '医疗档案',
    icon: Stethoscope,
    description: '记录病史和用药信息',
    sections: ['既往病史', '手术史', '过敏史', '常用药', '主治医生']
  }
];

// 4. 紧急求助
const emergencyHelp = [
  {
    title: '法律援助热线',
    phone: '12348',
    desc: '免费法律咨询',
    available: '24小时'
  },
  {
    title: '反诈中心',
    phone: '96110',
    desc: '诈骗举报和咨询',
    available: '24小时'
  },
  {
    title: '消费者投诉',
    phone: '12315',
    desc: '消费维权',
    available: '工作日'
  },
  {
    title: '养老服务热线',
    phone: '12349',
    desc: '养老政策咨询',
    available: '工作日'
  }
];

const LegalService: React.FC<LegalServiceProps> = ({ isOpen, onClose, theme }) => {
  const [activeTab, setActiveTab] = useState<'guardianship' | 'qa' | 'tools' | 'emergency'>('guardianship');
  const [selectedSection, setSelectedSection] = useState<any>(null);
  const [selectedQuestion, setSelectedQuestion] = useState<any>(null);
  const [selectedTool, setSelectedTool] = useState<any>(null);
  const [toolData, setToolData] = useState<Record<string, string>>({});
  const { showToast } = useApp();

  if (!isOpen) return null;

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    showToast('已复制到剪贴板', 'success');
  };

  const handleDownloadCard = () => {
    const cardText = `
╔══════════════════════════════════════╗
║          紧 急 救 助 卡               ║
╠══════════════════════════════════════╣
║ 姓名：${toolData.name || '___________'}           ║
║ 血型：${toolData.blood || '___________'}           ║
╠══════════════════════════════════════╣
║ 【过敏史】                           ║
║ ${toolData.allergy || '无'}           ║
╠══════════════════════════════════════╣
║ 【慢性病】                           ║
║ ${toolData.disease || '无'}           ║
╠══════════════════════════════════════╣
║ 【常用药】                           ║
║ ${toolData.medication || '无'}        ║
╠══════════════════════════════════════╣
║ 【紧急联系人】                       ║
║ ${toolData.contact || '___________'}  ║
║ ${toolData.contactPhone || '___________'}           ║
╚══════════════════════════════════════╝
    `;
    handleCopy(cardText);
  };

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      
      <div className="absolute inset-4 bg-white rounded-2xl overflow-hidden flex flex-col">
        {/* 头部 */}
        <div className="flex items-center justify-between p-4 border-b bg-gradient-to-r from-blue-600 to-blue-500 text-white">
          <div className="flex items-center gap-2">
            <Scale className="w-6 h-6" />
            <div>
              <h2 className="text-lg font-bold">法律服务</h2>
              <p className="text-xs text-blue-100">独居人群与老人专属</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-full">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 标签页 */}
        <div className="flex border-b bg-gray-50">
          {[
            { id: 'guardianship', label: '意定监护', icon: Shield },
            { id: 'qa', label: '常见问题', icon: HelpCircle },
            { id: 'tools', label: '实用工具', icon: ClipboardList },
            { id: 'emergency', label: '紧急求助', icon: Phone },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 flex flex-col items-center py-3 text-xs font-medium transition-colors ${
                activeTab === tab.id
                  ? 'text-blue-600 border-b-2 border-blue-600 bg-white'
                  : 'text-gray-600 hover:text-blue-600'
              }`}
            >
              <tab.icon className="w-5 h-5 mb-1" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* 内容区 */}
        <div className="flex-1 overflow-y-auto p-4">
          {/* 意定监护专区 */}
          {activeTab === 'guardianship' && (
            <div className="space-y-4">
              <div className="bg-blue-50 p-4 rounded-xl">
                <h3 className="font-bold text-blue-900">{guardianshipGuide.title}</h3>
                <p className="text-sm text-blue-700 mt-1">{guardianshipGuide.subtitle}</p>
              </div>
              
              <div className="grid gap-3">
                {guardianshipGuide.sections.map((section) => (
                  <button
                    key={section.id}
                    onClick={() => setSelectedSection(section)}
                    className={`${theme.card} p-4 rounded-xl border ${theme.border} text-left hover:shadow-md transition-shadow`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <section.icon className="w-5 h-5 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <h4 className={`font-medium ${theme.text}`}>{section.title}</h4>
                        {section.content && (
                          <p className="text-sm text-gray-500 mt-1 line-clamp-2">{section.content}</p>
                        )}
                      </div>
                      <ChevronRight className="w-5 h-5 text-gray-400" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 常见问题 */}
          {activeTab === 'qa' && (
            <div className="space-y-4">
              {elderlyLegalQA.map((category, idx) => (
                <div key={idx} className={`${theme.card} rounded-xl border ${theme.border} overflow-hidden`}>
                  <div className="p-4 bg-gray-50 border-b flex items-center gap-2">
                    <category.icon className="w-5 h-5 text-blue-600" />
                    <h4 className={`font-medium ${theme.text}`}>{category.category}</h4>
                  </div>
                  <div>
                    {category.questions.map((item, qIdx) => (
                      <button
                        key={qIdx}
                        onClick={() => setSelectedQuestion(item)}
                        className="w-full px-4 py-3 text-left hover:bg-gray-50 border-b border-gray-100 last:border-0"
                      >
                        <p className="text-sm text-gray-700">{item.q}</p>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 实用工具 */}
          {activeTab === 'tools' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {legalTools.map((tool) => (
                  <button
                    key={tool.id}
                    onClick={() => setSelectedTool(tool)}
                    className={`${theme.card} p-4 rounded-xl border ${theme.border} text-left hover:shadow-md transition-shadow`}
                  >
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mb-3">
                      <tool.icon className="w-5 h-5 text-green-600" />
                    </div>
                    <h4 className={`font-medium ${theme.text} text-sm`}>{tool.name}</h4>
                    <p className="text-xs text-gray-500 mt-1">{tool.description}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 紧急求助 */}
          {activeTab === 'emergency' && (
            <div className="space-y-4">
              <div className="bg-red-50 p-4 rounded-xl border border-red-200">
                <h3 className="font-bold text-red-900 flex items-center gap-2">
                  <Phone className="w-5 h-5" />
                  紧急联系电话
                </h3>
                <p className="text-sm text-red-700 mt-1">遇到紧急情况请立即拨打</p>
              </div>
              
              <div className="grid gap-3">
                {emergencyHelp.map((item, idx) => (
                  <a
                    key={idx}
                    href={`tel:${item.phone}`}
                    className={`${theme.card} p-4 rounded-xl border ${theme.border} flex items-center justify-between hover:bg-blue-50 transition-colors`}
                  >
                    <div>
                      <h4 className={`font-medium ${theme.text}`}>{item.title}</h4>
                      <p className="text-sm text-gray-500">{item.desc}</p>
                      <span className="text-xs text-gray-400">{item.available}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-xl font-bold text-blue-600">{item.phone}</span>
                    </div>
                  </a>
                ))}
              </div>

              <div className="bg-amber-50 p-4 rounded-xl border border-amber-200">
                <h4 className="font-medium text-amber-900 flex items-center gap-2">
                  <Info className="w-4 h-4" />
                  提示
                </h4>
                <p className="text-sm text-amber-700 mt-1">
                  以上电话均为政府提供的免费公益服务。如遇紧急情况，请直接拨打110报警。
                </p>
              </div>
            </div>
          )}
        </div>

        {/* 详情弹窗 */}
        {selectedSection && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center p-4 z-10">
            <div className="bg-white rounded-2xl max-w-md w-full max-h-[85vh] overflow-y-auto">
              <div className="p-4 border-b flex items-center justify-between bg-blue-50">
                <div className="flex items-center gap-2">
                  <selectedSection.icon className="w-5 h-5 text-blue-600" />
                  <h3 className="font-semibold">{selectedSection.title}</h3>
                </div>
                <button onClick={() => setSelectedSection(null)}>
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-4 space-y-4">
                {selectedSection.content && (
                  <p className="text-gray-700 leading-relaxed whitespace-pre-line">{selectedSection.content}</p>
                )}
                
                {selectedSection.keyPoints && (
                  <div>
                    <h4 className="font-medium mb-2">要点：</h4>
                    <ul className="space-y-2">
                      {selectedSection.keyPoints.map((point: string, idx: number) => (
                        <li key={idx} className="flex items-start gap-2 text-sm text-gray-600">
                          <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                          {point}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {selectedSection.scenarios && (
                  <div className="grid gap-3">
                    {selectedSection.scenarios.map((scenario: any, idx: number) => (
                      <div key={idx} className="bg-gray-50 p-3 rounded-lg">
                        <h5 className="font-medium text-sm">{scenario.title}</h5>
                        <p className="text-sm text-gray-600 mt-1">{scenario.desc}</p>
                      </div>
                    ))}
                  </div>
                )}

                {selectedSection.options && (
                  <div className="space-y-3">
                    {selectedSection.options.map((option: any, idx: number) => (
                      <div key={idx} className="border border-gray-200 rounded-lg p-3">
                        <h5 className="font-medium text-sm">{option.type}</h5>
                        <p className="text-xs text-gray-500">{option.examples}</p>
                        <div className="flex gap-2 mt-2 text-xs">
                          <span className="text-green-600">✓ {option.pros}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {selectedSection.steps && (
                  <div className="space-y-3">
                    {selectedSection.steps.map((step: any, idx: number) => (
                      <div key={idx} className="flex gap-3">
                        <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center flex-shrink-0 font-bold text-sm">
                          {step.step}
                        </div>
                        <div>
                          <h5 className="font-medium text-sm">{step.title}</h5>
                          <p className="text-sm text-gray-600">{step.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {selectedSection.items && (
                  <div className="grid grid-cols-2 gap-3">
                    {selectedSection.items.map((item: any, idx: number) => (
                      <div key={idx} className="bg-gray-50 p-3 rounded-lg text-center">
                        <item.icon className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                        <h5 className="font-medium text-sm">{item.title}</h5>
                        <p className="text-xs text-gray-500 mt-1">{item.desc}</p>
                      </div>
                    ))}
                  </div>
                )}

                {selectedSection.template && (
                  <div>
                    <pre className="bg-gray-50 p-3 rounded-lg text-xs overflow-x-auto whitespace-pre-wrap">
                      {selectedSection.template}
                    </pre>
                    <button
                      onClick={() => handleCopy(selectedSection.template)}
                      className="mt-3 w-full py-2 bg-blue-600 text-white rounded-lg text-sm flex items-center justify-center gap-2"
                    >
                      <Copy className="w-4 h-4" />
                      复制协议模板
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 问题详情弹窗 */}
        {selectedQuestion && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center p-4 z-10">
            <div className="bg-white rounded-2xl max-w-md w-full max-h-[80vh] overflow-y-auto">
              <div className="p-4 border-b flex items-center justify-between">
                <h3 className="font-semibold">法律解答</h3>
                <button onClick={() => setSelectedQuestion(null)}>
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-4 space-y-4">
                <div className="bg-blue-50 p-4 rounded-xl">
                  <p className="font-medium text-blue-900">Q: {selectedQuestion.q}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-2">A:</p>
                  <p className="text-gray-700 leading-relaxed">{selectedQuestion.a}</p>
                </div>
                <button
                  onClick={() => handleCopy(`Q: ${selectedQuestion.q}\nA: ${selectedQuestion.a}`)}
                  className="w-full py-2 border border-gray-200 rounded-lg text-sm flex items-center justify-center gap-2 hover:bg-gray-50"
                >
                  <Copy className="w-4 h-4" />
                  复制内容
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 工具详情弹窗 */}
        {selectedTool && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center p-4 z-10">
            <div className="bg-white rounded-2xl max-w-md w-full max-h-[85vh] overflow-y-auto">
              <div className="p-4 border-b flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <selectedTool.icon className="w-5 h-5 text-green-600" />
                  <h3 className="font-semibold">{selectedTool.name}</h3>
                </div>
                <button onClick={() => setSelectedTool(null)}>
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-4 space-y-4">
                {selectedTool.id === 'emergency-card' && (
                  <>
                    <p className="text-sm text-gray-600">填写以下信息，生成急救信息卡</p>
                    <div className="space-y-3">
                      {selectedTool.fields.map((field: string) => (
                        <div key={field}>
                          <label className="block text-sm font-medium text-gray-700 mb-1">{field}</label>
                          <input
                            type="text"
                            value={toolData[field] || ''}
                            onChange={(e) => setToolData({...toolData, [field]: e.target.value})}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
                            placeholder={`请输入${field}`}
                          />
                        </div>
                      ))}
                    </div>
                    <button
                      onClick={handleDownloadCard}
                      className="w-full py-3 bg-green-600 text-white rounded-xl font-medium flex items-center justify-center gap-2"
                    >
                      <Download className="w-5 h-5" />
                      生成急救卡
                    </button>
                  </>
                )}

                {selectedTool.id === 'guardianship-check' && (
                  <>
                    <p className="text-sm text-gray-600">请确认以下条件是否满足：</p>
                    <div className="space-y-2">
                      {selectedTool.checklist.map((item: string, idx: number) => (
                        <label key={idx} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg cursor-pointer">
                          <input type="checkbox" className="w-5 h-5 text-blue-600 rounded" />
                          <span className="text-sm">{item}</span>
                        </label>
                      ))}
                    </div>
                    <div className="bg-blue-50 p-3 rounded-lg">
                      <p className="text-sm text-blue-700">
                        以上条件全部满足后，即可办理意定监护。建议咨询当地公证处或律师。
                      </p>
                    </div>
                  </>
                )}

                {selectedTool.id === 'property-list' && (
                  <>
                    <p className="text-sm text-gray-600">记录您的财产信息（仅保存在本地）</p>
                    <div className="space-y-3">
                      {selectedTool.categories.map((cat: string) => (
                        <div key={cat}>
                          <label className="block text-sm font-medium text-gray-700 mb-1">{cat}</label>
                          <textarea
                            value={toolData[cat] || ''}
                            onChange={(e) => setToolData({...toolData, [cat]: e.target.value})}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
                            rows={2}
                            placeholder={`记录${cat}信息...`}
                          />
                        </div>
                      ))}
                    </div>
                    <button
                      onClick={() => {
                        localStorage.setItem('anhuban_property', JSON.stringify(toolData));
                        showToast('财产信息已保存', 'success');
                      }}
                      className="w-full py-3 bg-blue-600 text-white rounded-xl font-medium"
                    >
                      保存记录
                    </button>
                  </>
                )}

                {selectedTool.id === 'medical-record' && (
                  <>
                    <p className="text-sm text-gray-600">记录您的医疗信息（仅保存在本地）</p>
                    <div className="space-y-3">
                      {selectedTool.sections.map((section: string) => (
                        <div key={section}>
                          <label className="block text-sm font-medium text-gray-700 mb-1">{section}</label>
                          <textarea
                            value={toolData[section] || ''}
                            onChange={(e) => setToolData({...toolData, [section]: e.target.value})}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
                            rows={2}
                            placeholder={`记录${section}...`}
                          />
                        </div>
                      ))}
                    </div>
                    <button
                      onClick={() => {
                        localStorage.setItem('anhuban_medical', JSON.stringify(toolData));
                        showToast('医疗信息已保存', 'success');
                      }}
                      className="w-full py-3 bg-blue-600 text-white rounded-xl font-medium"
                    >
                      保存记录
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LegalService;
