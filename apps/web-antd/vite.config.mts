import { defineConfig } from '@vben/vite-config';

export default defineConfig(async () => {
  return {
    application: {},
    vite: {
      server: {
        proxy: {
          '/base': {
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/base/, ''),
            // 本地环境
            // target: 'http://192.168.110.78:8028/base',
            // 线上环境
            target: 'https://jtldev.ainop.live/base',
            ws: true,
          },
          '/client': {
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/client/, ''),
            // 本地环境
            // target: 'http://192.168.110.78:8028/client',
            // 线上环境
            target: 'https://jtldev.ainop.live/client',
            ws: true,
          },
          '/api/v1': {
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/api\/v1/, ''),
            // mock代理目标地址
            target: 'https://affiliate.tiktokshopglobalselling.com/api/v1',
            ws: true,
          },
        },
      },
    },
  };
});
