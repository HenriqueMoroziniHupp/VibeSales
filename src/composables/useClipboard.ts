import { shallowRef } from 'vue'

/** Copia texto com feedback visual temporário ("copiado!"). */
export function useClipboard(feedbackMs = 1600) {
  const copied = shallowRef(false)
  let timer: ReturnType<typeof setTimeout> | null = null

  async function copy(text: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // fallback para contextos sem clipboard API
      const textarea = document.createElement('textarea')
      textarea.value = text
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      textarea.remove()
    }
    copied.value = true
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      copied.value = false
    }, feedbackMs)
  }

  return { copied, copy }
}
