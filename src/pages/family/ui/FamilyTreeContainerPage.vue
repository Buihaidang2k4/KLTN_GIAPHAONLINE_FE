<script setup lang="ts">
import PageHeader from '@/shared/ui/PageHeader.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import AppIconButton from '@/shared/ui/AppIconButton.vue'
import { ref, computed, watch, onMounted } from 'vue';
import { Users, BookOpen, Pencil, Trash2, Plus, Archive, TreePine } from 'lucide-vue-next'
import TreeBanner from '@/assets/images/TreeBanner.png';
import router from '@/app/router';
import { useFamilyStore } from '@/entities/family/model/useFamilyStore';
import { usePagination } from '@/shared/composables/common/usePagination';
import AppPagination from '@/shared/ui/AppPagination.vue';
import CreateUpdateFamilyCategoryForm from '@/features/family-category-manage/ui/CreateUpdateFamilyCategoryForm.vue';
import {
    useCreateFamilyCategoryMutation,
    useDeleteFamilyCategoryMutation,
    useFamilyCategoriesQuery,
    useUpdateFamilyCategoryMutation
} from '@/entities/family/api/useFamilyCategory';
import type { FamilyCategoryReq, FamilyCategoryRes } from '@/shared/types/family/family-category.types';
import { useFamilyPermissions } from '@/entities/family/model/useFamilyPermissions';
import { useConfirmDialog } from '@/shared/composables/useConfirmDialog';
import { notify } from '@/shared/utils/notify';
import ConfirmForm from '@/shared/ui/ConfirmForm.vue';
import { t } from '@/shared/i18n'


// 12 chia hết cho cả lưới 2 và 3 cột
const PAGE_SIZE = 12

const familyStore = useFamilyStore()
const familyId = computed(() => familyStore.currentFamilyId)

const {
    pagination,
    currentPage,
    hasNextPage,
    hasPrevPage,
    nextPage,
    prevPage,
    setTotalPages
} = usePagination(PAGE_SIZE, 0)

const params = computed(() => ({
    page: pagination.page,
    size: pagination.size,
}))
const { data: familyCategoryData, isLoading } = useFamilyCategoriesQuery(familyId, params);
const safeFamilyCategory = computed(() => familyCategoryData.value?.data?.items ?? []);

const totalElements = computed(() => familyCategoryData.value?.data?.totalElements ?? 0)
const rangeFrom = computed(() => pagination.page * pagination.size + 1)
const rangeTo = computed(() => pagination.page * pagination.size + safeFamilyCategory.value.length)

watch(
    () => familyCategoryData.value?.data?.totalPages,
    (total) => {
        // Đang tải trang mới thì chưa có dữ liệu: giữ nguyên số trang cũ
        if (total === undefined) return
        setTotalPages(total)
        // Xoá mục cuối của trang cuối thì lùi về trang còn dữ liệu
        if (pagination.page > 0 && pagination.page >= total) pagination.page = Math.max(total - 1, 0)
    },
    { immediate: true }
)

watch(familyId, () => { pagination.page = 0 })

const isModalOpen = ref(false);
const modalType = ref<'add' | 'edit'>('add');
const editingCategoryId = ref<number | null>(null);
const toast = ref({ show: false, message: '' });

const { mutate: createFamilyCategory, isPending: isCreatingCategory } = useCreateFamilyCategoryMutation();
const { mutate: updateFamilyCategory, isPending: isUpdatingCategory } = useUpdateFamilyCategoryMutation();
const { mutate: deleteFamilyCategory } = useDeleteFamilyCategoryMutation();
const { canDeleteFamily, canWriteFamily } = useFamilyPermissions(familyId);

const {
    show: showConfirm,
    isLoading: isConfirmLoading,
    title: confirmTitle,
    description: confirmDescription,
    confirmText,
    cancelText,
    variant: confirmVariant,
    askConfirm,
    onConfirm: onConfirmDialog,
    onClose: onCloseConfirm,
} = useConfirmDialog();


const selectedCategory = computed(() =>
    safeFamilyCategory.value.find(item => Number(item.familyCategoryId) === editingCategoryId.value) ?? null
);
const isSavingCategory = computed(() => isCreatingCategory.value || isUpdatingCategory.value);

const openModal = (type: 'add' | 'edit', data: FamilyCategoryRes | null = null) => {
    if (!canWriteFamily.value) {
        notify.error(t('notify.info'), t('errors.http.forbidden'));
        return;
    }

    modalType.value = type;
    editingCategoryId.value = type === 'edit' && data ? Number(data.familyCategoryId) : null;
    isModalOpen.value = true;
};

const closeModal = () => {
    isModalOpen.value = false;
    editingCategoryId.value = null;
};

const showToast = (msg: string) => {
    toast.value = { show: true, message: msg };
    setTimeout(() => toast.value.show = false, 3000);
};

const preloadFamilyChart = () => import('@/pages/family/ui/FamilyChartViewer.vue');

onMounted(() => {
    const preload = () => {
        void preloadFamilyChart();
    };

    if ('requestIdleCallback' in window) {
        (window as any).requestIdleCallback(preload);
        return;
    }

    globalThis.setTimeout(preload, 500);
});

const saveFamily = (payload: FamilyCategoryReq) => {
    if (!payload.familyName || !familyId.value) return;

    if (modalType.value === 'edit') {
        if (!editingCategoryId.value) return;

        updateFamilyCategory(
            { categoryId: editingCategoryId.value, data: payload },
            {
                onSuccess: () => {
                    showToast(t('familyTreeContainer.categoryUpdated'));
                    closeModal();
                },
                onError: () => showToast(t('familyTreeContainer.failedToUpdateCategory')),
            }
        );
    } else {
        createFamilyCategory(
            { familyId: familyId.value, data: payload },
            {
                onSuccess: () => {
                    showToast(t('familyTreeContainer.categoryAdded'));
                    closeModal();
                },
                onError: () => showToast(t('familyTreeContainer.failedToAddCategory')),
            }
        );
    }
};

const deleteFamily = async (id: number) => {
    if (!canDeleteFamily.value) {
        notify.error(t('notify.info'), t('errors.http.forbidden'));
        return;
    }

    const ok = await askConfirm({
        title: t('common.confirmDeletion'),
        description: t('familyTreeContainer.doYouWantToDelete'),
        confirmText: t('common.delete'),
        variant: 'danger',
    });

    if (!ok) return;

    deleteFamilyCategory(id, {
        onSuccess: () => showToast(t('familyTreeContainer.categoryDeleted')),
        onError: () => showToast(t('familyTreeContainer.failedToDeleteCategory')),
    });
};

const openingId = ref<number | null>(null)

const viewDetail = async (category: FamilyCategoryRes) => {
    const categoryId = Number(category.familyCategoryId);

    if (!categoryId || openingId.value) return;
    openingId.value = categoryId;

    showToast(t('familyTreeContainer.openingCategoryFamilyname', { familyName: category.familyName }));

    const target = router.resolve({ name: "FamilyChart", query: { categoryId } });
    try {
        await router.push(target);
    } catch {
        // Tệp của trang đã đổi (vừa cập nhật bản mới): tải lại nguyên trang
        window.location.assign(target.href);
    } finally {
        openingId.value = null;
    }
};


</script>

<template>
    <div class="min-h-screen px-4 py-5 md:px-7 md:py-6">
        <main class="mx-auto max-w-7xl">
            <PageHeader :title="t('familyTreeContainer.familyTreeLibrary')"
                :description="t('familyTreeContainer.manageStoreAndQuicklyOpen')" :icon="TreePine" class="mb-5">
                <template #actions>
                    <AppButton :icon="Plus" @click="openModal('add')">
                        {{ t('familyTreeContainer.addCategory') }}
                    </AppButton>
                </template>
            </PageHeader>

            <ul v-if="safeFamilyCategory.length" class="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                <li v-for="family in safeFamilyCategory" :key="family.familyCategoryId"
                    class="app-card app-card--framed flex flex-col p-5 transition-shadow hover:shadow-md">
                    <div class="flex items-start gap-3">
                        <img :src="TreeBanner" alt="" class="size-14 shrink-0 rounded-full border-2 border-accent-line object-cover">
                        <div class="min-w-0 flex-1">
                            <h3 class="truncate text-lg font-bold text-brand" :title="family.familyName">
                                {{ family.familyName }}
                            </h3>
                            <p class="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-ink-muted">
                                <Users class="size-3.5 shrink-0" aria-hidden="true" />
                                <span class="shrink-0">{{ t('familyTreeContainer.totalpersonMembers', { totalPerson: family.totalPerson }) }}</span>
                                <span v-if="family.origin" class="max-w-full truncate">· {{ family.origin }}</span>
                            </p>
                        </div>
                        <span class="shrink-0 rounded-md px-2 py-0.5 text-xs font-semibold"
                            :class="family.isPublic ? 'border border-brand/30 text-brand' : 'border border-line text-ink-muted'">
                            {{ family.isPublic ? t('familyPostEditor.public') : t('familyTreeContainer.private') }}
                        </span>
                    </div>

                    <p class="mt-3 line-clamp-2 min-h-10 text-sm leading-5 text-ink-muted">
                        {{ family.description || t('familyTreeContainer.noDescription') }}
                    </p>

                    <div class="mt-3 flex items-center gap-1.5 border-t border-line pt-3">
                        <AppButton :icon="BookOpen" size="sm" class="mr-auto"
                            :loading="openingId === Number(family.familyCategoryId)" @click="viewDetail(family)">
                            {{ t('familyTreeContainer.openFamilyTree') }}
                        </AppButton>
                        <AppIconButton :icon="Pencil" :label="t('familyTreeContainer.editBranch')" variant="brand"
                            size="sm" @click="openModal('edit', family)" />
                        <AppIconButton :icon="Trash2" :label="t('familyTreeContainer.deleteBranch')" variant="danger"
                            size="sm" @click="deleteFamily(Number(family.familyCategoryId))" />
                    </div>
                </li>
            </ul>

            <div v-else-if="!isLoading"
                class="mx-auto flex max-w-sm flex-col items-center rounded-xl border border-dashed border-slate-300 bg-white/60 px-6 py-10 text-center">
                <Archive class="mb-3 size-8 text-ink-muted" aria-hidden="true" />
                <h2 class="text-base font-bold text-ink">{{ t('familyTreeContainer.noFamilyCategoriesYet') }}</h2>
                <p class="mt-1 text-sm text-ink-muted">{{ t('familyTreeContainer.addACategoryToStart') }}</p>
            </div>

            <div v-if="totalElements" class="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p class="text-sm tabular-nums text-ink-muted">
                    {{ t('familyTreeContainer.showingRange', { from: rangeFrom, to: rangeTo, total: totalElements }) }}
                </p>
                <AppPagination class="!mt-0" :page="currentPage" :total-pages="pagination.totalPages"
                    :has-next="hasNextPage" :has-prev="hasPrevPage" @next="nextPage" @prev="prevPage" />
            </div>
        </main>

        <CreateUpdateFamilyCategoryForm :is-open="isModalOpen" :mode="modalType" :data="selectedCategory"
            :is-loading="isSavingCategory" @close="closeModal" @submit="saveFamily" />

        <ConfirmForm
            :show="showConfirm"
            :is-loading="isConfirmLoading"
            :title="confirmTitle"
            :description="confirmDescription"
            :confirm-text="confirmText"
            :cancel-text="cancelText"
            :variant="confirmVariant"
            @close="onCloseConfirm"
            @confirm="onConfirmDialog"
        />

        <!-- Toast Notification -->
        <transition name="modal">
            <div v-if="toast.show"
                class="fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-6 py-3 rounded-full shadow-2xl flex items-center gap-3 z-50">
                <div class="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"></div>
                <span class="font-bold text-xs">{{ toast.message }}</span>
            </div>
        </transition>
    </div>
</template>
