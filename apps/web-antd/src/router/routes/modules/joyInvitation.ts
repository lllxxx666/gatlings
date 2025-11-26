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
      {
        name: 'InvitationBatch',
        path: '/joy-invitation/batch',
        component: () => import('#/views/joy-invitation/batch/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: '批量邀约',
        },
      },
      {
        name: 'InvitationTemplate',
        path: '/joy-invitation/template',
        component: () => import('#/views/joy-invitation/template/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: '模板管理',
        },
      },
    ],
  },
];

export default routes;
