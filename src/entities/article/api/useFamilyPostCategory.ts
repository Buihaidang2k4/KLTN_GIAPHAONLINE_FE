import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query"
import { computed, toValue, type MaybeRefOrGetter } from "vue"
import { familyPostCategoryService } from "@/shared/api/family-post-category.service"
import { QUERY_KEYS } from "@/shared/lib/query-keys/query-keys"
import { notify } from "@/shared/utils/notify"
import type { ApiResponse } from "@/shared/types/api-response.types"
import type { PageParams } from "@/shared/types/page-response.types"
import type {
    FamilyPostCategoryRes,
    PostCategoryReq
} from "@/shared/types/family/post-category.types"
import { t } from '@/shared/i18n'
import { normalizePageParams } from '@/shared/lib/pagination/normalize-page-params'

type CreatePostCategoryVariables = {
    familyId: number
    data: PostCategoryReq
}

type UpdatePostCategoryVariables = {
    familyId: number
    categoryId: number
    data: PostCategoryReq
}

type DeletePostCategoryVariables = {
    familyId: number
    categoryId: number
}


/**
 * Query: Lấy danh sách category theo familyId

 */export function useFamilyPostCategoriesByFamilyQuery(
    familyId: MaybeRefOrGetter<number | null | undefined>,
    keyword?: MaybeRefOrGetter<string | null>,
    params?: MaybeRefOrGetter<PageParams>
) {

    const resolvedFamilyId = computed(() => toValue(familyId))
    const resolvedKeyword = computed(() => keyword ? toValue(keyword) : null)
    const normalizedParams = computed(() => normalizePageParams(params))

    return useQuery({
        queryKey: computed(() =>
            [...QUERY_KEYS.FAMILY_POST_CATEGORY.listByFamily(resolvedFamilyId.value ?? "unknown", normalizedParams.value), resolvedKeyword.value] as const
        ),
        queryFn: () =>
            familyPostCategoryService.getPostCategoriesByFamilyId(
                resolvedFamilyId.value!,
                resolvedKeyword.value,
                normalizedParams.value
            ),
        enabled: computed(() => !!resolvedFamilyId.value),
        staleTime: 30_000,
        placeholderData: (prev) => prev
    })
}

/**
 * Query: Lấy category theo id
 */
export function useFamilyPostCategoryByIdQuery(
    familyId: MaybeRefOrGetter<number | null | undefined>,
    categoryId: MaybeRefOrGetter<number | null | undefined>
) {
    const resolvedFamilyId = computed(() => toValue(familyId))
    const resolvedCategoryId = computed(() => toValue(categoryId))

    return useQuery({
        queryKey: computed(() =>
            QUERY_KEYS.FAMILY_POST_CATEGORY.detail(resolvedCategoryId.value ?? "unknown")
        ),
        queryFn: () =>
            familyPostCategoryService.getPostCategoryById(resolvedFamilyId.value!, resolvedCategoryId.value!),
        enabled: computed(() => !!resolvedFamilyId.value && !!resolvedCategoryId.value),
        staleTime: 30_000
    })
}

/**
 * Query: Lấy tất cả category
 */
export function useAllFamilyPostCategoriesQuery(params?: MaybeRefOrGetter<PageParams>) {
    const normalizedParams = computed(() => normalizePageParams(params))

    return useQuery({
        queryKey: computed(() => [...QUERY_KEYS.FAMILY_POST_CATEGORY.allCategories(), normalizedParams.value]),
        queryFn: () => familyPostCategoryService.getPostCategories(normalizedParams.value),
        staleTime: 30_000,
        placeholderData: (prev) => prev
    })
}

/**
 * Mutation: Tạo category mới
 */
export function useCreateFamilyPostCategoryMutation() {
    const queryClient = useQueryClient()

    const mutation = useMutation<ApiResponse<FamilyPostCategoryRes>, Error, CreatePostCategoryVariables>({
        mutationFn: ({ familyId, data }) =>
            familyPostCategoryService.createFamilyPostCategory(familyId, data),

        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({
                queryKey: ["family-post-categories", "family", variables.familyId],
                exact: false
            })

            queryClient.invalidateQueries({
                queryKey: QUERY_KEYS.FAMILY_POST_CATEGORY.allCategories(),
                exact: false
            })

            notify.success(t('notify.info'), t('familyPostCategory.categoryCreated'))
        },

        onError: () => {
            notify.error(t('notify.info'), t('familyPostCategory.failedToCreateCategory'))
        }
    })

    return {
        mutate: mutation.mutate,
        isPending: mutation.isPending
    }
}

/**
 * Mutation: Cập nhật category
 */
export function useUpdateFamilyPostCategoryMutation() {
    const queryClient = useQueryClient()

    const mutation = useMutation<ApiResponse<FamilyPostCategoryRes>, Error, UpdatePostCategoryVariables>({
        mutationFn: ({ familyId, categoryId, data }) =>
            familyPostCategoryService.updatePostCategory(familyId, categoryId, data),

        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({
                queryKey: ["family-post-categories", "family", variables.familyId],
                exact: false
            })

            queryClient.invalidateQueries({
                queryKey: QUERY_KEYS.FAMILY_POST_CATEGORY.detail(variables.categoryId),
                exact: false
            })

            queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FAMILY_POST.all })

            queryClient.invalidateQueries({
                queryKey: QUERY_KEYS.FAMILY_POST_CATEGORY.allCategories(),
                exact: false
            })

            notify.success(t('notify.info'), t('familyPostCategory.categoryUpdatedSuccessfully'))
        },

        onError: () => {
            notify.error(t('notify.info'), t('familyTreeContainer.failedToUpdateCategory'))
        }
    })

    return {
        mutate: mutation.mutate,
        isPending: mutation.isPending
    }
}

/**
 * Mutation: Xóa category
 */
export function useDeleteFamilyPostCategoryMutation() {
    const queryClient = useQueryClient()

    const mutation = useMutation<ApiResponse<void>, Error, DeletePostCategoryVariables>({
        mutationFn: ({ familyId, categoryId }) =>
            familyPostCategoryService.deletePostCategory(familyId, categoryId),

        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({
                queryKey: ["family-post-categories", "family", variables.familyId],
                exact: false
            })

            queryClient.invalidateQueries({
                queryKey: QUERY_KEYS.FAMILY_POST_CATEGORY.allCategories(),
                exact: false
            })

            queryClient.removeQueries({
                queryKey: QUERY_KEYS.FAMILY_POST_CATEGORY.detail(variables.categoryId)
            })

            queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FAMILY_POST.all })

            notify.success(t('notify.info'), t('familyPostCategory.categoryDeletedSuccessfully'))
        },

        onError: () => {
            notify.error(t('notify.info'), t('familyTreeContainer.failedToDeleteCategory'))
        }
    })

    return {
        mutate: mutation.mutate,
        isPending: mutation.isPending
    }
}
