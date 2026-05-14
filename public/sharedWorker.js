let ports = [];
let backendPostUrl = '/encode'; // 默认后端 POST URL

self.onconnect = (event) => {
    const port = event.ports[0];
    ports.push(port);
    console.log(`[SharedWorker] 新端口连接，当前端口数: ${ports.length}`);

    // 发送 Worker 状态给新连接的端口
    port.postMessage({ type: 'WORKER_STATUS', data: { message: 'Ready' } });

    port.onmessage = async (event) => {
        const { type, data, config } = event.data;
        console.log('[SharedWorker] 收到端口消息:', type, data);

        switch (type) {
            case 'INIT':
                // 从主页面接收配置，例如后端 URL
                if (config && config.backendUrl) {
                    backendPostUrl = config.backendUrl;
                    console.log(`[SharedWorker] 后端 POST URL 设置为: ${backendPostUrl}`);
                }
                port.postMessage({ type: 'INIT_SUCCESS', message: 'Worker 已初始化并准备好接收 POST 请求' });
                break;

            case 'POST_DATA':
                // 从主页面接收要 POST 的数据
                if (data) {
                    try {
                        console.log(`[SharedWorker] 正在向 ${backendPostUrl} 发送 POST 请求...`, data);
                        const response = await fetch(backendPostUrl, {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify(data)
                        });

                        const result = await response.json();

                        if (response.ok) {
                            console.log('[SharedWorker] POST 请求成功:', result);
                            // 将结果广播给所有连接的端口
                            broadcastToAllPorts({ type: 'POST_RESPONSE', data: result });
                        } else {
                            console.error('[SharedWorker] POST 请求失败:', result);
                            broadcastToAllPorts({ type: 'POST_ERROR', error: result.error || 'Unknown error' });
                        }

                    } catch (error) {
                        console.error('[SharedWorker] POST 请求异常:', error);
                        broadcastToAllPorts({ type: 'POST_ERROR', error: error.message });
                    }
                }
                break;

            default:
                console.warn('[SharedWorker] 未知消息类型:', type);
        }
    };

    port.onmessageerror = (error) => {
        console.error('[SharedWorker] 端口消息错误:', error);
    };

    port.start();
};

function broadcastToAllPorts(message) {
    ports.forEach(port => {
        try {
            port.postMessage(message);
        } catch (error) {
            console.error('[SharedWorker] 发送消息到端口失败:', error);
            // 可以考虑移除失败的端口
        }
    });
}

// 处理端口断开
self.onmessage = (event) => {
    // SharedWorker 没有 ondisconnect 事件，需要手动处理端口断开
    // 通常通过主页面或 heartbeat 机制来判断端口是否活跃
    // 这里暂时不做复杂处理，因为浏览器会在页面关闭时自动清理 SharedWorker 的连接
    console.log('[SharedWorker] Received message (potentially for port cleanup):', event.data);
};

console.log('[SharedWorker] SharedWorker 脚本已启动');