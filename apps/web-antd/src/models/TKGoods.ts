import PluginMessage from '#/api/PluginMessage';

interface PageParam {
  page_size?: number;
  cur_page?: number;
  source?: number;
  search_params?: SearchParam[];
}
interface SearchParam {
  key: number;
  search_type: number;
  value: string;
}

class TKGoods<T> {
  data!: T[];
  searchedData!: T[];
  chosenData!: T[];
  isChoose!: boolean;
  isEdit!: boolean;
  pm: PluginMessage;
  resultData!: any[]; // 后期再定义类型


  defSearchParams: PageParam = {
    page_size: 20,
    cur_page: 1,
    source: 2,
    search_params: [
      {
        key: 1,
        search_type: 1,
        value: '',
      },
    ],
  };

  constructor() {
    this.pm = new PluginMessage('getProductList', this.defSearchParams, {
      once: true,
    });
  }

  async loadData() {
    this.pm.send();
    try {
      const result = await this.pm.receiveAsync();
      return {
        total: result.total_num,
        items: result.products,
      };
    } catch (error) {
      console.warn('loadData: Cause:', error);
      throw new Error(`获取商品列表出错: ${error}`);
    }
  }


  // searchData(params: PageParam) {
  //   this.pm.send(params);
  //   // featTODO: 以后将这里改成异步接收
  //   // 未来改造为 const data =  await Promise; return data;
  //   // 实现思路： 在构造函数中，使用try{} catch{} 捕获错误，并直接抛出
  //   // 然后在调用searchData的地方使用 await tkGoods.searchData() 来获取数据
  //   this.pm.receive((event, data) => {
  //     console.log('搜索到商品:', data);
  //     this.searchedData = data.products;
  //   });
  // }
  searchData(params: PageParam): Promise<{ total:number, items: T[]}> {
    // 创建一个新的PluginMessage实例用于本次搜索
    const searchPm = new PluginMessage('getProductList', params, {
      once: true,
    });

    // 发送搜索请求
    searchPm.send();

    // 返回一个Promise，在接收到响应时resolve
    return new Promise((resolve, reject) => {
      try {
        // 使用once选项确保只监听一次响应
        searchPm.receive(
          (_, data) => {
            console.log('搜索到商品:', data);
            this.searchedData = data.products;
            resolve({ total: data.total_num, items: data.products });
          },
          (error) => {
            // console.warn('搜索商品出错:', error);
            debugger;
            reject(error);
            throw new Error(`搜索商品出错: ${error}`);
          }
        );
      } catch (error) {
        reject(error);
      }
    });
  }
}

export default TKGoods;
