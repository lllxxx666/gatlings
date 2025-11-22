import type { RouteRecordRaw } from 'vue-router';

// import { $t } from '#/locales';

const routes: RouteRecordRaw[] = [
  {
    meta: {
      icon: 'lucide:layout-dashboard',
      order: -1,
      title: '达人数据',
    },
    name: 'JoyData',
    path: '/joy-data',
    children: [
      {
        name: 'DataCollect',
        path: '/joy-data/collect',
        component: () => import('#/views/joy-data/collect/index.vue'),
        meta: {
          icon: 'lucide:area-chart',
          title: '数据采集',
        },
      },
    ],
  },
];

export default routes;
