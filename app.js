const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const port = 3000;

// 使用 body-parser 中间件解析 JSON 格式的请求体
app.use(bodyParser.json());

// 设置静态文件目录，用于提供 index.html 和 sharedWorker.js
app.use(express.static(path.join(__dirname, 'public')));

// 处理 POST 请求
app.post('/encode', (req, res) => {
    const { message } = req.body; // 从请求体中获取 message 字段

    if (!message) {
        return res.status(400).json({ error: 'Message is required' });
    }

    try {
        // 使用 Buffer 来模拟 Node.js 环境下的 btoa (Base64 编码)
        const encodedMessage = Buffer.from(message).toString('base64');
        console.log(`Received: "${message}", Encoded: "${encodedMessage}"`);
        res.json({ original: message, encoded: encodedMessage });
    } catch (error) {
        console.error('Encoding error:', error);
        res.status(500).json({ error: 'Failed to encode message' });
    }
});

// 启动服务器
app.listen(port, () => {
    console.log(`Express server running at http://localhost:${port}`);
    console.log(`Open http://localhost:${port}/index.html in your browser.`);
});