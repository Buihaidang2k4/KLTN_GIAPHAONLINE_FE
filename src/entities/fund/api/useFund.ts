import { computed, type Ref } from 'vue'
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { heritageService } from '@/shared/api/heritage.service'
import { notify } from '@/shared/utils/notify'
import { t } from '@/shared/i18n'
import type { FundType } from '@/shared/constants/type.constants'
import type { FundTransactionReq } from '@/shared/types/family/heritage.types'

type FamilyId = Ref<number | null | undefined>

const fundKey = (familyId: number | null | undefined) => ['fund', familyId] as const

export function useFundSummaryQuery(familyId: FamilyId) {
    return useQuery({
        queryKey: computed(() => [...fundKey(familyId.value), 'summary']),
        queryFn: () => heritageService.fundSummary(familyId.value!),
        enabled: computed(() => !!familyId.value),
    })
}

export function useFundEntriesQuery(familyId: FamilyId, page: Ref<number>, type: Ref<FundType | undefined>) {
    return useQuery({
        queryKey: computed(() => [...fundKey(familyId.value), page.value, type.value ?? 'all']),
        queryFn: () => heritageService.fundEntries(familyId.value!, page.value, type.value),
        enabled: computed(() => !!familyId.value),
    })
}

/** Lỗi đã được http-client hiển thị nên các mutation chỉ xử lý khi thành công. */
export function useSaveFundEntryMutation(familyId: FamilyId) {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ req, entryId }: { req: FundTransactionReq; entryId?: number }) =>
            heritageService.saveFundEntry(familyId.value!, req, entryId),
        onSuccess: () => {
            notify.success(t('heritage.fund.saved'))
            return queryClient.invalidateQueries({ queryKey: fundKey(familyId.value) })
        },
    })
}

export function useDeleteFundEntryMutation(familyId: FamilyId) {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (entryId: number) => heritageService.deleteFundEntry(familyId.value!, entryId),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: fundKey(familyId.value) }),
    })
}
