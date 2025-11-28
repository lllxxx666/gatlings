<script lang='ts' setup>
import { useVbenVxeGrid } from '#/adapter/vxe-table';

// import { fakeProductData } from '../data'
import TKGoods from '#/models/TKGoods';
import { message } from 'ant-design-vue';
import { isEmpty, sleep } from '@vben/utils';
import { ref, toRaw } from 'vue';
import { useModal } from '#/adapter/modal';

const goodSource = ref<Record<string, any>>([]);
const checkedKeys = ref<string[]>([]);
const _tkGoods = new TKGoods();
const [Modal, modalApi] = useModal({
  fullscreenButton: false,
  centered: true,
  class: 'w-3/5',
  onConfirm: async () => {
    const data =  tableApi.grid.getCheckboxRecords(true);
    const { data: oldData } = modalApi.getData()
    let filterData = filterSharedData(oldData, data) ?? [];

    const result = isEmpty(oldData) ? data : (oldData as any[]).concat(filterData);
    goodSource.value = result;
    checkedKeys.value = result.map(item => item.product_id);

    modalApi.setData({newData: filterData, data: result });
    modalApi.close();
  }
});
const [Table, tableApi] = useVbenVxeGrid({
  formOptions: {
    schema: [
      {
        fieldName: 'value',
        label: '商品名称',
        component: 'VbenInput',
        componentProps: {
          placeholder: '请输入商品名称',
        },
      },
    ],
    showCollapseButton: false
  },
  separator: false,
  gridOptions: {
    columns: [
      {
        title: '商品信息',
        field: 'product_name',
        type: 'checkbox',
        minWidth: 200,
        slots: {
          default: 'product_info'
        },
      },
      {
        title: '商品ID',
        field: 'product_id',
      },
      {
        title: '价格',
        field: 'price',
        slots: {
          default: 'price_info'
        },
      },
      {
        title: '价格',
        field: 'sale_price',
        visible: false,
      },
      {
        title: '库存量',
        // field: 'total_available_stock',
        field: 'stock', // || 'stock_info.spu_stock',
      },
      {
        title: '成交件数',
        // field: 'product_performance.last_28days_order',
        field: 'stock_info.sku_count',
      },
      {
        title: '商品状态',
        // field: 'product_status',
        field: 'status',
        // @ts-ignore
        // formatter: ({cellValue}) => {
        //   return cellValue === 4
        // },
        cellRender: {
          name: 'CellTag',
          options: [
            { color: 'success', label: '符合条件', value: 1 },
            { color: 'error', label: '不可用', value: 3 },
            { color: 'error', label: '不可用', value: 6 },
          ],
        },
      },
    ],
    rowConfig: {
      useKey: true,
      keyField: 'product_id',
    },
    proxyConfig:{
      ajax: {
        // @ts-ignore
        query: async ({ page }, formValues) => {
          const defaultParams = {
            page_size: page.pageSize,
            cur_page: page.currentPage,
            source: 2,
            search_params: [
              {
                key: 1,
                search_type: 1,
                value: '',
              },
            ],
          }
          try {
            if (formValues.value) {
              const mergedParams = [Object.assign({}, defaultParams.search_params[0], { value: formValues.value })];
              return await _tkGoods.searchData(Object.assign({}, defaultParams, { search_params: mergedParams }));
            }
            else {
              return await _tkGoods.loadData();
            }
          } catch (e: any) {
            await sleep(800);
            message.error(e.message);
            modalApi.close();
          }
        },
        async querySuccess() {
          const { data } = modalApi.getData()
          checkedKeys.value = data.map((item: any) => item.product_id);
          await tableApi.grid.setCheckboxRowKey(toRaw(checkedKeys.value) ?? [], true);
        }
      }
    },
    checkboxConfig: {
      highlight: true,
    },
    minHeight: 300,
    pagerConfig: {
      // enabled: false,
      pageSize: 20,
      layouts: [
        'PrevPage',
        'Number',
        'NextPage',
        'Sizes',
        'Total',
      ],
    },
  },
})
const filterSharedData = (oldData: Record<string, any>, data: Record<string, any>) => {
  if (isEmpty(oldData)) return data;
  // @ts-ignore
  return (data as any[]).filter((item: Record<string, any>) => !oldData.some((dataItem: Record<string, any>) => dataItem.product_id === item.product_id));
}

</script>
<template>
<Modal>
  <Table>
    <template #product_info="{row}">
      <div class="flex items-center justify-start">
        <template v-if="row.image_url">
           <img :src="row.image_url" class="w-8 h-8 mr-2" />
        </template>
        <template v-else>
          <img src="https://picsum.photos/200/200" class="w-8 h-8 mr-2" />
        </template>
        <div class="flex flex-col items-start max-w-40 overflow-hidden">
          <p class="text-sm truncate">{{row.title}}</p>
          <!-- <span class="text-xs text-gray-500">ID:{{row.product_id}}</span> -->
        </div>
      </div>
    </template>
    <template #price_info="{row}">
      <div class="flex flex-col items-center justify-start">
        <span class="text-sm ml-1">{{row?.sale_price?.min_price_format}}</span>
        <span class="text-xs text-gray-500 ml-1 line-through">{{row.price?.min_price_format}}</span>
      </div>
    </template>
  </Table>
</Modal>
</template>
<style lang='less' scoped>
:deep(.vxe-checkbox--label) {
  display: inline-block;
}
</style>
