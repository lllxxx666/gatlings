<script lang='ts' setup>
import { Page, useVbenModal  } from '@vben/common-ui';
import { SvgBatchIcon  } from '@vben/icons';
import { Button, Checkbox, message, Input, notification, Select, Space, Upload } from 'ant-design-vue';
import { CollapsePanel } from '#/components/Collapse/index';
import StatusCard from '#/components/StatusCard/index.vue';
import OpForm from '#/components/business/OpForm/index.vue';
import FilterJoy from '#/components/business/FilterJoy/index.vue';
import ExecuteModal from '#/components/ExecuteModal/index.vue';
import { useVbenForm } from '#/adapter/form';
import { ref } from 'vue';
import { useColumns, useBaseFormSchema } from './data';
import { useVbenVxeGrid, type OnActionClickParams } from '#/adapter/vxe-table';
import { isEmpty } from '@vben/utils';
import * as api from '#/api/template';
import TargetInbox from '#/api/PluginMessage/modules/inbox';
import { createReusableTemplate } from '@vueuse/core';
import decryptAES from '#/api/decryptAES';
import { useAccessStore } from '@vben/stores';
// import * as tkApi from '#/api/tk/index';


// const data = await tkApi.getMarketplaceOption();
const [DefinePanelTemplate, ReusePanelTemplate] = createReusableTemplate()
const filterJoyRef = ref<InstanceType<typeof FilterJoy> | null>(null);
const opFormRef = ref<InstanceType<typeof OpForm> | null>(null);

const accessStore = useAccessStore();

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

const inboxTypeOptions = [
  {
    label: '文字',
    value: 'text',
  },
  {
    label: '图片',
    value: 'image',
  },
  {
    label: '商品卡',
    value: 'goods',
  },
];

const isSaveTemplate = ref(false);
const templateName = ref('');

const saveTemplate = async() => {
  if (!isSaveTemplate.value) return;
  if (!templateName.value) {
    notification.warn({
      message: '请先输入模板名称',
    });
    return;
  }

  const data = infoGridApi.grid.getFullData();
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
    message.error('最多添加5条信息');
    return;
  }
  infoGridApi.grid.insertAt({
    id: Math.random(),
    // content: '这是第' + (data.length + 1) + '条信息', // 图片 // 商品卡
    type: 'text',
  },-1);
};

// 处理图片上传并转换为base64
const handleBeforeUpload = (row: any) => (file: File) => {
  // 检查文件类型是否为图片
  const isImage = file.type.startsWith('image/');
  if (!isImage) {
    message.error('只能上传图片文件!');
    return false;
  }

  // 检查文件大小（2MB）
  const isLt2M = file.size / 1024 / 1024 < 2;
  if (!isLt2M) {
    message.error('图片大小不能超过2MB!');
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

const handleActionParams = async() => {
  // @ts-ignore
  const { formApi } = opFormRef.value;

  const templateData = infoGridApi.grid.getFullData();

  if (templateData.length === 0) {
    message.warn('请先创建私信');
    return;
  }
  const formData = await formApi.getValues();
  if (isEmpty(formData.need_send_num)) {
    message.warn('执行条数不能为空');
    return;
  }

  if (formData.hasFilter && isEmpty(formData.filter_day)) {
    message.warn('过滤间隔不能为空');
    return;
  }

  let filterParams;
  if (is_benchmark_shop.value) {
    filterParams ={};
  }
  else {
    // @ts-ignore
    const { filterFormApi } = filterJoyRef.value;
    const filter_params = await filterFormApi.getValues();
    filterParams = handleFilterParams(filter_params);
  }


  const send_message = {
    need_send_num: formData.need_send_num,
    filter_day: formData.filter_day,
    message_type: templateData,
    is_benchmark_shop: is_benchmark_shop.value,
  };

  return {
    send_message,
    search_creator: {filter_params: filterParams, pagination: {"page": 0, "size": 12}, algorithm: 1},
  }
};
const handleNextStep = async() => {

  const params = await handleActionParams();
  if (!params) return;

  const token = decryptAES(accessStore.accessToken);
  const mergedParams = Object.assign({}, params, {
    account_token: token
  });

  // TODD: 脚本接入 等待测试
  const pm = TargetInbox(mergedParams);
  modalApi.setData({taskType: 'inbox', taskStatus: 'pending'}).open();
  pm.startTask();


  // const sendMessage =  messageApi.send('batch_inbox', send_message);
  // sendMessage();
  // const cancel = messageApi.receive((eventType, data) => {
  //   console.log(`eventType: ${eventType}; 接收到消息: ${data}`, );
  //   modalApi.open();
  // });
  // const pm = new PluginMessage('targetInvitation', mergedParams, {once: true, autoCancel: false});
  // pm.send();
  // message.success('正在发送中...');

}
const [InboxGrid, infoGridApi] = useVbenVxeGrid({
  gridOptions: {
    columns: useColumns(onActionClick),
    height: 300,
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
const [BaseForm, _baseFormApi] = useVbenForm({
  commonConfig: {
    colon:true,
  },
  layout: 'inline',
  schema: useBaseFormSchema(),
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
                      <Upload
                        name="file"
                        accept="image/*"
                        list-type="picture"
                        class="upload-list-inline flex items-center gap-x-4"
                        :before-upload="handleBeforeUpload(row)"
                      >
                        <div class="flex gap-x-1">
                          <Button class="flex items-center gap-x-2">
                            <span class="size-4 icon-[mdi--tray-upload]"></span>
                            上传图片
                          </Button>
                        </div>
                      </Upload>
                  </template>
                  <template v-else>
                    <Input v-model:value="row.goodId" placeholder="请输入商品卡" />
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
        <OpForm ref="opFormRef"/>
      </ReusePanelTemplate>
      <template v-if="!is_benchmark_shop">
        <ReusePanelTemplate :index="3" :title="'选择发送的达人'">
          <FilterJoy ref="filterJoyRef"/>
        </ReusePanelTemplate>
      </template>
    </div>
    <template #footer>
    <div class="ops-panel">
        <Button type="primary" @click="handleNextStep">下一步： &ensp;选择发送的达人</Button>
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
