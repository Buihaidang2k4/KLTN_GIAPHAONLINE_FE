<script setup lang="ts">
import { ref, shallowRef, onBeforeUnmount, watch } from 'vue'
import '@wangeditor/editor/dist/css/style.css'
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
import { i18nChangeLanguage } from '@wangeditor/editor'
import { notify } from '@/shared/utils/notify'
import { t } from '@/shared/i18n'

// Chuyển ngôn ngữ sang tiếng Việt cho thân thiện
i18nChangeLanguage('en')

const props = defineProps({
    modelValue: {
        type: String,
        default: '<p><br></p>',
    },
    readOnly: {
        type: Boolean,
        default: false,
    },
    placeholder: {
        type: String,
        default: t('wangEditorTemplate.startWritingGenealogyContentOr'),
    },
    /** Tải một tệp lên và trả về đường dẫn; không truyền thì chỉ chèn ảnh/video bằng link. */
    upload: {
        type: Function as unknown as () => ((file: File) => Promise<string>) | undefined,
        default: undefined,
    },
})

const emit = defineEmits([
    'update:modelValue',
    'change',
    'focus',
    'blur',
])

const editorRef = shallowRef()
const valueHtml = ref(props.modelValue)

// Theo dõi thay đổi từ bên ngoài
watch(() => props.modelValue, (val) => {
    if (val !== valueHtml.value) valueHtml.value = val || '<p><br></p>'
})

// Cấu hình Toolbar (Thanh công cụ)
const toolbarConfig = {
    // Loại bỏ các phím không cần thiết nếu muốn, ở đây tôi để mặc định để full chức năng
    // Chưa có API tải file vào nội dung: chỉ chèn ảnh/video bằng đường dẫn
    excludeKeys: props.upload ? [] : [
        'uploadImage',
        'uploadVideo'
    ],
    insertKeys: {
        index: 5,
        keys: ['fontSize', 'fontFamily', 'lineHeight']
    }
}

function warnUploadUnsupported() {
    notify.warning(t('wangEditorTemplate.theFileWasNotAdded'), t('wangEditorTemplate.insertTheImageByLink'))
}

async function uploadImage(file: File, insert: (url: string, alt?: string, href?: string) => void) {
    if (!props.upload) return warnUploadUnsupported()
    try {
        insert(await props.upload(file), file.name, '')
    } catch {
        // lỗi đã được http-client hoặc nơi gọi hiển thị
    }
}

async function uploadVideo(file: File, insert: (url: string, poster?: string) => void) {
    if (!props.upload) return warnUploadUnsupported()
    try {
        insert(await props.upload(file), '')
    } catch {
        // lỗi đã được http-client hoặc nơi gọi hiển thị
    }
}

// Cấu hình Editor (Trình soạn thảo)
const editorConfig = {
    placeholder: props.placeholder,
    readOnly: props.readOnly,
    autoFocus: false,
    scroll: true,

    // Cấu hình Menu chi tiết
    MENU_CONF: {
        // Cấu hình font chữ phong phú cho gia phả
        fontFamily: {
            fontFamilyList: [
                'Inter', 'Arial', 'Tahoma', 'Verdana',
                { text: 'Times New Roman', value: 'Times New Roman' },
                { text: 'Garamond', value: 'Garamond' },
                'Courier New', 'Microsoft YaHei'
            ],
        },
        fontSize: {
            fontSizeList: ['12px', '14px', '16px', '18px', '20px', '24px', '32px', '40px'],
        },
        lineHeight: {
            lineHeightList: ['1', '1.2', '1.5', '2', '2.5'],
        },
        // Màu sắc phối hợp với tông Amber/Slate của hệ thống
        color: {
            colors: ['#000000', '#333333', '#666666', '#999999', '#d4a017', '#b45309', '#be123c', '#1d4ed8'],
        },

        // Kéo thả hoặc dán file: báo rõ thay vì chèn dữ liệu base64 sẽ bị máy chủ lọc bỏ khi lưu
        uploadImage: {
            customUpload: uploadImage,
            base64LimitSize: 0,
        },
        uploadVideo: {
            customUpload: uploadVideo,
        },

        // Cấu hình Code blocks
        codeSelectLang: {
            codeLangs: [
                { text: 'HTML', value: 'html' },
                { text: 'Java', value: 'java' },
                { text: 'Javascript', value: 'javascript' },
                { text: 'SQL', value: 'sql' },
            ],
        },
    },
}

// Event handlers
function handleCreated(editor: any) {
    editorRef.value = editor
}

function handleChange(editor: any) {
    const html = editor.getHtml()
    valueHtml.value = html
    emit('update:modelValue', html)
    emit('change', html)
}

// Cleanup khi component bị hủy
onBeforeUnmount(() => {
    const editor = editorRef.value
    if (editor == null) return
    editor.destroy()
})

// Methods expose ra ngoài
defineExpose({
    getHtml: () => valueHtml.value,
    setHtml: (html: string) => { valueHtml.value = html },
    clear: () => { valueHtml.value = '<p><br></p>' }
})
</script>

<template>
    <div class="editor-wrapper shadow-sm border border-slate-200 rounded-2xl overflow-hidden bg-white flex flex-col">
        <!-- Thanh công cụ với màu sắc đồng bộ -->
        <Toolbar class="border-b border-slate-100 bg-slate-50/50" :editor="editorRef" :defaultConfig="toolbarConfig"
            mode="default" />

        <!-- Vùng soạn thảo -->
        <Editor style="height: 500px; overflow-y: hidden;" v-model="valueHtml" :defaultConfig="editorConfig"
            mode="default" @onCreated="handleCreated" @onChange="handleChange" />

        <!-- Thanh trạng thái nhỏ bên dưới -->
        <div
            class="px-4 py-2 bg-slate-50 border-t border-slate-100 flex justify-between items-center text-[10px] text-slate-400 font-medium uppercase tracking-wider">
            <div class="flex gap-4">
                <span>{{ t('wangEditorTemplate.advancedContentEditor') }}</span>
                <span v-if="editorRef">Words: {{ editorRef.getText().length }}</span>
            </div>
            <div class="flex items-center gap-1">
                <div class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                {{ t('templateEditor.ready') }}
            </div>
        </div>
    </div>
</template>

<style scoped>
/* Tinh chỉnh UI cho giống một ứng dụng cao cấp */
.editor-wrapper {
    transition: all 0.3s ease;
}

.editor-wrapper:focus-within {
    border-color: #f59e0b;
    /* Amber 500 */
    box-shadow: 0 10px 15px -3px rgba(245, 158, 11, 0.1);
}

/* Tùy chỉnh toolbar của wangEditor */
:deep(.w-e-toolbar) {
    padding: 4px;
    background-color: transparent !important;
}

:deep(.w-e-toolbar-item) {
    border-radius: 6px;
    margin: 1px;
}

:deep(.w-e-toolbar-item:hover) {
    background-color: #fffbeb !important;
    /* Amber 50 */
}

/* Tùy chỉnh vùng nội dung */
:deep(.w-e-text-container) {
    background-color: #fff !important;
}

:deep(.w-e-text-placeholder) {
    font-style: italic;
    top: 20px;
    left: 20px;
}

:deep(.w-e-scroll) {
    padding: 10px 20px;
}

/* Typography cho nội dung */
:deep(.w-e-text-container [data-slate-editor]) {
    line-height: 1.6;
    font-size: 15px;
    color: #334155;
}

:deep(.w-e-text-container h1) {
    font-size: 2em;
    font-weight: 800;
    color: #1e293b;
    margin-bottom: 0.5em;
}

:deep(.w-e-text-container h2) {
    font-size: 1.5em;
    font-weight: 700;
    color: #1e293b;
    margin-bottom: 0.4em;
}

:deep(.w-e-text-container blockquote) {
    border-left: 4px solid #f59e0b;
    padding-left: 1em;
    color: #64748b;
    font-style: italic;
    background: #fffbeb;
    padding: 10px 20px;
    margin: 1em 0;
}

/* Table styling */
:deep(.w-e-text-container table) {
    border-collapse: collapse;
    margin: 10px 0;
    width: 100%;
}

:deep(.w-e-text-container table td),
:deep(.w-e-text-container table th) {
    border: 1px solid #e2e8f0;
    padding: 8px;
    min-width: 50px;
}

:deep(.w-e-text-container table th) {
    background-color: #f8fafc;
    font-weight: bold;
}
</style>