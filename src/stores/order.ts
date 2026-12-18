import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import type { OrderDraft, OrderDraftInput } from '@/types'
import { orderService } from '@/services/orderService'
import { getErrorMessage } from '@/services/http'
import { copyText } from '@/utils/platform'

/** 订单草稿 store：生成、保存、复制、提交客服 */
export const useOrderStore = defineStore('order', () => {
  const drafts = ref<OrderDraft[]>([])
  const current = ref<OrderDraft | null>(null)
  const loading = ref(false)
  const submitting = ref(false)
  const error = ref('')

  const latestDraft = computed<OrderDraft | null>(() => drafts.value[0] || null)

  async function loadDrafts(): Promise<void> {
    loading.value = true
    error.value = ''
    try {
      drafts.value = await orderService.getDrafts()
    } catch (err) {
      error.value = getErrorMessage(err, '订单草稿加载失败')
    } finally {
      loading.value = false
    }
  }

  async function createDraft(input: OrderDraftInput): Promise<OrderDraft | null> {
    submitting.value = true
    error.value = ''
    try {
      const draft = await orderService.createDraft(input)
      current.value = draft
      drafts.value = [draft, ...drafts.value]
      return draft
    } catch (err) {
      error.value = getErrorMessage(err, '订单草稿生成失败')
      return null
    } finally {
      submitting.value = false
    }
  }

  async function removeDraft(id: string): Promise<void> {
    await orderService.removeDraft(id)
    drafts.value = drafts.value.filter((item) => item.id !== id)
    if (current.value?.id === id) current.value = null
  }

  async function submitDraft(draft: OrderDraft): Promise<boolean> {
    submitting.value = true
    try {
      const result = await orderService.submit(draft)
      if (result.success) {
        drafts.value = drafts.value.map((item) =>
          item.id === draft.id ? { ...item, status: 'submitted' } : item
        )
      }
      return result.success
    } catch (err) {
      error.value = getErrorMessage(err, '提交失败，请复制订单文本联系客服')
      return false
    } finally {
      submitting.value = false
    }
  }

  /** 复制订单文本 */
  function copyDraft(draft: OrderDraft): Promise<boolean> {
    return copyText(draft.text, '订单信息已复制')
  }

  function resetCurrent(): void {
    current.value = null
    error.value = ''
  }

  return {
    drafts,
    current,
    loading,
    submitting,
    error,
    latestDraft,
    loadDrafts,
    createDraft,
    removeDraft,
    submitDraft,
    copyDraft,
    resetCurrent
  }
})
