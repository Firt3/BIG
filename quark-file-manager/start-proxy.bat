@echo off
echo 正在启动夸克网盘代理服务器...
echo.

cd /d "%~dp0server"

if not exist node_modules (
    echo 首次运行，正在安装依赖...
    npm install
    echo.
)

echo 启动代理服务器...
echo 服务地址: http://localhost:3001
echo 按 Ctrl+C 停止服务器
echo.

node proxy-server.js

pause