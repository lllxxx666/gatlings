<script lang="ts" setup>

import type { OnActionClickParams } from '#/adapter/vxe-table';

import { Page, useVbenModal } from '@vben/common-ui';
import { Plus } from '@vben/icons';

import { Button, message } from 'ant-design-vue';


import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { $t } from '#/locales';

import { useColumns } from './data';
import Form from './modules/form.vue';
import * as api from '#/api/template';

const [FormModal, formModalApi] = useVbenModal({
  connectedComponent: Form,
  destroyOnClose: true,
});

const [Grid, gridApi] = useVbenVxeGrid({
  gridOptions: {
    columns: useColumns(onActionClick),
    height: 'auto',
    proxyConfig: {
      ajax: {
        // @ts-ignore
        query: async ({page}) => {
          const pageP = {
            page: page.currentPage,
            page_size: page.pageSize,
          };
          const res = await api.list({type:2,...pageP});
          const resData = res.list;
          const _items =  loadData(resData);
          return {
            total: _items.length,
            items: _items,
          };
        },
      },
    },
    rowConfig: {
      keyField: 'id',
    },
  },
});

const loadData = (resData: any) => {
  const items = resData.map((item: any) => {
    let newItem = {};
    item.templateName = item.name;
    const content = JSON.parse(item.content);
    const { invitation_group } = content;
    let email = invitation_group.contacts_info[0].value;
    let deadline = invitation_group.end_time;
    let name = invitation_group.name;
    Object.assign(newItem, {templateName: item.name, name, email, deadline});
    return newItem;
  });
  return items
}
function onActionClick(e: OnActionClickParams<any>) {
  switch (e.code) {
    case 'delete': {
      onDelete(e.row);
      break;
    }
    case 'edit': {
      onEdit(e.row);
      break;
    }
  }
}

function onEdit(row: any) {
  formModalApi.setData(row).open();
}

function onDelete(row: any) {
  try {
    api.del(row.id);
    gridApi.query();
    message.success({
      content: $t('ui.actionMessage.deleteSuccess', [row.name]),
      key: 'action_process_msg',
    });

  } catch (error) {
  }
}

function onRefresh() {
  gridApi.query();
}

function onCreate() {
  formModalApi.setData({}).open();
}
</script>
<template>
  <Page auto-content-height>
    <FormModal @success="onRefresh" />
    <Grid :table-title="'邀约模板'" class="h-full">
      <template #toolbar-tools>
        <Button type="primary" @click="onCreate">
          <Plus class="size-5" />
          {{ $t('ui.actionTitle.create', ['模板']) }}
        </Button>
      </template>
    </Grid>
  </Page>
</template>
