import type { RouteRecordRaw } from 'vue-router';

// import { $t } from '#/locales';

const routes: RouteRecordRaw[] = [
  {
    meta: {
      icon: 'lucide:layout-dashboard',
      order: -1,
      title: '达人私信',
    },
    name: 'JoyInbox',
    path: '/joy-inbox',
    children: [
      // {
      //   name: 'InboxBatch',
      //   path: '/joy-inbox/batch',
      //   component: () => import('#/views/joy-inbox/batch/index.vue'),
      //   meta: {
      //     icon: 'lucide:area-chart',
      //     title: '批量私信',
      //   },
      // },
      {
        name: 'InboxCommonBatch',
        path: '/joy-inbox/batch-common',
        component: () => import('#/views/joy-inbox/batch/common/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: '常规私信',
        },
      },
      {
        name: 'InboxBenchmarkBatch',
        path: '/joy-inbox/batch-benchmarking',
        component: () =>
          import('#/views/joy-inbox/batch/benchmarking/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: '对标私信',
        },
      },
      // {
      //   name: 'InboxTemplate',
      //   path: '/joy-inbox/template',
      //   component: () => import('#/views/joy-inbox/template/index.vue'),
      //   meta: {
      //     icon: 'lucide:area-chart',
      //     title: '模板管理',
      //   },
      // },
    ],
  },
];

export default routes;
