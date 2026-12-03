/**
 * boundary 章节的富文本白名单清洗。
 * 数据里出现 <b>（intro / lead / chase note）与证物6.3 的 <mark> 高亮，
 * 这里仍按统一白名单处理，防止任何非语义标签或事件属性进入 DOM。
 */

const ALLOWED_TAGS = new Set(['B', 'STRONG', 'I', 'EM', 'BR', 'SPAN', 'MARK', 'A'])
const ALLOWED_ATTRS = new Set(['href', 'target', 'rel', 'class'])
const DROP_TAGS = new Set(['SCRIPT', 'STYLE', 'TEMPLATE', 'IFRAME', 'OBJECT', 'EMBED'])

export function sanitizeRich(html) {
  if (typeof document === 'undefined' || html == null) return ''

  const template = document.createElement('template')
  template.innerHTML = String(html)

  template.content.querySelectorAll('*').forEach((node) => {
    if (DROP_TAGS.has(node.tagName)) {
      node.remove()
      return
    }

    if (!ALLOWED_TAGS.has(node.tagName)) {
      node.replaceWith(...node.childNodes)
      return
    }

    for (const attr of Array.from(node.attributes)) {
      if (!ALLOWED_ATTRS.has(attr.name.toLowerCase())) {
        node.removeAttribute(attr.name)
      }
    }

    if (node.tagName === 'A') {
      node.setAttribute('target', '_blank')
      node.setAttribute('rel', 'noopener noreferrer')
    }
  })

  return template.innerHTML
}

export default sanitizeRich
