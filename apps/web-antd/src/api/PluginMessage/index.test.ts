// PluginMessage.test.ts
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import PluginMessage from './index'
import type { PluginMessageOptions } from './types'

// Mock window 对象
const mockWindow = {
  location: { href: 'http://localhost:3000' },
  parent: {
    postMessage: vi.fn()
  },
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
  dispatchEvent: vi.fn()
}

// 全局 Mock
vi.stubGlobal('window', mockWindow)
vi.stubGlobal('CustomEvent', vi.fn((event, options) => ({
  type: event,
  detail: options?.detail
})))

// Mock isDev
vi.mock('@vben/utils', () => ({
  isDev: true // 开发模式便于测试
}))

describe('PluginMessage', () => {
  const eventType = 'test-event'
  const mockParams = { key: 'value', nested: { prop: 'test' } }
  const mockResponse = {
    type: eventType,
    response: {
      success: true,
      data: { result: 'success' }
    }
  }

  beforeEach(() => {
    vi.clearAllMocks()
    // 重置 Mock 函数
    mockWindow.parent.postMessage.mockClear()
    mockWindow.addEventListener.mockClear()
    mockWindow.removeEventListener.mockClear()
    mockWindow.dispatchEvent.mockClear()
    vi.mocked(CustomEvent).mockClear()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('构造函数', () => {
    it('应该使用默认选项创建实例', () => {
      const pm = new PluginMessage(eventType)

      expect(pm).toBeInstanceOf(PluginMessage)
      expect(pm).toHaveProperty('eventType', eventType)
    })

    it('应该合并用户选项和默认选项', () => {
      const customOptions: PluginMessageOptions = {
        once: true,
        timeout: 5000,
        targetOrigin: 'http://example.com'
      }

      const pm = new PluginMessage(eventType, mockParams, customOptions)

      expect(pm).toBeDefined()
    })

    it('应该处理不可序列化的参数', () => {
      const circularRef: any = { prop: 'test' }
      circularRef.self = circularRef

      const pm = new PluginMessage(eventType, circularRef)
      expect(pm).toBeDefined()
    })
  })

  describe('send 方法', () => {
    it('应该发送包含事件类型和时间戳的消息', () => {
      const pm = new PluginMessage(eventType, mockParams)
      pm.send()

      expect(mockWindow.parent.postMessage).toHaveBeenCalledWith(
        expect.objectContaining({
          type: eventType,
          timestamp: expect.any(Number),
          origin: mockWindow.location.href,
          data: mockParams
        }),
        '*'
      )
    })

    it('应该使用构造时传入的参数', () => {
      const pm = new PluginMessage(eventType, mockParams)
      pm.send()

      const callArg = mockWindow.parent.postMessage.mock.calls[0][0]
      expect(callArg.data).toEqual(mockParams)
    })

    it('应该优先使用 send 方法的参数', () => {
      const pm = new PluginMessage(eventType, mockParams)
      const sendParams = { override: 'data' }
      pm.send(sendParams)

      const callArg = mockWindow.parent.postMessage.mock.calls[0][0]
      expect(callArg.data).toEqual(sendParams)
    })

    it('应该处理无法序列化的参数', () => {
      const circularRef: any = { prop: 'test' }
      circularRef.self = circularRef

      const pm = new PluginMessage(eventType, circularRef)
      pm.send()


      const callArg = mockWindow.parent.postMessage.mock.calls[0][0];
      expect(callArg.data).toBeNull()
    })

    it('应该在实例销毁后阻止发送消息', () => {
      const pm = new PluginMessage(eventType)
      pm.destroy()
      pm.send()

      expect(mockWindow.parent.postMessage).not.toHaveBeenCalled()
      // console.warn 应该被调用
    })

    it('应该使用指定的 targetOrigin', () => {
      const targetOrigin = 'http://specific-origin.com'
      const pm = new PluginMessage(eventType, mockParams, { targetOrigin })
      pm.send()

      expect(mockWindow.parent.postMessage).toHaveBeenCalledWith(
        expect.any(Object),
        targetOrigin
      )
    })
  })

  describe('receive 方法', () => {
    it('应该添加消息监听器并返回取消函数', () => {
      const pm = new PluginMessage(eventType)
      const callback = vi.fn()
      const cancel = pm.receive(callback)

      expect(mockWindow.addEventListener).toHaveBeenCalledWith(
        'message',
        expect.any(Function)
      )
      expect(typeof cancel).toBe('function')
    })

    it('应该处理来自插件的成功消息', () => {
      const pm = new PluginMessage(eventType)
      const callback = vi.fn()
      pm.receive(callback)

      // 获取添加的事件监听器
      const eventHandler = mockWindow.addEventListener.mock.calls[0][1]

      // 模拟消息事件
      const mockEvent = {
        data: mockResponse
      } as MessageEvent

      eventHandler(mockEvent)

      expect(callback).toHaveBeenCalledWith(
        eventType,
        mockResponse.response.data
      )
    })

    it('应该忽略不相关的消息类型', () => {
      const pm = new PluginMessage(eventType)
      const callback = vi.fn()
      pm.receive(callback)

      const eventHandler = mockWindow.addEventListener.mock.calls[0][1]

      // 发送不同类型的事件
      eventHandler({
        data: { type: 'other-event', response: { success: true, data: 'test' } }
      } as MessageEvent)

      expect(callback).not.toHaveBeenCalled()
    })

    it('应该处理插件返回的错误', () => {
      const pm = new PluginMessage(eventType)
      const errorHandler = vi.fn()
      const callback = vi.fn()

      pm.receive(callback, errorHandler)

      const eventHandler = mockWindow.addEventListener.mock.calls[0][1]

      eventHandler({
        data: {
          type: eventType,
          response: {
            success: false,
            error: 'Something went wrong'
          }
        }
      } as MessageEvent)

      expect(errorHandler).toHaveBeenCalledWith('Something went wrong')
      expect(callback).not.toHaveBeenCalled()
    })

    it('应该在错误处理函数未提供时触发 CustomEvent', () => {
      const pm = new PluginMessage(eventType)
      const callback = vi.fn()

      pm.receive(callback)

      const eventHandler = mockWindow.addEventListener.mock.calls[0][1]

      eventHandler({
        data: {
          type: eventType,
          response: {
            success: false,
            error: 'Test error'
          }
        }
      } as MessageEvent)

      expect(CustomEvent).toHaveBeenCalledWith('pluginMessageError', {
        detail: 'Test error'
      })
      expect(mockWindow.dispatchEvent).toHaveBeenCalled()
    })

    describe('once 选项', () => {
      it('设置 once:true 时应该在处理一次消息后自动取消监听', () => {
        const pm = new PluginMessage(eventType, null, { once: true })
        const callback = vi.fn()
        const cancelSpy = vi.spyOn(pm as any, 'removeEventListener')

        pm.receive(callback)

        const eventHandler = mockWindow.addEventListener.mock.calls[0][1]

        // 第一次调用
        eventHandler({ data: mockResponse } as MessageEvent)
        expect(callback).toHaveBeenCalledTimes(1)
        expect(cancelSpy).toHaveBeenCalledTimes(1)

        // 重置 spy
        cancelSpy.mockClear()

        // 第二次调用应该不会触发，因为监听器已移除
        eventHandler({ data: mockResponse } as MessageEvent)
        expect(callback).toHaveBeenCalledTimes(1) // 仍然是1次
        expect(cancelSpy).not.toHaveBeenCalled()
      })
    })

    describe('autoCancel 选项', () => {
      beforeEach(() => {
        vi.useFakeTimers()
      })

      afterEach(() => {
        vi.useRealTimers()
      })

      it('设置 autoCancel:true 时应该超时自动取消', () => {
        const timeout = 1000
        const timeoutCallback = vi.fn()
        const pm = new PluginMessage(eventType, null, {
          autoCancel: true,
          timeout,
          timeoutCallback
        })

        const callback = vi.fn()
        pm.receive(callback)

        // 验证超时回调被调用
        vi.advanceTimersByTime(timeout)
        expect(timeoutCallback).toHaveBeenCalledTimes(1)

        // 超时后应该移除事件监听
        expect(mockWindow.removeEventListener).toHaveBeenCalled()

        // 超时后不应再处理消息
        const eventHandler = mockWindow.addEventListener.mock.calls[0][1]
        eventHandler({ data: mockResponse } as MessageEvent)
        expect(callback).not.toHaveBeenCalled()
      })

      it('autoCancel 应该覆盖 once 选项', () => {
        const pm = new PluginMessage(eventType, null, {
          once: true,
          autoCancel: true,
          timeout: 100
        })

        vi.useFakeTimers()
        const callback = vi.fn()
        pm.receive(callback)

        // 在超时前触发消息
        const eventHandler = mockWindow.addEventListener.mock.calls[0][1]
        eventHandler({ data: mockResponse } as MessageEvent)

        // 推进时间超过超时时间
        vi.advanceTimersByTime(200)

        // once 应该在消息处理后立即取消，所以超时不应该再触发取消
        expect(mockWindow.removeEventListener).toHaveBeenCalledTimes(1)
        vi.useRealTimers()
      })
    })

    it('应该替换已存在的监听器', () => {
      const pm = new PluginMessage(eventType)
      const callback1 = vi.fn()
      const callback2 = vi.fn()

      pm.receive(callback1)
      pm.receive(callback2) // 应该替换前一个

      const eventHandler = mockWindow.addEventListener.mock.calls[1][1]
      eventHandler({ data: mockResponse } as MessageEvent)

      expect(callback1).not.toHaveBeenCalled()
      expect(callback2).toHaveBeenCalled()
    })

    it('应该在实例销毁后阻止接收消息', () => {
      const pm = new PluginMessage(eventType)
      const callback = vi.fn()

      pm.destroy()
      pm.receive(callback)

      expect(mockWindow.addEventListener).not.toHaveBeenCalled()
    })

    it('返回的取消函数应该移除监听器', () => {
      const pm = new PluginMessage(eventType)
      const callback = vi.fn()

      const cancel = pm.receive(callback)
      cancel()

      expect(mockWindow.removeEventListener).toHaveBeenCalledWith(
        'message',
        expect.any(Function)
      )
    })
  })

  describe('receiveAsync 方法', () => {
    beforeEach(() => {
      vi.useFakeTimers()
    })

    afterEach(() => {
      vi.useRealTimers()
    })

    it('应该返回一个 Promise', () => {
      const pm = new PluginMessage(eventType)
      const promise = pm.receiveAsync()

      expect(promise).toBeInstanceOf(Promise)
    })

    it('成功时应该解析数据', async () => {
      const pm = new PluginMessage(eventType)
      const promise = pm.receiveAsync()

      // 获取添加的事件监听器
      const eventHandler = mockWindow.addEventListener.mock.calls[0][1]

      // 模拟成功消息
      setTimeout(() => {
        eventHandler({ data: mockResponse } as MessageEvent)
      }, 0)

      const result = await promise
      expect(result).toEqual(mockResponse.response.data)
    })

    it('失败时应该拒绝 Promise', async () => {
      const pm = new PluginMessage(eventType)
      const promise = pm.receiveAsync()

      const eventHandler = mockWindow.addEventListener.mock.calls[0][1]

      setTimeout(() => {
        eventHandler({
          data: {
            type: eventType,
            response: {
              success: false,
              error: 'Async error'
            }
          }
        } as MessageEvent)
      }, 0)

      await expect(promise).rejects.toThrow('Async error')
    })

    it('应该在解析或拒绝后自动取消监听', async () => {
      const pm = new PluginMessage(eventType)
      const removeEventListenerSpy = vi.spyOn(pm as any, 'removeEventListener')

      const promise = pm.receiveAsync()
      const eventHandler = mockWindow.addEventListener.mock.calls[0][1]

      eventHandler({ data: mockResponse } as MessageEvent)

      await promise
      expect(removeEventListenerSpy).toHaveBeenCalled()
    })

    it('应该处理超时情况', async () => {
      const timeout = 100
      const pm = new PluginMessage(eventType, null, {
        autoCancel: true,
        timeout
      })

      const promise = pm.receiveAsync()

      // 推进时间超过超时时间
      vi.advanceTimersByTime(timeout + 50)

      // Promise 应该被拒绝
      await expect(promise).rejects.toThrow()
    })
  })

  describe('destroy 方法', () => {
    it('应该移除事件监听器', () => {
      const pm = new PluginMessage(eventType)
      pm.receive(vi.fn())

      const removeSpy = vi.spyOn(pm as any, 'removeEventListener')
      pm.destroy()

      expect(removeSpy).toHaveBeenCalled()
      expect(mockWindow.removeEventListener).toHaveBeenCalled()
    })

    it('应该标记实例为已销毁', () => {
      const pm = new PluginMessage(eventType)
      pm.destroy()

      expect(pm).toHaveProperty('isDestroyed', true)
    })

    it('应该清空参数', () => {
      const pm = new PluginMessage(eventType, mockParams)
      pm.destroy()

      expect(pm).toHaveProperty('params', null)
    })

    it('多次调用 destroy 应该是安全的', () => {
      const pm = new PluginMessage(eventType)
      const removeSpy = vi.spyOn(pm as any, 'removeEventListener')

      pm.destroy()
      pm.destroy()

      expect(removeSpy).toHaveBeenCalledTimes(1)
    })

    it('销毁后应该阻止后续操作', () => {
      const pm = new PluginMessage(eventType, mockParams)
      pm.destroy()

      pm.send()
      pm.receive(vi.fn())

      expect(mockWindow.parent.postMessage).not.toHaveBeenCalled()
      expect(mockWindow.addEventListener).not.toHaveBeenCalled()
    })
  })

  describe('开发环境警告', () => {
    it('应该在开发环境下显示销毁警告', () => {
      // 确保 isDev 为 true
      const pm = new PluginMessage(eventType)
      pm.destroy()
      pm.send()

      // 可以使用 spy 来验证 console.warn
      const consoleSpy = vi.spyOn(console, 'warn')
      pm.send()
      expect(consoleSpy).toHaveBeenCalledWith(
        'PluginMessage实例已被销毁，无法发送消息'
      )
    })

    it('应该在替换监听器时显示警告', () => {
      const pm = new PluginMessage(eventType)
      const consoleSpy = vi.spyOn(console, 'warn')

      pm.receive(vi.fn())
      pm.receive(vi.fn())

      expect(consoleSpy).toHaveBeenCalledWith(
        '该实例已存在消息监听器，将移除之前的监听器'
      )
    })
  })

  describe('边缘情况', () => {
    it('应该处理消息事件中无 data 的情况', () => {
      const pm = new PluginMessage(eventType)
      const callback = vi.fn()
      pm.receive(callback)

      const eventHandler = mockWindow.addEventListener.mock.calls[0][1]

      // 模拟无 data 的事件
      eventHandler({} as MessageEvent)
      eventHandler({ data: null } as MessageEvent)
      eventHandler({ data: {} } as MessageEvent)
      eventHandler({ data: { type: eventType } } as MessageEvent)

      expect(callback).not.toHaveBeenCalled()
    })

    it('应该处理 response 中无 success 字段的情况', () => {
      const pm = new PluginMessage(eventType)
      const callback = vi.fn()
      pm.receive(callback)

      const eventHandler = mockWindow.addEventListener.mock.calls[0][1]

      eventHandler({
        data: {
          type: eventType,
          response: { data: 'test' } // 缺少 success 字段
        }
      } as MessageEvent)

      expect(callback).not.toHaveBeenCalled()
    })

    it('应该处理跨域消息的安全检查', () => {
      // 可以测试 origin 验证逻辑
      const pm = new PluginMessage(eventType, null, {
        targetOrigin: 'http://expected-origin.com'
      })

      const callback = vi.fn()
      pm.receive(callback)

      const eventHandler = mockWindow.addEventListener.mock.calls[0][1]

      // 实际实现中，可以添加 origin 验证
      eventHandler({
        origin: 'http://malicious-site.com',
        data: mockResponse
      } as MessageEvent)

      // 根据实现决定 callback 是否应该被调用
    })
  })
})
