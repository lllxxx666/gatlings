import type { VbenFormSchema } from '#/adapter/form';

// import { $t } from '#/locales'; // 未来进行国际化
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
      label: '执行条数',
      suffix: () => '条',
    },
    // {
    //   component: 'Input',
    //   fieldName: 'filter_params',
    //   label: '选择达人',
    //   labelClass: 'h-full items-start pt-1',
    // },
  ];
}
