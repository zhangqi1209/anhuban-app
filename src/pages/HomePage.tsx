import React, { useState, useEffect, useRef } from 'react';
import { 
  Shield, Heart, Phone, Users, 
  Home, User, Bell, Stethoscope, 
  Activity, Check, Camera, Mail, MessageSquare,
  Plus, Trash2, Image as ImageIcon, 
  ThumbsUp, MessageCircle, Send, X,
  ChevronRight, Heart as HeartIcon, AlertTriangle,
  ShieldAlert, BookOpen, Phone as PhoneIcon, Flag
} from 'lucide-react';
import { useApp } from '../context/AppContext';

// Toast 提示函数
const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
  const toast = document.createElement('div');
  toast.className = `fixed top-4 right-4 px-4 py-2 rounded-lg z-50 transition-all duration-300 transform translate-x-0 opacity-100 ${type === 'success' ? 'bg-green-500 text-white' : type === 'error' ? 'bg-red-500 text-white' : 'bg-blue-500 text-white'}`;
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('translate-x-full', 'opacity-0');
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 300);
  }, 3000);
};

// ========== 主页面 ==========
const HomePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'home' | 'health' | 'family' | 'anti-fraud' | 'messages' | 'me'>('home');
  const [isDarkMode, setIsDarkMode] = useState(false);

  const theme = {
    bg: isDarkMode ? 'bg-slate-900' : 'bg-gray-50',
    card: isDarkMode ? 'bg-slate-800' : 'bg-white',
    text: isDarkMode ? 'text-slate-100' : 'text-gray-900',
    textSecondary: isDarkMode ? 'text-slate-400' : 'text-gray-500',
    border: isDarkMode ? 'border-slate-700' : 'border-gray-200',
  };

  return (
    <div className={`min-h-screen ${theme.bg} transition-colors pb-20`}>
      {/* 头部 */}
      <header className={`${theme.card} border-b ${theme.border} px-4 py-3 sticky top-0 z-10`}>
        <div className="max-w-md mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-blue-600" />
            <h1 className={`font-semibold ${theme.text}`}>安护伴</h1>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 px-2 py-1 bg-green-100 rounded-full">
              <Activity className="w-3 h-3 text-green-600" />
              <span className="text-xs text-green-600">守护中</span>
            </div>
          </div>
        </div>
      </header>

      {/* 主内容区 */}
      <main className="max-w-md mx-auto p-4">
        {activeTab === 'home' && <HomeTab theme={theme} />}
        {activeTab === 'health' && <HealthTab theme={theme} />}
        {activeTab === 'family' && <FamilyCircleTab theme={theme} />}
        {activeTab === 'anti-fraud' && <AntiFraudTab theme={theme} />}
        {activeTab === 'messages' && <MessagesTab theme={theme} />}
        {activeTab === 'me' && <MeTab theme={theme} />}
      </main>

      {/* 底部导航 */}
      <nav className={`fixed bottom-0 left-0 right-0 ${theme.card} border-t ${theme.border} px-2 py-2`}>
        <div className="max-w-md mx-auto flex justify-around">
          <NavButton active={activeTab === 'home'} onClick={() => setActiveTab('home')} icon={Home} label="首页" theme={theme} />
          <NavButton active={activeTab === 'health'} onClick={() => setActiveTab('health')} icon={Stethoscope} label="健康" theme={theme} />
          <NavButton active={activeTab === 'family'} onClick={() => setActiveTab('family')} icon={Users} label="家人圈" theme={theme} />
          <NavButton active={activeTab === 'anti-fraud'} onClick={() => setActiveTab('anti-fraud')} icon={ShieldAlert} label="防诈骗" theme={theme} />
          <NavButton active={activeTab === 'me'} onClick={() => setActiveTab('me')} icon={User} label="我的" theme={theme} />
        </div>
      </nav>
    </div>
  );
};

// ========== 首页 - 智能守护中心 ==========
function HomeTab({ theme }: any) {
  const [checkedIn, setCheckedIn] = useState(false);
  const [todaySteps, setTodaySteps] = useState(0);
  const [lastCheckIn, setLastCheckIn] = useState('');

  useEffect(() => {
    const lastCheck = localStorage.getItem('anhuban_last_check');
    const today = new Date().toDateString();
    if (lastCheck === today) {
      setCheckedIn(true);
      setLastCheckIn(localStorage.getItem('anhuban_checkin_time') || '');
    }
    const steps = localStorage.getItem('anhuban_today_steps');
    if (steps) setTodaySteps(parseInt(steps));

    // 检查是否需要自动发送每日报告
    checkAndSendDailyReport();
  }, []);

  const checkAndSendDailyReport = () => {
    const lastReportDate = localStorage.getItem('anhuban_last_report_date');
    const today = new Date().toDateString();
    const now = new Date();
    
    if (lastReportDate !== today && now.getHours() >= 20) {
      generateAndSendReport();
    }
  };

  const generateAndSendReport = () => {
    const familyContacts = JSON.parse(localStorage.getItem('anhuban_family_contacts') || '[]');
    if (familyContacts.length === 0) return;

    const today = new Date().toLocaleDateString('zh-CN');
    const steps = localStorage.getItem('anhuban_today_steps') || '0';
    const medications = JSON.parse(localStorage.getItem('anhuban_medications') || '[]');
    const takenMeds = medications.filter((m: any) => m.takenToday).length;
    const healthData = JSON.parse(localStorage.getItem('anhuban_health_data') || '{}');
    
    const report = `【安护伴每日报告】\n日期：${today}\n\n✅ 报平安：已报平安\n🚶 步数：${steps}步\n💊 用药：${takenMeds}/${medications.length}\n🩺 血压：${healthData.bloodPressure || '未记录'}\n\n详情查看：${window.location.origin}/family-view`;

    familyContacts.forEach((contact: any) => {
      if (contact.notifyMethod === 'sms' && contact.phone) {
        sendSMS(contact.phone, report);
      } else if (contact.notifyMethod === 'email' && contact.email) {
        sendEmail(contact.email, '安护伴每日报告', report);
      }
    });

    localStorage.setItem('anhuban_last_report_date', new Date().toDateString());
    showToast('每日报告已自动发送给家人', 'success');
  };

  const sendSMS = (phone: string, message: string) => {
    const smsUrl = `sms:${phone}?body=${encodeURIComponent(message)}`;
    window.open(smsUrl, '_blank');
  };

  const sendEmail = (email: string, subject: string, body: string) => {
    const mailtoUrl = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(mailtoUrl, '_blank');
  };

  const handleCheckIn = () => {
    const today = new Date().toDateString();
    const now = new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    
    localStorage.setItem('anhuban_last_check', today);
    localStorage.setItem('anhuban_checkin_time', now);
    setCheckedIn(true);
    setLastCheckIn(now);

    const familyContacts = JSON.parse(localStorage.getItem('anhuban_family_contacts') || '[]');
    if (familyContacts.length > 0) {
      const message = `【安护伴】我已报平安，今日状态良好！时间：${now}`;
      familyContacts.forEach((contact: any) => {
        if (contact.notifyMethod === 'sms' && contact.phone) {
          sendSMS(contact.phone, message);
        }
      });
      showToast(`已报平安，已通知${familyContacts.length}位家人`, 'success');
    } else {
      showToast('已报平安', 'success');
    }
  };

  const addSteps = (steps: number) => {
    const newSteps = todaySteps + steps;
    setTodaySteps(newSteps);
    localStorage.setItem('anhuban_today_steps', newSteps.toString());
  };

  return (
    <div className="space-y-4">
      {/* 今日状态卡片 */}
      <div className={`${theme.card} rounded-2xl p-4`}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className={`font-medium ${theme.text}`}>今日状态</h3>
            <p className={`text-sm ${theme.textSecondary}`}>{new Date().toLocaleDateString('zh-CN')}</p>
          </div>
          <div className={`px-3 py-1 rounded-full ${checkedIn ? 'bg-green-100 text-green-600' : 'bg-yellow-100 text-yellow-600'}`}>
            {checkedIn ? '已守护' : '待报平安'}
          </div>
        </div>

        <button 
          onClick={handleCheckIn}
          disabled={checkedIn}
          className={`w-full py-4 rounded-xl font-medium transition-all mb-4 ${
            checkedIn ? 'bg-green-500 text-white' : 'bg-blue-600 text-white hover:bg-blue-700'
          }`}
        >
          <div className="flex items-center justify-center gap-2">
            {checkedIn ? (
              <><Check className="w-5 h-5" /> 今日已报平安 {lastCheckIn && `(${lastCheckIn})`}</>
            ) : (
              <><Heart className="w-5 h-5" /> 点击报平安</>
            )}
          </div>
        </button>

        <div className={`${theme.bg} rounded-xl p-4`}>
          <div className="flex items-center justify-between mb-2">
            <div>
              <div className={`text-sm ${theme.text}`}>今日步数</div>
              <div className={`text-xs ${theme.textSecondary}`}>目标：8000步</div>
            </div>
            <div className="text-2xl font-bold text-blue-600">{todaySteps}</div>
          </div>
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden mb-3">
            <div className="h-full bg-blue-500 rounded-full transition-all" style={{ width: `${Math.min(100, (todaySteps / 8000) * 100)}%` }} />
          </div>
          <div className="flex gap-2">
            <button onClick={() => addSteps(500)} className="flex-1 py-2 bg-blue-50 text-blue-600 rounded-lg text-sm">+500步</button>
            <button onClick={() => addSteps(1000)} className="flex-1 py-2 bg-blue-50 text-blue-600 rounded-lg text-sm">+1000步</button>
          </div>
        </div>
      </div>

      {/* 紧急求助 */}
      <button 
        onClick={() => {
          const contacts = JSON.parse(localStorage.getItem('anhuban_emergency_contacts') || '[]');
          if (contacts.length > 0) {
            window.location.href = `tel:${contacts[0].phone}`;
          } else {
            window.location.href = 'tel:110';
          }
        }}
        className="w-full py-4 bg-red-500 text-white rounded-2xl font-medium hover:bg-red-600 transition-colors"
      >
        <div className="flex items-center justify-center gap-2">
          <Phone className="w-5 h-5" />
          紧急求助
        </div>
      </button>
    </div>
  );
}

// ========== 健康档案 ==========
function HealthTab({ theme }: any) {
  const [activeSection, setActiveSection] = useState<'life' | 'medical' | 'medication'>('life');
  const [healthData, setHealthData] = useState({ bloodPressure: '', bloodSugar: '', heartRate: '', weight: '' });
  const [medications, setMedications] = useState<Array<{name: string; time: string; takenToday: boolean}>>([]);
  const [lifeRecords, setLifeRecords] = useState({ breakfast: '', lunch: '', dinner: '', sleep: '' });

  useEffect(() => {
    const savedHealth = localStorage.getItem('anhuban_health_data');
    if (savedHealth) setHealthData(JSON.parse(savedHealth));
    const savedMeds = localStorage.getItem('anhuban_medications');
    if (savedMeds) setMedications(JSON.parse(savedMeds));
    const savedLife = localStorage.getItem('anhuban_life_records');
    if (savedLife) setLifeRecords(JSON.parse(savedLife));
  }, []);

  const saveHealthData = () => {
    localStorage.setItem('anhuban_health_data', JSON.stringify(healthData));
    showToast('健康数据已保存', 'success');
  };

  const toggleMedication = (index: number) => {
    const updated = medications.map((med, i) => i === index ? { ...med, takenToday: !med.takenToday } : med);
    setMedications(updated);
    localStorage.setItem('anhuban_medications', JSON.stringify(updated));
  };

  const addMedication = (name: string, time: string) => {
    const updated = [...medications, { name, time, takenToday: false }];
    setMedications(updated);
    localStorage.setItem('anhuban_medications', JSON.stringify(updated));
  };

  const saveLifeRecords = () => {
    localStorage.setItem('anhuban_life_records', JSON.stringify(lifeRecords));
    showToast('生活记录已保存', 'success');
  };

  return (
    <div className="space-y-4">
      <h2 className={`font-medium ${theme.text}`}>健康档案</h2>

      <div className="flex gap-2">
        <button onClick={() => setActiveSection('life')} className={`flex-1 py-2 rounded-lg text-sm font-medium ${activeSection === 'life' ? 'bg-blue-600 text-white' : theme.bg + ' ' + theme.text}`}>生活记录</button>
        <button onClick={() => setActiveSection('medical')} className={`flex-1 py-2 rounded-lg text-sm font-medium ${activeSection === 'medical' ? 'bg-blue-600 text-white' : theme.bg + ' ' + theme.text}`}>医疗记录</button>
        <button onClick={() => setActiveSection('medication')} className={`flex-1 py-2 rounded-lg text-sm font-medium ${activeSection === 'medication' ? 'bg-blue-600 text-white' : theme.bg + ' ' + theme.text}`}>用药提醒</button>
      </div>

      {activeSection === 'life' && (
        <div className={`${theme.card} rounded-2xl p-4 space-y-4`}>
          <div>
            <label className={`text-sm ${theme.text} mb-1 block`}>早餐</label>
            <input type="text" value={lifeRecords.breakfast} onChange={(e) => setLifeRecords({...lifeRecords, breakfast: e.target.value})} placeholder="记录早餐内容" className={`w-full ${theme.bg} border ${theme.border} rounded-lg p-2 text-sm`} />
          </div>
          <div>
            <label className={`text-sm ${theme.text} mb-1 block`}>午餐</label>
            <input type="text" value={lifeRecords.lunch} onChange={(e) => setLifeRecords({...lifeRecords, lunch: e.target.value})} placeholder="记录午餐内容" className={`w-full ${theme.bg} border ${theme.border} rounded-lg p-2 text-sm`} />
          </div>
          <div>
            <label className={`text-sm ${theme.text} mb-1 block`}>晚餐</label>
            <input type="text" value={lifeRecords.dinner} onChange={(e) => setLifeRecords({...lifeRecords, dinner: e.target.value})} placeholder="记录晚餐内容" className={`w-full ${theme.bg} border ${theme.border} rounded-lg p-2 text-sm`} />
          </div>
          <div>
            <label className={`text-sm ${theme.text} mb-1 block`}>睡眠情况</label>
            <select value={lifeRecords.sleep} onChange={(e) => setLifeRecords({...lifeRecords, sleep: e.target.value})} className={`w-full ${theme.bg} border ${theme.border} rounded-lg p-2 text-sm`}>
              <option value="">请选择</option>
              <option value="很好">很好</option>
              <option value="一般">一般</option>
              <option value="较差">较差</option>
            </select>
          </div>
          <button onClick={saveLifeRecords} className="w-full py-2 bg-blue-600 text-white rounded-lg font-medium">保存记录</button>
        </div>
      )}

      {activeSection === 'medical' && (
        <div className={`${theme.card} rounded-2xl p-4 space-y-4`}>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={`text-sm ${theme.text} mb-1 block`}>血压</label>
              <input type="text" value={healthData.bloodPressure} onChange={(e) => setHealthData({...healthData, bloodPressure: e.target.value})} placeholder="120/80" className={`w-full ${theme.bg} border ${theme.border} rounded-lg p-2 text-sm`} />
            </div>
            <div>
              <label className={`text-sm ${theme.text} mb-1 block`}>血糖</label>
              <input type="text" value={healthData.bloodSugar} onChange={(e) => setHealthData({...healthData, bloodSugar: e.target.value})} placeholder="5.6" className={`w-full ${theme.bg} border ${theme.border} rounded-lg p-2 text-sm`} />
            </div>
            <div>
              <label className={`text-sm ${theme.text} mb-1 block`}>心率</label>
              <input type="text" value={healthData.heartRate} onChange={(e) => setHealthData({...healthData, heartRate: e.target.value})} placeholder="75" className={`w-full ${theme.bg} border ${theme.border} rounded-lg p-2 text-sm`} />
            </div>
            <div>
              <label className={`text-sm ${theme.text} mb-1 block`}>体重</label>
              <input type="text" value={healthData.weight} onChange={(e) => setHealthData({...healthData, weight: e.target.value})} placeholder="65" className={`w-full ${theme.bg} border ${theme.border} rounded-lg p-2 text-sm`} />
            </div>
          </div>
          <button onClick={saveHealthData} className="w-full py-2 bg-blue-600 text-white rounded-lg font-medium">保存健康数据</button>
          
          <div className={`${theme.bg} rounded-xl p-4 border-2 border-dashed ${theme.border}`}>
            <div className="text-center">
              <Camera className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className={`text-sm ${theme.textSecondary}`}>上传检查报告、处方单</p>
              <input type="file" accept="image/*" className="hidden" id="medical-upload" onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  showToast('照片已保存', 'success');
                }
              }} />
              <label htmlFor="medical-upload" className="mt-2 inline-block px-4 py-2 bg-blue-50 text-blue-600 rounded-lg text-sm cursor-pointer">选择照片</label>
            </div>
          </div>
        </div>
      )}

      {activeSection === 'medication' && (
        <div className="space-y-3">
          {medications.length === 0 ? (
            <div className={`${theme.card} rounded-2xl p-8 text-center`}>
              <p className={`text-sm ${theme.textSecondary}`}>暂无用药提醒</p>
            </div>
          ) : (
            medications.map((med, index) => (
              <div key={index} className={`${theme.card} rounded-2xl p-4`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <button onClick={() => toggleMedication(index)} className={`w-6 h-6 rounded border-2 flex items-center justify-center ${med.takenToday ? 'bg-green-500 border-green-500' : theme.border}`}>
                      {med.takenToday && <Check className="w-4 h-4 text-white" />}
                    </button>
                    <div>
                      <div className={`font-medium ${theme.text}`}>{med.name}</div>
                      <div className={`text-xs ${theme.textSecondary}`}>{med.time}</div>
                    </div>
                  </div>
                  <span className={`text-xs ${med.takenToday ? 'text-green-600' : 'text-blue-600'}`}>{med.takenToday ? '已服用' : '待服用'}</span>
                </div>
              </div>
            ))
          )}
          <AddMedicationForm theme={theme} onAdd={addMedication} />
        </div>
      )}
    </div>
  );
}

// ========== 家人圈 - 社区功能 ==========
function FamilyCircleTab({ theme }: any) {
  const [posts, setPosts] = useState<Array<{id: string; content: string; image?: string; time: string; likes: number; comments: number}>>([]);
  const [showNewPost, setShowNewPost] = useState(false);
  const [newPostContent, setNewPostContent] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  useEffect(() => {
    const savedPosts = localStorage.getItem('anhuban_family_posts');
    if (savedPosts) {
      setPosts(JSON.parse(savedPosts));
    }
  }, []);

  const savePosts = (updatedPosts: any[]) => {
    setPosts(updatedPosts);
    localStorage.setItem('anhuban_family_posts', JSON.stringify(updatedPosts));
  };

  const handleAddPost = () => {
    if (!newPostContent.trim() && !selectedImage) {
      showToast('请输入内容或选择照片', 'error');
      return;
    }

    const newPost = {
      id: Date.now().toString(),
      content: newPostContent,
      image: selectedImage,
      time: new Date().toLocaleString('zh-CN'),
      likes: 0,
      comments: 0
    };

    const updated = [newPost, ...posts];
    savePosts(updated);
    setNewPostContent('');
    setSelectedImage(null);
    setShowNewPost(false);
    showToast('动态已发布，已通知家人', 'success');

    // 自动通知家人
    const familyContacts = JSON.parse(localStorage.getItem('anhuban_family_contacts') || '[]');
    if (familyContacts.length > 0) {
      const message = `【安护伴】我发布了新动态，快来看看吧！\n\n${newPostContent.substring(0, 50)}${newPostContent.length > 50 ? '...' : ''}`;
      familyContacts.forEach((contact: any) => {
        if (contact.notifyMethod === 'sms' && contact.phone) {
          const smsUrl = `sms:${contact.phone}?body=${encodeURIComponent(message)}`;
          window.open(smsUrl, '_blank');
        }
      });
    }
  };

  const handleLike = (postId: string) => {
    const updated = posts.map(post => 
      post.id === postId ? { ...post, likes: post.likes + 1 } : post
    );
    savePosts(updated);
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setSelectedImage(event.target?.result as string);
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const deletePost = (postId: string) => {
    const updated = posts.filter(post => post.id !== postId);
    savePosts(updated);
    showToast('动态已删除', 'info');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className={`font-medium ${theme.text}`}>家人圈</h2>
        <span className={`text-xs ${theme.textSecondary}`}>{posts.length}条动态</span>
      </div>

      {/* 发布按钮 */}
      {!showNewPost ? (
        <button onClick={() => setShowNewPost(true)} className="w-full py-3 border-2 border-dashed border-blue-300 text-blue-600 rounded-2xl font-medium flex items-center justify-center gap-2">
          <Plus className="w-5 h-5" />
          分享生活点滴
        </button>
      ) : (
        <div className={`${theme.card} rounded-2xl p-4 space-y-3`}>
          <textarea
            value={newPostContent}
            onChange={(e) => setNewPostContent(e.target.value)}
            placeholder="今天发生了什么有趣的事？"
            rows={3}
            className={`w-full ${theme.bg} border ${theme.border} rounded-lg p-3 text-sm resize-none`}
          />
          
          {selectedImage && (
            <div className="relative">
              <img src={selectedImage} alt="Selected" className="w-full h-40 object-cover rounded-lg" />
              <button onClick={() => setSelectedImage(null)} className="absolute top-2 right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-blue-600 cursor-pointer">
              <ImageIcon className="w-5 h-5" />
              <span className="text-sm">添加照片</span>
              <input type="file" accept="image/*" className="hidden" onChange={handleImageSelect} />
            </label>
            <div className="flex gap-2">
              <button onClick={() => setShowNewPost(false)} className="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm">取消</button>
              <button onClick={handleAddPost} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm">发布</button>
            </div>
          </div>
        </div>
      )}

      {/* 动态列表 */}
      <div className="space-y-3">
        {posts.length === 0 ? (
          <div className={`${theme.card} rounded-2xl p-8 text-center`}>
            <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className={`text-sm ${theme.textSecondary}`}>还没有动态</p>
            <p className={`text-xs ${theme.textSecondary} mt-1`}>分享生活，让家人更了解您</p>
          </div>
        ) : (
          posts.map((post) => (
            <div key={post.id} className={`${theme.card} rounded-2xl p-4`}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-medium">
                    我
                  </div>
                  <div>
                    <div className={`font-medium ${theme.text}`}>我</div>
                    <div className={`text-xs ${theme.textSecondary}`}>{post.time}</div>
                  </div>
                </div>
                <button onClick={() => deletePost(post.id)} className="text-gray-400 hover:text-red-500">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              
              <p className={`${theme.text} mb-3 whitespace-pre-wrap`}>{post.content}</p>
              
              {post.image && (
                <img src={post.image} alt="Post" className="w-full h-48 object-cover rounded-lg mb-3" />
              )}

              <div className="flex items-center gap-4 pt-3 border-t border-gray-100">
                <button onClick={() => handleLike(post.id)} className="flex items-center gap-1 text-gray-500 hover:text-red-500">
                  <HeartIcon className={`w-5 h-5 ${post.likes > 0 ? 'fill-red-500 text-red-500' : ''}`} />
                  <span className="text-sm">{post.likes || '点赞'}</span>
                </button>
                <button className="flex items-center gap-1 text-gray-500">
                  <MessageCircle className="w-5 h-5" />
                  <span className="text-sm">评论</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ========== 防诈骗中心 ==========
function AntiFraudTab({ theme }: any) {
  const [activeSection, setActiveSection] = useState<'identify' | 'cases' | 'tips' | 'report' | 'emergency'>('identify');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [identifiedResult, setIdentifiedResult] = useState<{type: 'danger' | 'warning' | 'safe' | null; message: string; details: string[]}>({ type: null, message: '', details: [] });
  const [reportForm, setReportForm] = useState({ type: '', content: '', phone: '' });
  const [showReportForm, setShowReportForm] = useState(false);
  const [reportHistory, setReportHistory] = useState<Array<{id: string; type: string; time: string; status: string}>>([]);

  useEffect(() => {
    const saved = localStorage.getItem('anhuban_fraud_reports');
    if (saved) setReportHistory(JSON.parse(saved));
  }, []);

  // 十大诈骗类型（基于国家反诈中心资料）
  const fraudCases = [
    {
      id: '1',
      title: '刷单返利诈骗',
      description: '诈骗分子以"轻松赚钱"为诱饵，让您先行垫付资金进行刷单，承诺高额返利。',
      warning: '切勿被蝇头小利所迷惑，让你先行垫付资金的刷单兼职行为都是诈骗！',
      signs: ['要求先垫付资金', '承诺高额返利', '拉您入群晒获利截图', '小额返利后要求大额投入'],
      law: '《刑法》第266条：诈骗罪，最高可处无期徒刑'
    },
    {
      id: '2',
      title: '虚假网络贷款',
      description: '声称"无抵押、放款快、低利率"，要求先交保证金、手续费等。',
      warning: '任何声称"无抵押、放款快、低利率"的网贷平台都有风险，有需求要去正规金融机构借贷！',
      signs: ['要求先交保证金', '声称无条件贷款', '要求提供银行卡密码', '利率明显低于市场'],
      law: '《刑法》第193条：贷款诈骗罪，最高可处无期徒刑'
    },
    {
      id: '3',
      title: '冒充公检法',
      description: '自称警察、检察官或法官，称您涉及洗钱、诈骗等案件，要求转账到"安全账户"。',
      warning: '公检法机关不会通过电话办案，没有"安全账户"，凡是要求转账进行资金核查的都是诈骗！',
      signs: ['声称您涉嫌犯罪', '要求转账到安全账户', '发送伪造的逮捕证', '威胁不配合就抓人'],
      law: '《刑法》第279条：招摇撞骗罪，最高可处10年有期徒刑'
    },
    {
      id: '4',
      title: '冒充电商物流客服',
      description: '冒充客服称快递丢失或商品质量问题，要给您退款，诱导点击链接或提供验证码。',
      warning: '正规商家退货退款无需支付费用，切勿点击陌生链接，切勿随意填写银行卡密码、短信验证码！',
      signs: ['主动来电称要退款', '要求点击链接', '要求提供验证码', '要求开启屏幕共享'],
      law: '《刑法》第266条：诈骗罪'
    },
    {
      id: '5',
      title: '虚假征信',
      description: '声称需消除"校园贷"记录、升级学生账户，否则会影响征信，要求转账或刷流水。',
      warning: '凡是声称需消除"校园贷"记录、升级学生账户，否则会影响征信，要求转账或刷流水的，都是诈骗！',
      signs: ['声称影响征信', '要求转账刷流水', '冒充银行工作人员', '要求下载屏幕共享软件'],
      law: '《刑法》第287条：帮助信息网络犯罪活动罪'
    },
    {
      id: '6',
      title: '虚假购物服务',
      description: '以异常低价商品或服务（论文代写、私家侦探等）为诱饵，收款后不发货或服务。',
      warning: '一定要选择正规的购物、服务平台，对异常低价的商品提高警惕，不要相信所谓的论文代写、私家侦探等服务！',
      signs: ['价格明显低于市场价', '要求私下交易', '不支持平台担保', '先付款后发货'],
      law: '《刑法》第224条：合同诈骗罪'
    },
    {
      id: '7',
      title: '冒充熟人',
      description: '冒充您的亲友、领导，称急需用钱，要求立即转账。',
      warning: '熟人来电求转账，核实身份先别慌！一定要通过其他方式核实对方身份。',
      signs: ['称急需用钱', '语气紧急', '要求立即转账', '拒绝视频或语音核实'],
      law: '《刑法》第266条：诈骗罪'
    },
    {
      id: '8',
      title: '网络游戏诈骗',
      description: '游戏账号交易、装备交易诈骗，或低价充值游戏币陷阱。',
      warning: '买卖游戏账号、装备要选择正规官方渠道，不要轻信陌生网友！',
      signs: ['低价充值游戏币', '要求先付款后给装备', '发送不明链接', '账号交易后找回'],
      law: '《刑法》第266条：诈骗罪'
    },
    {
      id: '9',
      title: '婚恋交友诈骗（杀猪盘）',
      description: '以恋爱、交友之名建立感情，后诱导投资或借钱。',
      warning: '以恋爱、交友之名让你转账的多是诈骗，擦亮眼睛不轻信！',
      signs: ['快速建立感情', '诱导投资或赌博', '展示虚假盈利截图', '以各种理由借钱'],
      law: '《刑法》第266条：诈骗罪'
    },
    {
      id: '10',
      title: '虚假网络投资理财',
      description: '标榜"内幕消息""稳定高回报"，诱导您在虚假平台投资。',
      warning: '投资有风险，理财需谨慎，凡是标榜"内幕消息""稳定高回报"的网络投资理财，都是诈骗！',
      signs: ['承诺保本高收益', '有内幕消息', '要求下载特定APP', '前期小额盈利后要求大额投入'],
      law: '《刑法》第192条：集资诈骗罪，最高可处无期徒刑'
    }
  ];

  // 八个凡是
  const eightRules = [
    '凡是自称公检法要求汇款的，都是诈骗！',
    '凡是叫你汇款到"安全账户"的，都是诈骗！',
    '凡是通知中奖、领奖要你先交钱的，都是诈骗！',
    '凡是通知"家属"出事要先汇款的，都是诈骗！',
    '凡是在电话中索要银行卡信息及验证码的，都是诈骗！',
    '凡是让你开通网银接受检查的，都是诈骗！',
    '凡是自称领导要求打款的，都是诈骗！',
    '凡是陌生网站要登记银行卡信息的，都是诈骗！'
  ];

  // 四要四不要
  const fourDos = [
    '转账前要通过电话、视频等方式核对对方身份',
    '微信支付宝要开启转账延迟到账功能，发现被骗可以及时撤回',
    '网上聊天要留意系统弹出的防诈骗提醒',
    '接到可疑电话或发现自己亲友被骗的要及时拨打110'
  ];

  const fourDonts = [
    '不要向他人透露短信验证码、银行卡和身份证信息',
    '不要在任何网站接受通缉令、逮捕令和资产冻结令',
    '不要点击不明链接',
    '不要将资产转入所谓的"安全账户"'
  ];

  const identifyPhone = () => {
    if (!phoneNumber || phoneNumber.length < 7) {
      setIdentifiedResult({ type: null, message: '', details: [] });
      showToast('请输入完整的电话号码', 'error');
      return;
    }

    // 模拟识别逻辑
    const suspiciousPrefixes = ['170', '171', '165', '167'];
    const isSuspicious = suspiciousPrefixes.some(prefix => phoneNumber.startsWith(prefix));
    const isEnterprise = phoneNumber.startsWith('400') || phoneNumber.startsWith('800') || phoneNumber.startsWith('95');
    
    if (isSuspicious) {
      setIdentifiedResult({
        type: 'danger',
        message: '⚠️ 高风险！该号码可能是诈骗电话',
        details: [
          '该号段为虚拟运营商号段，诈骗分子常用',
          '建议：不要接听，直接挂断',
          '如已接听，切勿透露个人信息和银行卡信息',
          '可拨打110或96110反诈专线咨询'
        ]
      });
    } else if (isEnterprise) {
      setIdentifiedResult({
        type: 'warning',
        message: 'ℹ️ 企业客服电话，但仍需警惕',
        details: [
          '该号码为企业客服号段',
          '注意：诈骗分子可能使用改号软件冒充',
          '建议：主动挂断，通过官方渠道回拨核实',
          '不要按照对方指示进行任何操作'
        ]
      });
    } else {
      setIdentifiedResult({
        type: 'safe',
        message: '✅ 该号码未发现明显异常',
        details: [
          '号码格式正常',
          '但仍需保持警惕',
          '如涉及转账、索要验证码，立即挂断',
          '有任何疑问拨打110或96110咨询'
        ]
      });
    }
  };

  const submitReport = () => {
    if (!reportForm.type || !reportForm.content) {
      showToast('请填写完整信息', 'error');
      return;
    }
    
    const newReport = {
      id: Date.now().toString(),
      type: reportForm.type,
      time: new Date().toLocaleString('zh-CN'),
      status: '已提交'
    };
    
    const updated = [newReport, ...reportHistory];
    setReportHistory(updated);
    localStorage.setItem('anhuban_fraud_reports', JSON.stringify(updated));
    
    setReportForm({ type: '', content: '', phone: '' });
    setShowReportForm(false);
    showToast('举报已提交，感谢您的参与！', 'success');
  };

  const callEmergency = (number: string) => {
    window.location.href = `tel:${number}`;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className={`font-medium ${theme.text}`}>防诈骗中心</h2>
        <div className="flex items-center gap-1 px-2 py-1 bg-red-100 rounded-full">
          <AlertTriangle className="w-3 h-3 text-red-600" />
          <span className="text-xs text-red-600">守护中</span>
        </div>
      </div>

      {/* 紧急求助按钮 */}
      <div className="grid grid-cols-2 gap-2">
        <button onClick={() => callEmergency('110')} className="py-3 bg-red-500 text-white rounded-xl font-medium flex items-center justify-center gap-2">
          <PhoneIcon className="w-4 h-4" />
          报警110
        </button>
        <button onClick={() => callEmergency('96110')} className="py-3 bg-blue-500 text-white rounded-xl font-medium flex items-center justify-center gap-2">
          <ShieldAlert className="w-4 h-4" />
          反诈专线
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        <button onClick={() => setActiveSection('identify')} className={`px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap ${activeSection === 'identify' ? 'bg-blue-600 text-white' : theme.bg + ' ' + theme.text}`}>电话识别</button>
        <button onClick={() => setActiveSection('cases')} className={`px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap ${activeSection === 'cases' ? 'bg-blue-600 text-white' : theme.bg + ' ' + theme.text}`}>十大案例</button>
        <button onClick={() => setActiveSection('tips')} className={`px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap ${activeSection === 'tips' ? 'bg-blue-600 text-white' : theme.bg + ' ' + theme.text}`}>防诈口诀</button>
        <button onClick={() => setActiveSection('report')} className={`px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap ${activeSection === 'report' ? 'bg-blue-600 text-white' : theme.bg + ' ' + theme.text}`}>举报</button>
      </div>

      {activeSection === 'identify' && (
        <div className="space-y-4">
          <div className={`${theme.card} rounded-2xl p-4 space-y-4`}>
            <h3 className={`font-medium ${theme.text}`}>诈骗电话识别</h3>
            <div>
              <label className={`text-sm ${theme.text} mb-1 block`}>输入电话号码</label>
              <div className="flex gap-2">
                <input 
                  type="tel" 
                  value={phoneNumber} 
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="请输入电话号码"
                  className={`flex-1 ${theme.bg} border ${theme.border} rounded-lg p-2 text-sm`}
                />
                <button 
                  onClick={identifyPhone}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm"
                >
                  识别
                </button>
              </div>
            </div>
            
            {identifiedResult.type && (
              <div className={`p-4 rounded-xl ${
                identifiedResult.type === 'danger' ? 'bg-red-50 border border-red-200' : 
                identifiedResult.type === 'warning' ? 'bg-yellow-50 border border-yellow-200' : 
                'bg-green-50 border border-green-200'
              }`}>
                <div className={`font-medium mb-2 ${
                  identifiedResult.type === 'danger' ? 'text-red-700' : 
                  identifiedResult.type === 'warning' ? 'text-yellow-700' : 
                  'text-green-700'
                }`}>
                  {identifiedResult.message}
                </div>
                <ul className={`text-sm space-y-1 ${
                  identifiedResult.type === 'danger' ? 'text-red-600' : 
                  identifiedResult.type === 'warning' ? 'text-yellow-600' : 
                  'text-green-600'
                }`}>
                  {identifiedResult.details.map((detail, idx) => (
                    <li key={idx}>• {detail}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className={`${theme.card} rounded-2xl p-4`}>
            <h4 className={`font-medium ${theme.text} mb-3`}>常见诈骗电话特征</h4>
            <div className="grid grid-cols-2 gap-2">
              {['声称您的银行卡被冻结', '要求转账到安全账户', '自称公检法工作人员', '声称您中了大奖', '要求提供验证码', '威胁不配合就抓人'].map((item, idx) => (
                <div key={idx} className={`${theme.bg} p-2 rounded-lg text-xs ${theme.text}`}>
                  • {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeSection === 'cases' && (
        <div className="space-y-3">
          {fraudCases.map((caseItem) => (
            <div key={caseItem.id} className={`${theme.card} rounded-2xl p-4`}>
              <div className="flex items-start gap-2 mb-2">
                <div className="w-6 h-6 bg-red-100 rounded-full flex items-center justify-center text-red-600 text-xs font-medium flex-shrink-0">
                  {caseItem.id}
                </div>
                <h3 className={`font-medium ${theme.text}`}>{caseItem.title}</h3>
              </div>
              <p className={`text-sm ${theme.textSecondary} mb-3 ml-8`}>{caseItem.description}</p>
              
              <div className="ml-8 space-y-2">
                <div className="bg-red-50 p-3 rounded-lg">
                  <p className={`text-sm text-red-700 font-medium`}>⚠️ {caseItem.warning}</p>
                </div>
                
                <div className={`${theme.bg} p-3 rounded-lg`}>
                  <p className={`text-xs font-medium ${theme.text} mb-1`}>识别特征：</p>
                  <ul className={`text-xs ${theme.textSecondary} space-y-1`}>
                    {caseItem.signs.map((sign, idx) => (
                      <li key={idx}>• {sign}</li>
                    ))}
                  </ul>
                </div>
                
                <div className="bg-blue-50 p-2 rounded-lg">
                  <p className={`text-xs text-blue-700`}><strong>法律依据：</strong>{caseItem.law}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeSection === 'tips' && (
        <div className="space-y-4">
          {/* 八个凡是 */}
          <div className={`${theme.card} rounded-2xl p-4`}>
            <h3 className={`font-medium ${theme.text} mb-3 flex items-center gap-2`}>
              <ShieldAlert className="w-5 h-5 text-red-500" />
              八个"凡是"
            </h3>
            <div className="space-y-2">
              {eightRules.map((rule, index) => (
                <div key={index} className="flex items-start gap-2 bg-red-50 p-2 rounded-lg">
                  <span className="text-red-600 font-bold text-sm">{index + 1}</span>
                  <p className={`text-sm text-red-700`}>{rule}</p>
                </div>
              ))}
            </div>
          </div>

          {/* 四要 */}
          <div className={`${theme.card} rounded-2xl p-4`}>
            <h3 className={`font-medium ${theme.text} mb-3 flex items-center gap-2`}>
              <Check className="w-5 h-5 text-green-500" />
              四个"要"
            </h3>
            <ul className="space-y-2">
              {fourDos.map((item, index) => (
                <li key={index} className="flex items-start gap-2">
                  <div className="mt-0.5 w-4 h-4 bg-green-100 rounded-full flex items-center justify-center text-green-600 text-xs">✓</div>
                  <p className={`text-sm ${theme.text}`}>{item}</p>
                </li>
              ))}
            </ul>
          </div>

          {/* 四不要 */}
          <div className={`${theme.card} rounded-2xl p-4`}>
            <h3 className={`font-medium ${theme.text} mb-3 flex items-center gap-2`}>
              <X className="w-5 h-5 text-red-500" />
              四个"不要"
            </h3>
            <ul className="space-y-2">
              {fourDonts.map((item, index) => (
                <li key={index} className="flex items-start gap-2">
                  <div className="mt-0.5 w-4 h-4 bg-red-100 rounded-full flex items-center justify-center text-red-600 text-xs">✗</div>
                  <p className={`text-sm ${theme.text}`}>{item}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {activeSection === 'report' && (
        <div className="space-y-4">
          {!showReportForm ? (
            <>
              <div className={`${theme.card} rounded-2xl p-4 space-y-3`}>
                <h3 className={`font-medium ${theme.text}`}>我要举报</h3>
                <div className="grid grid-cols-3 gap-2">
                  {['诈骗电话', '诈骗短信', '网络诈骗', '虚假广告', '其他诈骗'].map((type) => (
                    <button 
                      key={type}
                      onClick={() => { setReportForm({...reportForm, type}); setShowReportForm(true); }}
                      className={`py-3 ${theme.bg} border ${theme.border} rounded-xl text-sm ${theme.text} hover:bg-blue-50 hover:border-blue-300 transition-colors`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {reportHistory.length > 0 && (
                <div className={`${theme.card} rounded-2xl p-4`}>
                  <h3 className={`font-medium ${theme.text} mb-3`}>举报记录</h3>
                  <div className="space-y-2">
                    {reportHistory.slice(0, 5).map((report) => (
                      <div key={report.id} className={`${theme.bg} p-3 rounded-lg flex items-center justify-between`}>
                        <div>
                          <span className={`text-sm font-medium ${theme.text}`}>{report.type}</span>
                          <p className={`text-xs ${theme.textSecondary}`}>{report.time}</p>
                        </div>
                        <span className="px-2 py-1 bg-green-100 text-green-600 text-xs rounded-full">{report.status}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className={`${theme.card} rounded-2xl p-4 space-y-4`}>
              <div className="flex items-center justify-between">
                <h3 className={`font-medium ${theme.text}`}>举报{reportForm.type}</h3>
                <button onClick={() => setShowReportForm(false)} className="text-gray-400"><X className="w-5 h-5" /></button>
              </div>
              
              <div>
                <label className={`text-sm ${theme.text} mb-1 block`}>诈骗号码/账号</label>
                <input 
                  type="text" 
                  value={reportForm.phone}
                  onChange={(e) => setReportForm({...reportForm, phone: e.target.value})}
                  placeholder="请输入诈骗电话或账号"
                  className={`w-full ${theme.bg} border ${theme.border} rounded-lg p-2 text-sm`}
                />
              </div>
              
              <div>
                <label className={`text-sm ${theme.text} mb-1 block`}>详细描述</label>
                <textarea 
                  value={reportForm.content}
                  onChange={(e) => setReportForm({...reportForm, content: e.target.value})}
                  placeholder="请描述诈骗经过..."
                  rows={4}
                  className={`w-full ${theme.bg} border ${theme.border} rounded-lg p-2 text-sm resize-none`}
                />
              </div>
              
              <div className="bg-yellow-50 p-3 rounded-lg">
                <p className={`text-xs text-yellow-700`}>💡 提示：举报信息将用于反诈分析，帮助更多人避免受骗。</p>
              </div>
              
              <button 
                onClick={submitReport}
                className="w-full py-3 bg-blue-600 text-white rounded-xl font-medium"
              >
                提交举报
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ========== 消息中心 ==========
function MessagesTab({ theme }: any) {
  const [notifications, setNotifications] = useState<Array<{id: string; title: string; content: string; time: string; read: boolean}>>([]);

  useEffect(() => {
    const saved = localStorage.getItem('anhuban_notifications');
    if (saved) {
      setNotifications(JSON.parse(saved));
    } else {
      // 初始化默认通知
      const defaultNotifications = [
        { id: '1', title: '用药提醒', content: '记得服用降压药', time: '08:00', read: false },
        { id: '2', title: '报平安提醒', content: '您今天还没有报平安哦', time: '18:00', read: false },
        { id: '3', title: '防诈骗提醒', content: '近期电信诈骗高发，请提高警惕', time: '10:00', read: false }
      ];
      setNotifications(defaultNotifications);
      localStorage.setItem('anhuban_notifications', JSON.stringify(defaultNotifications));
    }
  }, []);

  const markAsRead = (id: string) => {
    const updated = notifications.map(n => n.id === id ? { ...n, read: true } : n);
    setNotifications(updated);
    localStorage.setItem('anhuban_notifications', JSON.stringify(updated));
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className={`font-medium ${theme.text}`}>消息中心</h2>
        {unreadCount > 0 && (
          <span className="px-2 py-1 bg-red-500 text-white text-xs rounded-full">{unreadCount}条未读</span>
        )}
      </div>

      <div className="space-y-2">
        {notifications.length === 0 ? (
          <div className={`${theme.card} rounded-2xl p-8 text-center`}>
            <Bell className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className={`text-sm ${theme.textSecondary}`}>暂无消息</p>
          </div>
        ) : (
          notifications.map((notification) => (
            <div 
              key={notification.id} 
              onClick={() => markAsRead(notification.id)}
              className={`${theme.card} rounded-2xl p-4 cursor-pointer ${!notification.read ? 'border-l-4 border-blue-500' : ''}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h4 className={`font-medium ${theme.text}`}>{notification.title}</h4>
                    {!notification.read && <span className="w-2 h-2 bg-red-500 rounded-full"></span>}
                  </div>
                  <p className={`text-sm ${theme.textSecondary} mt-1`}>{notification.content}</p>
                  <p className={`text-xs ${theme.textSecondary} mt-2`}>{notification.time}</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ========== 我的 ==========
function MeTab({ theme }: any) {
  const [profile, setProfile] = useState({ name: '', phone: '', address: '', bloodType: '', allergies: '' });
  const [familyContacts, setFamilyContacts] = useState<Array<{name: string; phone: string; email: string; notifyMethod: 'sms' | 'email'}>>([]);
  const [emergencyContacts, setEmergencyContacts] = useState<Array<{name: string; phone: string}>>([]);
  const [showAddFamily, setShowAddFamily] = useState(false);
  const [newFamilyContact, setNewFamilyContact] = useState({ name: '', phone: '', email: '', notifyMethod: 'sms' as 'sms' | 'email' });

  useEffect(() => {
    const savedProfile = localStorage.getItem('anhuban_profile');
    if (savedProfile) setProfile(JSON.parse(savedProfile));
    const savedFamily = localStorage.getItem('anhuban_family_contacts');
    if (savedFamily) setFamilyContacts(JSON.parse(savedFamily));
    const savedEmergency = localStorage.getItem('anhuban_emergency_contacts');
    if (savedEmergency) setEmergencyContacts(JSON.parse(savedEmergency));
  }, []);

  const saveProfile = () => {
    localStorage.setItem('anhuban_profile', JSON.stringify(profile));
    showToast('个人资料已保存', 'success');
  };

  const addFamilyContact = () => {
    if (newFamilyContact.name && (newFamilyContact.phone || newFamilyContact.email)) {
      const updated = [...familyContacts, newFamilyContact];
      setFamilyContacts(updated);
      localStorage.setItem('anhuban_family_contacts', JSON.stringify(updated));
      setNewFamilyContact({ name: '', phone: '', email: '', notifyMethod: 'sms' });
      setShowAddFamily(false);
      showToast('家人已添加，将自动接收报告', 'success');
    }
  };

  const removeFamilyContact = (index: number) => {
    const updated = familyContacts.filter((_, i) => i !== index);
    setFamilyContacts(updated);
    localStorage.setItem('anhuban_family_contacts', JSON.stringify(updated));
  };

  const addEmergencyContact = (name: string, phone: string) => {
    const updated = [...emergencyContacts, { name, phone }];
    setEmergencyContacts(updated);
    localStorage.setItem('anhuban_emergency_contacts', JSON.stringify(updated));
  };

  const removeEmergencyContact = (index: number) => {
    const updated = emergencyContacts.filter((_, i) => i !== index);
    setEmergencyContacts(updated);
    localStorage.setItem('anhuban_emergency_contacts', JSON.stringify(updated));
  };

  return (
    <div className="space-y-4">
      <h2 className={`font-medium ${theme.text}`}>我的</h2>

      {/* 个人资料 */}
      <div className={`${theme.card} rounded-2xl p-4 space-y-4`}>
        <h3 className={`font-medium ${theme.text}`}>个人资料</h3>
        <div>
          <label className={`text-sm ${theme.text} mb-1 block`}>姓名</label>
          <input type="text" value={profile.name} onChange={(e) => setProfile({...profile, name: e.target.value})} className={`w-full ${theme.bg} border ${theme.border} rounded-lg p-2 text-sm`} />
        </div>
        <div>
          <label className={`text-sm ${theme.text} mb-1 block`}>电话</label>
          <input type="tel" value={profile.phone} onChange={(e) => setProfile({...profile, phone: e.target.value})} className={`w-full ${theme.bg} border ${theme.border} rounded-lg p-2 text-sm`} />
        </div>
        <div>
          <label className={`text-sm ${theme.text} mb-1 block`}>血型</label>
          <select value={profile.bloodType} onChange={(e) => setProfile({...profile, bloodType: e.target.value})} className={`w-full ${theme.bg} border ${theme.border} rounded-lg p-2 text-sm`}>
            <option value="">请选择</option>
            <option value="A型">A型</option>
            <option value="B型">B型</option>
            <option value="AB型">AB型</option>
            <option value="O型">O型</option>
          </select>
        </div>
        <div>
          <label className={`text-sm ${theme.text} mb-1 block`}>过敏史</label>
          <input type="text" value={profile.allergies} onChange={(e) => setProfile({...profile, allergies: e.target.value})} placeholder="如：青霉素过敏" className={`w-full ${theme.bg} border ${theme.border} rounded-lg p-2 text-sm`} />
        </div>
        <div>
          <label className={`text-sm ${theme.text} mb-1 block`}>常住地址</label>
          <textarea value={profile.address} onChange={(e) => setProfile({...profile, address: e.target.value})} rows={2} className={`w-full ${theme.bg} border ${theme.border} rounded-lg p-2 text-sm`} />
        </div>
        <button onClick={saveProfile} className="w-full py-2 bg-blue-600 text-white rounded-lg font-medium">保存资料</button>
      </div>

      {/* 家人管理 */}
      <div className={`${theme.card} rounded-2xl p-4`}>
        <div className="flex items-center justify-between mb-3">
          <h3 className={`font-medium ${theme.text}`}>家人管理</h3>
          <span className={`text-xs ${theme.textSecondary}`}>{familyContacts.length}人</span>
        </div>
        
        {familyContacts.map((contact, index) => (
          <div key={index} className="flex items-center justify-between py-2 border-b last:border-0">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-sm font-medium">{contact.name[0]}</div>
              <div>
                <div className={`text-sm ${theme.text}`}>{contact.name}</div>
                <div className={`text-xs ${theme.textSecondary}`}>{contact.notifyMethod === 'sms' ? contact.phone : contact.email}</div>
              </div>
            </div>
            <button onClick={() => removeFamilyContact(index)} className="text-red-500"><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}

        {!showAddFamily ? (
          <button onClick={() => setShowAddFamily(true)} className="w-full py-2 text-blue-600 text-sm font-medium mt-2">+ 添加家人</button>
        ) : (
          <div className="space-y-2 mt-3">
            <input type="text" placeholder="姓名" value={newFamilyContact.name} onChange={(e) => setNewFamilyContact({...newFamilyContact, name: e.target.value})} className={`w-full ${theme.bg} border ${theme.border} rounded-lg p-2 text-sm`} />
            <div className="flex gap-2">
              <button onClick={() => setNewFamilyContact({...newFamilyContact, notifyMethod: 'sms'})} className={`flex-1 py-2 rounded-lg text-sm ${newFamilyContact.notifyMethod === 'sms' ? 'bg-blue-600 text-white' : theme.bg}`}>短信</button>
              <button onClick={() => setNewFamilyContact({...newFamilyContact, notifyMethod: 'email'})} className={`flex-1 py-2 rounded-lg text-sm ${newFamilyContact.notifyMethod === 'email' ? 'bg-blue-600 text-white' : theme.bg}`}>邮件</button>
            </div>
            {newFamilyContact.notifyMethod === 'sms' ? (
              <input type="tel" placeholder="手机号" value={newFamilyContact.phone} onChange={(e) => setNewFamilyContact({...newFamilyContact, phone: e.target.value})} className={`w-full ${theme.bg} border ${theme.border} rounded-lg p-2 text-sm`} />
            ) : (
              <input type="email" placeholder="邮箱地址" value={newFamilyContact.email} onChange={(e) => setNewFamilyContact({...newFamilyContact, email: e.target.value})} className={`w-full ${theme.bg} border ${theme.border} rounded-lg p-2 text-sm`} />
            )}
            <div className="flex gap-2">
              <button onClick={() => setShowAddFamily(false)} className="flex-1 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm">取消</button>
              <button onClick={addFamilyContact} className="flex-1 py-2 bg-blue-600 text-white rounded-lg text-sm">添加</button>
            </div>
          </div>
        )}
      </div>

      {/* 紧急联系人 */}
      <EmergencyContactsManager theme={theme} contacts={emergencyContacts} onAdd={addEmergencyContact} onRemove={removeEmergencyContact} />

      {/* 数据管理 */}
      <div className={`${theme.card} rounded-2xl p-4`}>
        <h3 className={`font-medium ${theme.text} mb-3`}>数据管理</h3>
        <button onClick={() => {
          const data = {
            profile: localStorage.getItem('anhuban_profile'),
            healthData: localStorage.getItem('anhuban_health_data'),
            medications: localStorage.getItem('anhuban_medications'),
            familyContacts: localStorage.getItem('anhuban_family_contacts'),
            emergencyContacts: localStorage.getItem('anhuban_emergency_contacts'),
            posts: localStorage.getItem('anhuban_family_posts')
          };
          const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `anhuban_backup_${new Date().toISOString().split('T')[0]}.json`;
          a.click();
          URL.revokeObjectURL(url);
          showToast('数据已导出', 'success');
        }} className="w-full py-2 bg-blue-50 text-blue-600 rounded-lg text-sm font-medium">导出数据备份</button>
      </div>

      <div className={`${theme.card} rounded-2xl p-4 text-center`}>
        <p className={`text-sm ${theme.textSecondary}`}>安护伴 · 智能守护</p>
        <p className={`text-xs ${theme.textSecondary} mt-1`}>版本 2.0</p>
      </div>
    </div>
  );
}

// ========== 子组件 ==========
function NavButton({ active, onClick, icon: Icon, label, theme, hasBadge }: any) {
  return (
    <button onClick={onClick} className={`flex flex-col items-center py-2 px-2 rounded-lg transition-colors ${active ? 'text-blue-600 bg-blue-50' : theme.textSecondary}`}>
      <div className="relative">
        <Icon className="w-5 h-5" />
        {hasBadge && <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full"></span>}
      </div>
      <span className="text-xs mt-1">{label}</span>
    </button>
  );
}

function AddMedicationForm({ theme, onAdd }: any) {
  const [name, setName] = useState('');
  const [time, setTime] = useState('');
  const [show, setShow] = useState(false);

  if (!show) {
    return <button onClick={() => setShow(true)} className="w-full py-3 border-2 border-dashed border-blue-300 text-blue-600 rounded-2xl font-medium">+ 添加用药提醒</button>;
  }

  return (
    <div className={`${theme.card} rounded-2xl p-4 space-y-3`}>
      <input type="text" placeholder="药品名称" value={name} onChange={(e) => setName(e.target.value)} className={`w-full ${theme.bg} border ${theme.border} rounded-lg p-2 text-sm`} />
      <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className={`w-full ${theme.bg} border ${theme.border} rounded-lg p-2 text-sm`} />
      <div className="flex gap-2">
        <button onClick={() => setShow(false)} className="flex-1 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm">取消</button>
        <button onClick={() => { if (name && time) { onAdd(name, time); setName(''); setTime(''); setShow(false); } }} className="flex-1 py-2 bg-blue-600 text-white rounded-lg text-sm">添加</button>
      </div>
    </div>
  );
}

function EmergencyContactsManager({ theme, contacts, onAdd, onRemove }: any) {
  const [showAdd, setShowAdd] = useState(false);
  const [newContact, setNewContact] = useState({ name: '', phone: '' });

  return (
    <div className={`${theme.card} rounded-2xl p-4`}>
      <div className="flex items-center justify-between mb-3">
        <h3 className={`font-medium ${theme.text}`}>紧急联系人</h3>
        <span className={`text-xs ${theme.textSecondary}`}>{contacts.length}人</span>
      </div>
      
      {contacts.map((contact: any, index: number) => (
        <div key={index} className="flex items-center justify-between py-2 border-b last:border-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center text-red-600 text-sm font-medium">{contact.name[0]}</div>
            <div>
              <div className={`text-sm ${theme.text}`}>{contact.name}</div>
              <div className={`text-xs ${theme.textSecondary}`}>{contact.phone}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <a href={`tel:${contact.phone}`} className="text-blue-600 text-sm">呼叫</a>
            <button onClick={() => onRemove(index)} className="text-red-500 ml-2"><Trash2 className="w-4 h-4" /></button>
          </div>
        </div>
      ))}

      {!showAdd ? (
        <button onClick={() => setShowAdd(true)} className="w-full py-2 text-blue-600 text-sm font-medium mt-2">+ 添加紧急联系人</button>
      ) : (
        <div className="space-y-2 mt-3">
          <input type="text" placeholder="姓名" value={newContact.name} onChange={(e) => setNewContact({...newContact, name: e.target.value})} className={`w-full ${theme.bg} border ${theme.border} rounded-lg p-2 text-sm`} />
          <input type="tel" placeholder="电话" value={newContact.phone} onChange={(e) => setNewContact({...newContact, phone: e.target.value})} className={`w-full ${theme.bg} border ${theme.border} rounded-lg p-2 text-sm`} />
          <div className="flex gap-2">
            <button onClick={() => setShowAdd(false)} className="flex-1 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm">取消</button>
            <button onClick={() => { if (newContact.name && newContact.phone) { onAdd(newContact.name, newContact.phone); setNewContact({ name: '', phone: '' }); setShowAdd(false); } }} className="flex-1 py-2 bg-blue-600 text-white rounded-lg text-sm">添加</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default HomePage;
