import { QUERY_KEYS } from "@/shared/lib/query-keys/query-keys"
import { authService } from "@/shared/api/auth.service"
import { useQuery } from "@tanstack/vue-query"
import { computed } from "vue"
import { ACCOUNT_STATUS } from '@/shared/constants/type.constants'

/** Dùng chung cho {@link useProfileQuery} và router guard để cả hai đọc cùng một cache. */
export const profileQueryOptions = {
    queryKey: QUERY_KEYS.AUTH.profile(),
    queryFn: async () => (await authService.getMyInfo()).data,
    staleTime: 1000 * 60 * 5,
    retry: false,
}

export function useProfileQuery() {
    const query = useQuery(profileQueryOptions)

    const user = computed(() => query.data.value ?? null)

    const isLoggedIn = computed(() => !!user.value)

    const isActiveAccount = computed(
        () => user.value?.accountStatus === ACCOUNT_STATUS.ACTIVE
    )

    return {
        user,
        isLoggedIn,
        isActiveAccount,

        isLoading: query.isLoading,
        isFetching: query.isFetching,
        isError: query.isError,
        error: query.error,

        refetch: query.refetch
    }
}