import { computed, type Ref } from 'vue'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { heritageService } from '@/shared/api/heritage.service'
import { notify } from '@/shared/utils/notify'
import { t } from '@/shared/i18n'
import type { GraveFilter } from '@/shared/types/family/heritage.types'

type FamilyId = Ref<number | null | undefined>

const graveKey = (familyId: number | null | undefined) => ['graves', familyId] as const
const hasFamily = (familyId: FamilyId) => computed(() => !!familyId.value)

export function useGraveOptionsQuery(familyId: FamilyId) {
    return useQuery({
        queryKey: computed(() => [...graveKey(familyId.value), 'options']),
        queryFn: () => heritageService.graveOptions(familyId.value!),
        enabled: hasFamily(familyId),
    })
}

export function useGraveListQuery(
    familyId: FamilyId,
    filter: Ref<GraveFilter>,
    page: Ref<number>,
    size: number,
    sort: Ref<string>,
) {
    return useQuery({
        queryKey: computed(() => [...graveKey(familyId.value), 'list', filter.value, page.value, sort.value]),
        queryFn: () => heritageService.graves(familyId.value!, filter.value, page.value, size, sort.value),
        enabled: hasFamily(familyId),
        placeholderData: keepPreviousData,
    })
}

export function useGraveMarkersQuery(familyId: FamilyId, filter: Ref<GraveFilter>) {
    return useQuery({
        queryKey: computed(() => [...graveKey(familyId.value), 'markers', filter.value]),
        queryFn: () => heritageService.graveMarkers(familyId.value!, filter.value),
        enabled: hasFamily(familyId),
    })
}

/** Tải lại mọi dữ liệu mộ phần của dòng họ (sau khi thêm, sửa). */
export function useRefreshGraves(familyId: FamilyId) {
    const queryClient = useQueryClient()
    return () => queryClient.invalidateQueries({ queryKey: graveKey(familyId.value) })
}

export function useDeleteGraveMutation(familyId: FamilyId) {
    const refresh = useRefreshGraves(familyId)

    return useMutation({
        mutationFn: (personId: number) => heritageService.deleteGrave(familyId.value!, personId),
        // Lỗi đã được http-client hiển thị
        onSuccess: () => {
            notify.success(t('heritage.grave.deleted'))
            return refresh()
        },
    })
}
