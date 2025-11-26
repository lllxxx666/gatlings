import type { VbenFormSchema } from '#/adapter/form';
import type { OnActionClickFn, VxeTableGridOptions } from '#/adapter/vxe-table';

// import { $t } from '#/locales'; // 未来进行国际化
import * as api from '#/api/template';

export function useBaseFormSchema(
  onTemplateChange: (value: number) => PromiseLike<void>,
): VbenFormSchema[] {
  return [
    {
      component: 'RadioGroup',
      componentProps: {
        options: [
          {
            label: '自定义邀约',
            value: false,
          },
          {
            label: '邀约模板',
            value: true,
          },
        ],
      },
      defaultValue: false,
      fieldName: 'invitationMethod',
      label: '邀约方式',
      labelWidth: 80,
      labelClass: 'justify-start',
      wrapperClass: 'col-span-2',
    },
    {
      component: 'ApiSelect',
      fieldName: 'template',
      label: '选择模板',
      hideLabel: true,
      componentProps: {
        api: api.selectorList,
        params: { type: 2 },
        placeholder: '请选择模板',
        class: 'w-[200px]',
        onChange(value: number) {
          onTemplateChange(value);
        },
      },
      dependencies: {
        if(values) {
          return !!values.invitationMethod;
        },
        triggerFields: ['invitationMethod'],
      },
    },
  ];
}

export function useColumns<T>(
  onActionClick: OnActionClickFn<T>,
  onStatusChange?: (newStatus: any, row: T) => PromiseLike<boolean | undefined>,
): VxeTableGridOptions['columns'] {
  return [
    { title: '序号', type: 'seq', width: 50 },
    {
      field: 'product_id', //商品名称为title
      title: '商品',
      slots: {
        header: 'header_id',
        default: 'product_info',
      },
    },
    {
      title: '价格',
      field: 'price',
      slots: {
        default: 'price_info',
      },
    },
    {
      title: '价格',
      field: 'sale_price',
      visible: false,
    },
    {
      field: 'target_commission', // 也可能是open_commission
      title: '佣金',
      slots: {
        header: 'header_commission',
        default: 'target_commission',
      },
    },
    {
      field: 'agencyCommissionStatus',
      title: '广告佣金（开启/关闭）',
      cellRender: {
        // attrs: { beforeChange: onStatusChange },
        props: {
          checkedChildren: '开启',
          unCheckedChildren: '关闭',
        },
        name: 'CellSwitch',
        // name: onStatusChange ? 'CellSwitch' : 'CellTag',
      },
    },
    {
      field: 'target_ads_commission',
      title: '广告佣金',
      slots: {
        header: 'header_agency_commission',
        default: 'target_ads_commission',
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
      width: 160,
      slots: { header: 'header_operation' },
    },
  ];
}

