import { createApp } from './app'
import { config } from './config/config'

/**
 * 启动HTTP服务器
 * 创建Express应用并监听指定端口
 */
const startServer = (): void => {
  const app = createApp()

  const PORT = config.port

  app.listen(PORT, () => {
    console.log(`服务器已启动，监听端口: ${PORT}`)
    console.log(`环境: ${config.nodeEnv}`)
    console.log(`API地址: http://localhost:${PORT}/api`)
  })
}

// 启动服务器
startServer()
