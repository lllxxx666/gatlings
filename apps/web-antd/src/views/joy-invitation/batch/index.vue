<script lang='ts' setup>
import { Page, useVbenModal } from '@vben/common-ui';
import { SvgBatchIcon, SvgEmptyAddIcon  } from '@vben/icons';
import { Button, Checkbox,  Divider, DatePicker, Form, FormItem, message, Modal, Radio, RadioGroup,
  Input, InputGroup, notification, Select, SelectOption, Space, Switch,
  Textarea,
  InputNumber} from 'ant-design-vue';
import { CollapsePanel } from '#/components/Collapse/index';
import StatusCard from '#/components/StatusCard/index.vue';
import OpForm from '#/components/business/OpForm/index.vue';
import FilterJoy from '#/components/business/FilterJoy/index.vue';
import ExecuteModal from '#/components/ExecuteModal/index.vue';
import { useVbenForm } from '#/adapter/form';
import { reactive, ref } from 'vue';
import { useColumns, useBaseFormSchema } from './data';
import { useVbenVxeGrid, type OnActionClickParams } from '#/adapter/vxe-table';
import * as api from '#/api/template';
import InGoodsModal from './modules/goodsModal.vue';
import type { Rule } from 'ant-design-vue/es/form';
import dayjs, { Dayjs } from 'dayjs';
import InCommissionModal from './modules/commissionModal.vue';
import { createReusableTemplate, useThrottleFn } from '@vueuse/core';
import { useAccessStore } from '@vben/stores';
import decryptAES from '#/api/decryptAES';
import { isEmpty, sleep } from '@vben/utils';
import {TargetInvitation} from '#/api/PluginMessage/modules/invitation';
// import { AreaCode } from '#/enums/phone';

const [DefinePanelTemplate, ReusePanelTemplate] = createReusableTemplate();
const filterJoyRef = ref<InstanceType<typeof FilterJoy> | null>(null);
const opFormRef = ref<InstanceType<typeof OpForm> | null>(null);

const accessStore = useAccessStore();

const [DoingModal, modalApi] = useVbenModal({
  connectedComponent: ExecuteModal
});

const isSaveTemplate = ref(false);
const templateName = ref('');

const onTemplateChange = async (value: number) => {
  // todo: 获取模板数据并应用

  const res  = await api.detail(value);
  const { content } = res;
  const { product_list, free_sample_rule:freeSample, ...rest} = JSON.parse(content);
  product_list.forEach((item: any) => {
    goodTableApi.grid.insertAt(item, -1);
  });
  rest.deadline = dayjs(rest.deadline);
  rest.email = rest.contacts_info[0].value;
  rest.phone = rest.contacts_info[1].value;
  Object.assign(formState.value, rest);
  Object.assign(free_sample_rule, freeSample);
}
const [BaseForm, _baseFormApi] = useVbenForm({
  commonConfig: {
    colon:true,
  },
  layout: 'inline',
  schema: useBaseFormSchema(onTemplateChange),
  showDefaultActions: false,
});
const is_benchmark_shop= ref(false);
const [BaseForm0, _baseFormApi0] = useVbenForm({
  commonConfig: {
    colon:true,
  },
  layout: 'inline',
  schema: [
    {
      component: 'RadioGroup',
      componentProps: {
        options: [
          {
            label: '是',
            value: true,
          },
          {
            label: '否',
            value: false,
          },
        ],
        onChange: ({target}: any) => {
          is_benchmark_shop.value = target.value;
        },
      },
      defaultValue: false,
      fieldName: 'is_benchmark_shop',
      label: '对标店铺',
      labelWidth: 80,
      labelClass: 'justify-start',
      wrapperClass: 'col-span-2',
    }
  ],
  showDefaultActions: false,
});

const formRef = ref();
const formState = ref({
  name: '',
  deadline: '',
  email: '',
  phone: '',
  country_code: 'US#1',
  message: '',
  content_option: 3,
});
const rules: Record<string, Rule[]> = {
  name: [
    {
      required: true,
      message: '请输入邀约名称',
      trigger: ['change', 'blur']
    },
  ],
  deadline: [
    {
      required: true,
      message: '请选择截止时间',
      trigger: 'change'
    },
  ],
  email: [
    {
      required: true,
      message: '请输入邮箱地址',
      trigger: 'change'
    },
    {
      type: 'email',
      message: '这不是一个有效的邮箱',
      trigger: 'blur'
    }
  ],
  // todo: 手机号码校验，适配多国家
  phone: []
}
const formProps = {
  colon: true,
  model: formState.value,
  rules: rules,
}

const contentTypeOptions = [
  {
    label: '可购物视频',
    value: 1,
  },
  {
    label: '可购物直播',
    value: 2,
  },
  {
    label: '暂无偏好',
    value: 3,
  },
];

const free_sample_rule = reactive({
  has_free_sample: false,
  is_free_sample_auto_review: false
});

const saveTemplate = async (data: any) => {
  if (!isSaveTemplate.value) return;
  if (!templateName.value) {
    notification.warn({
      message: '请先输入模板名称',
    });
    return;
  }

  try {
    await api.create({
      type: 2,
      name: templateName.value,
      content: JSON.stringify(data),
    })
    message.success('保存成功');
  } catch (error) {
    message.error('保存失败');
  }
};
const onDelete = (row: any) => {
  goodTableApi.grid.remove(row);
};
function onActionClick(e: OnActionClickParams<any>) {
  switch (e.code) {
    case 'delete': {
      onDelete(e.row);
      break;
    }
  }
}
const getSendMessageConfig = async () => {
  if (is_benchmark_shop.value) {
    return {};
  }

  // @ts-ignore
  const { formApi } = opFormRef.value;
  const send_message = await formApi.getValues();

  if (!send_message.need_send_num) {
    message.warn('请先填写执行条数');
    throw new Error();
  }

  return send_message;
};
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
const handleFormData = () => {
   let rawFormState = formState.value;
  // deadline: 对应的字段应该是end_time 但推测这个字段名是由于组件导致的，tk未来也许会更改
  // 建议后期加上字段映射，通过字段映射管理去解决我们的字段命名与tk官方不一致的问题
  const end_time = new Date(rawFormState.deadline).getTime().toString();
  const formData = {
    name: rawFormState.name,
    end_time,
    // 需要通过接口affiliate_connection_submodule_global_config动态获得配置，目前先写死
    contacts_info: [{
      field: 7,
      title: '',
      value: rawFormState.email,
    },{
      field: 46,
      title: '',
      value: rawFormState.phone,
      country_code: rawFormState.country_code,
    }],
    message: rawFormState.message,
    delivery_requirements: {content_option: rawFormState.content_option},
  };
  return formData;
}

const getFilterParams = async () => {
  if (is_benchmark_shop.value) {
    return {};
  }

  // @ts-ignore
  const { getFilterData } = filterJoyRef.value;
  return await getFilterData();
};
const handleActionParams = async() => {
  await formRef.value.validate().then().catch(() => {
    message.warn('请完善创建邀约栏中的必填项');
    throw new Error();
  });

  const goods = goodTableApi.grid.getFullData();
  if (goods.length === 0) {
    message.warn('请先选择商品');
    return;
  }

  const send_message = await getSendMessageConfig();

  const formData = handleFormData();

  const product_list = processProductList(goods);

  const filterParams = await getFilterParams();

  return {
    invitation_group: {
      ...formData,
      product_list: product_list,
      free_sample_rule
    },
    search_creator: {filter_params:filterParams, pagination: {"page": 0, "size": 12}, algorithm: 1},
    send_message,
    is_benchmark_shop: is_benchmark_shop.value,
  }
}

const handleNextStep = useThrottleFn(async() => {
  try {
    // TODO: 脚本接入√
    const templateData = await handleActionParams();
    if (!templateData) return;

    await saveTemplate(templateData); // 快速存为邀约模板

    const token = decryptAES(accessStore.accessToken);
    const mergedParams = Object.assign({}, templateData, {
     account_token: token
    });

    const pm = new TargetInvitation(mergedParams, {once: false, autoCancel: false});
    modalApi.setData({taskStatus: 'pending'}).open()
    pm.startTask();


  } catch (error) {
    return;
  }
}, 1000);
async function onStatusChange(
  newStatus: number,
  row: any,
) {
  // const status: Recordable<string> = {
  //   0: '禁用',
  //   1: '启用',
  // };
  try {
    // await confirm(
    //   `你要将${row.name}的广告佣金切换为 【${status[newStatus.toString()]}】 吗？`,
    //   `切换状态`,
    // );

    const data = goodTableApi.grid.getFullData();
    // @ts-ignore
    let index = data.findIndex(item => item.goodsId === row.goodsId);
    // @ts-ignore
    data[index].status = newStatus;

    return true;
  } catch {
    return false;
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
        item.target_commission=1;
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
    columns: useColumns(onActionClick,onStatusChange),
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

// /**
//  * 将Antd的Modal.confirm封装为promise，方便在异步函数中调用。
//  * @param content 提示内容
//  * @param title 提示标题
//  */
// function confirm(content: string, title: string) {
//   return new Promise((reslove, reject) => {
//     Modal.confirm({
//       content,
//       onCancel() {
//         reject(new Error('已取消'));
//       },
//       onOk() {
//         reslove(true);
//       },
//       title,
//     });
//   });
// }
const disabledDate = (current: Dayjs) => {
  return current && current < dayjs().endOf('day');
};
</script>
<template>
  <Page
    autoContentHeight
    contentClass="py-4 px-10 flex flex-col justify-start gap-4 overflow-y-auto"
    footerClass="bg-slate-200"
  >
  <DefinePanelTemplate v-slot="{$slots, index, title}">
    <CollapsePanel :key="index">
      <template #header>
        <Space>
          <div class="step-circle">{{index}}</div>
          <span>{{title}}</span>
        </Space>
      </template>
      <component :is="$slots.default" />
    </CollapsePanel>
  </DefinePanelTemplate>
  <GoodsModal />
  <CommissionModal />
  <DoingModal />
    <div class="flex items-center gap-2 text-lg font-bold">
      <h1>批量邀约</h1>
      <SvgBatchIcon class="size-5" />
    </div>

    <StatusCard />

   <BaseForm />
   <BaseForm0 />

    <div class="flex flex-col gap-4">
      <CollapsePanel key="1">
        <template #header>
            <Space>
              <div class="step-circle">1</div>
              <span>创建邀请</span>
            </Space>
        </template>
        <Form layout="vertical" v-bind="formProps" ref="formRef" class="px-20">

        <div class="w-full flex">
          <div class="w-1/2 flex flex-col">
            <span class="text-base">备注</span>
            <ul class="dot-list">
              <li>给此邀请取一个容易识别的名称（例如目的、事件等），达人看不到此名称。</li>
              <li>过期后，达人将无法接受邀请，也不再有资格获得此邀请中提供的佣金。</li>
            </ul>
          </div>

          <div class="w-1/2 flex flex-col">
            <FormItem label="邀约名称" required name="name">
              <Input v-model:value="formState.name" />
            </FormItem>
            <FormItem label="有效期截止至" required name="deadline">
              <DatePicker v-model:value="formState.deadline" :disabled-date="disabledDate" />
            </FormItem>
          </div>
        </div>
        <Divider />
        <div class="w-full flex">
           <div class="w-1/2 flex flex-col">
            <span class="text-base">联系方式</span>
            <ul class="dot-list">
              <li>分享你的联系方式，以便受邀达人可以通过该联系方式向你提问。</li>
            </ul>
          </div>
          <div class="w-1/2 flex flex-col">
            <FormItem label="邮箱" required name="email">
              <Input v-model:value="formState.email" />
            </FormItem>
            <FormItem label="电话">
              <InputGroup compact>
                <Select v-model:value="formState.country_code">
                  <!--
                   <template v-for="item in AreaCode">
                    <SelectOption :value="item.label">US +{{item.value}}</SelectOption>
                  </template> -->
                  <SelectOption value="US#1">US +1</SelectOption>
                  <SelectOption value="CN#86">CN +86</SelectOption>
                </Select>
                <Input v-model:value="formState.phone" type="number" style="width: 80%;" />
              </InputGroup>
            </FormItem>
          </div>
        </div>
        <Divider />
          <div class="w-full flex">
            <div class="w-1/2 flex flex-col">
              <span class="text-base">消息</span>
              <ul class="dot-list">
                <li>发送消息进行自我介绍并分享一些关于你对合作感兴趣的原因。</li>
              </ul>
            </div>

          <div class="w-1/2 flex flex-col">
            <FormItem label="消息内容" >
              <Textarea v-model:value="formState.message" :rows="4" />
            </FormItem>
          </div>
          </div>
        <Divider />
          <div class="w-full flex">
            <div class="w-1/2 flex flex-col">
              <span class="text-base">偏好内容形式</span>
              <ul class="dot-list">
                <li>让达人知道你是否具有偏好可购物视频或直播。达人可以发布任何类型的内容以赚取定向计划佣金。</li>
              </ul>
            </div>

          <div class="w-1/2 flex flex-col">
            <FormItem label="内容形式" >
              <Select
                v-model:value="formState.content_option"
                :default-value="3"
                :options="contentTypeOptions"
                />
            </FormItem>
          </div>
          </div>
        </Form>

      </CollapsePanel>
      <CollapsePanel key="2">
        <template #header>
          <Space>
            <div class="step-circle">2</div>
            <span>选择商品</span>
          </Space>
        </template>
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
      </CollapsePanel>
      <CollapsePanel key="2">
        <template #header>
          <Space>
            <div class="step-circle">3</div>
            <span>设置免费样品</span>
          </Space>
        </template>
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
      </CollapsePanel>
      <ReusePanelTemplate :index="4" :title="'操作配置'" v-if="!is_benchmark_shop">
        <OpForm ref="opFormRef"/>
      </ReusePanelTemplate>

      <template v-if="!is_benchmark_shop">
        <ReusePanelTemplate :index="5" :title="'选择发送的达人'">
          <FilterJoy ref="filterJoyRef"/>
        </ReusePanelTemplate>
      </template>
    </div>
    <template #footer>
    <div class="ops-panel px-8">
        <div class="flex gap-x-4">
          <span class="flex items-center">
            <Checkbox v-model:checked="isSaveTemplate"/>
            <span class="ml-2 text-nowrap">快速存为邀约模板</span>
          </span>
          <Input v-model:value="templateName" placeholder="请输入模板名称" />
        </div>
        <Button type="primary" @click="handleNextStep">下一步： &ensp;提交任务</Button>
    </div>
    </template>
  </Page>

</template>
<style lang='less' scoped>
.ops-panel {
  width: 100%;
  display: flex;
  justify-content: space-between;
  &>button {
    padding: 0 2rem;
  }
}
.message-sub {
  &::before {
    content: '';
    margin-right: 0.5rem;
    position: absolute;
    top: 0;
    left: 0;
    width: 4px;
    height: 4px;
    background-color: #ccc;
    border-radius: 50%;
  }
  position: relative;
  display: inline-block;

  padding-left: 1rem;
}
.dot-list {
  list-style-type: disc;
  padding-left: 1rem;
}

.dot-list li {
  margin: 0.5rem 0;
  color: #00000099;
}

.ant-picker {
  width: 100%;
}
</style>
