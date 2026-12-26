<script setup lang="ts">
import WangEditor from '@/features/post-manage/ui/TemplateEditor.vue'
import AppModal from '@/shared/ui/AppModal.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import AppIconButton from '@/shared/ui/AppIconButton.vue'
import { ref, reactive, computed } from 'vue'
import { X, FileText, Tag, Image, AlignLeft, Upload, Trash2, Plus, FilePlus } from 'lucide-vue-next'
import { useArticleCategoriesQuery } from '@/entities/article/api/useArticleCategory'
import { t } from '@/shared/i18n'
import { ARTICLE_STATUS, type ArticleStatus } from '@/shared/constants/type.constants'

const props = defineProps<{
    show: boolean
    isLoading?: boolean
}>()

const emit = defineEmits<{
    close: []
    create: [data: ArticleForm & { thumbnailFile?: File | null }]
}>()

interface ArticleForm {
    title: string
    summary: string
    content: string
    categoryId: number | null
    tags: string
    status: ArticleStatus
    isFeatured: boolean
}

const form = reactive<ArticleForm>({
    title: '',
    summary: '',
    content: '<p><br></p>',
    categoryId: null,
    tags: '',
    status: ARTICLE_STATUS.DRAFT,
    isFeatured: false,
})

const thumbnailFile = ref<File | null>(null)
const thumbnailPreview = ref<string | null>(null)
const fileInputRef = ref<HTMLInputElement | null>(null)

const handleFileChange = (e: Event) => {
    const target = e.target as HTMLInputElement
    const file = target.files?.[0]
    if (!file) return
    thumbnailFile.value = file
    thumbnailPreview.value = URL.createObjectURL(file)
}

const removeThumbnail = () => {
    thumbnailFile.value = null
    thumbnailPreview.value = null
    if (fileInputRef.value) fileInputRef.value.value = ''
}

const errors = reactive({
    title: '',
    content: '',
})

const { data: categoriesData } = useArticleCategoriesQuery({ size: 100 })
const categories = computed(() => categoriesData.value?.data?.items ?? [])

const editorRef = ref()

const validate = () => {
    errors.title = form.title.trim() ? '' : t('createArticle.titleIsRequired')
    const plainText = editorRef.value?.getHtml()?.replace(/<[^>]*>/g, '').trim()
    errors.content = plainText ? '' : t('createArticle.contentIsRequired')
    return !errors.title && !errors.content
}

const handleSubmit = () => {
    // Lấy HTML từ editor trước khi validate
    form.content = editorRef.value?.getHtml() ?? form.content
    if (!validate()) return
    emit('create', { ...form, thumbnailFile: thumbnailFile.value })
}

const handleClose = () => {
    // Reset form
    form.title = ''
    form.summary = ''
    form.content = '<p><br></p>'
    form.categoryId = null
    form.tags = ''
    form.status = ARTICLE_STATUS.DRAFT
    removeThumbnail()
    editorRef.value?.clear()
    errors.title = ''
    errors.content = ''
    emit('close')
}
</script>

<template>
    <AppModal
        :open="show"
        :title="t('createArticle.addNewArticle')"
        :icon="FilePlus"
        size="xl"
        @close="handleClose"
    >
        <!-- Header -->

        <!-- Body -->
        <div class="space-y-5">

            <!-- Tiêu đề -->
            <div class="space-y-1.5">
                <label class="app-label flex items-center gap-2">
                    <AlignLeft :size="13" class="text-amber-500" /> {{ t('common.subject') }} <span class="text-red-400">*</span>
                </label>
                <input v-model="form.title" type="text" :placeholder="t('createArticle.enterTheArticleTitle')"
                    class="app-control" :class="{ 'app-control--error': errors.title }" />
                <p v-if="errors.title" class="text-[10px] font-bold text-red-500 ml-1">{{ errors.title }}</p>
            </div>

            <!-- Tóm tắt -->
            <div class="space-y-1.5">
                <label class="app-label flex items-center gap-2">
                    <Tag :size="13" class="text-amber-500" /> {{ t('createArticle.summary') }}
                </label>
                <textarea v-model="form.summary" rows="2" :placeholder="t('createArticle.aShortDescriptionOfThe')"
                    class="app-control w-full resize-none" />
            </div>

            <!-- Danh mục -->
            <div class="space-y-1.5">
                <label class="app-label flex items-center gap-2">
                    <Tag :size="13" class="text-amber-500" /> {{ t('family.nav.postCategories') }}
                </label>
                <select v-model="form.categoryId"
                    class="app-control w-full">
                    <option :value="null">{{ t('createArticle.selectACategory') }}</option>
                    <option v-for="cat in categories" :key="cat.articleCategoryId" :value="cat.articleCategoryId">
                        {{ cat.name }}
                    </option>
                </select>
            </div>

            <!-- Thumbnail -->
            <div class="space-y-1.5">
                <label class="app-label flex items-center gap-2">
                    <Image :size="13" class="text-amber-500" /> {{ t('createArticle.thumbnailImage') }}
                </label>
                <div v-if="thumbnailPreview" class="relative w-fit">
                    <img :src="thumbnailPreview" alt="Preview" class="h-32 w-auto rounded-xl border border-slate-200 object-cover" />
                    <AppIconButton
                        :icon="Trash2"
                        :label="t('createArticle.removeCoverImage')"
                        variant="danger"
                        size="sm"
                        class="absolute -top-2 -right-2"
                        @click="removeThumbnail" />
                </div>
                <div v-else @click="fileInputRef?.click()"
                    class="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 px-4 py-6 text-sm text-slate-400 transition-all hover:border-amber-400 hover:text-amber-600 hover:bg-amber-50/30">
                    <Upload :size="18" />
                    <span class="font-semibold">{{ t('createArticle.clickToChooseAThumbnail') }}</span>
                </div>
                <input ref="fileInputRef" type="file" accept="image/*" class="hidden" @change="handleFileChange" />
            </div>

            <!-- Trạng thái & Nổi bật -->
            <div class="flex flex-col sm:flex-row gap-6">
                <!-- Trạng thái -->
                <div class="flex items-center gap-4 flex-1">
                    <label class="app-label block">{{ t('common.status2') }}</label>
                    <div class="flex gap-3">
                        <label class="flex items-center gap-2 cursor-pointer">
                            <input type="radio" v-model="form.status" :value="ARTICLE_STATUS.DRAFT" class="accent-brand" />
                            <span class="text-sm font-semibold text-slate-600">{{ t('createArticle.draft') }}</span>
                        </label>
                        <label class="flex items-center gap-2 cursor-pointer">
                            <input type="radio" v-model="form.status" :value="ARTICLE_STATUS.PUBLISHED" class="accent-brand" />
                            <span class="text-sm font-semibold text-slate-600">{{ t('createArticle.publish') }}</span>
                        </label>
                    </div>
                </div>

                <!-- Nổi bật -->
                <div class="flex items-center gap-4 flex-1">
                    <label class="app-label block">{{ t('common.featured') }}</label>
                    <label class="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" v-model="form.isFeatured" class="sr-only peer" />
                        <div class="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                        <span class="ml-3 text-sm font-semibold text-slate-600">
                            {{ form.isFeatured ? t('createArticle.yes') : t('createArticle.no') }}
                        </span>
                    </label>
                </div>
            </div>

            <!-- Nội dung (WangEditor) -->
            <div class="space-y-1.5">
                <label class="app-label flex items-center gap-2">
                    <FileText :size="13" class="text-amber-500" /> {{ t('common.content') }} <span class="text-red-400">*</span>
                </label>
                <WangEditor
                    ref="editorRef"
                    v-model="form.content"
                    upload-image-url="/api/v1/articles/upload-image"
                />
                <p v-if="errors.content" class="text-[10px] font-bold text-red-500 ml-1">{{ errors.content }}</p>
            </div>
        </div>

        <!-- Footer -->

        <template #footer>
            <div class="flex items-center justify-end gap-3">
                <AppButton :icon="X" variant="secondary" @click="handleClose">
                    {{ t('common.cancel2') }}
                </AppButton>
                <AppButton :icon="Plus" :loading="isLoading" @click="handleSubmit">
                    {{ t('createArticle.createArticle') }}
                </AppButton>
            </div>
        </template>
    </AppModal>
</template>

