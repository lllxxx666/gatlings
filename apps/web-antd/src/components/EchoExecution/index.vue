<script lang='ts' setup>
import { Tooltip } from 'ant-design-vue';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { onBeforeUnmount, onMounted, ref } from 'vue';

const emit = defineEmits(['endUpdateRecord', 'updateRecord', 'onError']);

interface ExecRecord {
  text: string;
  time: string;
}
const props = withDefaults(defineProps<{
  taskType?: string;
}>(), {
  taskType: 'invitation'
});

const records = ref<ExecRecord[]>([]);

const getRecord = () => {
 return records.value;
}
const [Table, tableApi] = useVbenVxeGrid({
  gridOptions: {
    data: records.value,
    columns: [
      {
        type: 'seq',
        width: 60,
        title: '序号',
      },
      {
        field: 'text',
        title: '消息',
        headerAlign: 'center',
        align: 'left',
        slots: { default: 'text' }
      },
      {
        field: 'time',
        title: '时间',
        width: 140,
      },
    ],
    pagerConfig: {
      enabled: false,
    },
    proxyConfig: {
      ajax: {
        query: getRecord
      },
    },
  },
});

const addListener = () => {
  switch (props.taskType) {
    case 'invitation':
      window.addEventListener('update-invitation-record', handleUpdateInvitationRecord as EventListener);
      break;
    case 'inbox':
      window.addEventListener('update-inbox-record', handleUpdateInvitationRecord as EventListener);
      break;
    default:
      break;
  }
}
const removeListener = () => {
  switch (props.taskType) {
    case 'invitation':
      window.removeEventListener('update-invitation-record', handleUpdateInvitationRecord as EventListener);
      break;
    case 'inbox':
      window.removeEventListener('update-inbox-record', handleUpdateInvitationRecord as EventListener);
      break;
    default:
      break;
  }
}
const handleUpdateInvitationRecord = (event: CustomEvent) => {
  const { content, isEnd, status } = event.detail;

  if (status === 'error') {
    emit('onError', event.detail);
    return;
  }
  if (isEnd) {
    // 添加最后一条消息
    records.value.unshift(content);
    // 处理结束事件
    emit('endUpdateRecord', { status: 'success' });
    // 移除事件监听器
    removeListener();
    console.log('邀请记录更新已完成');
  } else {
    // 处理内容更新
    records.value.unshift(content);
    tableApi.reload();
    console.log('收到邀请记录更新:', content);
    // if() 如果走向失败/成功，则返回成功/失败状态
    if(!content.work_status) {
      // 这里代表的是非常正常结束任务执行
      emit('onError', event.detail);
    }
  }
};

defineExpose({
  tableApi
});

// 在组件挂载时添加事件监听器
onMounted(() => {
  addListener();
});

// 在组件卸载前移除事件监听器
onBeforeUnmount(() => {
  records.value = [];
  removeListener();
});
</script>
<template>
  <Table>
    <template #text="{ row }">
      <Tooltip :title="row.text">
        <span>{{ row.text }}</span>
      </Tooltip>
    </template>
  </Table>
</template>
<style lang='less' scoped>

</style>
