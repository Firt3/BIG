# 夸克网盘后端代理使用指南

## 概述

由于浏览器的CORS（跨域资源共享）限制，直接从前端访问夸克网盘API会遇到跨域问题。为了解决这个问题，我们提供了一个后端代理服务器，它可以代理所有的夸克网盘API请求。

## 快速开始

### 1. 启动后端代理服务器

#### Windows用户
双击运行 `start-proxy.bat` 文件，或在命令行中执行：
```bash
cd server
npm install  # 首次运行需要安装依赖
node proxy-server.js
```

#### Linux/Mac用户
```bash
chmod +x start-proxy.sh
./start-proxy.sh
```

或手动执行：
```bash
cd server
npm install  # 首次运行需要安装依赖
node proxy-server.js
```

### 2. 验证代理服务器

打开浏览器访问：http://localhost:3001/health

如果看到以下响应，说明代理服务器启动成功：
```json
{
  "status": "ok",
  "message": "夸克网盘代理服务器运行正常",
  "timestamp": "2024-01-20T12:00:00.000Z"
}
```

### 3. 配置前端应用

1. 启动前端应用：
   ```bash
   npm run dev
   ```

2. 在前端应用中，系统会自动检测后端代理服务器是否可用
3. 如果代理服务器可用，所有API请求将自动通过后端代理转发

## 工作原理

### 代理流程
```
前端应用 → 后端代理服务器 → 夸克网盘API → 后端代理服务器 → 前端应用
```

### 请求转换
- 前端请求：`http://localhost:5174/api/quark/file/list`
- 代理转发：`https://drive-pc.quark.cn/1/clouddrive/file/list`

### 头部处理
代理服务器会自动添加必要的请求头：
- `Cookie`: 从前端请求中提取
- `User-Agent`: 模拟真实浏览器
- `Referer`: 设置为夸克网盘域名
- `Origin`: 设置为夸克网盘域名

## 配置选项

### 端口配置
默认端口：3001
如需修改，请编辑 `server/proxy-server.js` 文件中的 `PORT` 变量。

### CORS配置
默认允许的源：
- `http://localhost:5174` (Vite开发服务器)
- `http://localhost:3000` (备用端口)

### 超时配置
默认请求超时：10秒
可在前端的 `backend-proxy.ts` 中修改 `timeout` 配置。

## 故障排除

### 1. 代理服务器启动失败
**问题**: 端口3001被占用
**解决**: 
- 检查是否有其他程序占用3001端口
- 修改 `server/proxy-server.js` 中的端口号
- 同时修改前端 `backend-proxy.ts` 中的 `serverUrl`

### 2. API请求失败
**问题**: Cookie无效或过期
**解决**:
- 重新获取夸克网盘Cookie
- 在前端Cookie配置页面更新Cookie

**问题**: 网络连接问题
**解决**:
- 检查网络连接
- 确认夸克网盘服务正常

### 3. CORS错误
**问题**: 前端仍然出现CORS错误
**解决**:
- 确认后端代理服务器正在运行
- 检查前端是否正确配置了代理URL
- 清除浏览器缓存

## 安全注意事项

1. **Cookie安全**: 代理服务器会处理您的夸克网盘Cookie，请确保在安全的环境中运行
2. **本地运行**: 建议仅在本地开发环境中使用此代理
3. **防火墙**: 如需在网络中共享，请配置适当的防火墙规则

## 开发说明

### 添加新的API端点
在 `server/proxy-server.js` 中，所有以 `/api/quark` 开头的请求都会被代理到夸克网盘API。

### 自定义请求处理
可以在代理中间件中添加自定义的请求/响应处理逻辑：
```javascript
// 在发送请求前处理
fetchOptions.headers['Custom-Header'] = 'value'

// 在返回响应前处理
const data = await response.text()
const modifiedData = processData(data)
res.send(modifiedData)
```

## 日志和监控

代理服务器会输出详细的请求日志：
- 请求方法和URL
- 响应状态码
- 错误信息

示例日志：
```
代理请求: GET https://drive-pc.quark.cn/1/clouddrive/file/sort?pr=ucpro&fr=pc&pdir_fid=0
✅ 请求成功: 200 OK
```

## 性能优化

1. **连接复用**: 代理服务器会复用HTTP连接
2. **请求缓存**: 可以添加适当的缓存机制
3. **并发控制**: 避免同时发送过多请求

## 更新和维护

定期检查和更新：
1. Node.js依赖包
2. 夸克网盘API变更
3. 安全补丁

---

如有问题，请检查控制台输出或联系开发者。