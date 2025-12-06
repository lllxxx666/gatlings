<script lang='ts' setup>
import { SvgEmptyAddIcon  } from '@vben/icons';
import { useVbenVxeGrid, type OnActionClickParams } from '#/adapter/vxe-table';
import { SCollapsePanel } from '#/components/Collapse/index';
import InGoodsModal from './goodsModal.vue';
import InCommissionModal from './commissionModal.vue';
import InvitationForm from '../../modules/invitation-form.vue';
import { useVbenModal } from '@vben/common-ui';
import { useColumns } from '../data';
import { isEmpty } from '@vben/utils';
import { Button, InputNumber, Radio, RadioGroup, Switch, message } from 'ant-design-vue';
import { reactive, ref } from 'vue';

const InvitationFormRef = ref();
const free_sample_rule = reactive({
  has_free_sample: false,
  is_free_sample_auto_review: false
});

function onActionClick(e: OnActionClickParams<any>) {
  switch (e.code) {
    case 'delete': {
      goodTableApi.grid.remove(e.row);
      break;
    }
  }
}
// ============== 商品 ==============

const [GoodsModal, goodsModalApi] = useVbenModal({
  title: '添加商品',
  connectedComponent: InGoodsModal,
  onOpenChange(isOpen) {
    if(!isOpen) {
      // todo: 数据是需要过滤的，不然会导致重复添加 √
      // 过滤逻辑在组件内部实现
      const { newData } = goodsModalApi.getData();
      !isEmpty(newData) && (newData as any[]).forEach(item => {
        // 默认佣金率
        item.target_commission = 1;
        goodTableApi.grid.insertAt(item,-1)
      })
      goodTableApi.grid.getUpdateRecords();
    }
    else {
      const data = goodTableApi.grid.getFullData();
      goodsModalApi.setData({ data });
    }
  },
});

const [GoodTable, goodTableApi] = useVbenVxeGrid({
  gridOptions: {
    columns: useColumns(onActionClick),
    height: 360,
    keepSource: true,
    pagerConfig: {
      enabled: false,
    },
    cellConfig: {
      height: 80
    },
    rowConfig: {
      keyField: 'goodsId',
    },
  },
});
// ============== 批量设置佣金/广告佣金 ==============

const [CommissionModal, commissionModalApi] = useVbenModal({
  connectedComponent: InCommissionModal,
  onOpenChange(isOpen) {
    if(!isOpen) {
      const {isAds, ...rest} = commissionModalApi.getData();
      isAds ? setBAdsCommission(rest) : setBCommission(rest);
    }
  },
});
const openCommissionModal = (isAds: boolean) => {
  commissionModalApi.setState({
    title: isAds ? '批量设置广告佣金' : '批量设置佣金'
  })
  commissionModalApi.setData({
    isAds
  }).open();
}
const setBCommission = (rest: any) => {
  const data = goodTableApi.grid.getFullData();
  data.forEach(item => {
    item.target_commission = rest.target_commission;
  })
}
const setBAdsCommission = (rest: any) => {
  const data = goodTableApi.grid.getFullData();
  data.forEach(item => {
    item.target_ads_commission = rest.target_commission;
  })
}
const checkCommission = (value: any, text: string) => {
  if(isEmpty(value)) {
    message.info(`${text}不可为空`)
  }
}
const deleteAll = () => {
  goodTableApi.grid.removeInsertRow();
}
// ------------------- 业务逻辑 -------------------
const getGoods = () => {
  const goods = goodTableApi.grid.getFullData();
  if (goods.length === 0) {
    message.warn('请先选择商品');
    return;
  }
  return goods;
}
const processProductList = (goods: any[]) => {
  return goods.map((item) => {
    if (item.target_ads_commission) {
      return {
        product_id: item.product_id,
        target_commission: item.target_commission *100,
        target_ads_commission: item.target_ads_commission *100,
      }
    }else if(isEmpty(item.target_commission)) {
      message.warn('商品佣金率不可为空');
      throw new Error('商品佣金率不可为空');
    }
    else return {
      product_id: item.product_id,
      target_commission: item.target_commission *100,
    }
  });
}
const handleSubmit = async () => {
  await InvitationFormRef.value.validate();

  const formData = InvitationFormRef.value.getData();

  const goods = getGoods();
  if (!goods) return;
  const product_list = processProductList(goods);

  const invitation_group = {
    ...formData,
    product_list: product_list,
    free_sample_rule
  }

  return invitation_group;
}
defineExpose({
  handleSubmit,
})
</script>
<template>
<div class="flex flex-col gap-4">
  <GoodsModal />
  <CommissionModal />
  <SCollapsePanel :index="1" :title="'创建邀请'">
    <InvitationForm ref="InvitationFormRef" />
  </SCollapsePanel>
  <SCollapsePanel :index="2" :title="'选择商品'">
    <GoodTable>
      <template #header_id="{ column }">
        <div class="flex gap-x-4 justify-center">
          <span>{{ column.title }}</span>
          <span
            class="text-red-500 cursor-pointer hover:underline underline-offset-2"
            @click="() => {goodsModalApi.open()}">
            添加商品</span>
        </div>
      </template>
      <template #header_commission="{ column }">
        <div class="flex gap-x-4 justify-center">
          <span>{{ column.title }}</span>
          <span
            class="text-red-500 cursor-pointer hover:underline underline-offset-2"
            @click="openCommissionModal(false)">
            批量设置</span>
        </div>
      </template>
      <template #header_agency_commission="{ column }">
        <div class="flex gap-x-4 justify-center">
          <span>{{ column.title }}</span>
          <span
            class="text-red-500 cursor-pointer hover:underline underline-offset-2"
            @click="openCommissionModal(true)">
            批量设置</span>
        </div>
      </template>
      <template #header_operation="{ column }">
        <div class="flex gap-x-4 justify-center">
          <span>{{ column.title }}</span>
          <span
            class="text-red-500 cursor-pointer hover:underline underline-offset-2"
            @click="deleteAll">
            一键清空</span>
        </div>
      </template>
      <template #empty>
        <div class="w-full flex flex-col justify-center items-center gap-y-2">
          <SvgEmptyAddIcon class="w-[200px] h-[200px]" />
          <span>最多可为此合作邀请添加100件商品并设置佣金</span>
          <div class="flex gap-x-4">
            <Button type="primary" @click="() => {goodsModalApi.open()}">添加商品</Button>
            <!-- <Button>添加商品(手动输入)</Button> -->
          </div>
        </div>
      </template>

      <template #product_info="{row}">
        <div class="flex items-center justify-start">
          <template v-if="row.image_url">
            <img :src="row.image_url" class="w-8 h-8 mr-2" />
          </template>
          <template v-else>
            <img src="https://picsum.photos/200/200" class="w-8 h-8 mr-2" />
          </template>
          <div class="flex flex-col items-start max-w-40 overflow-hidden">
            <span class="text-sm">{{row.title}}</span>
            <div class="text-xs text-gray-500">ID:{{row.product_id}}</div>
          </div>
        </div>
      </template>
      <template #price_info="{row}">
        <div class="flex flex-col items-center justify-start">
          <span class="text-sm ml-1">{{row?.sale_price?.min_price_format}}</span>
          <span class="text-xs text-gray-500 ml-1 line-through">{{row.price?.min_price_format}}</span>
        </div>
      </template>
      <template #target_commission="{row}">
        <div class="flex flex-col items-start justify-start">
          <InputNumber v-model:value="row.target_commission"
            :keyboard="false" :controls="false" :precision="2"
            :min="1" :max="80" addon-after="%"
            @blur="checkCommission(row.target_commission,'佣金率')"
            placeholder="1.00 - 80.00" />
          <!-- 未来再做吧 -->
          <span v-if="false" class="text-xs text-gray-500 mt-2">预计佣金:&emsp;{{row.product_id}}</span>
        </div>
      </template>
      <template #target_ads_commission="{row}">
        <template v-if="!row.agencyCommissionStatus">
          <span>-</span>
        </template>
        <template v-else>
          <div class="flex flex-col items-start justify-start">
            <InputNumber v-model:value="row.target_ads_commission"
              :keyboard="false" :controls="false" :precision="2"
              :min="1" :max="80" addon-after="%"
              placeholder="1.00 - 80.00" />
            <!-- 未来再做吧 -->
            <span v-if="false" class="text-xs text-gray-500 mt-2">预计佣金:&emsp;{{row.product_id}}</span>
          </div>
        </template>
      </template>
    </GoodTable>
  </SCollapsePanel>
  <SCollapsePanel :index="3" :title="'设置免费样品'">
    <div class="w-full flex flex-col pb-6">
      <div class="flex gap-x-4">
        <span class="text-base">是否提供免费样品</span>
        <Switch
          v-model:checked="free_sample_rule.has_free_sample"
          class="max-w-[40px]"
          />
      </div>
      <span class="text-[#00000080] text-xs leading-4 mt-[14px]">
        对于每位受邀达人可以申请的样品总数，没有默认限制。每位受邀达人可以为每件商品申请一个样品， 最多可以申请邀请中所有商品数量的样品。
      </span>
      <template v-if="free_sample_rule.has_free_sample">
        <RadioGroup
          v-model:value="free_sample_rule.is_free_sample_auto_review"
          class="grid grid-cols-2 w-full gap-6 mt-4" >
          <div class="flex flex-col bg-[#f5f5f5] p-6 gap-y-2">
            <Radio :value="true" class="text-[#000000]">自动批准申请</Radio>
              <span class="text-sm">每个样品申请都会立即获得批准，并随时准备好样品以供发货。</span>
              <span class="text-sm">此邀请将会显示：自动批准免费样品</span>
            </div>
            <div class="flex flex-col bg-[#f5f5f5] p-6">
              <Radio :value="false" class="text-[#000000]">手动审核申请</Radio>
              <span class="text-sm">审核每个已提交申请后才能将样品发货。</span>
            </div>
        </RadioGroup>
      </template>
    </div>
  </SCollapsePanel>

  <slot></slot>
</div>
</template>
<style lang='less' scoped>

</style>
