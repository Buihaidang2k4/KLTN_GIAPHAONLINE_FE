import { computed, toValue, type MaybeRefOrGetter } from 'vue'
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { vnpayService } from '@/shared/api/vnpay.service'

export const vnpayPaymentKeys = {
    all: ['payments'] as const,

    lists: () => [...vnpayPaymentKeys.all, 'list'] as const,

    familyLists: () => [...vnpayPaymentKeys.all, 'family'] as const
}

/**
 * Số tiền thực trả và ngày hiệu lực. Luôn hỏi lại vì phụ thuộc gói đang dùng.
 */
export const useVnpayQuoteQuery = (
    familyId: MaybeRefOrGetter<number | null | undefined>,
    subscriptionPlanId: MaybeRefOrGetter<number>
) =>
    useQuery({
        queryKey: computed(() => ['payments', 'quote', toValue(familyId), toValue(subscriptionPlanId)]),
        queryFn: () => vnpayService.getQuote(toValue(familyId)!, toValue(subscriptionPlanId)),
        enabled: computed(() => !!toValue(familyId) && !!toValue(subscriptionPlanId)),
        staleTime: 0,
        retry: false
    })

/**
 * Tạo URL thanh toán VNPay
 */
export const useCreateVnpayPaymentMutation = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({
            familyId,
            subscriptionPlanId,
            bankCode
        }: {
            familyId: number
            subscriptionPlanId: number
            bankCode: string
        }) => vnpayService.createPaymentUrl(familyId, subscriptionPlanId, bankCode),

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: vnpayPaymentKeys.lists()
            })

            queryClient.invalidateQueries({
                queryKey: vnpayPaymentKeys.familyLists()
            })
        }
    })
}
