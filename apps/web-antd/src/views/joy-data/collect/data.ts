import type { VxeTableGridOptions } from "#/adapter/vxe-table";
import { isEmpty, isNumber } from "@vben/utils";

export function useColumns(
): VxeTableGridOptions['columns'] {
  return [
    { title: '序号', type: 'seq', width: 50 },
    {
      field: 'nickname',
      title: '昵称',
    },
    // {
    //   field: 'category_list',
    //   title: '产品类目',
    //   formatter: ({ cellValue }) => {
    //     return cellValue.filter(Boolean).join(',');
    //   },
    // },
    {
      title: '产品类目',
      rowGroupNode: true,
      children: [
        {
          field: 'OneCategory',
          title: '一级类目',
          formatter: ({ cellValue }) => {
            if (isEmpty(cellValue)) return '无';
            else {
              return cellValue;
            }
          },
        },
        {
          field: 'TwoCategory',
          title: '二级类目',
          formatter: ({ cellValue }) => {
            if (isEmpty(cellValue)) return '无';
            else {
              return cellValue;
            }
          },
        },
        {
          field: 'ThreeCategory',
          title: '三级类目',
          formatter: ({ cellValue }) => {
            if (isEmpty(cellValue)) return '无';
            else {
              return cellValue;
            }
          },
        },
      ],
    },
    {
      field: 'VideoGpm',
      title: '30天GMV',
      formatter: ({ cellValue }) => {
        if (isEmpty(cellValue)) return '无';
        else {
          return cellValue;
        }
      },
    },
    {
      field: 'VideoPlayCnt',
      title: '30天均播',
      formatter: ({ cellValue }) => {
        if (isEmpty(cellValue)) return '无';
        else {
          return cellValue;
        }
      },
    },
    {
      field: 'FulfillmentRate',
      title: '履约率',
      formatter: ({ cellValue }) => {
        if (isEmpty(cellValue)) return '无';
        else {
          return cellValue;
        }
      },
    },
    {
      field: 'GmvRevenue',
      title: 'GPM(单位$)',
      formatter: ({ cellValue }) => {
        if (isEmpty(cellValue)) return '无';
        else {
          return cellValue;
        }
      },
    },
    {
      field: 'FansNum',
      title: '粉丝量',
          formatter: ({ cellValue }) => {
            if (isEmpty(cellValue)) return '无';
            else {
              return cellValue;
            }
          },
    },
    {
      title: '粉丝占比',
      rowGroupNode: true,
      children: [
        {
          field: 'MaleRatio',
          title: '男粉占比',
          formatter: ({ cellValue }) => {
            if (isEmpty(cellValue)) return '无';
            else {
              return (cellValue * 100).toFixed(2) + '%';
            }
          },
        },
        {
          field: 'FemaleRatio',
          title: '女粉占比',
          formatter: ({ cellValue }) => {
            if (isEmpty(cellValue)) return '无';
            else {
              return (cellValue * 100).toFixed(2) + '%';
            }
          },
        },
      ],
    },
    {
      title: '年龄区间',
      rowGroupNode: true,
      children: [
        {
          field: 'Age18_24',
          title: '18-24岁占比',
          formatter: ({ cellValue }) => {
            if (isEmpty(cellValue)) return '无';
            else {
              return (cellValue * 100).toFixed(2) + '%';
            }
          },
        },
        {
          field: 'Age25_34',
          title: '25-34岁占比',
          formatter: ({ cellValue }) => {
            if (isEmpty(cellValue)) return '无';
            else {
              return (cellValue * 100).toFixed(2) + '%';
            }
          },
        },
        {
          field: 'Age35_44',
          title: '35-44岁占比',
          formatter: ({ cellValue }) => {
            if (isEmpty(cellValue)) return '无';
            else {
              return (cellValue * 100).toFixed(2) + '%';
            }
          },
        },
        {
          field: 'Age45_54',
          title: '45-54岁占比',
          formatter: ({ cellValue }) => {
            if (isEmpty(cellValue)) return '无';
            else {
              return (cellValue * 100).toFixed(2) + '%';
            }
          },
        },
        {
          field: 'Age55Plus',
          title: '55岁以上占比',
          formatter: ({ cellValue }) => {
            if (isEmpty(cellValue)) return '无';
            else {
              return (cellValue * 100).toFixed(2) + '%';
            }
          },
        },
      ],
    },

    {
      field: 'VideoGmvRate',
      title: '视频GMV占比',
      formatter: ({ cellValue }) => {
        if (isEmpty(cellValue)) return '无';
        else {
          return (cellValue * 100).toFixed(2) + '%';
        }
      },
    },
    {
      field: 'LiveGmvRate',
      title: '直播GMV占比',
      formatter: ({ cellValue }) => {
        if (isEmpty(cellValue)) return '无';
        else {
          return (cellValue * 100).toFixed(2) + '%';
        }
      },
    },
  ];
}

