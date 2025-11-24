<script lang='ts' setup>
import { useVbenForm } from '#/adapter/form';
import { useFilterFormSchema, } from './data';

const [Form, _fFormApi] = useVbenForm({
  // 所有表单项共用，可单独在表单内覆盖
  commonConfig: {
    // 所有表单项
    componentProps: {
      class: 'w-[200px]',
    },
    colon:true,
  },
  layout: 'horizontal',
  schema: [
    {
      component: 'Input',
      fieldName: 'filter_params',
      label: '选择达人',
      labelClass: 'h-full items-start pt-1',
    },
  ],
  showDefaultActions: false,
  wrapperClass: 'grid-cols-1',
})

const [FilterForm, filterFormApi] = useVbenForm({
  // 所有表单项共用，可单独在表单内覆盖
  commonConfig: {
    // 所有表单项
    componentProps: {
      class: 'w-full',
    },
    colon:true,
  },
  layout: 'vertical',
  schema: useFilterFormSchema(),
  showDefaultActions: false,
  wrapperClass: 'grid-cols-3',
});
const handleFilterParams = (filter_params: any) => {
  const _filter_params = Object.fromEntries(
    Object.entries(filter_params).filter(([_, value]) => value !== undefined)
  )
  Object.entries(_filter_params).forEach(([key, value]) => {
    switch (key) {
      case 'gender_filter': {
        if (value === '0') {
          delete _filter_params[key];
        }
        else {
          _filter_params[key] = {
            gender: value,
            percentage: 5000, // todo: 暂时写死,后续优化Slider组件
          }
        }
        break;
      }
      case 'sample_fulfillment_rate': {
        _filter_params[key] = value === '0' ? undefined : value;
        break;
      }
      case 'video_avg_views':
      case 'live_avg_viewers':
      case 'video_avg_engagement':{
        _filter_params[key] = {
          left_bound: value,
          right_bound: -1,
        }
        break;
      }
      case 'follower_filter': {
        // 后续再优化吧 时间上来不及了
        _filter_params[key] = {
        // @ts-ignore
          left_bound: value[0],
        // @ts-ignore
          right_bound: value[1] === 1000000 ? -1 : value[1],
        }
        break;
      }
    }
  });
  return Object.fromEntries(
    Object.entries(_filter_params).filter(([_, value]) => value !== undefined)
  )
};
const getFilterData = () => {
  const data = filterFormApi.getValues();
  return handleFilterParams(data);
}
defineExpose({
  filterFormApi,
  getFilterData,
});
</script>
<template>
  <Form >
    <template #filter_params>
      <div class="w-full min-h-[302px]">
        <FilterForm />
      </div>
    </template>
  </Form>
</template>
