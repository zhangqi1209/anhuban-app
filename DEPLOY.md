# 安护伴APP部署指南

## 部署到 Render（推荐免费方案）

### 1. 创建GitHub仓库

```bash
# 初始化git仓库
git init

# 添加所有文件
git add .

# 提交
git commit -m "Initial commit"

# 创建GitHub仓库并推送
# 去 https://github.com/new 创建新仓库，然后：
git remote add origin https://github.com/你的用户名/anhuban.git
git branch -M main
git push -u origin main
```

### 2. 部署后端服务

1. 访问 https://dashboard.render.com/
2. 点击 "New +" → "Web Service"
3. 连接你的GitHub仓库
4. 配置：
   - **Name**: anhuban-server
   - **Root Directory**: server
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: Free
5. 添加环境变量：
   - `JWT_SECRET`: 随机字符串（用于加密）
   - `NODE_ENV`: production
6. 点击 "Create Web Service"

### 3. 部署前端

1. 在Render点击 "New +" → "Static Site"
2. 连接同一个GitHub仓库
3. 配置：
   - **Name**: anhuban-app
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: dist
   - **Plan**: Free
4. 添加环境变量：
   - `VITE_API_URL`: https://anhuban-server.onrender.com/api
   （替换为你的后端服务地址）
5. 点击 "Create Static Site"

### 4. 更新CORS设置

后端部署后，需要更新 `server/index.js` 中的CORS配置：

```javascript
// 找到这行
app.use(cors());

// 替换为：
app.use(cors({
  origin: ['https://anhuban-app.onrender.com', 'http://localhost:5173'],
  credentials: true
}));
```

然后重新部署后端。

### 5. 获取访问链接

- 前端地址：https://anhuban-app.onrender.com
- 后端地址：https://anhuban-server.onrender.com

把这个链接分享给上海的朋友即可！

## 备选方案：Railway

如果Render速度太慢，可以用Railway：

1. 访问 https://railway.app/
2. 从GitHub导入项目
3. 添加两个服务：
   - 前端：Static Site，Build Command: `npm run build`，Publish: `dist`
   - 后端：Web Service，Start Command: `cd server && npm start`
4. 配置环境变量同上

## 注意事项

1. **免费版限制**：Render免费版30分钟无访问会休眠，首次访问需要等待唤醒
2. **数据库**：SQLite数据在免费版重启后会重置，建议升级到付费版或使用外部数据库
3. **图片存储**：目前图片是Base64存储在内存中，生产环境建议使用云存储（如Cloudinary）

## 本地测试

在部署前，确保本地可以正常运行：

```bash
# 终端1：启动后端
cd server
npm start

# 终端2：启动前端
npm run dev
```

访问 http://localhost:5173 测试所有功能。
