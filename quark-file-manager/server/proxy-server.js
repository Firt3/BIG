const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');
const app = express();
const PORT = 3001;

// 启用CORS - 支持多个端口
app.use(cors({
  origin: [
    'http://localhost:5173', 
    'http://localhost:5174', 
    'http://localhost:5175', 
    'http://localhost:5176',
    'http://localhost:5177',
    'http://localhost:5178',
    'http://localhost:3000'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type', 
    'Authorization', 
    'Cookie', 
    'X-Requested-With',
    'X-Quark-Cookie',
    'X-Device-Id',
    'X-Client-Version',
    'X-Platform',
    'X-Sign',
    'X-Timestamp',
    'X-Request-Id',
    'X-Auth-Type',
    'X-Session-Id',
    'X-Client-Type',
    'X-App-Version'
  ]
}));

// 解析JSON请求体
app.use(express.json());

// 夸克网盘API基础URL
const QUARK_BASE_URL = 'https://drive-pc.quark.cn/1/clouddrive';

// 代理中间件
app.use('/api/quark', async (req, res) => {
  try {
    const { method } = req;
    let targetPath = req.path.replace('/api/quark', '');
    
    // 确保路径以 / 开头
    if (!targetPath.startsWith('/')) {
      targetPath = '/' + targetPath;
    }
    
    // 构建目标URL
    let targetUrl = `${QUARK_BASE_URL}${targetPath}`;
    if (req.query && Object.keys(req.query).length > 0) {
      const queryString = new URLSearchParams(req.query).toString();
      targetUrl += `?${queryString}`;
    }

    console.log(`\n🔄 代理请求: ${method} ${targetUrl}`);
    console.log(`📍 原始路径: ${req.path}`);
    console.log(`🎯 目标路径: ${targetPath}`);
    
    // 详细记录所有请求头（用于分析）
    console.log(`\n📋 完整请求头分析:`);
    Object.keys(req.headers).forEach(key => {
      if (key.toLowerCase().includes('cookie')) {
        console.log(`   ${key}: ${req.headers[key].substring(0, 100)}...`);
      } else {
        console.log(`   ${key}: ${req.headers[key]}`);
      }
    });

    // 从多个来源提取Cookie
    let cookies = '';
    
    // 1. 从标准cookie头获取
    if (req.headers.cookie) {
      cookies = req.headers.cookie;
    }
    
    // 2. 从自定义Cookie头获取（大小写不敏感）
    if (req.headers['Cookie']) {
      cookies = req.headers['Cookie'];
    }
    
    // 3. 从请求体中获取Cookie（如果是POST请求）
    if (method === 'POST' && req.body && req.body.cookie) {
      cookies = req.body.cookie;
    }
    
    // 4. 从查询参数获取Cookie（备用方案）
    if (req.query.cookie) {
      cookies = req.query.cookie;
    }
    
    // 5. 如果仍然没有Cookie，使用预设的Cookie（临时解决方案）
    if (!cookies && req.headers['x-quark-cookie']) {
      cookies = req.headers['x-quark-cookie'];
    }
    
    console.log('🍪 提取到的Cookie长度:', cookies.length);
    if (cookies.length > 0) {
      console.log('🍪 Cookie前100字符:', cookies.substring(0, 100) + '...');
    } else {
      console.warn('⚠️ 未找到Cookie，尝试使用提供的Cookie');
      // 使用您提供的Cookie作为临时解决方案
      cookies = 'b-user-id=560e92b2-726c-79a1-18e7-ab72184a2224; b-user-id=560e92b2-726c-79a1-18e7-ab72184a2224; _UP_A4A_11_=wb9c913d25704b40adafde3e0d73432e; __sdid=AAS3kwQlVqOnseM7Vf3frD2PvFApxHxFGyNkAMA4zCxeDZngsF6KKyOPQoiRcvyx2LtCiUJy37bdhyZWfrW/x7B5APF1W0TQbPybaAQB8buQOA==; __pus=fc3b256d773a6984350176491e5d5715AAS+p1RRrHu3q9hAMxjLe7RecCgjAMsVQtt+cBdQLwWurfYYVcH8Tw97FBSXQYeDxP3T2UH/y56edYZHs9e+Dl2p; __kp=a0ffaff0-7683-11f0-8c41-9be5c9e481e6; __kps=AASUn+2W7e7YycEmQLl9pYMT; __ktd=jCcPiLtJn/HZGVuAtxOgWQ==; __uid=AASUn+2W7e7YycEmQLl9pYMT; __wpkreporterwid_=8421a8d6-d7d9-444d-b723-1b96768f3806; __chkey=; xlly_s=1; cs_xcustomer_switch_user_key=98f933f6-4ab0-42a4-b4d7-4a7743e4306b; cs_selfservice_query_string_key="uid=jCcPiLtJn%2FHZGVuAtxOgWQ%3D%3D&pwdid=4fcf04dce398&instance=kkpcwangpanjubao"; kkpcwangpanjubaoea="uid=jCcPiLtJn%2FHZGVuAtxOgWQ%3D%3D&pwdid=4fcf04dce398&instance=kkpcwangpanjubao&uc_param_str=einibicppfmivefrlantcunwsssvjbktchnnsnddds"; CwsSessionId=7c39894a-d071-43ca-8e84-ece81bc7f979; ctoken=fzAdtxn5rxqV3XYSf2Ljl2Yb; web-grey-id=9fe300cd-9e88-a7ce-3942-1052f7297cc9; web-grey-id.sig=18rBYxphsTdGgT6ee4TbYZ3gwD8uyffRHhGJRAw--uE; grey-id=742c5a07-3bd9-6725-347b-cc5b04e0fb4e; grey-id.sig=eN_VkzQfeSHLPMeIxyd0YVkY_lsFwZdK6LyM4voWfv0; isQuark=true; isQuark.sig=hUgqObykqFom5Y09bll94T1sS9abT1X-4Df_lzgl8nM; __puus=13344c568b882e3b06e43b63294d68aeAAR5xSr8qJBGer/fxj7sIeDpS56abndsR9+Tbep8jNeNXnay95wH7ZkX1jfkkvAgF+s54xVM64y3Ki1j8RLNfoYVNyw49i4M4+Fi3X8+DdJIJcn+hdwDHiGmHZLtRfWyTXIgvkkPtLZh41Wa7AcH6rPMmeEubZePlNNvPI5hqRV3XtFCBk75JSsSKKqJdnBWU0zv5iFAzKkD3I80+EV33dUy; isg=BCYmm10CchQP5SYA8xfMqV7od5yoB2rB9q_6SRDPZMkkk8eteJYA0REr748fO2LZ; tfstk=gMyKc2Mf6Nb3KnYevzfMqK-gUWIMe1qUWyrXE40HNPUT4zhoNXmnebaISJcod249erzXAB9IOfg-DmoQdvale4Zq7p4lTbvJYRUvEpbFTu9-EY_cotX0YMkrFZvMWIbJTmojVTcWOvksE1JNItX0YktnAiq1n8vxy5n-PYGINfis703WFz9S5GnSqeOWdzZ1XVoyRQiWOhis0m8IFYa7fGnr54MSOzZ1X0usPjBfyVtIrLFddKNnywYkYHytvX3JEVpRYgmI9qZIWZ_bBehKlkg9FwNCK03-7-_G6lz8OymaytQtCoNtdDU5hI0_6lwEil5CSkDsJzu3R3prKko-GYG9VLZtI24Sjx6XWcP_x7wUJ3pSYJ2mwqlOVLloC-cbGyKP0lMIVzl4EZJERuZ43SDAedMKNgR7n-EsuE0xqBsOXQRrOc-2EBIvjNhLac3cvTdyafSZXqjOXQRrOcotoMIJaQlNb';
      console.log('✅ 使用预设Cookie，长度:', cookies.length);
    }
    
    // 构建请求选项
    const fetchOptions = {
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'Cookie': cookies,
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Referer': 'https://pan.quark.cn/',
        'Origin': 'https://pan.quark.cn',
        'Accept': 'application/json, text/plain, */*',
        'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
        'Accept-Encoding': 'gzip, deflate, br',
        'Connection': 'keep-alive',
        'Sec-Fetch-Dest': 'empty',
        'Sec-Fetch-Mode': 'cors',
        'Sec-Fetch-Site': 'same-site',
        'X-Requested-With': 'XMLHttpRequest'
      }
    };

    // 特殊处理删除操作 - 完全匹配真实浏览器请求
    if (targetPath.includes('/file/delete') || method === 'DELETE') {
      // 添加查询参数（根据抓包结果）
      if (!targetUrl.includes('pr=ucpro')) {
        const separator = targetUrl.includes('?') ? '&' : '?';
        targetUrl += `${separator}pr=ucpro&fr=pc&uc_param_str=`;
      }
      
      // 完全匹配真实浏览器的请求头
      fetchOptions.headers = {
        'Accept': 'application/json, text/plain, */*',
        'Accept-Encoding': 'gzip, deflate, br, zstd',
        'Accept-Language': 'zh-CN,zh;q=0.9',
        'Content-Type': 'application/json',
        'Cookie': cookies,
        'Origin': 'https://pan.quark.cn',
        'Priority': 'u=1, i',
        'Referer': 'https://pan.quark.cn/',
        'Sec-Ch-Ua': '"Not?A_Brand";v="99", "Google Chrome";v="139", "Chromium";v="139"',
        'Sec-Ch-Ua-Mobile': '?0',
        'Sec-Ch-Ua-Platform': '"Windows"',
        'Sec-Fetch-Dest': 'empty',
        'Sec-Fetch-Mode': 'cors',
        'Sec-Fetch-Site': 'same-site',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/139.0.0.0 Safari/537.36'
      };
      
      console.log('🗑️ 删除操作 - 完全匹配真实浏览器请求');
      console.log('🔗 更新后的URL:', targetUrl);
      console.log('🍪 Cookie长度:', cookies.length);
      console.log('📦 请求体:', JSON.stringify(req.body, null, 2));
      console.log('🔐 关键头部已匹配真实浏览器格式');
    }

    // 如果是POST请求，添加请求体
    if (method === 'POST' && req.body) {
      // 确保请求体不为空
      if (Object.keys(req.body).length > 0) {
        fetchOptions.body = JSON.stringify(req.body);
        console.log('📦 POST请求体:', JSON.stringify(req.body, null, 2));
      } else {
        console.warn('⚠️ POST请求体为空:', req.body);
      }
    }

    // 发送请求到夸克API
    console.log('🚀 发送请求到夸克API...');
    const response = await fetch(targetUrl, fetchOptions);
    
    // 获取响应数据
    const data = await response.text();
    
    console.log(`\n📊 响应结果:`);
    console.log(`   状态码: ${response.status} ${response.statusText}`);
    console.log(`   数据长度: ${data.length} 字节`);
    
    // 显示详细的响应信息
    console.log(`\n📋 详细响应信息:`);
    console.log(`   响应头:`, Object.fromEntries(response.headers.entries()));
    
    try {
      const jsonData = JSON.parse(data);
      console.log(`   响应数据:`, JSON.stringify(jsonData, null, 2));
      
      if (targetPath.includes('/file/delete')) {
        if (jsonData.code === 0) {
          console.log('✅ 删除操作成功!');
        } else {
          console.log(`❌ 删除操作失败: ${jsonData.message || '未知错误'}`);
          console.log(`   错误代码: ${jsonData.code}`);
          
          // 分析具体错误原因
          if (jsonData.code === 31001) {
            console.log('🔍 错误分析: 需要登录认证 - 可能需要更新Cookie或添加特殊认证头');
          } else if (jsonData.code === 40003) {
            console.log('🔍 错误分析: 权限不足');
          } else if (jsonData.code === 50004) {
            console.log('🔍 错误分析: 文件不存在或已删除');
          }
        }
      }
    } catch (parseError) {
      console.log(`   原始响应: ${data}`);
      console.log(`   JSON解析失败:`, parseError.message);
    }
    
    // 设置响应头
    res.set({
      'Content-Type': response.headers.get('content-type') || 'application/json',
      'Access-Control-Allow-Origin': req.headers.origin || '*',
      'Access-Control-Allow-Credentials': 'true'
    });

    // 返回响应
    res.status(response.status).send(data);
    console.log(`✅ 代理响应完成\n`);

  } catch (error) {
    console.error('\n❌ 代理请求失败:', error);
    console.error('   错误详情:', error.message);
    console.error('   错误堆栈:', error.stack);
    
    res.status(500).json({
      success: false,
      message: '代理服务器错误: ' + error.message,
      error: error.toString()
    });
  }
});

// 健康检查端点
app.get('/health', (req, res) => {
  res.set({
    'Access-Control-Allow-Origin': req.headers.origin || '*',
    'Access-Control-Allow-Credentials': 'true'
  });
  
  res.json({ 
    status: 'ok', 
    message: '夸克网盘代理服务器运行正常',
    timestamp: new Date().toISOString(),
    cors: 'enabled',
    allowedOrigins: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175', 'http://localhost:3000']
  });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`🚀 夸克网盘代理服务器启动成功!`);
  console.log(`📡 服务地址: http://localhost:${PORT}`);
  console.log(`🔗 API代理: http://localhost:${PORT}/api/quark`);
  console.log(`💚 健康检查: http://localhost:${PORT}/health`);
  console.log(`\n✅ CORS配置:`);
  console.log(`   - http://localhost:5173 (Vite默认端口)`);
  console.log(`   - http://localhost:5174 (Vite备用端口)`);
  console.log(`   - http://localhost:5175 (Vite备用端口)`);
  console.log(`   - http://localhost:3000 (备用端口)`);
  console.log(`\n使用说明:`);
  console.log(`1. 前端应用会自动检测并使用此代理`);
  console.log(`2. 在前端配置中启用后端代理模式`);
  console.log(`3. 所有夸克API请求将通过此代理服务器转发\n`);
});

// 优雅关闭
process.on('SIGINT', () => {
  console.log('\n🛑 正在关闭代理服务器...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🛑 正在关闭代理服务器...');
  process.exit(0);
});