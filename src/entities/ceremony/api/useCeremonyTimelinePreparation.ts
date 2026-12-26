import { ceremonyTimelinePreparationService } from "@/shared/api/ceremony-timeline-preparation.service";
import type { CeremonyTimelinePreparationReq } from "@/shared/types/family/ceremony.types";
import type { PageParams } from "@/shared/types/page-response.types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import { computed, toValue, type MaybeRefOrGetter } from "vue";
import { ceremonyTimelineKey } from "./useCeremonyTimeline";
import { ceremonyKey } from "./useCeremony";
import { normalizePageParams } from '@/shared/lib/pagination/normalize-page-params'

export const ceremonyTimelinePreparationKey = {
    all: ['ceremony-timeline-preparation'] as const,

    lists: () => [...ceremonyTimelinePreparationKey.all, 'list'] as const,

    listByTimeline: (
        timelineId: MaybeRefOrGetter<number | null | undefined>,
        params?: MaybeRefOrGetter<PageParams | undefined>
    ) => [
            ...ceremonyTimelinePreparationKey.lists(),
            'by-timeline',
            toValue(timelineId),
            toValue(params)?.page ?? 0,
            toValue(params)?.size ?? 10,
            toValue(params)?.sort ?? ''
        ],

    details: () => [...ceremonyTimelinePreparationKey.all, 'detail'] as const,

    detail: (preparationId: MaybeRefOrGetter<number | null | undefined>) =>
        [
            ...ceremonyTimelinePreparationKey.details(),
            toValue(preparationId)
        ] as const
}

export const useCeremonyTimelinePreparationsQuery = (
    timelineId: MaybeRefOrGetter<number | null | undefined>,
    params?: MaybeRefOrGetter<PageParams>
) => {
    const enabled = computed(() => !!toValue(timelineId))
    const normalizedParams = computed(() => normalizePageParams(params))
    const resolvedTimelineId = computed(() => toValue(timelineId))

    return useQuery({
        queryKey: computed(() => ceremonyTimelinePreparationKey.listByTimeline(resolvedTimelineId, normalizedParams)),
        queryFn: () => ceremonyTimelinePreparationService.getByTimelineId(resolvedTimelineId.value!, normalizedParams),
        enabled: enabled
    })
}

export const useCeremonyTimelinePreparationQuery = (
    preparationId: MaybeRefOrGetter<number | null | undefined>
) => {
    const enabled = computed(() => !!toValue(preparationId))
    const resolvedPreparationId = computed(() => toValue(preparationId))

    return useQuery({
        queryKey: computed(() => ceremonyTimelinePreparationKey.detail(resolvedPreparationId)),
        queryFn: () => ceremonyTimelinePreparationService.getById(resolvedPreparationId.value!),
        enabled: enabled
    })
}

export const useCeremonyTimelinePreparationsAllQuery = (
    params?: MaybeRefOrGetter<PageParams>
) => {
    const normalizedParams = computed(() => normalizePageParams(params))

    return useQuery({
        queryKey: computed(() => [...ceremonyTimelinePreparationKey.lists(), 'all', normalizedParams.value]),
        queryFn: () => ceremonyTimelinePreparationService.getAll(normalizedParams)
    })
}

export const useCreateCeremonyTimelinePreparationMutation = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ timelineId, data }:
            {
                timelineId: MaybeRefOrGetter<Number | null | undefined>
                data: CeremonyTimelinePreparationReq
            }) => ceremonyTimelinePreparationService.create(timelineId, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ceremonyTimelinePreparationKey.all })
            queryClient.invalidateQueries({ queryKey: ceremonyTimelineKey.all })
            queryClient.invalidateQueries({ queryKey: ceremonyKey.all })


        }
    })
}

export const useUpdateCeremonyTimelinePreparationMutation = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ preparationId, data }: { preparationId: number; data: CeremonyTimelinePreparationReq }) =>
            ceremonyTimelinePreparationService.update(preparationId, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ceremonyTimelinePreparationKey.all })
            queryClient.invalidateQueries({ queryKey: ceremonyTimelineKey.all })
            queryClient.invalidateQueries({ queryKey: ceremonyKey.all })

        }
    })
}

export const useDeleteCeremonyTimelinePreparationMutation = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (preparationId: number) => ceremonyTimelinePreparationService.deleteById(preparationId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ceremonyTimelinePreparationKey.all })
            queryClient.invalidateQueries({ queryKey: ceremonyTimelineKey.all })

        }
    })
}