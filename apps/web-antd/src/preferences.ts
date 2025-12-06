import { defineOverridesPreferences } from '@vben/preferences';

/**
 * @description 项目配置文件
 * 只需要覆盖项目中的一部分配置，不需要的配置不用覆盖，会自动使用默认配置
 * !!! 更改配置后请清空缓存，否则可能不生效
 */
export const overridesPreferences = defineOverridesPreferences({
  app: {
    name: import.meta.env.VITE_APP_TITLE,
    // layout: 'header-sidebar-nav',
    defaultHomePath: '/joy-inbox/batch-common',
    enablePreferences: false,
  },
  breadcrumb: {
    enable: false,
  },
  logo: {
    enable: true,
    source: 'https://bronzeware.cn/logo.png',
  },
  copyright: {
    companyName: '一北传媒',
    companySiteLink: 'https://dajia.pro/',
    date: '2025',
    icp: 'ICP 备案号',
    icpLink: 'ICP网站链接',
  },
  header: {
    // enable: false,
  },
  footer: {
    enable: true,
  },
  navigation: {
    accordion: false,
  },
  shortcutKeys: {
    enable: false,
    globalSearch: false,
  },
  sidebar: {
    collapsedButton: true,
    fixedButton: false,
    collapsedShowTitle: true,
    width: 240,
  },
  tabbar: {
    enable: false,
  },
  theme: {
    mode: 'auto',
    radius: '0.25',
  },
  widget: {
    fullscreen: false,
    globalSearch: false,
    languageToggle: false,
    lockScreen: false,
    notification: false,
    refresh: false,
    sidebarToggle: false,
    themeToggle: false,
    timezone: false,
  },
});
