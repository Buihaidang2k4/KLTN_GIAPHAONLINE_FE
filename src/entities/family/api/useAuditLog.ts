import { auditLogService } from "@/shared/api/audit-log.service";
import type { PageParams } from "@/shared/types/page-response.types";
import { useQuery } from "@tanstack/vue-query";
import { computed, toValue, type MaybeRefOrGetter } from "vue";
import { normalizePageParams } from '@/shared/lib/pagination/normalize-page-params'

export const auditLogKey = {
    all: ["audit-logs"] as const,

    lists: () => [...auditLogKey.all, "list"] as const,

    listByFamily: (
        familyId: MaybeRefOrGetter<number | null | undefined>,
        params?: MaybeRefOrGetter<PageParams>
    ) => [
            ...auditLogKey.lists(),
            "family",
            toValue(familyId),
            toValue(params)?.page ?? 0,
            toValue(params)?.size ?? 10,
            toValue(params)?.sort ?? "createdAt,desc"
        ] as const
}

export const useAuditLogsByFamilyQuery = (
    familyId: MaybeRefOrGetter<number | null | undefined>,
    params?: MaybeRefOrGetter<PageParams>
) => {
    const resolvedFamilyId = computed(() => toValue(familyId));
    const normalizedParams = computed(() => normalizePageParams(params));

    return useQuery({
        queryKey: computed(() => auditLogKey.listByFamily(resolvedFamilyId, normalizedParams)),
        queryFn: () => auditLogService.getByFamilyId(resolvedFamilyId.value!, normalizedParams),
        enabled: computed(() => !!resolvedFamilyId.value),
        staleTime: 30_000,
        placeholderData: (previousData) => previousData
    })
}
