import { ref, watch, type Ref } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import { useRoute } from 'vue-router'

/** Dưới mốc này thanh bên ẩn đi và mở ra dạng ngăn kéo. */
const PHONE = '(max-width: 767px)'

const open = ref(false)

/** Trạng thái ngăn kéo menu, dùng chung giữa thanh bên và thanh trên. */
export function useMobileNav(): { isPhone: Ref<boolean>; open: Ref<boolean> } {
    return { isPhone: useMediaQuery(PHONE), open }
}

/** Gọi trong thanh bên: chuyển trang hoặc xoay ngang máy thì đóng ngăn kéo. */
export function useMobileNavAutoClose() {
    const route = useRoute()
    const isPhone = useMediaQuery(PHONE)
    watch([() => route.fullPath, isPhone], () => (open.value = false))
}
