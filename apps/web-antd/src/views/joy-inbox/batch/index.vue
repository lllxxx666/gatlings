<script lang='ts' setup>
import { Page, useVbenModal  } from '@vben/common-ui';
import { SvgBatchIcon  } from '@vben/icons';
import { Button, Checkbox, message, Input, notification, Select, Space, Upload } from 'ant-design-vue';
import { CollapsePanel } from '#/components/Collapse/index';
import StatusCard from '#/components/StatusCard/index.vue';
import FilterJoy from '#/components/business/FilterJoy/index.vue';
import ExecuteModal from '#/components/ExecuteModal/index.vue';
import { useVbenForm } from '#/adapter/form';
import { computed, onMounted, ref } from 'vue';
import { useColumns, useBaseFormSchema, useColumns1, useOpFormSchema } from './data';
import { useVbenVxeGrid, VxeUpload, type OnActionClickParams } from '#/adapter/vxe-table';
import { isEmpty } from '@vben/utils';
import * as api from '#/api/template';
import { TargetInbox } from '#/api/PluginMessage/modules/inbox';
import { createReusableTemplate, useThrottleFn } from '@vueuse/core';
import decryptAES from '#/api/decryptAES';
import { useAccessStore } from '@vben/stores';
import { convertBlobUrlToBase64 } from '#/utils/images';
import { asyncMapSerial } from '#/utils/asyncHandler';

const [DefinePanelTemplate, ReusePanelTemplate] = createReusableTemplate()
const filterJoyRef = ref<InstanceType<typeof FilterJoy> | null>(null);

const accessStore = useAccessStore();
const isInstitution = ref(false);
onMounted(() => {
  const codes = accessStore.accessCodes;

  if (codes.includes('Institution')) {
    isInstitution.value = true;
  }else {
    isInstitution.value = false;
  }
});

const [Modal, modalApi] = useVbenModal({
  title: '私信任务',
  connectedComponent: ExecuteModal,
});

const panelCenterText = ref('信息缺少，请立即补充');
const handlePanelChange = (isOpen: boolean) => {
  if (!isOpen) {
    const data = infoGridApi.grid.getFullData();
    if (data.length === 0) {
      panelCenterText.value = '信息缺少，请立即补充';
    }else {
    panelCenterText.value = '';
    }
  } else {
    panelCenterText.value = '';
  }
};

const inboxTypeOptions = computed(() => [
  {
    label: '文字',
    value: 'text',
  },
  {
    label: '图片',
    value: 'image',
  },
  {
    label:  isInstitution.value ? '产品列表' :'商品卡',
    value: 'goods',
  },
]);

const isSaveTemplate = ref(false);
const templateName = ref('');

const validateInboxGrid = async() => {
  let flag = true;
  await iInboxGridApi.grid.validate(true,(params: any) => {
    // 优先校验店铺名称
    if (params?.shopName && params.shopName.length > 0) {
      const list = params.shopName;
      const rowIndex = list[0].rowIndex + 1;
      message.warn(`第${rowIndex}行,对标店铺名称不可为空`);
      flag = false;
      return;
    }
    // 其次校验私信内容不能全部为空
    if (params?.productName && params.productName.length > 0) {
      const list = params.productName;
      const rowIndex = list[0].rowIndex + 1;

      message.warn(`第${rowIndex}行,产品名称、文字、图片不能同时为空`);
      flag = false;
    }
  });
  return flag;
};
const saveTemplate = async() => {
  if (!isSaveTemplate.value) return;
  if (!templateName.value) {
    notification.warn({
      message: '请先输入模板名称',
    });
    return;
  }

  let data;
  if (is_benchmark_shop.value) {
    const flag = await validateInboxGrid()
    if (flag)
      data = iInboxGridApi.grid.getFullData();
    else
      return;
  }
  else {
    data = infoGridApi.grid.getFullData();
  }

  if (data.length === 0) {
    message.warn('请添加信息');
    return;
  }
  try {
    const content = JSON.stringify(data);
    await api.create({
      type: 1,
      name: templateName.value,
      content,
    })
    message.success('保存成功');
  } catch (error) {
    message.error('保存失败');
  }

};
const addInfo = () => {
  const data =  infoGridApi.grid.getFullData();
  if (data.length >= 5) {
    message.warn('最多添加5条信息');
    return;
  }
  infoGridApi.grid.insertAt({
    id: Math.random(),
    // content: '这是第' + (data.length + 1) + '条信息', // 图片 // 商品卡
    type: 'text',
  },-1);
};
const addIInfo = () => {
  const data =  iInboxGridApi.grid.getFullData();
  if (data.length >= 5) {
    message.warn('最多添加5条信息');
    return;
  }
  iInboxGridApi.grid.insertAt({
    id: Math.random(),
  },-1);
};

// 处理图片上传并转换为base64
const handleBeforeUpload = (row: any) => (file: File) => {
  // 检查文件类型是否为图片
  const isImage = file.type.startsWith('image/');
  if (!isImage) {
    message.warn('只能上传图片文件!');
    return false;
  }

  // 检查文件大小（2MB）
  const isLt2M = file.size / 1024 / 1024 < 2;
  if (!isLt2M) {
    message.warn('图片大小不能超过2MB!');
    return false;
  }

  // 转换为base64
  const reader = new FileReader();
  reader.onload = (e) => {
    row.content = e.target?.result as string;
  };
  reader.readAsDataURL(file);

  return false; // 阻止自动上传
};
const onDelete = (row: any) => {
  infoGridApi.grid.remove(row);
};
function onActionClick(e: OnActionClickParams<any>) {
  switch (e.code) {
    case 'delete': {
      onDelete(e.row);
      break;
    }
  }
}
function onActionClickI(e: OnActionClickParams<any>) {
  switch (e.code) {
    case 'delete': {
      iInboxGridApi.grid.remove(e.row);
      break;
    }
  }
}
const getBenchmarkShopData = () => {
  const dataSource = iInboxGridApi.grid.getFullData();
  const handler = async(item: any) => {
    if (item.contentImage) {
      const tempBase64 = await convertBlobUrlToBase64(item.contentImage);
      item.contentImage = tempBase64;
    }
    const message_type = [
      {
        content: item.contentText,
        type: 'text',
      },
      {
        content: item.contentImage,
        type: 'image',
      },
      {
        content: item.productName,
        type: 'goods',
        productSelectType: 'name'
      }
    ];
    return {
      shopName: item.shopName,
      minGMV: item.minGMV,
      message_type
    };
  }
  const result = asyncMapSerial(dataSource, handler);
  return result;
};
const getRegularShopData = () => {
  const data = infoGridApi.grid.getFullData();
  // 仅商家版的非对标店铺 是使用商品卡 即采用id搜索
  data.forEach(async item => {
    if (item.type === 'goods') {
      item.productSelectType = isInstitution.value ? 'name' : 'id';
    }
    if (item.type === 'image') {
      const tempBase64 = await convertBlobUrlToBase64(item.content);
      item.content = tempBase64;
    }
  });
  return data;
};
const getMessageData = async () => {
  let data;

  if (is_benchmark_shop.value) {
    const flag = await validateInboxGrid()
    if (flag)
      data = await getBenchmarkShopData();
    else return;
  } else {
    data = await getRegularShopData();
  }

  // 验证数据是否存在
  if (data.length === 0) {
    message.warn('请先创建私信');
    return null;
  }

  return data;
};
const getAndValidateFormData = async () => {
  const formData = await opFormApi.getValues();

  // 非对标店铺需要验证执行条数
  if (!is_benchmark_shop.value && isEmpty(formData.need_send_num)) {
    message.warn('执行条数不能为空');
    return null;
  }

  // 如果启用了过滤，则需要验证过滤间隔
  if (formData.hasFilter && isEmpty(formData.filter_day)) {
    message.warn('过滤间隔不能为空');
    return null;
  }

  return formData;
};
const getFilterParams = async () => {
  if (is_benchmark_shop.value) {
    return {};
  } else {
    // @ts-ignore
    const { getFilterData } = filterJoyRef.value;
    return await getFilterData();
  }
};

const buildFinalParams = (messageData: any[], formData: any, filterParams: any) => {
  const send_message = {
    need_send_num: formData.need_send_num,
    filter_day: formData.filter_day,
    message_type: messageData,
    is_benchmark_shop: is_benchmark_shop.value,
  };

  return {
    send_message,
    search_creator: {
      filter_params: filterParams,
      pagination: {"page": 0, "size": 12},
      algorithm: 1
    },
  };
};
const handleActionParams = async() => {
   try {
    // 1. 获取并验证消息数据
    const messageData = await getMessageData();
    if (!messageData) return;

    // 2. 获取并验证表单配置
    const formData = await getAndValidateFormData();
    if (!formData) return;

    // 3. 获取筛选参数
    const filterParams = await getFilterParams();

    // 4. 构造最终参数
    return buildFinalParams(messageData, formData, filterParams);
  } catch (error) {
    // 错误已在各子函数中处理
    return null;
  }
};
const handleNextStep = useThrottleFn(async() => {

  const params = await handleActionParams();
  if (!params) return;

  const token = decryptAES(accessStore.accessToken);
  const mergedParams = Object.assign({}, params, {
    account_token: token
  });

  const pm = new TargetInbox(mergedParams);
  modalApi.setData({taskType: 'inbox', taskStatus: 'pending'}).open();
  pm.startTask();


}, 1000);
const [InboxGrid, infoGridApi] = useVbenVxeGrid({
  gridOptions: {
    columns: useColumns(onActionClick),
    minHeight: 300,
    keepSource: true,
    pagerConfig: {
      enabled: false,
    },
    cellConfig: {
      height: 80
    },
    rowConfig: {
      keyField: 'id',
    },
  },
});

const [IInboxGrid, iInboxGridApi] = useVbenVxeGrid({
  gridOptions: {
    columns: useColumns1(onActionClickI),
    editRules: {
      shopName: [
        {
          required: true,
          // message: '店铺名称不能为空',
        },
      ],
      productName: [
        {
          validator: async({row}: any) => {
            return new Promise((resolve, reject) => {
              if (isEmpty(row.productName) && isEmpty(row.contentText) && isEmpty(row.contentImage)){
                reject(new Error('请填写商品名称或内容或图片'));
              }
              resolve(true);
            });
          },
          // message: '请填写商品名称或内容或图片',
        }
      ]
    },
    minHeight: 300,
    pagerConfig: {
      enabled: false,
    },
    cellConfig: {
      height: 80
    },
    editConfig: {
      enabled: true,
      trigger: 'click',
      mode: 'cell',
    },
  },
});
const [BaseForm, _baseFormApi] = useVbenForm({
  commonConfig: {
    colon:true,
  },
  layout: 'inline',
  schema: useBaseFormSchema(),
  showDefaultActions: false,
});
const is_benchmark_shop= ref(false);

const [OpForm, opFormApi] = useVbenForm({
  // 所有表单项共用，可单独在表单内覆盖
  commonConfig: {
    // 所有表单项
    componentProps: {
      class: 'w-[200px]',
    },
    colon:true,
  },
  layout: 'horizontal',
  schema: useOpFormSchema(is_benchmark_shop),
  showDefaultActions: false,
  wrapperClass: 'grid-cols-1',
});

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
    <Modal />
    <div class="flex items-center gap-2 text-lg font-bold">
      <h1>批量私信</h1>
      <SvgBatchIcon class="size-5" />
    </div>

    <StatusCard />

    <BaseForm />
    <BaseForm0 />

    <div class="flex flex-col gap-4">
      <CollapsePanel key="1" @change="handlePanelChange">
        <template #header>
          <div class="flex">
            <Space>
              <div class="step-circle">1</div>
              <span>创建私信</span>
            </Space>
            <span class="flex-1 text-center">{{ panelCenterText }}</span>
          </div>
        </template>

        <template v-if="!is_benchmark_shop">
          <div class="w-full flex p-2 min-h-[200px] gap-x-6">
            <div class="w-1/5 flex flex-col">
              <span class="text-base">消息</span>
              <ul class="dot-list">
                <li>发送消息进行自我介绍并分享一些关于你对合作感兴趣的原因</li>
              </ul>

              <div class="bg-[#F7F7F7] p-4 flex flex-col gap-y-2 min-h-[180px]">
                <div class="text-xs text-[#00000099]">
                  请注意以下官方规则限制，调整内容顺序，保证信息触达的有效性和完整性
                </div>
                <div class="text-xs text-[#ff0000CC]">
                  <div> 1、达人未首次回复时，最高仅可发送5条信息内容，按照“消息序号”的排序发送；每条消息即为一次发送</div>
                  <div>2、私信图片需低于2M，图片过大会导致私信失败</div>
                </div>
              </div>
            </div>
            <div class="w-4/5">
                <InboxGrid>
                  <template #toolbar-tools>
                    <Button type="primary" @click="addInfo">新增信息</Button>
                  </template>
                  <template #type="{row}">
                    <Select
                      v-model:value="row.type"
                      :options="inboxTypeOptions"
                      placeholder="请选择信息类型"
                      class="w-full"
                    />
                  </template>
                  <template #content="{row}">
                    <template v-if="row.type === 'text'">
                      <Input v-model:value="row.content" />
                    </template>
                    <template v-else-if="row.type === 'image'">
                      <VxeUpload
                        v-model:model-value="row.content"
                        :auto-hidden-button="true"
                        :url-mode="true"
                        size="mini"
                        :singleMode="true"
                        limit-size="2"
                        :show-preview="false"
                        mode="image"
                        :moreConfig="{ maxCount: 1}"
                         />

                    </template>
                    <template v-else>
                      <Input
                        v-model:value="row.content"
                        :placeholder="isInstitution ? '请输入列表名称' : '请输入商品ID'" />
                    </template>
                  </template>
                  <template #footer>
                    <div class="w-full flex justify-end items-center gap-x-4 text-sm">
                      <span>
                        <Checkbox v-model:checked="isSaveTemplate" />
                        快速存为私信模板
                      </span>
                      <Input class="w-[180px]" v-model:value="templateName" placeholder="请输入模板名称" />
                      <Button type="primary" @click="saveTemplate">保存</Button>
                    </div>
                  </template>
                </InboxGrid>
            </div>

          </div>
        </template>
        <template v-else>
          <div class="w-full flex min-h-[200px]">
            <IInboxGrid class="w-full" >
              <template #toolbar-tools>
                <Button type="primary" @click="addIInfo">新增信息</Button>
              </template>
              <template #contentImage="{row}">
                <Upload
                  name="file"
                  accept="image/*"
                  list-type="picture"
                  :maxCount="1"
                  class="upload-list-inline flex items-center gap-x-4"
                  :before-upload="handleBeforeUpload(row)"
                  @preview="() => {}"
                >
                  <div class="flex gap-x-1">
                    <Button class="flex items-center gap-x-2">
                      <span class="size-4 icon-[mdi--tray-upload]"></span>
                      上传图片
                    </Button>
                  </div>
                </Upload>
              </template>

              <template #footer>
                <div class="w-full flex justify-end items-center gap-x-4 text-sm">
                  <span>
                    <Checkbox v-model:checked="isSaveTemplate" />
                    快速存为私信模板
                  </span>
                  <Input class="w-[180px]" v-model:value="templateName" placeholder="请输入模板名称" />
                  <Button type="primary" @click="saveTemplate">保存</Button>
                </div>
              </template>
            </IInboxGrid>
          </div>
        </template>
      </CollapsePanel>
      <!-- <CollapsePanel key="2">
        <template #header>
          <Space>
            <div class="step-circle">2</div>
            <span>设置发送模式</span>
          </Space>
        </template>
        <Form >
          <template #filter_params>
            <div class="w-full min-h-[302px]">
              <FilterForm />
            </div>
          </template>
        </Form>
      </CollapsePanel> -->
      <ReusePanelTemplate :index="2" :title="'设置发送模式'">
        <OpForm />
      </ReusePanelTemplate>
      <template v-if="!is_benchmark_shop">
        <ReusePanelTemplate :index="3" :title="'选择发送的达人'">
          <FilterJoy ref="filterJoyRef"/>
        </ReusePanelTemplate>
      </template>
    </div>
    <template #footer>
    <div class="ops-panel">
        <Button type="primary" @click="handleNextStep">下一步： &ensp;提交任务</Button>
    </div>
    </template>
  </Page>

</template>
<style lang='less' scoped>
.ops-panel {
  width: 100%;
  display: flex;
  justify-content: end;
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

.upload-list-inline :deep(.ant-upload-list-item) {
  margin-top: 0px;
}
</style>
