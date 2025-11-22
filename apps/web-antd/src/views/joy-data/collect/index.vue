<script lang='ts' setup>
import { useVbenForm } from '#/adapter/form';
import { Page,  } from '@vben/common-ui';
import { useModal } from '#/adapter/modal';
import { Button, Card, message } from 'ant-design-vue';
import { aoaToSheetXlsx } from '#/components/Excel';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { ref } from 'vue';
import * as  msgApi from '#/api/PluginMessage/message';

const loading = ref(false);

const [Form, formApi] = useVbenForm({
  showDefaultActions: false,
  commonConfig: {
    colon: true,
    labelWidth: 80,
  },
  schema: [
    {
      fieldName: 'model',
      label: '抓取模式',
      component: 'RadioGroup',
      defaultValue: 'standard',
      componentProps: {
        defaultValue: 'standard',
        options: [
          {
            label: '高速模式',
            value: 'super',
          },
          {
            label: '慢速模式',
            value: 'standard',
          },
        ],
      },
    },
    {
      fieldName: 'range',
      label: '数据范围',
      component: 'RadioGroup',
      defaultValue: 'all',
      componentProps: {
        options: [
          {
            label: '全部数据',
            value: 'all',
          },
          {
            label: '仅抓取GMV和均播',
            value: 'range',
          },
        ],
      },
    },
  ],
});
const [Table, tableApi] = useVbenVxeGrid({
  gridOptions: {
    height: 400,
    // buttons: [
    //   {
    //     label: '开始抓取',
    //     onClick: handleStart,
    //   },
    //   {
    //     label: '下载模板',
    //     onClick: downloadTemplate,
    //   },
    //   {
    //     label: '上传数据文件',
    //     onClick: uploadFile,
    //   },
    // ],

  columns: [
    {
      field: 'tiktok_id',
      title: 'TikTok ID',
    },
    {
      field: 'category_list',
      title: '产品类目',
    },
    {
      field: 'gvm',
      title: '30天GMV',
    },
    {
      field: 'avg_play_30d',
      title: '30天均播',
    },
    {
      field: 'engagement_rate',
      title: '履约率',
    },
    {
      field: 'gpm',
      title: 'GPM(单位$)',
    },
    {
      field: 'followers',
      title: '粉丝量',
    },
    {
      field: 'gender_filter_1',
      title: '男粉占比',
    },
    {
      field: 'gender_filter_2',
      title: '女粉占比',
    },
    {
      field: 'follower_age_groups',
      title: '18-24岁占比',
    },
    {
      field: 'follower_age_groups_1',
      title: '25-34岁占比',
    },
    {
      field: 'follower_age_groups_2',
      title: '35-44岁占比',
    },
    {
      field: 'follower_age_groups_3',
      title: '45-54岁占比',
    },
    {
      field: 'follower_age_groups_4',
      title: '55岁以上占比',
    },
    {
      field: 'videos_GMV_ratio',
      title: '视频GMV占比',
    },
    {
      field: 'live_GMV_ratio',
      title: '直播GMV占比',
    },
  ],
  toolbarConfig: {
    custom: true,
    export: true,
  },
  }
});
const [Modal, modalApi] = useModal({
  title: '抓取中...',
  confirmText: '完成',
  centered: true,
  class: 'w-2/5',
  onConfirm() {
    if(loading.value === false) {
      modalApi.close();
    }else {
      message.info('抓取还未完成，请稍后再试');
    }
  },
});
const handleStart = async () => {
  console.log('开始抓取');
  const params = await formApi.submitForm();
  // todo: 等待脚本对接
    const searchData = {
        "page_size": 20,
        "cur_page": 1,
        "source": 2,
        "search_params": [
            {
                "key": 1,
                "search_type": 1,
                "value": ""
            }
        ]
    }

  // msgApi.getExtensionsId();
  msgApi.send('getProductList',searchData)();

  // const cancel = msgApi.receive((data) => {
  //   console.log('收到消息', data);
  //   if(data.type === 'getTiktokTabsResponse') {
  //     console.log('收到tiktok tabs数据', data.data);
  //   }
  // });
  // cancel();
  modalApi.open();
};
const downloadTemplate = () => {
  console.log('下载模板');
  aoaToSheetXlsx({
    data: [],
    header: ['tiktok ID,', ],
    filename: '模板.xlsx',
  });
};
const uploadFile = () => {
  console.log('上传数据文件');
};
</script>
<template>
<Page
  :autoContentHeight="true"
  contentClass="py-4 px-10 flex flex-col justify-start gap-4"
>
  <div class="flex items-center gap-2 text-lg font-bold">
      <h1>达人数据采集</h1>
      <!-- <SvgBatchIcon class="size-5" /> -->
  </div>
  <div class="grid grid-cols-2 items-center gap-8">
    <Card title="配置选项" >
      <Form />
    </Card>
    <section class="flex flex-col gap-4">
      <p>说明：该功能用于采集指定平台达人数据，支持批量采集。采集的数据包括但不限于：基本信息、粉丝数、视频数据等。</p>
      <!-- <p>使用步骤：</p>
      <ol class="list-decimal list-inside flex flex-col gap-2">
        <li>选择抓取模式：高速模式适合大批量数据采集，标准模式适合小批量精确采集。</li>
        <li>选择数据范围：全部数据适合需要全面分析的场景，仅抓取GMV和均播适合快速获取核心指标。</li>
        <li>点击“开始抓取”按钮，系统将根据选择的配置开始采集数据。</li>
        <li>采集完成后，可在“数据管理”模块查看和导出采集结果。</li>
      </ol> -->
      <p>注意事项：</p>
      <ul class="list-disc list-inside flex flex-col gap-2">
        <li>采集过程中请确保网络连接稳定，以免影响数据完整性。</li>
        <li>根据平台政策，合理使用采集功能，避免频繁请求导致账号封禁。</li>
        <li>如遇问题，请联系技术支持团队获取帮助。</li>
      </ul>
    </section>
  </div>
  <div class="flex items-center gap-2">
    <Button @click="downloadTemplate">下载模板</Button>
    <Button @click="uploadFile" type="primary">上传数据文件</Button>
  </div>
  <Button type="primary" @click="handleStart">开始抓取</Button>
  <Table >
    <template #toolbar-actions>
      <span>表格仅展示最新一次抓取到的数据，请及时下载保存</span>
    </template>
  </Table>
  <Modal />
</Page>
</template>
<style lang='less' scoped>

</style>
