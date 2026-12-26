<script setup lang="ts">
import { computed } from 'vue'
import DOMPurify from 'dompurify'

/** Hiển thị nội dung HTML của bài viết, đã lọc script. */
const props = defineProps<{ html: string }>()
const safe = computed(() => DOMPurify.sanitize(props.html))
</script>

<template>
    <div class="post-body leading-relaxed" v-html="safe"></div>
</template>

<style scoped>
.post-body { overflow-wrap: anywhere; }
.post-body :deep(p) { margin: 0.75em 0; }
.post-body :deep(h1) { font-size: 1.6em; font-weight: 800; margin: 0.8em 0 0.4em; }
.post-body :deep(h2) { font-size: 1.35em; font-weight: 700; margin: 0.8em 0 0.4em; }
.post-body :deep(h3) { font-size: 1.15em; font-weight: 700; margin: 0.8em 0 0.4em; }
.post-body :deep(ul) { list-style: disc; padding-left: 1.5em; }
.post-body :deep(ol) { list-style: decimal; padding-left: 1.5em; }
.post-body :deep(a) { color: var(--color-brand); text-decoration: underline; }
.post-body :deep(img), .post-body :deep(video) { max-width: 100%; height: auto; border-radius: 0.75rem; }
.post-body :deep(blockquote) { border-left: 4px solid var(--color-accent-line); padding-left: 1em; color: var(--color-ink-muted); }
.post-body :deep(pre) { overflow-x: auto; background: var(--color-surface-muted); padding: 0.75em 1em; border-radius: 0.75rem; }
.post-body :deep(table) { width: 100%; border-collapse: collapse; }
.post-body :deep(td), .post-body :deep(th) { border: 1px solid var(--color-line); padding: 0.4em 0.6em; }
</style>
