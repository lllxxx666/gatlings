type RecordStatus = 'pending' | 'success' | 'error';

class UpdataRecord {
  private eventName: string;
  constructor(eventName: string) {
    this.eventName = `update-${eventName}-record`;
  }

  createEvent(content: any, status?: RecordStatus) {
    const isEnd = status === 'success' || status === 'error';
    return new CustomEvent(this.eventName, {
      detail: {
        content: content,
        isEnd,
        status: status ?? 'pending',
      },
    });
  }
  updataRecord(data: any) {
    const new_event = this.createEvent(data);
    debugger;
    window.dispatchEvent(new_event);
  }
  endUpdataRecord(data?: any, status?: RecordStatus) {
    const new_event = this.createEvent(data, status);
    window.dispatchEvent(new_event);
  }
}

export default UpdataRecord;
