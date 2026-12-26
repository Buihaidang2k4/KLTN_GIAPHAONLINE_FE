<script setup lang="ts">
import AppModal from '@/shared/ui/AppModal.vue'
import AppButton from '@/shared/ui/AppButton.vue'
import AppIconButton from '@/shared/ui/AppIconButton.vue'
import { ref, reactive, watch, computed } from 'vue'
import { X, FileText, Tag, Image, AlignLeft, Upload, Trash2, Save, FilePen } from 'lucide-vue-next'
import WangEditor from '@/features/post-manage/ui/TemplateEditor.vue'
import { useArticleCategoriesQuery } from '@/entities/article/api/useArticleCategory'
import type { ArticleRes, ArticleStatus } from '@/shared/types/article/article.types'
import { t } from '@/shared/i18n'
import { ARTICLE_STATUS } from '@/shared/constants/type.constants'

interface ArticleForm {
    title: string
    summary: string
    content: string
    articleCategoryId: number | null
    tags: string
    status: ArticleStatus
    isFeatured: boolean
}

const props = defineProps<{
    show: boolean
    article: ArticleRes | null
    isLoading?: boolean
}>()

const emit = defineEmits<{
    close: []
    update: [data: ArticleForm & { thumbnailFile?: File | null }]
}>()

const form = reactive<ArticleForm>({
    title: '',
    summary: '',
    content: '<p><br></p>',
    articleCategoryId: null,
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

const { data: categoriesData } = useArticleCategoriesQuery({ size: 100 })
const categories = computed(() => categoriesData.value?.data?.items ?? [])

const errors = reactive({ title: '', content: '' })
const editorRef = ref()

// Load dữ liệu article vào form + editor khi mở modal
watch([() => props.article, categories], ([val]) => {
    if (!val) return
    form.title = val.title ?? ''
    form.summary = val.summary ?? ''
    form.content = val.content ?? '<p><br></p>'
    form.articleCategoryId = val.articleCategoryId != null ? Number(val.articleCategoryId) : null
    form.tags = ''
    form.status = val.status ?? ARTICLE_STATUS.DRAFT
    form.isFeatured = val.isFeatured ?? false
    thumbnailFile.value = null
    thumbnailPreview.value = val.thumbnailUrl || null
    if (fileInputRef.value) fileInputRef.value.value = ''
    setTimeout(() => editorRef.value?.setHtml(form.content), 50)
}, { immediate: true })


const validate = () => {
    errors.title = form.title.trim() ? '' : t('createArticle.titleIsRequired')
    const plainText = editorRef.value?.getHtml()?.replace(/<[^>]*>/g, '').trim()
    errors.content = plainText ? '' : t('createArticle.contentIsRequired')
    return !errors.title && !errors.content
}

const handleSubmit = () => {
    form.content = editorRef.value?.getHtml() ?? form.content
    if (!validate()) return
    emit('update', { ...form, thumbnailFile: thumbnailFile.value })
}

const handleClose = () => {
    errors.title = ''
    errors.content = ''
    emit('close')
}
</script>

<template>
    <AppModal
        :open="show"
        :title="t('updateArticle.editArticle')"
        :icon="FilePen"
        size="xl"
        @close="handleClose"
    >
        <!-- Header -->

        <!-- Body -->
        <div class="space-y-5">

            <!-- Tiêu đề -->
            <div class="space-y-1.5">
                <label
                    class="app-label flex items-center gap-2">
                    <AlignLeft :size="13" class="text-blue-500" /> {{ t('common.subject') }} <span
                        class="text-red-400">*</span>
                </label>
                <input v-model="form.title" type="text" :placeholder="t('createArticle.enterTheArticleTitle')"
                    class="app-control" :class="{ 'app-control--error': errors.title }" />
                <p v-if="errors.title" class="text-[10px] font-bold text-red-500 ml-1">{{ errors.title }}
                </p>
            </div>

            <!-- Tóm tắt -->
            <div class="space-y-1.5">
                <label
                    class="app-label flex items-center gap-2">
                    <Tag :size="13" class="text-blue-500" /> {{ t('createArticle.summary') }}
                </label>
                <textarea v-model="form.summary" rows="2" :placeholder="t('createArticle.aShortDescriptionOfThe')"
                    class="app-control w-full resize-none" />
            </div>

            <!-- Danh mục -->
            <div class="space-y-1.5">
                <label
                    class="app-label flex items-center gap-2">
                    <Tag :size="13" class="text-blue-500" /> {{ t('family.nav.postCategories') }}
                </label>
                <select v-model="form.articleCategoryId"
                    class="app-control w-full">
                    <option :value="null" disabled>{{ t('createArticle.selectACategory') }}</option>
                    <option v-for="cat in categories" :key="cat.articleCategoryId"
                        :value="cat.articleCategoryId">
                        {{ cat.name }}
                    </option>
                </select>
            </div>

            <!-- Thumbnail -->
            <div class="space-y-1.5">
                <label
                    class="app-label flex items-center gap-2">
                    <Image :size="13" class="text-blue-500" /> {{ t('createArticle.thumbnailImage') }}
                </label>
                <div v-if="thumbnailPreview" class="relative w-fit">
                    <img :src="thumbnailPreview" alt="Preview"
                        class="h-32 w-auto rounded-xl border border-slate-200 object-cover" />
                    <AppIconButton
                        :icon="Trash2"
                        :label="t('createArticle.removeCoverImage')"
                        variant="danger"
                        size="sm"
                        class="absolute -top-2 -right-2"
                        @click="removeThumbnail" />
                </div>
                <div v-else @click="fileInputRef?.click()"
                    class="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 px-4 py-6 text-sm text-slate-400 transition-all hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50/30">
                    <Upload :size="18" />
                    <span class="font-semibold">{{ t('createArticle.clickToChooseAThumbnail') }}</span>
                </div>
                <input ref="fileInputRef" type="file" accept="image/*" class="hidden"
                    @change="handleFileChange" />
            </div>

            <!-- Trạng thái & Nổi bật -->
            <div class="flex flex-col sm:flex-row gap-6">
                <!-- Trạng thái -->
                <div class="flex items-center gap-4 flex-1">
                    <label class="app-label block">{{ t('common.status2') }}</label>
                    <div class="flex gap-3">
                        <label class="flex items-center gap-2 cursor-pointer">
                            <input type="radio" v-model="form.status" :value="ARTICLE_STATUS.DRAFT"
                                class="accent-blue-500" />
                            <span class="text-sm font-semibold text-slate-600">{{ t('createArticle.draft') }}</span>
                        </label>
                        <label class="flex items-center gap-2 cursor-pointer">
                            <input type="radio" v-model="form.status" :value="ARTICLE_STATUS.PUBLISHED"
                                class="accent-blue-500" />
                            <span class="text-sm font-semibold text-slate-600">{{ t('createArticle.publish') }}</span>
                        </label>
                    </div>
                </div>

                <!-- Nổi bật -->
                <div class="flex items-center gap-4 flex-1">
                    <label class="app-label block">{{ t('common.featured') }}</label>
                    <label class="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" v-model="form.isFeatured" class="sr-only peer" />
                        <div
                            class="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600">
                        </div>
                        <span class="ml-3 text-sm font-semibold text-slate-600">
                            {{ form.isFeatured ? t('createArticle.yes') : t('createArticle.no') }}
                        </span>
                    </label>
                </div>
            </div>

            <!-- Nội dung (WangEditor) -->
            <div class="space-y-1.5">
                <label
                    class="app-label flex items-center gap-2">
                    <FileText :size="13" class="text-blue-500" /> {{ t('common.content') }} <span
                        class="text-red-400">*</span>
                </label>
                <WangEditor ref="editorRef" v-model="form.content"
                    upload-image-url="/api/v1/articles/upload-image" />
                <p v-if="errors.content" class="text-[10px] font-bold text-red-500 ml-1">
                    {{ errors.content }}
                </p>
            </div>
        </div>

        <!-- Footer -->

        <template #footer>
            <div class="flex items-center justify-end gap-3">
                <AppButton :icon="X" variant="secondary" @click="handleClose">
                    {{ t('common.cancel2') }}
                </AppButton>
                <AppButton :icon="Save" :loading="isLoading" @click="handleSubmit">
                    {{ t('common.saveChanges') }}
                </AppButton>
            </div>
        </template>
    </AppModal>
</template>

