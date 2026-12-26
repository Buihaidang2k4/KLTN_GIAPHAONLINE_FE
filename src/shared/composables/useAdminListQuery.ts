import { ref, computed, watch } from 'vue'
import { refDebounced } from '@vueuse/core'

export function useAdminListQuery(initialStatus?: string) {
  const keyword = ref('')
  const keywordDebounced = refDebounced(keyword, 400)
  const page = ref(0)
  const status = ref(initialStatus ?? '')

  watch([keywordDebounced, status], () => {
    page.value = 0
  })

  const setKeyword = (v: string) => { keyword.value = v }
  const setPage = (v: number) => { page.value = v }
  const setStatus = (v: string) => { status.value = v }

  const params = computed(() => ({
    keyword: keywordDebounced.value,
    page: page.value,
    size: 10,
    status: status.value,
  }))

  return { params, keyword, keywordDebounced, setKeyword, setPage, setStatus, page, status }
}
