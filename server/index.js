const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const WebSocket = require('ws');
const http = require('http');
const path = require('path');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'anhuban-secret-key-2024';

// 中间件
app.use(cors());
app.use(express.json());

// 静态文件服务
app.use(express.static(path.join(__dirname, '../dist')));

// 数据库初始化
const db = new sqlite3.Database('./anhuban.db');

db.serialize(() => {
  // 用户表
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    phone TEXT UNIQUE NOT NULL,
    nickname TEXT,
    avatar TEXT,
    password TEXT,
    address TEXT,
    emergency_contact_name TEXT,
    emergency_contact_phone TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // 社区互助任务表
  db.run(`CREATE TABLE IF NOT EXISTS help_tasks (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    type TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    location TEXT,
    reward TEXT,
    status TEXT DEFAULT 'open',
    helper_id TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    completed_at DATETIME,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (helper_id) REFERENCES users(id)
  )`);

  // 消息表
  db.run(`CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    sender_id TEXT NOT NULL,
    receiver_id TEXT NOT NULL,
    task_id TEXT,
    content TEXT NOT NULL,
    is_read BOOLEAN DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (sender_id) REFERENCES users(id),
    FOREIGN KEY (receiver_id) REFERENCES users(id),
    FOREIGN KEY (task_id) REFERENCES help_tasks(id)
  )`);

  // 安全状态表
  db.run(`CREATE TABLE IF NOT EXISTS safety_status (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    status TEXT DEFAULT 'safe',
    last_check_in DATETIME,
    location TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id)
  )`);

  console.log('数据库表已初始化');
});

// JWT验证中间件
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: '未提供访问令牌' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: '令牌无效' });
    }
    req.user = user;
    next();
  });
};

// ========== 用户相关API ==========

// 用户注册
app.post('/api/auth/register', async (req, res) => {
  const { phone, password, nickname } = req.body;

  if (!phone || !password) {
    return res.status(400).json({ error: '手机号和密码不能为空' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const userId = uuidv4();

  db.run(
    'INSERT INTO users (id, phone, nickname, password) VALUES (?, ?, ?, ?)',
    [userId, phone, nickname || `用户${phone.slice(-4)}`, hashedPassword],
    function(err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
          return res.status(400).json({ error: '手机号已注册' });
        }
        return res.status(500).json({ error: '注册失败' });
      }

      const token = jwt.sign({ userId, phone }, JWT_SECRET);
      res.json({
        success: true,
        token,
        user: { id: userId, phone, nickname: nickname || `用户${phone.slice(-4)}` }
      });
    }
  );
});

// 用户登录
app.post('/api/auth/login', (req, res) => {
  const { phone, password } = req.body;

  db.get('SELECT * FROM users WHERE phone = ?', [phone], async (err, user) => {
    if (err || !user) {
      return res.status(400).json({ error: '手机号或密码错误' });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(400).json({ error: '手机号或密码错误' });
    }

    const token = jwt.sign({ userId: user.id, phone: user.phone }, JWT_SECRET);
    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        phone: user.phone,
        nickname: user.nickname,
        avatar: user.avatar
      }
    });
  });
});

// 获取用户信息
app.get('/api/user/profile', authenticateToken, (req, res) => {
  db.get(
    'SELECT id, phone, nickname, avatar, address, emergency_contact_name, emergency_contact_phone FROM users WHERE id = ?',
    [req.user.userId],
    (err, user) => {
      if (err || !user) {
        return res.status(404).json({ error: '用户不存在' });
      }
      res.json({ success: true, user });
    }
  );
});

// 更新用户信息
app.put('/api/user/profile', authenticateToken, (req, res) => {
  const { nickname, avatar, address, emergencyContactName, emergencyContactPhone } = req.body;

  db.run(
    `UPDATE users SET 
      nickname = COALESCE(?, nickname),
      avatar = COALESCE(?, avatar),
      address = COALESCE(?, address),
      emergency_contact_name = COALESCE(?, emergency_contact_name),
      emergency_contact_phone = COALESCE(?, emergency_contact_phone)
    WHERE id = ?`,
    [nickname, avatar, address, emergencyContactName, emergencyContactPhone, req.user.userId],
    function(err) {
      if (err) {
        return res.status(500).json({ error: '更新失败' });
      }
      res.json({ success: true, message: '更新成功' });
    }
  );
});

// ========== 社区互助API ==========

// 发布求助任务
app.post('/api/tasks', authenticateToken, (req, res) => {
  const { type, title, description, location, reward } = req.body;
  const taskId = uuidv4();

  db.run(
    'INSERT INTO help_tasks (id, user_id, type, title, description, location, reward) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [taskId, req.user.userId, type, title, description, location, reward],
    function(err) {
      if (err) {
        return res.status(500).json({ error: '发布失败' });
      }
      res.json({ success: true, taskId, message: '发布成功' });
    }
  );
});

// 获取任务列表
app.get('/api/tasks', authenticateToken, (req, res) => {
  const { status = 'open', type } = req.query;
  let sql = `
    SELECT t.*, u.nickname as user_nickname, u.avatar as user_avatar
    FROM help_tasks t
    JOIN users u ON t.user_id = u.id
    WHERE t.status = ?
  `;
  const params = [status];

  if (type) {
    sql += ' AND t.type = ?';
    params.push(type);
  }

  sql += ' ORDER BY t.created_at DESC';

  db.all(sql, params, (err, tasks) => {
    if (err) {
      return res.status(500).json({ error: '获取失败' });
    }
    res.json({ success: true, tasks });
  });
});

// 接单
app.post('/api/tasks/:taskId/accept', authenticateToken, (req, res) => {
  const { taskId } = req.params;

  db.run(
    'UPDATE help_tasks SET status = "accepted", helper_id = ? WHERE id = ? AND status = "open"',
    [req.user.userId, taskId],
    function(err) {
      if (err) {
        return res.status(500).json({ error: '接单失败' });
      }
      if (this.changes === 0) {
        return res.status(400).json({ error: '任务已被接或不存在' });
      }

      // 通知发布者
      notifyTaskUpdate(taskId, 'accepted', req.user.userId);
      res.json({ success: true, message: '接单成功' });
    }
  );
});

// 完成任务
app.post('/api/tasks/:taskId/complete', authenticateToken, (req, res) => {
  const { taskId } = req.params;

  db.run(
    'UPDATE help_tasks SET status = "completed", completed_at = CURRENT_TIMESTAMP WHERE id = ? AND (user_id = ? OR helper_id = ?)',
    [taskId, req.user.userId, req.user.userId],
    function(err) {
      if (err) {
        return res.status(500).json({ error: '完成失败' });
      }
      if (this.changes === 0) {
        return res.status(400).json({ error: '无权操作或任务不存在' });
      }

      notifyTaskUpdate(taskId, 'completed');
      res.json({ success: true, message: '任务已完成' });
    }
  );
});

// ========== 消息API ==========

// 发送消息
app.post('/api/messages', authenticateToken, (req, res) => {
  const { receiverId, taskId, content } = req.body;
  const messageId = uuidv4();

  db.run(
    'INSERT INTO messages (id, sender_id, receiver_id, task_id, content) VALUES (?, ?, ?, ?, ?)',
    [messageId, req.user.userId, receiverId, taskId || null, content],
    function(err) {
      if (err) {
        return res.status(500).json({ error: '发送失败' });
      }

      // WebSocket通知
      broadcastMessage(receiverId, {
        type: 'new_message',
        message: { id: messageId, senderId: req.user.userId, content, taskId }
      });

      res.json({ success: true, messageId });
    }
  );
});

// 获取消息列表
app.get('/api/messages', authenticateToken, (req, res) => {
  const { userId } = req.query;

  db.all(
    `SELECT m.*, 
      s.nickname as sender_nickname, 
      r.nickname as receiver_nickname
    FROM messages m
    JOIN users s ON m.sender_id = s.id
    JOIN users r ON m.receiver_id = r.id
    WHERE (m.sender_id = ? AND m.receiver_id = ?) 
       OR (m.sender_id = ? AND m.receiver_id = ?)
    ORDER BY m.created_at DESC`,
    [req.user.userId, userId, userId, req.user.userId],
    (err, messages) => {
      if (err) {
        return res.status(500).json({ error: '获取失败' });
      }
      res.json({ success: true, messages });
    }
  );
});

// 获取未读消息数
app.get('/api/messages/unread', authenticateToken, (req, res) => {
  db.get(
    'SELECT COUNT(*) as count FROM messages WHERE receiver_id = ? AND is_read = 0',
    [req.user.userId],
    (err, result) => {
      if (err) {
        return res.status(500).json({ error: '获取失败' });
      }
      res.json({ success: true, unreadCount: result.count });
    }
  );
});

// 标记已读
app.post('/api/messages/read', authenticateToken, (req, res) => {
  const { senderId } = req.body;

  db.run(
    'UPDATE messages SET is_read = 1 WHERE receiver_id = ? AND sender_id = ?',
    [req.user.userId, senderId],
    function(err) {
      if (err) {
        return res.status(500).json({ error: '更新失败' });
      }
      res.json({ success: true });
    }
  );
});

// 引入通知服务
const notificationService = require('./services/notification');

// ========== 安全状态API ==========

// 报平安
app.post('/api/safety/checkin', authenticateToken, async (req, res) => {
  const { location } = req.body;

  db.run(
    `INSERT INTO safety_status (id, user_id, status, last_check_in, location)
     VALUES (?, ?, 'safe', CURRENT_TIMESTAMP, ?)
     ON CONFLICT(user_id) DO UPDATE SET
     status = 'safe',
     last_check_in = CURRENT_TIMESTAMP,
     location = excluded.location`,
    [uuidv4(), req.user.userId, location],
    async function(err) {
      if (err) {
        return res.status(500).json({ error: '报平安失败' });
      }

      // 获取用户信息
      db.get('SELECT nickname, emergency_contact_phone FROM users WHERE id = ?', 
        [req.user.userId], 
        async (err, user) => {
          if (!err && user && user.emergency_contact_phone) {
            // 发送通知给守护人
            await notificationService.sendSafetyCheckIn(
              user.emergency_contact_phone,
              user.nickname || '您的家人',
              new Date().toLocaleString(),
              location
            );
          }
        }
      );

      res.json({ success: true, message: '报平安成功，已通知守护人' });
    }
  );
});

// 获取安全状态
app.get('/api/safety/status', authenticateToken, (req, res) => {
  db.get(
    'SELECT * FROM safety_status WHERE user_id = ?',
    [req.user.userId],
    (err, status) => {
      if (err) {
        return res.status(500).json({ error: '获取失败' });
      }
      res.json({ success: true, status });
    }
  );
});

// ========== WebSocket ==========

const clients = new Map();

wss.on('connection', (ws, req) => {
  console.log('WebSocket连接建立');

  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);
      
      if (data.type === 'auth') {
        // 验证token
        jwt.verify(data.token, JWT_SECRET, (err, user) => {
          if (!err) {
            clients.set(user.userId, ws);
            ws.userId = user.userId;
            ws.send(JSON.stringify({ type: 'auth_success' }));
          }
        });
      }
    } catch (e) {
      console.error('WebSocket消息解析失败', e);
    }
  });

  ws.on('close', () => {
    if (ws.userId) {
      clients.delete(ws.userId);
    }
  });
});

function broadcastMessage(userId, data) {
  const client = clients.get(userId);
  if (client && client.readyState === WebSocket.OPEN) {
    client.send(JSON.stringify(data));
  }
}

function notifyTaskUpdate(taskId, status, helperId) {
  // 通知相关用户
  db.get('SELECT user_id FROM help_tasks WHERE id = ?', [taskId], (err, task) => {
    if (task) {
      broadcastMessage(task.user_id, { type: 'task_update', taskId, status, helperId });
    }
  });
}

// 前端路由处理
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../dist/index.html'));
});

// 启动服务器
server.listen(PORT, () => {
  console.log(`服务器运行在端口 ${PORT}`);
  console.log(`API地址: http://localhost:${PORT}/api`);
});
