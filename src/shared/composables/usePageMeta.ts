import { onMounted, onUnmounted, watch } from 'vue'
import type { MaybeRefOrGetter } from 'vue'
import { toValue } from 'vue'

const DEFAULT_SUFFIX = 'GiaPhaOnline'

function setMetaTag(name: string, content: string, attr: 'name' | 'property' = 'name') {
  let el = document.querySelector(`meta[${attr}="${name}"]`) as HTMLMetaElement | null
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, name)
    document.head.appendChild(el)
  }
  el.content = content
}

export function usePageMeta(options: {
  title: MaybeRefOrGetter<string>
  description?: MaybeRefOrGetter<string | undefined>
}) {
  const apply = () => {
    const pageTitle = toValue(options.title)
    const description = toValue(options.description)

    document.title = pageTitle ? `${pageTitle} | ${DEFAULT_SUFFIX}` : DEFAULT_SUFFIX

    if (description) {
      setMetaTag('description', description)
      setMetaTag('og:title', `${pageTitle} | ${DEFAULT_SUFFIX}`, 'property')
      setMetaTag('og:description', description, 'property')
    }
  }

  onMounted(apply)
  watch(() => [toValue(options.title), toValue(options.description)], apply)

  onUnmounted(() => {
    document.title = DEFAULT_SUFFIX
  })
}
