# 应用图标和启动图

## 需要的图片资源

### 应用图标 (App Icon)
- 尺寸: 1024x1024px
- 格式: PNG
- 背景: 建议透明或品牌色
- 放置位置: resources/icon.png

### 启动图 (Splash Screen)
- 尺寸: 2732x2732px
- 格式: PNG
- 背景: 品牌渐变背景
- 放置位置: resources/splash.png

## 生成命令

安装依赖后运行：
```bash
npm install -g cordova-res
npx cordova-res android --skip-config --copy
```

这会自动生成所有需要的图标和启动图尺寸。
