module.exports = {
  apps: [
    {
      name: 'novel-seo',
      script: 'node_modules/next/dist/bin/next',
      args: 'start -p 9000',
      instances: 1, // Windows 下建议使用单实例，避免兼容性问题
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production',
        PORT: 9000,
      },
      // 日志配置
      error_file: './logs/err.log',
      out_file: './logs/out.log',
      log_file: './logs/combined.log',
      time: true,
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      
      // 自动重启配置
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      
      // 优雅关闭
      kill_timeout: 5000,
      listen_timeout: 10000,
      shutdown_with_message: true,
    },
  ],
};

