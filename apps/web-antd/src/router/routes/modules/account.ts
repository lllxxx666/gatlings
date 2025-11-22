import type { RouteRecordRaw } from 'vue-router';

// import { $t } from '#/locales';

const routes: RouteRecordRaw[] = [
  {
    meta: {
      icon: 'lucide:layout-dashboard',
      order: 999,
      title: '账号信息',
    },
    name: 'Account',
    path: '/account',
    component: () => import('#/views/account/base/index.vue'),
  },
];

export default routes;
