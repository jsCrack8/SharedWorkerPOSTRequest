# SharedWorker POST 示例（Express 后端） / SharedWorker POST Demo (Express Backend)

本项目演示了浏览器主页面通过 SharedWorker 发起 POST 请求到后端，并在页面展示响应结果。

This project demonstrates how a web page sends a POST request to a backend through a SharedWorker and renders the response on the page.

## 功能说明 / What It Does

- 主页面 / Main page: `public/index.html`
  - 创建 SharedWorker 实例 / Create a SharedWorker instance
  - 通过 `port.postMessage` 把要发送的数据交给 SharedWorker / Send payload to the worker via `port.postMessage`
- SharedWorker: `public/sharedWorker.js`
  - 接收主页面消息 / Receive messages from the page
  - 使用 `fetch('/encode')` 向后端发起 POST / POST to backend via `fetch('/encode')`
  - 将响应广播回所有连接的页面 / Broadcast response to all connected pages
- 后端服务 / Backend: `app.js`
  - 基于 Express 提供静态资源与 `/encode` 接口 / Serve static files and expose `/encode` using Express
  - `/encode` 将 message 做 Base64 编码后返回 / `/encode` base64-encodes the message and returns it

## 为什么使用 SharedWorker / Why SharedWorker

SharedWorker 允许多个页面/标签页共享同一个 Worker 实例与同一份连接状态，常见用途包括：

SharedWorker lets multiple pages/tabs share a single worker instance and a shared connection state. Common use cases include:

- 多页面共享长连接/轮询 / Sharing long-lived connections or polling across pages
- 统一的请求队列与重试逻辑 / Centralized request queue and retry logic
- 跨页面共享缓存、节流与限流 / Cross-page cache, throttling, and rate limiting

## 关于“通过 SharedWorker 防止浏览器抓包”的说明（重要） / “Preventing Packet Capture via SharedWorker” (Important)

SharedWorker 并不能从安全意义上“防止抓包”或“隐藏网络请求”。

SharedWorker does not “prevent packet capture” or “hide network requests” in a security sense.

- 在浏览器开发者工具里仍然可以看到请求 / Requests are still visible in DevTools:
  - 主页面 Network 面板通常看不到 Worker 内部发起的请求 / The main page Network panel often doesn’t show requests initiated inside a worker
  - 但可以在 Application → Shared Workers 中点击对应 Worker 的 inspect，在 Worker 的 Network 面板里看到请求 / But you can inspect the worker from Application → Shared Workers and see the requests in the worker’s Network panel
- 使用系统级代理工具/抓包工具同样可以捕获 HTTP/HTTPS 流量 / System-level proxies/sniffers can still capture HTTP/HTTPS traffic (HTTPS depends on trust/cert setup)
- 前端代码与请求逻辑仍然可以被查看、断点、篡改 / Frontend code and request logic can still be viewed, debugged, and tampered with

更准确的说法是：

A more accurate statement:

- SharedWorker 可能让“普通用户在主页面 Network 面板直接看到请求”的门槛更高 / It may raise the bar for casual users who only check the main page’s Network tab
- 但对具备开发者工具能力的人来说，请求依然可见、可分析 / For anyone with DevTools skills, the requests remain visible and analyzable

如果你的目标是提升通信安全性，应考虑：

If your goal is to improve communication security, consider:

- 全站启用 HTTPS / Enforce HTTPS
- 服务端鉴权（Token / Session / OAuth 等） / Server-side authentication (Token / Session / OAuth)
- 请求签名、时间戳、防重放 / Request signing, timestamps, anti-replay
- 业务数据加密与服务端密钥管理 / Application-layer encryption with server-side key management
- 风控与频控（限流、黑白名单、异常检测） / Risk control and rate limiting (throttling, allow/deny lists, anomaly detection)

## 启动方式 / How To Run

在项目根目录执行 / In the project root:

```bash
npm install
node app.js
```

然后访问 / Then open:

- http://localhost:3000/index.html

## 接口 / API

- `POST /encode`
  - Request JSON: `{ "message": "hello" }`
  - Response JSON: `{ "original": "hello", "encoded": "aGVsbG8=" }`
