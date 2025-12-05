import type { VbenFormSchema } from '#/adapter/form';
import type { OnActionClickFn, VxeTableGridOptions } from '#/adapter/vxe-table';

import { $t } from '#/locales'; // 未来进行国际化
import * as api from '#/api/template';
import { AgeGroups, AvgCommissionGroup, Gender, SampleFulfillmentRate, UnitsSoldGroup } from '#/enums/filter';
import { brand_options, category_list, gmv_options, languages_options, vertical_pro_category } from '#/mockData';
import type { Ref } from 'vue';

export function useOpFormSchema(
  is_benchmark_shop: Ref<boolean, boolean>,
): VbenFormSchema[] {
  return [
    {
      component: 'RadioGroup',
      componentProps: {
        options: [
          {
            label: '不过滤',
            value: false,
          },
          {
            label: '过滤',
            value: true,
          },
        ],
      },
      defaultValue: false,
      fieldName: 'hasFilter',
      label: '过滤设置',
    },
    {
      component: 'InputNumber',
      fieldName: 'filter_day',
      label: '过滤间隔',
      componentProps: {
        min: 0,
        max: 1000,
        step: 7,
      },
      dependencies: {
        if(values) {
          return !!values.hasFilter;
        },
        triggerFields: ['hasFilter'],
      },
      help: '多少天内不重复给达人发信息',
      suffix: () => '天',
    },
    {
      component: 'InputNumber',
      fieldName: 'need_send_num',
      componentProps: {
        type: 'number',
        min: 1,
      },
      hide: is_benchmark_shop as any,
      label: '执行条数',
      suffix: () => '条',
    },
  ];
}
export function useBaseFormSchema(): VbenFormSchema[] {
  return [
    {
      component: 'RadioGroup',
      componentProps: {
        options: [
          {
            label: '自定义私信',
            value: false,
          },
          {
            label: '私信模板',
            value: true,
          },
        ],
      },
      defaultValue: false,
      fieldName: 'inboxMethod',
      label: '私信方式',
      labelWidth: 80,
      labelClass: 'justify-start',
    },
    {
      component: 'ApiSelect',
      fieldName: 'template',
      label: '选择模板',
      hideLabel: true,
      componentProps: {
        api: api.selectorList,
        params: { type: 1 },
        placeholder: '请选择模板',
        class: 'w-[200px]',
      },
      dependencies: {
        if(values) {
          return !!values.inboxMethod;
        },
        triggerFields: ['inboxMethod'],
      },
    },
  ];
}
export function useColumns<T>(
  onActionClick: OnActionClickFn<T>,
): VxeTableGridOptions['columns'] {
  return [
    { title: '序号', type: 'seq', width: 50 },
    {
      field: 'type',
      title: '类型',
      width: 120,
      slots: { default: 'type' },
    },
    {
      field: 'content',
      minWidth: 200,
      title: '内容',
      slots: { default: 'content' },
    },
    {
      align: 'center',
      cellRender: {
        attrs: {
          onClick: onActionClick,
        },
        options: ['delete'],
        name: 'CellOperation',
      },
      field: 'operation',
      fixed: 'right',
      title: '操作',
      width: 80,
    },
  ];
}
export function useColumns1<T>(
  onActionClick: OnActionClickFn<T>,
): VxeTableGridOptions['columns'] {
  return [
    { title: '序号', type: 'seq', width: 50 },
    {
      field: 'shopName',
      title: '对标店铺名称',
      width: 120,
      editRender: {
        name: 'VxeInput',
        placeholder: '请输入对标店铺名称',
      },
    },
    {
      field: 'minGMV',
      title: '最小GMV',
      width: 100,
      editRender: {
        name: 'VxeInput',
        placeholder: '请输入',
        props: {
          type: 'number',
          min: 0,
        },
      },
    },
    {
      field: 'productName',
      title: '产品名称',
      editRender: {
        name: 'VxeInput',
        placeholder: '请输入产品名称',
      },
    },
    {
      field: 'contentText',
      title: '发送消息（文字）',
      editRender: {
        name: 'VxeTextarea',
        placeholder: '请输入内容',
      },
    },
    {
      field: 'contentImage',
      title: '发送消息（图片）',
      editRender: {
        name: 'VxeUpload',
        enabled: true,
        placeholder: '请上传图片',
        props: {
          mode: 'image',
          moreConfig: {
            maxCount: 1,
            showMoreButton: false,
          },
          'url-mode': true,
          'auto-hidden-button': true,
          size: 'mini',
          singleMode: true,
          limitSize: 2, // 单位为MB
          showPreview: false,
        },
      },
    },
    {
      align: 'center',
      cellRender: {
        attrs: {
          onClick: onActionClick,
        },
        options: ['delete'],
        name: 'CellOperation',
      },
      field: 'operation',
      fixed: 'right',
      title: '操作',
      width: 80,
    },
  ];
}
export function useFormSchema(): VbenFormSchema[] {
  return [
    {
      component: 'RadioGroup',
      componentProps: {
        options: [
          {
            label: '不过滤',
            value: false,
          },
          {
            label: '过滤',
            value: true,
          },
        ],
      },
      defaultValue: false,
      fieldName: 'hasFilter',
      label: '过滤设置',
    },
    {
      component: 'InputNumber',
      fieldName: 'gapDays',
      label: '过滤间隔',
      dependencies: {
        if(values) {
          return !!values.hasFilter;
        },
        triggerFields: ['hasFilter'],
      },
      suffix: () => '天',
    },
    {
      component: 'InputNumber',
      fieldName: 'count',
      label: '执行条数',
      suffix: () => '条',
    },
    {
      component: 'Input',
      fieldName: 'filter_params',
      label: '选择达人',
      labelClass: 'h-full items-start pt-1',
    },
  ];
}
// is_fast_growing 快速成长 布尔
// has_invited_before_90d 90天内未邀请过 布尔

export function useFilterFormSchema(): VbenFormSchema[] {
  const joyList = handleFormItems(joy, 1);
  const fanList = handleFormItems(fan, 2);
  const reportList = handleFormItems(report, 3);
  return [
    {
      component: 'RadioGroup',
      formItemClass: 'col-span-3',
      componentProps: {
        options: [
          {
            label: '达人',
            value: 1,
          },
          {
            label: '粉丝',
            value: 2,
          },
          {
            label: '表现',
            value: 3,
          },
        ],
        optionType: 'button',
      },
      defaultValue: 1,
      fieldName: 'filter_type',
      label: '筛选条件',
      hideLabel: true,
    },
    ...joyList,
    ...fanList,
    ...reportList,
  ];
}
const handleFormItems = (list: any[], filter_type: number) => {
  return list.map((item: any) => {
    item.dependencies = {
      if(values: any) {
        return values.filter_type === filter_type;
      },
      triggerFields: ['filter_type'],
    };
    return item;
  });
};
const joy = [
  {
    component: 'TreeSelect',
    componentProps: {
      fieldNames: {
        label: 'name',
        value: 'id',
        children: 'option_children',
      },
      treeData: category_list,
    },
    fieldName: 'category_list',
    label: '商品类目',
  },
  {
    component: 'Select',
    fieldName: 'avg_commission_group',
    label: '平均佣金率',
    componentProps: {
      options: AvgCommissionGroup,
    },
  },
  {
    component: 'Select',
    fieldName: 'content_label',
    label: '内容类型',
    componentProps: {
      options: [
        {
          label: '全部',
          value: 0,
        },
        {
          label: '视频数据',
          value: 1,
        },
        {
          label: '直播数据',
          value: 2,
        },
      ],
    },
  },
  {
    component: 'Select',
    fieldName: 'managed_by_agency',
    label: '达人机构',
    componentProps: {
      options: [
        {
          label: '所有',
          value: 0,
        },
        {
          label: '机构管理',
          value: 1,
        },
        {
          label: '独立达人',
          value: 2,
        },
      ],
    },
  },
  {
    component: 'Select',
    fieldName: 'languages',
    label: '内容语言',
    componentProps: {
      mode: 'multiple',
      fieldNames: {
        label: 'name',
        value: 'id',
      },
      options: languages_options,
    },
  },
  {
    component: 'Select',
    fieldName: 'vertical_pro_category_ids',
    label: '类目专家',
    componentProps: {
      mode: 'multiple',
      fieldNames: {
        label: 'name',
        value: 'id',
      },
      options: vertical_pro_category,
    },
  },
  {
    component: 'Checkbox',
    fieldName: 'is_fast_growing',
    label: '',
    hideLabel: true,
    renderComponentContent: () => {
      return {
        default: () => ['快速成长榜'],
      };
    },
  },
  {
    component: 'Checkbox',
    fieldName: 'has_invited_before_90d',
    label: '',
    hideLabel: true,
    renderComponentContent: () => {
      return {
        default: () => ['过去 90 天内未获邀请的达人'],
      };
    },
  },
];
const fan = [
  {
    component: 'Select',
    fieldName: 'follower_age_groups',
    label: '粉丝年龄',
    componentProps: {
      mode: 'multiple',
      options: AgeGroups,
    },
  },
  {
    component: 'Select',
    fieldName: 'gender_filter',
    label: '粉丝性别',
    componentProps: {
      options: Object.entries(Gender).map(([key, value]) => ({
        label: $t(`filter.Gender.${key}`),
        value: value,
      })),
    },
  },
  {
    component: 'SliderRange',
    fieldName: 'follower_filter',
    label: '粉丝数',
    componentProps: {
      config: {
        keyPoints: [
          [0, 0], // 0在0%位置
          [50000, 0.25], // 50000在25%位置
          [100000, 0.5], // 100000在50%位置
          [500000, 0.75], // 500000在75%位置
          [1000000, 1.0], // 1000000在100%位置
        ],
        marks: {
          0: '0',
          50000: '10',
          100000: '100k',
          500000: '500k',
          1000000: '1M',
        },
        max: 1000000,
        step: 1,
      },
    },
  },
];
const report = [
  {
    component: 'Select',
    fieldName: 'gmv_group_v2',
    label: 'GMV',
    componentProps: {
      mode: 'multiple',
      fieldNames: {
        label: 'name',
        value: 'id',
      },
      options: gmv_options,
    },
  },
  {
    component: 'Select',
    fieldName: 'units_sold_group',
    label: '成交件数', // 多选
    componentProps: {
      mode: 'multiple',
      options: UnitsSoldGroup,
    },
  },
  {
    component: 'Slider',
    fieldName: 'video_avg_views',
    label: '平均每个视频的播放量',
    /** 按带货视频筛选 ec_ */
    componentProps: {
      config: {
        keyPoints: [
          [0, 0], // 0在0%位置
          [100, 0.25], // 5000在25%位置
          [1000, 0.5], // 10000在50%位置
          [10000, 0.75], // 50000在75%位置
          [100000, 1.0], // 100000在100%位置
        ],
        marks: {
          0: '0',
          100: '100',
          1000: '1k',
          10000: '10k',
          100000: '100k+',
        },
        min: 0,
        max: 100000,
      },
      prefix: '大于',
      title: '平均每个视频的播放量',
    },
  },
  {
    component: 'Slider',
    fieldName: 'live_avg_viewers',
    label: '平均每场直播的观看人数',
    /**
     * 选中了按带货直播筛选
     * ec_live_avg_viewers
     */
    componentProps: {
      config: {
        keyPoints: [
          [0, 0], // 0在0%位置
          [100, 0.25], // 5000在25%位置
          [1000, 0.5], // 10000在50%位置
          [10000, 0.75], // 50000在75%位置
          [100000, 1.0], // 100000在100%位置
        ],
        marks: {
          0: '0',
          100: '100',
          1000: '1k',
          10000: '10k',
          100000: '100k+',
        },
        min: 0,
        max: 100000,
      },
      prefix: '大于',
      title: '平均每场直播的观看人数',
    },
  },
  {
    component: 'Slider',
    fieldName: 'video_avg_engagement',
    label: '互动率',
    /**
     *video_avg_engagement: {
      "left_bound": 300,
      "right_bound": -1
    }
     */
    /** 选中了按带货视频筛选
     * ec_video_avg_engagement: {
      "left_bound": 300,
      "right_bound": -1
    }
     */
    componentProps: {
      config: {
        keyPoints: [
          [0, 0],
          [5, 0.33],
          [10, 0.67],
          [20, 1.0],
        ],
        marks: {
          0: '0',
          5: '5%',
          10: '10%',
          20: '20%+',
        },
        min: 0,
        max: 20,
        step: 1,
      },
      prefix: '大于',
      title: '互动率',
    },
  },
  {
    component: 'Select',
    fieldName: 'sample_fulfillment_rate',
    label: '预计发布率',
    componentProps: {
      options: Object.entries(SampleFulfillmentRate).map(([key, value]) => ({
        label: $t(`filter.SampleFulfillmentRate.${key}`),
        value: value,
      })),
    },
  },
  {
    component: 'Select',
    fieldName: 'brand_ids', // 搜索功能需要等待解决完tk请求才能实现
    label: '品牌合作',
    componentProps: {
      mode: 'multiple',
      fieldNames: {
        label: 'name',
        value: 'id',
      },
      options: brand_options,
    },
  },
];
