// API服务 - 与后端通信

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

// 获取token
const getToken = () => localStorage.getItem('anhuban_token');

// 通用请求函数
async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...options.headers as Record<string, string>,
  };

  const token = getToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || '请求失败');
  }

  return data;
}

// ========== 认证API ==========
export const authAPI = {
  // 注册
  register: (phone: string, password: string, nickname?: string) =>
    request<{ success: boolean; token: string; user: any }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ phone, password, nickname }),
    }),

  // 登录
  login: (phone: string, password: string) =>
    request<{ success: boolean; token: string; user: any }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ phone, password }),
    }),

  // 保存token
  setToken: (token: string) => localStorage.setItem('anhuban_token', token),
  
  // 获取token
  getToken: () => getToken(),
  
  // 清除token
  clearToken: () => localStorage.removeItem('anhuban_token'),
};

// ========== 用户API ==========
export const userAPI = {
  // 获取用户信息
  getProfile: () =>
    request<{ success: boolean; user: any }>('/user/profile'),

  // 更新用户信息
  updateProfile: (data: {
    nickname?: string;
    avatar?: string;
    address?: string;
    emergencyContactName?: string;
    emergencyContactPhone?: string;
  }) =>
    request<{ success: boolean }>('/user/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
};

// ========== 社区互助API ==========
export const taskAPI = {
  // 发布任务
  createTask: (data: {
    type: string;
    title: string;
    description: string;
    location?: string;
    reward?: string;
  }) =>
    request<{ success: boolean; taskId: string }>('/tasks', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // 获取任务列表
  getTasks: (params?: { status?: string; type?: string }) => {
    const queryParams = new URLSearchParams();
    if (params?.status) queryParams.append('status', params.status);
    if (params?.type) queryParams.append('type', params.type);
    
    return request<{ success: boolean; tasks: any[] }>(
      `/tasks?${queryParams.toString()}`
    );
  },

  // 接单
  acceptTask: (taskId: string) =>
    request<{ success: boolean }>(`/tasks/${taskId}/accept`, {
      method: 'POST',
    }),

  // 完成任务
  completeTask: (taskId: string) =>
    request<{ success: boolean }>(`/tasks/${taskId}/complete`, {
      method: 'POST',
    }),
};

// ========== 消息API ==========
export const messageAPI = {
  // 发送消息
  sendMessage: (data: {
    receiverId: string;
    taskId?: string;
    content: string;
  }) =>
    request<{ success: boolean; messageId: string }>('/messages', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // 获取消息列表
  getMessages: (userId: string) =>
    request<{ success: boolean; messages: any[] }>(`/messages?userId=${userId}`),

  // 获取未读消息数
  getUnreadCount: () =>
    request<{ success: boolean; unreadCount: number }>('/messages/unread'),

  // 标记已读
  markAsRead: (senderId: string) =>
    request<{ success: boolean }>('/messages/read', {
      method: 'POST',
      body: JSON.stringify({ senderId }),
    }),
};

// ========== 安全API ==========
export const safetyAPI = {
  // 报平安
  checkIn: (location?: string) =>
    request<{ success: boolean }>('/safety/checkin', {
      method: 'POST',
      body: JSON.stringify({ location }),
    }),

  // 获取安全状态
  getStatus: () =>
    request<{ success: boolean; status: any }>('/safety/status'),
};

// ========== WebSocket ==========
export class WebSocketService {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private listeners: Map<string, ((data: any) => void)[]> = new Map();

  connect() {
    const token = getToken();
    if (!token) return;

    const wsUrl = API_BASE_URL.replace('http', 'ws').replace('/api', '');
    this.ws = new WebSocket(wsUrl);

    this.ws.onopen = () => {
      console.log('WebSocket连接成功');
      this.reconnectAttempts = 0;
      
      // 发送认证信息
      this.ws?.send(JSON.stringify({ type: 'auth', token }));
    };

    this.ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        this.emit(data.type, data);
      } catch (e) {
        console.error('WebSocket消息解析失败', e);
      }
    };

    this.ws.onclose = () => {
      console.log('WebSocket连接关闭');
      this.attemptReconnect();
    };

    this.ws.onerror = (error) => {
      console.error('WebSocket错误', error);
    };
  }

  private attemptReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      setTimeout(() => {
        console.log(`尝试重新连接... (${this.reconnectAttempts})`);
        this.connect();
      }, 3000 * this.reconnectAttempts);
    }
  }

  on(event: string, callback: (data: any) => void) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)?.push(callback);
  }

  off(event: string, callback: (data: any) => void) {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  private emit(event: string, data: any) {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      callbacks.forEach((callback) => callback(data));
    }
  }

  disconnect() {
    this.ws?.close();
    this.ws = null;
  }
}

export const wsService = new WebSocketService();
