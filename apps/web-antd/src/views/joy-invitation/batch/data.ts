import type { VbenFormSchema } from '#/adapter/form';
import type { OnActionClickFn, VxeTableGridOptions } from '#/adapter/vxe-table';

// import { $t } from '#/locales'; // 未来进行国际化
import * as api from '#/api/template';

export function useBaseFormSchema(
  onTemplateChange: (value: number) => PromiseLike<void>,
): VbenFormSchema[] {
  return [
    {
      component: 'RadioGroup',
      componentProps: {
        options: [
          {
            label: '自定义邀约',
            value: false,
          },
          {
            label: '邀约模板',
            value: true,
          },
        ],
      },
      defaultValue: false,
      fieldName: 'invitationMethod',
      label: '邀约方式',
      labelWidth: 80,
      labelClass: 'justify-start',
      wrapperClass: 'col-span-2',
    },
    {
      component: 'ApiSelect',
      fieldName: 'template',
      label: '选择模板',
      hideLabel: true,
      componentProps: {
        api: api.selectorList,
        params: { type: 2 },
        placeholder: '请选择模板',
        class: 'w-[200px]',
        onChange(value: number) {
          onTemplateChange(value);
        },
      },
      dependencies: {
        if(values) {
          return !!values.invitationMethod;
        },
        triggerFields: ['invitationMethod'],
      },
    },
  ];
}

export function useColumns<T>(
  onActionClick: OnActionClickFn<T>,
  onStatusChange?: (newStatus: any, row: T) => PromiseLike<boolean | undefined>,
): VxeTableGridOptions['columns'] {
  return [
    { title: '序号', type: 'seq', width: 50 },
    {
      field: 'product_id', //商品名称为title
      title: '商品',
      slots: {
        header: 'header_id',
        default: 'product_info',
      },
    },
    {
      title: '价格',
      field: 'price',
      slots: {
        default: 'price_info',
      },
    },
    {
      title: '价格',
      field: 'sale_price',
      visible: false,
    },
    {
      field: 'target_commission', // 也可能是open_commission
      title: '佣金',
      slots: {
        header: 'header_commission',
        default: 'target_commission',
      },
    },
    {
      field: 'agencyCommissionStatus',
      title: '广告佣金（开启/关闭）',
      cellRender: {
        attrs: { beforeChange: onStatusChange },
        name: onStatusChange ? 'CellSwitch' : 'CellTag',
      },
    },
    {
      field: 'target_ads_commission',
      title: '广告佣金',
      slots: {
        header: 'header_agency_commission',
        default: 'target_ads_commission',
      },
    },
    {
      align: 'center',
      cellRender: {
        attrs: {
          onClick: onActionClick,
        },
        options: ['delete'],
        name: 'CellOperation',
      },
      field: 'operation',
      fixed: 'right',
      title: '操作',
      width: 160,
      slots: { header: 'header_operation' },
    },
  ];
}

// 模拟数据--来自tk
export const fakeProductData = [
  {
    product_id: '1731839922688004652',
    image_url:
      'https://p16-oec-general-useast5.ttcdn-us.com/tos-useast5-i-omjb5zjo8w-tx/a5a8d1f416be491abe632005f35b32ae~tplv-fhlh96nyum-resize-jpeg:800:800.jpeg?dr=12186&from=3478900499&idc=useast5&ps=933b5bde&shcp=9b759fb9&shp=cf5bcf13&t=555f072d',
    title:
      'Premium Car Weather Stripping - Seal Out Noise, Dust, and Moisture! carsealing  strips Truck Interior Accessories Vehicle',
    price: {
      min_price_format: '$16.90',
      min_price: '16.9',
      max_price_format: '',
      max_price: '16.9',
    },
    sale_price: {
      min_price_format: '$11.83',
      min_price: '11.83',
      max_price_format: '',
      max_price: '11.83',
    },
    sales: '0',
    status: 1,
    country: 'US',
    stock: '100',
    category_info: [
      {
        level: 1,
        category_starling_key: 'magellan_605196',
        category_id: '605196',
      },
      {
        level: 2,
        category_starling_key: 'magellan_930056',
        category_id: '930056',
      },
      {
        level: 3,
        category_starling_key: 'magellan_841232',
        category_id: '841232',
      },
    ],
    stock_info: {
      spu_stock: '100',
      sku_count: '1',
      out_of_stock_count: '0',
      low_stock_count: '0',
      sku_stock_detail: [
        {
          sku_id: '1731839922688070188',
          sku_stock: '100',
        },
      ],
    },
    create_time: '1759031112849',
  },
  {
    product_id: '1731605282572505644',
    image_url:
      'https://p16-oec-general-useast5.ttcdn-us.com/tos-useast5-i-omjb5zjo8w-tx/1c813dab30c04975808a463c990ca258~tplv-fhlh96nyum-resize-jpeg:800:800.jpeg?dr=12186&from=3478900499&idc=useast5&ps=933b5bde&shcp=9b759fb9&shp=cf5bcf13&t=555f072d',
    title:
      'Premium 8-Hole Car Door Seal Strip – 23Ft Self-Adhesive Weather Stripping for Ultimate Soundproofing, Dustproof & Waterproof Protection – Fits Cars, SUVs, Trucks, RVs Vehicle',
    price: {
      min_price_format: '$19.83',
      min_price: '19.83',
      max_price_format: '$74.83',
      max_price: '74.83',
    },
    sale_price: {
      min_price_format: '$11.90',
      min_price: '11.9',
      max_price_format: '$44.90',
      max_price: '44.9',
    },
    sales: '4',
    status: 1,
    country: 'US',
    stock: '997',
    category_info: [
      {
        level: 1,
        category_starling_key: 'magellan_605196',
        category_id: '605196',
      },
      {
        level: 2,
        category_starling_key: 'magellan_930184',
        category_id: '930184',
      },
      {
        level: 3,
        category_starling_key: 'magellan_932872',
        category_id: '932872',
      },
    ],
    stock_info: {
      spu_stock: '997',
      sku_count: '4',
      out_of_stock_count: '0',
      low_stock_count: '0',
      sku_stock_detail: [
        {
          sku_id: '1731605282572702252',
          sku_stock: '200',
        },
        {
          sku_id: '1731605282572767788',
          sku_stock: '97',
        },
        {
          sku_id: '1731605282572571180',
          sku_stock: '400',
        },
        {
          sku_id: '1731605282572636716',
          sku_stock: '300',
        },
      ],
    },
    create_time: '1754990404949',
  },
  {
    product_id: '1731397224112296492',
    image_url:
      'https://p16-oec-general-useast5.ttcdn-us.com/tos-useast5-i-omjb5zjo8w-tx/774a98c513354022ae514e17c0ecb126~tplv-fhlh96nyum-resize-jpeg:800:800.jpeg?dr=12186&from=3478900499&idc=useast5&ps=933b5bde&shcp=9b759fb9&shp=cf5bcf13&t=555f072d',
    title:
      'Ultimate Car Scratch Remover Kit – Multi-Purpose Grease for Plastic & Metal Surface Lubrication, Fast-Coating Scratch Repair Formula, Axle Clean & Protective Maintenance for Automotive Care',
    price: {
      min_price_format: '$26.50',
      min_price: '26.5',
      max_price_format: '',
      max_price: '26.5',
    },
    sale_price: {
      min_price_format: '$15.90',
      min_price: '15.9',
      max_price_format: '',
      max_price: '15.9',
    },
    sales: '2',
    status: 1,
    country: 'US',
    stock: '998',
    category_info: [
      {
        level: 1,
        category_starling_key: 'magellan_605196',
        category_id: '605196',
      },
      {
        level: 2,
        category_starling_key: 'magellan_940808',
        category_id: '940808',
      },
      {
        level: 3,
        category_starling_key: 'magellan_945544',
        category_id: '945544',
      },
    ],
    stock_info: {
      spu_stock: '998',
      sku_count: '1',
      out_of_stock_count: '0',
      low_stock_count: '0',
      sku_stock_detail: [
        {
          sku_id: '1731397224112362028',
          sku_stock: '998',
        },
      ],
    },
    create_time: '1751533170372',
  },
  {
    product_id: '1731386333591933484',
    image_url:
      'https://p16-oec-general-useast5.ttcdn-us.com/tos-useast5-i-omjb5zjo8w-tx/4762bc9c860246f08c8a038a6ffe7335~tplv-fhlh96nyum-resize-jpeg:800:800.jpeg?dr=12186&from=3478900499&idc=useast5&ps=933b5bde&shcp=9b759fb9&shp=cf5bcf13&t=555f072d',
    title:
      'Summer Car Windshield Washer Fluid Concentrated Clean Tablets New Formula Solid Effervescent Tablet Remove Glass Stains Clear Vision 15 Tablets per Tube',
    price: {
      min_price_format: '$13.17',
      min_price: '13.17',
      max_price_format: '',
      max_price: '13.17',
    },
    sale_price: {
      min_price_format: '$7.91',
      min_price: '7.91',
      max_price_format: '',
      max_price: '7.91',
    },
    sales: '8',
    status: 1,
    country: 'US',
    stock: '131',
    category_info: [
      {
        level: 1,
        category_starling_key: 'magellan_605196',
        category_id: '605196',
      },
      {
        level: 2,
        category_starling_key: 'magellan_940808',
        category_id: '940808',
      },
      {
        level: 3,
        category_starling_key: 'magellan_945288',
        category_id: '945288',
      },
    ],
    stock_info: {
      spu_stock: '131',
      sku_count: '1',
      out_of_stock_count: '0',
      low_stock_count: '0',
      sku_stock_detail: [
        {
          sku_id: '1731386333591999020',
          sku_stock: '131',
        },
      ],
    },
    create_time: '1751361378220',
  },
  {
    product_id: '1731155381499367980',
    image_url:
      'https://p16-oec-general-useast5.ttcdn-us.com/tos-useast5-i-omjb5zjo8w-tx/69ddfbad1e7948a88b3312cc93759743~tplv-fhlh96nyum-resize-jpeg:800:800.jpeg?dr=12186&from=3478900499&idc=useast5&ps=933b5bde&shcp=9b759fb9&shp=cf5bcf13&t=555f072d',
    title:
      'Car windshield washer fluid Concentrated Clean Tablets,New Formula windshield wiper fluid Solid Effervescent Tablet.Remove glass stains,Clear visio Degreaser Cleaner',
    price: {
      min_price_format: '$13.17',
      min_price: '13.17',
      max_price_format: '',
      max_price: '13.17',
    },
    sale_price: {
      min_price_format: '$7.91',
      min_price: '7.91',
      max_price_format: '',
      max_price: '7.91',
    },
    sales: '10',
    status: 1,
    country: 'US',
    stock: '131',
    category_info: [
      {
        level: 1,
        category_starling_key: 'magellan_605196',
        category_id: '605196',
      },
      {
        level: 2,
        category_starling_key: 'magellan_940808',
        category_id: '940808',
      },
      {
        level: 3,
        category_starling_key: 'magellan_945288',
        category_id: '945288',
      },
    ],
    stock_info: {
      spu_stock: '131',
      sku_count: '1',
      out_of_stock_count: '0',
      low_stock_count: '0',
      sku_stock_detail: [
        {
          sku_id: '1731367549171896876',
          sku_stock: '131',
        },
      ],
    },
    create_time: '1747039618157',
  },
  {
    product_id: '1731086048615764524',
    image_url:
      'https://p19-oec-general-useast5.ttcdn-us.com/tos-useast5-i-omjb5zjo8w-tx/7009ab13035a470bb2f8786f3e65d735~tplv-fhlh96nyum-resize-jpeg:800:800.jpeg?dr=12186&from=3478900499&idc=useast5&ps=933b5bde&shcp=9b759fb9&shp=cf5bcf13&t=555f072d',
    title:
      'Nano Ceramic Coating Spray for Cars – Quick Waterless Wash & Wax, Hydrophobic Plastic/Polish Protective Agent, Polymer Sealant with Fast Hydrophobic Shine',
    price: {
      min_price_format: '$36.50',
      min_price: '36.5',
      max_price_format: '$89.83',
      max_price: '89.83',
    },
    sale_price: {
      min_price_format: '$21.90',
      min_price: '21.9',
      max_price_format: '$53.90',
      max_price: '53.9',
    },
    sales: '9',
    status: 1,
    country: 'US',
    stock: '2391',
    category_info: [
      {
        level: 1,
        category_starling_key: 'magellan_605196',
        category_id: '605196',
      },
      {
        level: 2,
        category_starling_key: 'magellan_940808',
        category_id: '940808',
      },
      {
        level: 3,
        category_starling_key: 'magellan_945544',
        category_id: '945544',
      },
    ],
    stock_info: {
      spu_stock: '2391',
      sku_count: '3',
      out_of_stock_count: '0',
      low_stock_count: '0',
      sku_stock_detail: [
        {
          sku_id: '1731086048615895596',
          sku_stock: '800',
        },
        {
          sku_id: '1731086048615961132',
          sku_stock: '599',
        },
        {
          sku_id: '1731086048615830060',
          sku_stock: '992',
        },
      ],
    },
    create_time: '1745565588685',
  },
  {
    product_id: '1730767778557628972',
    image_url:
      'https://p16-oec-general-useast5.ttcdn-us.com/tos-useast5-i-omjb5zjo8w-tx/69555d2488544559a24db69266fe42f0~tplv-fhlh96nyum-resize-jpeg:800:800.jpeg?dr=12186&from=3478900499&idc=useast5&ps=933b5bde&shcp=9b759fb9&shp=cf5bcf13&t=555f072d',
    title:
      'Halloween Special Dark Knight Bat Wing Car Phone Holder | Batman Style Air Vent Mount | Universal Gravity Car Mount for iPhone, Samsung, Android | Cool Gift for Drivers & Superhero Fans',
    price: {
      min_price_format: '$28.17',
      min_price: '28.17',
      max_price_format: '',
      max_price: '28.17',
    },
    sale_price: {
      min_price_format: '$16.91',
      min_price: '16.91',
      max_price_format: '',
      max_price: '16.91',
    },
    sales: '6',
    status: 1,
    country: 'US',
    stock: '94',
    category_info: [
      {
        level: 1,
        category_starling_key: 'magellan_605196',
        category_id: '605196',
      },
      {
        level: 2,
        category_starling_key: 'magellan_930184',
        category_id: '930184',
      },
      {
        level: 3,
        category_starling_key: 'magellan_605215',
        category_id: '605215',
      },
    ],
    stock_info: {
      spu_stock: '94',
      sku_count: '1',
      out_of_stock_count: '0',
      low_stock_count: '0',
      sku_stock_detail: [
        {
          sku_id: '1730767778557694508',
          sku_stock: '94',
        },
      ],
    },
    create_time: '1740645554155',
  },
  {
    product_id: '1730767771248202284',
    image_url:
      'https://p16-oec-general-useast5.ttcdn-us.com/tos-useast5-i-omjb5zjo8w-tx/2c35a34b5ad345d184324c58b948a404~tplv-fhlh96nyum-resize-jpeg:800:800.jpeg?dr=12186&from=3478900499&idc=useast5&ps=933b5bde&shcp=9b759fb9&shp=cf5bcf13&t=555f072d',
    title:
      'Bat Wing Car Phone Holder: Cool Mechanical Wings, Universal Air Vent Mount! Smartphone Cellphone Stand Multicolor phone holder for car',
    price: {
      min_price_format: '$28.17',
      min_price: '28.17',
      max_price_format: '',
      max_price: '28.17',
    },
    sale_price: {
      min_price_format: '$16.91',
      min_price: '16.91',
      max_price_format: '',
      max_price: '16.91',
    },
    sales: '0',
    status: 1,
    country: 'US',
    stock: '100',
    category_info: [
      {
        level: 1,
        category_starling_key: 'magellan_605196',
        category_id: '605196',
      },
      {
        level: 2,
        category_starling_key: 'magellan_930184',
        category_id: '930184',
      },
      {
        level: 3,
        category_starling_key: 'magellan_605215',
        category_id: '605215',
      },
    ],
    stock_info: {
      spu_stock: '100',
      sku_count: '1',
      out_of_stock_count: '0',
      low_stock_count: '0',
      sku_stock_detail: [
        {
          sku_id: '1730767754883338796',
          sku_stock: '100',
        },
      ],
    },
    create_time: '1740645431986',
  },
  {
    product_id: '1730767520080826924',
    image_url:
      'https://p16-oec-general-useast5.ttcdn-us.com/tos-useast5-i-omjb5zjo8w-tx/3f7cd4e64b63437ba2f1d281b8c039a4~tplv-fhlh96nyum-resize-jpeg:800:800.jpeg?dr=12186&from=3478900499&idc=useast5&ps=933b5bde&shcp=9b759fb9&shp=cf5bcf13&t=555f072d',
    title:
      'Fyrasol Nano 3-in-1 Ceramic Spray – Fast Waterless Wash, Hydrophobic Protection & High-Gloss Car Detailing Plastic Coating Agent Quick Drying Paint Automotive',
    price: {
      min_price_format: '$36.50',
      min_price: '36.5',
      max_price_format: '$89.83',
      max_price: '89.83',
    },
    sale_price: {
      min_price_format: '$21.99',
      min_price: '21.99',
      max_price_format: '$53.99',
      max_price: '53.99',
    },
    sales: '951',
    status: 1,
    country: 'US',
    stock: '5090',
    category_info: [
      {
        level: 1,
        category_starling_key: 'magellan_605196',
        category_id: '605196',
      },
      {
        level: 2,
        category_starling_key: 'magellan_940808',
        category_id: '940808',
      },
      {
        level: 3,
        category_starling_key: 'magellan_945544',
        category_id: '945544',
      },
    ],
    stock_info: {
      spu_stock: '5090',
      sku_count: '3',
      out_of_stock_count: '0',
      low_stock_count: '0',
      sku_stock_detail: [
        {
          sku_id: '1730767520080892460',
          sku_stock: '2790',
        },
        {
          sku_id: '1730994970545852972',
          sku_stock: '1361',
        },
        {
          sku_id: '1730994970545918508',
          sku_stock: '939',
        },
      ],
    },
    create_time: '1740644243224',
  },
  {
    product_id: '1730745695388275244',
    image_url:
      'https://p16-oec-general-useast5.ttcdn-us.com/tos-useast5-i-omjb5zjo8w-tx/605b7de0d046407c9dc334575bc0eae8~tplv-fhlh96nyum-resize-jpeg:800:800.jpeg?dr=12186&from=3478900499&idc=useast5&ps=933b5bde&shcp=9b759fb9&shp=cf5bcf13&t=555f072d',
    title:
      'Fyrasol Ceramic Coating Top Coat – 3-in-1 Waterless Wash, Hydrophobic Wax & Polymer Sealant for Cars, Boats, Motorcycles & Trucks | High Gloss Paint Protection & Easy Detailing Spray',
    price: {
      min_price_format: '$37.90',
      min_price: '37.9',
      max_price_format: '$89.99',
      max_price: '89.99',
    },
    sale_price: {
      min_price_format: '$21.99',
      min_price: '21.99',
      max_price_format: '$53.99',
      max_price: '53.99',
    },
    sales: '28',
    status: 1,
    country: 'US',
    stock: '2673',
    category_info: [
      {
        level: 1,
        category_starling_key: 'magellan_605196',
        category_id: '605196',
      },
      {
        level: 2,
        category_starling_key: 'magellan_940808',
        category_id: '940808',
      },
      {
        level: 3,
        category_starling_key: 'magellan_945288',
        category_id: '945288',
      },
    ],
    stock_info: {
      spu_stock: '2673',
      sku_count: '3',
      out_of_stock_count: '0',
      low_stock_count: '0',
      sku_stock_detail: [
        {
          sku_id: '1730745695388471852',
          sku_stock: '498',
        },
        {
          sku_id: '1730745695388340780',
          sku_stock: '1283',
        },
        {
          sku_id: '1730745695388406316',
          sku_stock: '892',
        },
      ],
    },
    create_time: '1740390584571',
  },
  {
    product_id: '1730708662772797996',
    image_url:
      'https://p16-oec-general-useast5.ttcdn-us.com/tos-useast5-i-omjb5zjo8w-tx/4af417f6fbf2435f87c2edd9bce1ed4c~tplv-fhlh96nyum-resize-jpeg:800:800.jpeg?dr=12186&from=3478900499&idc=useast5&ps=933b5bde&shcp=9b759fb9&shp=cf5bcf13&t=555f072d',
    title:
      'Bat Wings Car Phone Holder, Bat Phone Holder for Car, Car Vent Dark Bat Phone Holder Mount, Cool Bat Mechanical Bat Wings Car Accessories, Universal Air Vent Mobile Phone Holder Smartphone Cellphone Stand Multicolor',
    price: {
      min_price_format: '$28.17',
      min_price: '28.17',
      max_price_format: '',
      max_price: '28.17',
    },
    sale_price: {
      min_price_format: '$16.91',
      min_price: '16.91',
      max_price_format: '',
      max_price: '16.91',
    },
    sales: '0',
    status: 1,
    country: 'US',
    stock: '200',
    category_info: [
      {
        level: 1,
        category_starling_key: 'magellan_605196',
        category_id: '605196',
      },
      {
        level: 2,
        category_starling_key: 'magellan_930184',
        category_id: '930184',
      },
      {
        level: 3,
        category_starling_key: 'magellan_605215',
        category_id: '605215',
      },
    ],
    stock_info: {
      spu_stock: '200',
      sku_count: '1',
      out_of_stock_count: '0',
      low_stock_count: '0',
      sku_stock_detail: [
        {
          sku_id: '1730708662772863532',
          sku_stock: '200',
        },
      ],
    },
    create_time: '1739954542191',
  },
  {
    product_id: '1730495378158228012',
    image_url:
      'https://p19-oec-general-useast5.ttcdn-us.com/tos-useast5-i-omjb5zjo8w-tx/fd838c28f974497b84fef242a620f4e0~tplv-fhlh96nyum-resize-jpeg:800:800.jpeg?dr=12186&from=3478900499&idc=useast5&ps=933b5bde&shcp=9b759fb9&shp=cf5bcf13&t=555f072d',
    title:
      'Fyrasol Ceramic Coating Spray 16oz 3-in-1 Nano Car & Boat Detailing Kit – Hydrophobic UV Paint Protection, Waterless Wash, High Gloss Finish for Cars, Motorcycles & Boats Automotive',
    price: {
      min_price_format: '$36.99',
      min_price: '36.99',
      max_price_format: '$89.83',
      max_price: '89.83',
    },
    sale_price: {
      min_price_format: '$12.91',
      min_price: '12.91',
      max_price_format: '$45.99',
      max_price: '45.99',
    },
    sales: '5169',
    status: 1,
    country: 'US',
    stock: '4896',
    category_info: [
      {
        level: 1,
        category_starling_key: 'magellan_605196',
        category_id: '605196',
      },
      {
        level: 2,
        category_starling_key: 'magellan_940808',
        category_id: '940808',
      },
      {
        level: 3,
        category_starling_key: 'magellan_945544',
        category_id: '945544',
      },
    ],
    stock_info: {
      spu_stock: '4896',
      sku_count: '3',
      out_of_stock_count: '0',
      low_stock_count: '0',
      sku_stock_detail: [
        {
          sku_id: '1730994801748578860',
          sku_stock: '1229',
        },
        {
          sku_id: '1730495378158293548',
          sku_stock: '2031',
        },
        {
          sku_id: '1730994801748513324',
          sku_stock: '1636',
        },
      ],
    },
    create_time: '1736825372322',
  },
  {
    product_id: '1729984806101291564',
    image_url:
      'https://p19-oec-general-useast5.ttcdn-us.com/tos-useast5-i-omjb5zjo8w-tx/3de5e44ac1c44446934ecd659a83dadb~tplv-fhlh96nyum-resize-jpeg:800:800.jpeg?dr=12186&from=3478900499&idc=useast5&ps=933b5bde&shcp=9b759fb9&shp=cf5bcf13&t=555f072d',
    title:
      'Car Anti-Theft Warning LED Light Wireless Blinking Alarm Sensor Security Flashing Light Easy Installation',
    price: {
      min_price_format: '$26.50',
      min_price: '26.5',
      max_price_format: '',
      max_price: '26.5',
    },
    sale_price: {
      min_price_format: '$15.90',
      min_price: '15.9',
      max_price_format: '',
      max_price: '15.9',
    },
    sales: '18',
    status: 1,
    country: 'US',
    stock: '81',
    category_info: [
      {
        level: 1,
        category_starling_key: 'magellan_605196',
        category_id: '605196',
      },
      {
        level: 2,
        category_starling_key: 'magellan_929928',
        category_id: '929928',
      },
      {
        level: 3,
        category_starling_key: 'magellan_930568',
        category_id: '930568',
      },
    ],
    stock_info: {
      spu_stock: '81',
      sku_count: '1',
      out_of_stock_count: '0',
      low_stock_count: '0',
      sku_stock_detail: [
        {
          sku_id: '1729984806101357100',
          sku_stock: '81',
        },
      ],
    },
    create_time: '1731915918781',
  },
  {
    product_id: '1729702298490802732',
    image_url:
      'https://p19-oec-general-useast5.ttcdn-us.com/tos-useast5-i-omjb5zjo8w-tx/023214c3294946f2b8fecaf4d6376f04~tplv-fhlh96nyum-resize-jpeg:800:800.jpeg?dr=12186&from=3478900499&idc=useast5&ps=933b5bde&shcp=9b759fb9&shp=cf5bcf13&t=555f072d',
    title:
      'Feng Shui Laughing Buddha Statue - Attract Wealth & Happiness - Wealthy Toad on Money Frog Design - Perfect Car & Home Decor  - Eye-Catching Prosperity Charm ford explorer  st Car Air Ornaments',
    price: {
      min_price_format: '$33.17',
      min_price: '33.17',
      max_price_format: '',
      max_price: '33.17',
    },
    sale_price: {
      min_price_format: '$23.22',
      min_price: '23.22',
      max_price_format: '',
      max_price: '23.22',
    },
    sales: '0',
    status: 1,
    country: 'US',
    stock: '93',
    category_info: [
      {
        level: 1,
        category_starling_key: 'magellan_605196',
        category_id: '605196',
      },
      {
        level: 2,
        category_starling_key: 'magellan_930184',
        category_id: '930184',
      },
      {
        level: 3,
        category_starling_key: 'magellan_605201',
        category_id: '605201',
      },
    ],
    stock_info: {
      spu_stock: '93',
      sku_count: '1',
      out_of_stock_count: '0',
      low_stock_count: '0',
      sku_stock_detail: [
        {
          sku_id: '1729702298490868268',
          sku_stock: '93',
        },
      ],
    },
    create_time: '1728634215648',
  },
  {
    product_id: '1729698063577485868',
    image_url:
      'https://p19-oec-general-useast5.ttcdn-us.com/tos-useast5-i-omjb5zjo8w-tx/6b247d08f83340ecb731b2bfcbb5188c~tplv-fhlh96nyum-resize-jpeg:800:800.jpeg?dr=12186&from=3478900499&idc=useast5&ps=933b5bde&shcp=9b759fb9&shp=cf5bcf13&t=555f072d',
    title:
      'Car Glass Cleaner & Headlight Restoration Kit – 120ml Oil Film Remover, Reusable Foam Spray, Cleaning Brush Degreaser',
    price: {
      min_price_format: '$26.50',
      min_price: '26.5',
      max_price_format: '$61.50',
      max_price: '61.5',
    },
    sale_price: {
      min_price_format: '$15.90',
      min_price: '15.9',
      max_price_format: '$36.90',
      max_price: '36.9',
    },
    sales: '3',
    status: 1,
    country: 'US',
    stock: '600',
    category_info: [
      {
        level: 1,
        category_starling_key: 'magellan_605196',
        category_id: '605196',
      },
      {
        level: 2,
        category_starling_key: 'magellan_940808',
        category_id: '940808',
      },
      {
        level: 3,
        category_starling_key: 'magellan_945544',
        category_id: '945544',
      },
    ],
    stock_info: {
      spu_stock: '600',
      sku_count: '3',
      out_of_stock_count: '0',
      low_stock_count: '0',
      sku_stock_detail: [
        {
          sku_id: '1729916169375158828',
          sku_stock: '200',
        },
        {
          sku_id: '1729916169375027756',
          sku_stock: '200',
        },
        {
          sku_id: '1729916169375093292',
          sku_stock: '200',
        },
      ],
    },
    create_time: '1728531056584',
  },
  {
    product_id: '1730545887800431148',
    image_url:
      'https://p16-oec-general.ttcdn-us.com/tos-maliva-i-o3syd03w52-us/971d1f43da7946e384b02a58a3f4c819~tplv-fhlh96nyum-resize-jpeg:800:800.jpeg?dr=12186&from=3478900499&idc=useast5&ps=933b5bde&shcp=9b759fb9&shp=cf5bcf13&t=555f072d',
    title:
      'A Pair Car Seat Gaps Storage Box, Leak-proof Slot Filler Strip, Drop-proof, Mobile Phone/Key Storage Rack, Car Interior Accessories',
    price: {
      min_price_format: '$9.99',
      min_price: '9.99',
      max_price_format: '',
      max_price: '9.99',
    },
    sales: '0',
    status: 6,
    country: 'US',
    stock: '0',
    category_info: [
      {
        level: 1,
        category_starling_key: 'magellan_605196',
        category_id: '605196',
      },
      {
        level: 2,
        category_starling_key: 'magellan_930184',
        category_id: '930184',
      },
      {
        level: 3,
        category_starling_key: 'magellan_605213',
        category_id: '605213',
      },
    ],
    stock_info: {
      spu_stock: '0',
      sku_count: '1',
      out_of_stock_count: '1',
      low_stock_count: '0',
      sku_stock_detail: [
        {
          sku_id: '1730545887800496684',
          sku_stock: '0',
        },
      ],
    },
    create_time: '1737431358245',
  },
  {
    product_id: '1730430411278619180',
    image_url:
      'https://p16-oec-general.ttcdn-us.com/tos-maliva-i-o3syd03w52-us/381da54fd109404d891fc1b20289fd0a~tplv-fhlh96nyum-resize-jpeg:800:800.jpeg?dr=12186&from=3478900499&idc=useast5&ps=933b5bde&shcp=9b759fb9&shp=cf5bcf13&t=555f072d',
    title:
      'Cordless Leaf Blower Violent TurboFan,Brushless Pure Copper Motor Jet Fan With Battery,Cordless Turbo Super Power Air Duster, Handheld Powerful Dryer for Car Dust Cleaning,Car Drying after Wash, Snow Removal, Outdoors BBQ',
    price: {
      min_price_format: '$39.99',
      min_price: '39.99',
      max_price_format: '$49.99',
      max_price: '49.99',
    },
    sales: '1',
    status: 6,
    country: 'US',
    stock: '5000',
    category_info: [
      {
        level: 1,
        category_starling_key: 'magellan_605196',
        category_id: '605196',
      },
      {
        level: 2,
        category_starling_key: 'magellan_940808',
        category_id: '940808',
      },
      {
        level: 3,
        category_starling_key: 'magellan_944904',
        category_id: '944904',
      },
    ],
    stock_info: {
      spu_stock: '5000',
      sku_count: '5',
      out_of_stock_count: '0',
      low_stock_count: '0',
      sku_stock_detail: [
        {
          sku_id: '1730430411278684716',
          sku_stock: '1000',
        },
        {
          sku_id: '1730430411278750252',
          sku_stock: '1000',
        },
        {
          sku_id: '1730430411278815788',
          sku_stock: '1000',
        },
        {
          sku_id: '1730430411278881324',
          sku_stock: '1000',
        },
        {
          sku_id: '1730430411278946860',
          sku_stock: '1000',
        },
      ],
    },
    create_time: '1736135306810',
  },
  {
    product_id: '1730384965723329068',
    image_url:
      'https://p19-oec-general.ttcdn-us.com/tos-alisg-i-aphluv4xwc-sg/44550de4db0a4c8fa74ff0b096f4b61c~tplv-fhlh96nyum-resize-jpeg:800:800.jpeg?dr=12186&from=3478900499&idc=useast5&ps=933b5bde&shcp=9b759fb9&shp=cf5bcf13&t=555f072d',
    title: 'Catalyst cleaner&Catalytic converter cleaner',
    price: {
      min_price_format: '$16.99',
      min_price: '16.99',
      max_price_format: '$45.99',
      max_price: '45.99',
    },
    sales: '0',
    status: 6,
    country: 'US',
    stock: '3000',
    category_info: [
      {
        level: 1,
        category_starling_key: 'magellan_605196',
        category_id: '605196',
      },
      {
        level: 2,
        category_starling_key: 'magellan_940808',
        category_id: '940808',
      },
      {
        level: 3,
        category_starling_key: 'magellan_945672',
        category_id: '945672',
      },
    ],
    stock_info: {
      spu_stock: '3000',
      sku_count: '3',
      out_of_stock_count: '0',
      low_stock_count: '0',
      sku_stock_detail: [
        {
          sku_id: '1730384965723394604',
          sku_stock: '1000',
        },
        {
          sku_id: '1730384965723460140',
          sku_stock: '1000',
        },
        {
          sku_id: '1730384965723525676',
          sku_stock: '1000',
        },
      ],
    },
    create_time: '1735543397803',
  },
  {
    product_id: '1730352272725938732',
    image_url:
      'https://p16-oec-general.ttcdn-us.com/tos-maliva-i-o3syd03w52-us/5161e162bd6844859b10416ad1eb3962~tplv-fhlh96nyum-resize-jpeg:800:800.jpeg?dr=12186&from=3478900499&idc=useast5&ps=933b5bde&shcp=9b759fb9&shp=cf5bcf13&t=555f072d',
    title:
      'Wireless CarPlay Adapter - Seamless Plug-in USB Adapter, Plug & Play Low Latency Converts Wired to Wireless CarPlay Dongle, Automatic Connectivity Is Stable, Providing A Seamless Experience for Music And Navigation, Suitable for iPhone And for Android, Ca',
    price: {
      min_price_format: '$29.99',
      min_price: '29.99',
      max_price_format: '',
      max_price: '29.99',
    },
    sales: '0',
    status: 6,
    country: 'US',
    stock: '100',
    category_info: [
      {
        level: 1,
        category_starling_key: 'magellan_605196',
        category_id: '605196',
      },
      {
        level: 2,
        category_starling_key: 'magellan_929928',
        category_id: '929928',
      },
      {
        level: 3,
        category_starling_key: 'magellan_931208',
        category_id: '931208',
      },
    ],
    stock_info: {
      spu_stock: '100',
      sku_count: '1',
      out_of_stock_count: '0',
      low_stock_count: '0',
      sku_stock_detail: [
        {
          sku_id: '1730352272726004268',
          sku_stock: '100',
        },
      ],
    },
    create_time: '1735114210115',
  },
  {
    product_id: '1730206796346987052',
    image_url:
      'https://p16-oec-general.ttcdn-us.com/tos-maliva-i-o3syd03w52-us/39539d655b35458da02907682ab971ed~tplv-fhlh96nyum-resize-jpeg:800:800.jpeg?dr=12186&from=3478900499&idc=useast5&ps=933b5bde&shcp=9b759fb9&shp=cf5bcf13&t=555f072d',
    title:
      'Windshield Cleaner Effervescent Tablet, Clean Decontamination Remove Shellac Film Wiper Effervescent Tablet',
    price: {
      min_price_format: '$9.99',
      min_price: '9.99',
      max_price_format: '$29.90',
      max_price: '29.9',
    },
    sales: '0',
    status: 6,
    country: 'US',
    stock: '150',
    category_info: [
      {
        level: 1,
        category_starling_key: 'magellan_605196',
        category_id: '605196',
      },
      {
        level: 2,
        category_starling_key: 'magellan_940808',
        category_id: '940808',
      },
      {
        level: 3,
        category_starling_key: 'magellan_945544',
        category_id: '945544',
      },
    ],
    stock_info: {
      spu_stock: '150',
      sku_count: '3',
      out_of_stock_count: '0',
      low_stock_count: '0',
      sku_stock_detail: [
        {
          sku_id: '1730206796347052588',
          sku_stock: '50',
        },
        {
          sku_id: '1730206796347118124',
          sku_stock: '50',
        },
        {
          sku_id: '1730206796347183660',
          sku_stock: '50',
        },
      ],
    },
    create_time: '1733812116343',
  },
];
