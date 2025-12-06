import type { RouteRecordRaw } from 'vue-router';

// import { $t } from '#/locales';

const routes: RouteRecordRaw[] = [
  {
    meta: {
      icon: 'lucide:layout-dashboard',
      order: 2,
      title: '达人邀约',
      authority: ['Merchant'],
    },
    name: 'JoyInvitation',
    path: '/joy-invitation',
    children: [
      // {
      //   name: 'InvitationBatch',
      //   path: '/joy-invitation/batch',
      //   component: () => import('#/views/joy-invitation/batch/index.vue'),
      //   meta: {
      //     icon: 'lucide:area-chart',
      //     title: '批量邀约',
      //   },
      // },
      {
        name: 'InvitationCommonBatch',
        path: '/joy-invitation/batch-common',
        component: () =>
          import('#/views/joy-invitation/batch/common/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: '常规邀约',
        },
      },
      {
        name: 'InvitationBenchmarkingBatch',
        path: '/joy-invitation/batch-benchmarking',
        component: () =>
          import('#/views/joy-invitation/batch/benchmarking/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: '对标邀约',
        },
      },
      // {
      //   name: 'InvitationTemplate',
      //   path: '/joy-invitation/template',
      //   component: () => import('#/views/joy-invitation/template/index.vue'),
      //   meta: {
      //     icon: 'lucide:area-chart',
      //     title: '模板管理',
      //   },
      // },
    ],
  },
];

export default routes;
