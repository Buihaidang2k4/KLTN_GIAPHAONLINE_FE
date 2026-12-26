import { computed, toValue, type MaybeRefOrGetter } from 'vue'
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { paymentService } from '@/shared/api/payment.service'
import type { PageParams } from '@/shared/types/page-response.types'
import { PAYMENT_STATUS } from '@/shared/types/payment/status.constants'
import { normalizePageParams } from '@/shared/lib/pagination/normalize-page-params'

// ──────────────────────────────────────────────
// Query Keys
// ──────────────────────────────────────────────
export const paymentKeys = {
    all: ['payments'] as const,

    lists: () => [...paymentKeys.all, 'list'] as const,

    list: (
        params?: MaybeRefOrGetter<PageParams | undefined>
    ) =>
        [
            ...paymentKeys.lists(),
            toValue(params)?.page ?? 0,
            toValue(params)?.size ?? 10,
            toValue(params)?.sort ?? ''
        ] as const,

    byFamily: (
        familyId: MaybeRefOrGetter<number | null | undefined>,
        params?: MaybeRefOrGetter<PageParams | undefined>
    ) =>
        [
            ...paymentKeys.all,
            'family',
            toValue(familyId),
            toValue(params)?.page ?? 0,
            toValue(params)?.size ?? 10,
            toValue(params)?.sort ?? ''
        ] as const,

    byTransactionId: (
        transactionId: MaybeRefOrGetter<string | null | undefined>
    ) =>
        [
            ...paymentKeys.all,
            'transaction',
            toValue(transactionId) ?? 'unknown'
        ] as const
}


// ──────────────────────────────────────────────
// Normalize Params
// ──────────────────────────────────────────────
export const usePaymentsQuery = (
    params?: MaybeRefOrGetter<PageParams>
) => {
    const normalizedParams = computed(() => normalizePageParams(params))

    return useQuery({
        queryKey: computed(() => paymentKeys.list(normalizedParams)),
        queryFn: () => paymentService.getPayments(normalizedParams.value),
        placeholderData: previousData => previousData,
        staleTime: 30_000
    })
}

export const usePaymentsByFamilyQuery = (
    familyId: MaybeRefOrGetter<number | null | undefined>,
    params?: MaybeRefOrGetter<PageParams>
) => {
    const enabled = computed(() => !!toValue(familyId))
    const normalizedParams = computed(() => normalizePageParams(params))
    const resolvedFamilyId = computed(() => toValue(familyId))

    return useQuery({
        queryKey: computed(() => paymentKeys.byFamily(resolvedFamilyId, normalizedParams)),
        queryFn: () =>
            paymentService.getPaymentsByFamilyId(
                resolvedFamilyId.value!,
                normalizedParams.value
            ),
        enabled,
        placeholderData: previousData => previousData,
        staleTime: 30_000
    })
}

export const usePaymentByTransactionIdQuery = (
    transactionId: MaybeRefOrGetter<string | null | undefined>
) => {
    const resolvedTransactionId = computed(() => toValue(transactionId))

    return useQuery({
        queryKey: computed(() => paymentKeys.byTransactionId(resolvedTransactionId)),
        queryFn: () => paymentService.getByTransactionId(resolvedTransactionId.value!),
        enabled: computed(() => !!resolvedTransactionId.value),
        staleTime: 30_000,
        // Đang chờ cổng xác nhận (IPN) thì hỏi lại mỗi 5 giây, tối đa khoảng 2 phút.
        // Không hỏi dày hơn: backend giới hạn số request mỗi phút theo IP
        refetchInterval: query =>
            query.state.data?.data?.status === PAYMENT_STATUS.PENDING && query.state.dataUpdateCount < 24
                ? 5_000
                : false
    })
}

export const useDeletePaymentMutation = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ paymentId }: { paymentId: number }) =>
            paymentService.deletePayment(paymentId),

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: paymentKeys.lists()
            })

            queryClient.invalidateQueries({
                queryKey: [...paymentKeys.all, 'family']
            })
        }
    })
}
