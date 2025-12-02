<script lang='ts' setup>
import { useVbenForm } from '#/adapter/form';
import { Page,  } from '@vben/common-ui';
import { useModal } from '#/adapter/modal';
import { Button, Card, message, Spin, Upload } from 'ant-design-vue';
import { aoaToSheetXlsx } from '#/components/Excel';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { ref } from 'vue';
import * as XLSX from 'xlsx';
import { isEmpty } from '@vben/utils';
import ExecuteModal from '#/components/ExecuteModal/index.vue';
import ExecuteProgress from '#/components/ExecuteProgress/index.vue';
import { TargetCollectJoy } from '#/api/PluginMessage/modules/collect-joy';
import { useColumns } from './data';

const hadFile = ref(false);
const uploadedFile = ref<File | null>();

const searchJoyNum = ref(0);
const resetUploadFile = () => {
  hadFile.value = false;
  uploadedFile.value = null;
};
const [Modal, modalApi] = useModal({
  connectedComponent: ExecuteModal,
});
const [Form, _formApi] = useVbenForm({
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
    columns: useColumns(),
    exportConfig: {},
    toolbarConfig: {
      custom: true,
      export: true,
    },
    proxyConfig: {
      ajax: {
        query: ( {page}: any) => {
          let d = TargetCollectJoy.getDataList(page)
          return d
        }
      }
    }
  }
});
const [ExportTable, exportTableApi] = useVbenVxeGrid({
  gridOptions: {
    columns: useColumns(),
    exportConfig: {},
    toolbarConfig: {
      custom: true,
      export: true,
    },
    proxyConfig: {
      ajax: {
        query: ( ) => {
          let d = TargetCollectJoy.getDataList({pageSize: -1, currentPage:1,total: -1})
          return d
        }
      }
    }
  }
});


const readSheet2Array = (sheet: XLSX.WorkSheet) => {
  const jsonD =  XLSX.utils.sheet_to_json(sheet, { header: 1 });
  // 算了，等产品提到再做吧 todo: 处理用户上传的数据不合格问题
  // try {} catch(error) {
  //   throw Error('')
  // }
  //@ts-ignore
  return jsonD.slice(1).map(item => item[0]);
}

const readFileData = async () => {
  const _uploadedFile = uploadedFile.value;
  if(!_uploadedFile) {
    message.error('请上传数据文件');
    return;
  }
  // 读取 Excel 文件
  const data = await _uploadedFile!!.arrayBuffer();
  const workbook = XLSX.read(data);
  // 当前仅获取第一个工作表
  const worksheet = workbook.Sheets[workbook.SheetNames[0]!!] as XLSX.WorkSheet;
  const idList = readSheet2Array(worksheet);
  return idList;
};
const handleStart = async () => {

  // step1: 读取数据
  const creatorsList = await readFileData();
  if(isEmpty(creatorsList)) {
    message.error('请检查数据文件');
    return;
  }

  // step2: 读取配置
  // const params = await formApi.submitForm();
  // debugger;
  // todo: 目前这些配置暂不支持

  // step3: 抓取数据
  let total = creatorsList!!.length;
  searchJoyNum.value = total;
  const pm = new TargetCollectJoy(creatorsList);
  console.log('开始抓取');
  pm.startTask();
  modalApi.setData({taskType: 'collectJoy', taskStatus: 'pending'}).open();

  resetUploadFile();
};
const handleTaskEnd = () => {
  tableApi.reload();
  modalApi.setData({status: 'success'}).setState({ loading: false }).close();
};
const downloadTemplate = () => {
  console.log('下载模板');
  aoaToSheetXlsx({
    data: [],
    header: ['达人昵称', ],
    filename: '模板.xlsx',
  });
};
const handleBeforeUpload = (file: File) => {
  // 只能上传表格文件
  const isExcel = file.type === 'application/vnd.ms-excel' || file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  if (!isExcel) {
    message.error('只能上传表格文件!');
    return false;
  }
  hadFile.value = true;
  uploadedFile.value = file;
  return false;
}
const exportLoading = ref(false);
const exportAll = async() => {
  exportLoading.value = true;
  await exportTableApi.query();
  const data = exportTableApi.grid.getFullData();
  tableApi.grid.exportData({
     type: "csv",
     data: data,
  });
  exportLoading.value = false;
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
    <!-- <Button @click="uploadFile" type="primary">上传数据文件</Button> -->
    <Upload
      name="file" :showUploadList="false"
      :before-upload="handleBeforeUpload">
      <Button type="primary">上传数据文件</Button>
    </Upload>
  </div>
  <Button type="primary" @click="handleStart" :disabled="!hadFile">开始抓取</Button>
  <Table >
    <template #toolbar-actions>
      <span>表格仅展示最新一次抓取到的数据，请及时下载保存</span>
    </template>

    <template #toolbar-tools>
      <Spin :spinning="exportLoading">
        <Button type="primary" @click="exportAll">导出全部</Button>
      </Spin>
    </template>
  </Table>
  <ExportTable v-show="false" />
  <Modal >
    <template #execute-progress>
      <ExecuteProgress
        :total="searchJoyNum"
        @end-update-record="handleTaskEnd"
      />
    </template>
  </Modal>
</Page>
</template>
<style lang='less' scoped>

</style>
