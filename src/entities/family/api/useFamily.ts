import { useQuery } from "@tanstack/vue-query"
import { computed, toValue, type MaybeRef, type MaybeRefOrGetter } from "vue"
import { familyService } from "@/shared/api/family.service"
import { QUERY_KEYS } from "@/shared/lib/query-keys/query-keys"
import type { PageParams } from "@/shared/types/page-response.types"
import { normalizePageParams } from '@/shared/lib/pagination/normalize-page-params'

export function useFamiliesCurrentAccountQuery(params?: MaybeRef<PageParams>) {
    const resolvedParams = computed(() => normalizePageParams(params))

    return useQuery({
        queryKey: computed(() => QUERY_KEYS.FAMILY.list(resolvedParams.value)),
        queryFn: () => familyService.getAllFamiliesCurrentAccount(resolvedParams.value),
        staleTime: 30_000,
        placeholderData: (prev) => prev
    })
}

export function useFamilyByIdQuery(familyId: MaybeRefOrGetter<number | null>) {
    const resolvedFamilyId = computed(() => toValue(familyId))

    return useQuery({
        queryKey: computed(() => QUERY_KEYS.FAMILY.detail(resolvedFamilyId.value ?? "unknown")),
        queryFn: () => familyService.getFamilyById(resolvedFamilyId.value!),
        enabled: computed(() => !!resolvedFamilyId.value),
        staleTime: 30_000
    })
}

export function useAllFamiliesQuery() {
    return useQuery({
        queryKey: [...QUERY_KEYS.FAMILY.all, "all"],
        queryFn: () => familyService.getAllFamilies(),
        staleTime: 30_000
    })
}
