import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query"
import { computed, toValue, type MaybeRefOrGetter } from "vue"
import { familyPostService } from "@/shared/api/family-post.service"
import { QUERY_KEYS } from "@/shared/lib/query-keys/query-keys"
import { getApiErrorMessage } from "@/shared/utils/get-api-error-message"
import { notify } from "@/shared/utils/notify"
import type { FamilyPostFilter, FamilyPostReq } from "@/shared/types/family/post.types"
import { t } from '@/shared/i18n'

/** Danh sách bài viết của một gia phả, lọc theo danh mục và từ khoá. */
export function useFamilyPostsQuery(
    familyId: MaybeRefOrGetter<number | null | undefined>,
    filter: MaybeRefOrGetter<FamilyPostFilter>
) {
    return useQuery({
        queryKey: computed(() => QUERY_KEYS.FAMILY_POST.list(toValue(familyId) ?? "unknown", { ...toValue(filter) })),
        queryFn: () => familyPostService.getByFamily(toValue(familyId)!, toValue(filter)),
        enabled: computed(() => !!toValue(familyId)),
        staleTime: 30_000,
        // Giữ trang cũ trong lúc tải trang mới, nhưng không mang bài của gia phả khác sang
        placeholderData: (previous, previousQuery) =>
            previousQuery?.queryKey[2] === toValue(familyId) ? previous : undefined
    })
}

/** Một bài viết kèm nội dung; chỉ gọi khi đã có đủ hai ID. */
export function useFamilyPostQuery(
    familyId: MaybeRefOrGetter<number | null | undefined>,
    postId: MaybeRefOrGetter<number | null | undefined>
) {
    return useQuery({
        queryKey: computed(() => QUERY_KEYS.FAMILY_POST.detail(toValue(familyId) ?? "unknown", toValue(postId) ?? "unknown")),
        queryFn: () => familyPostService.getById(toValue(familyId)!, toValue(postId)!),
        enabled: computed(() => !!toValue(familyId) && !!toValue(postId)),
        staleTime: 30_000
    })
}

type SavePostVariables = {
    familyId: number
    /** Không có = tạo mới. */
    postId?: number
    data: FamilyPostReq
    thumbnail?: File | null
}

/** Tạo mới hoặc cập nhật một bài viết rồi làm mới các danh sách. */
export function useSaveFamilyPostMutation() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ familyId, postId, data, thumbnail }: SavePostVariables) =>
            postId
                ? familyPostService.update(familyId, postId, data, thumbnail)
                : familyPostService.create(familyId, data, thumbnail),

        onSuccess: (response, variables) => {
            queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FAMILY_POST.lists() })
            if (variables.postId) {
                queryClient.setQueryData(QUERY_KEYS.FAMILY_POST.detail(variables.familyId, variables.postId), response)
            }
            notify.success(t('notify.info'), variables.postId ? t('dashboardArticles.articleUpdated') : t('dashboardArticles.articleCreated'))
        },

        onError: (error) => notify.error(t('familyPost.couldNotSaveThePost'), getApiErrorMessage(error))
    })
}

export function useDeleteFamilyPostMutation() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ familyId, postId }: { familyId: number, postId: number }) =>
            familyPostService.delete(familyId, postId),

        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FAMILY_POST.lists() })
            queryClient.removeQueries({ queryKey: QUERY_KEYS.FAMILY_POST.detail(variables.familyId, variables.postId) })
            notify.success(t('notify.info'), t('dashboardArticles.articleDeleted'))
        },

        onError: (error) => notify.error(t('familyPost.couldNotDeleteThePost'), getApiErrorMessage(error))
    })
}
