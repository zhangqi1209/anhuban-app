import React, { useState, useRef } from 'react';
import { 
  Camera, Heart, MapPin, Calendar, X, 
  ChevronLeft, ChevronRight, Share2, 
  Image as ImageIcon, Smile, Plus
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface Memory {
  id: string;
  image: string;
  caption: string;
  date: string;
  location?: string;
  mood: 'happy' | 'peaceful' | 'excited' | 'grateful' | 'nostalgic';
  likes: number;
  isLiked: boolean;
}

interface MemoryWallProps {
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

const moodOptions = [
  { value: 'happy', label: '开心', emoji: '😊', color: 'bg-yellow-100 text-yellow-700' },
  { value: 'peaceful', label: '平静', emoji: '😌', color: 'bg-blue-100 text-blue-700' },
  { value: 'excited', label: '兴奋', emoji: '🤗', color: 'bg-red-100 text-red-700' },
  { value: 'grateful', label: '感恩', emoji: '🙏', color: 'bg-green-100 text-green-700' },
  { value: 'nostalgic', label: '怀念', emoji: '🥺', color: 'bg-purple-100 text-purple-700' },
];

// 示例记忆数据
const sampleMemories: Memory[] = [
  {
    id: '1',
    image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400',
    caption: '今天去爬山了，山顶的风景真美！虽然一个人，但感觉很自由。',
    date: '2024-03-10',
    location: '黄山',
    mood: 'happy',
    likes: 12,
    isLiked: false,
  },
  {
    id: '2',
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400',
    caption: '周末给自己做了一顿丰盛的晚餐，独居也要好好吃饭。',
    date: '2024-03-08',
    mood: 'peaceful',
    likes: 8,
    isLiked: true,
  },
  {
    id: '3',
    image: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?w=400',
    caption: '奶奶八十大寿，全家人聚在一起，这种时光太珍贵了。',
    date: '2024-03-01',
    location: '老家',
    mood: 'grateful',
    likes: 25,
    isLiked: false,
  },
];

const MemoryWall: React.FC<MemoryWallProps> = ({ isOpen, onClose, theme }) => {
  const { showToast } = useApp();
  const [memories, setMemories] = useState<Memory[]>(sampleMemories);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedMemory, setSelectedMemory] = useState<Memory | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 添加新记忆的状态
  const [newImage, setNewImage] = useState<string>('');
  const [newCaption, setNewCaption] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newMood, setNewMood] = useState<Memory['mood']>('happy');

  if (!isOpen) return null;

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddMemory = () => {
    if (!newImage || !newCaption) {
      showToast('请添加照片和描述', 'error');
      return;
    }

    const newMemory: Memory = {
      id: Date.now().toString(),
      image: newImage,
      caption: newCaption,
      date: new Date().toISOString().split('T')[0],
      location: newLocation,
      mood: newMood,
      likes: 0,
      isLiked: false,
    };

    setMemories([newMemory, ...memories]);
    setShowAddModal(false);
    setNewImage('');
    setNewCaption('');
    setNewLocation('');
    showToast('记忆已保存', 'success');
  };

  const handleLike = (id: string) => {
    setMemories(memories.map(m => 
      m.id === id 
        ? { ...m, likes: m.isLiked ? m.likes - 1 : m.likes + 1, isLiked: !m.isLiked }
        : m
    ));
  };

  const handleShare = (memory: Memory) => {
    showToast('分享链接已复制', 'success');
  };

  return (
    <div className="fixed inset-0 z-50">
      {/* 遮罩 */}
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      
      {/* 内容 */}
      <div className="absolute inset-4 bg-white rounded-2xl overflow-hidden flex flex-col">
        {/* 头部 */}
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-xl font-bold text-gray-900">记忆时光墙</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-1 px-4 py-2 bg-blue-600 text-white rounded-full text-sm hover:bg-blue-700"
            >
              <Plus className="w-4 h-4" />
              记录此刻
            </button>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 记忆列表 */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {memories.map((memory) => (
              <div
                key={memory.id}
                onClick={() => setSelectedMemory(memory)}
                className="group relative aspect-square rounded-xl overflow-hidden cursor-pointer bg-gray-100"
              >
                <img
                  src={memory.image}
                  alt={memory.caption}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
                
                {/* 悬停信息 */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="absolute bottom-0 left-0 right-0 p-3 text-white">
                    <p className="text-sm line-clamp-2">{memory.caption}</p>
                    <div className="flex items-center gap-2 mt-2 text-xs text-white/80">
                      <Calendar className="w-3 h-3" />
                      <span>{memory.date}</span>
                      {memory.location && (
                        <>
                          <MapPin className="w-3 h-3 ml-2" />
                          <span>{memory.location}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* 心情标签 */}
                <div className="absolute top-2 right-2">
                  {moodOptions.find(m => m.value === memory.mood)?.emoji}
                </div>
              </div>
            ))}
          </div>

          {memories.length === 0 && (
            <div className="text-center py-12">
              <Camera className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">还没有记忆，开始记录你的生活吧</p>
              <button
                onClick={() => setShowAddModal(true)}
                className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-full text-sm"
              >
                添加第一张照片
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 添加记忆弹窗 */}
      {showAddModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowAddModal(false)} />
          <div className="relative w-full max-w-md bg-white rounded-2xl overflow-hidden">
            <div className="p-4 border-b flex items-center justify-between">
              <h3 className="font-semibold">记录美好时刻</h3>
              <button onClick={() => setShowAddModal(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 space-y-4 max-h-[70vh] overflow-y-auto">
              {/* 照片选择 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  选择照片
                </label>
                {newImage ? (
                  <div className="relative aspect-video rounded-xl overflow-hidden">
                    <img src={newImage} alt="Preview" className="w-full h-full object-cover" />
                    <button
                      onClick={() => setNewImage('')}
                      className="absolute top-2 right-2 p-1 bg-black/50 text-white rounded-full"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full aspect-video border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center text-gray-500 hover:border-blue-500 hover:text-blue-500 transition-colors"
                  >
                    <ImageIcon className="w-10 h-10 mb-2" />
                    <span className="text-sm">点击选择照片</span>
                  </button>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageSelect}
                  className="hidden"
                />
              </div>

              {/* 心情选择 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  此刻心情
                </label>
                <div className="flex flex-wrap gap-2">
                  {moodOptions.map((mood) => (
                    <button
                      key={mood.value}
                      onClick={() => setNewMood(mood.value as Memory['mood'])}
                      className={`flex items-center gap-1 px-3 py-2 rounded-full text-sm transition-colors ${
                        newMood === mood.value ? mood.color : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      <span>{mood.emoji}</span>
                      <span>{mood.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 描述 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  想说的话
                </label>
                <textarea
                  value={newCaption}
                  onChange={(e) => setNewCaption(e.target.value)}
                  placeholder="记录下这个瞬间的故事..."
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              {/* 地点 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  地点（可选）
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    placeholder="在哪里？"
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            <div className="p-4 border-t">
              <button
                onClick={handleAddMemory}
                disabled={!newImage || !newCaption}
                className="w-full py-3 bg-blue-600 text-white rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-700"
              >
                保存记忆
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 详情查看 */}
      {selectedMemory && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80" onClick={() => setSelectedMemory(null)} />
          <div className="relative w-full max-w-lg bg-white rounded-2xl overflow-hidden">
            <img
              src={selectedMemory.image}
              alt={selectedMemory.caption}
              className="w-full aspect-video object-cover"
            />
            <div className="p-6">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-2xl">
                  {moodOptions.find(m => m.value === selectedMemory.mood)?.emoji}
                </span>
                <span className={`px-3 py-1 rounded-full text-sm ${
                  moodOptions.find(m => m.value === selectedMemory.mood)?.color
                }`}>
                  {moodOptions.find(m => m.value === selectedMemory.mood)?.label}
                </span>
              </div>
              
              <p className="text-gray-800 text-lg mb-4">{selectedMemory.caption}</p>
              
              <div className="flex items-center gap-4 text-sm text-gray-500">
                <div className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  <span>{selectedMemory.date}</span>
                </div>
                {selectedMemory.location && (
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    <span>{selectedMemory.location}</span>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-4 mt-6 pt-4 border-t">
                <button
                  onClick={() => handleLike(selectedMemory.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full transition-colors ${
                    selectedMemory.isLiked 
                      ? 'bg-red-100 text-red-600' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${selectedMemory.isLiked ? 'fill-current' : ''}`} />
                  <span>{selectedMemory.likes}</span>
                </button>
                <button
                  onClick={() => handleShare(selectedMemory)}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-600 rounded-full hover:bg-gray-200"
                >
                  <Share2 className="w-5 h-5" />
                  <span>分享</span>
                </button>
              </div>
            </div>
            <button
              onClick={() => setSelectedMemory(null)}
              className="absolute top-4 right-4 p-2 bg-black/50 text-white rounded-full"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MemoryWall;
