/**
 * intake 涓撶敤瀵屾枃鏈櫧鍚嶅崟娓呮礂銆? *
 * 绔犺妭鏁版嵁閲岀殑 html 瀛楁鍙簲鍖呭惈鍘熸枃鐨?<b> / <br> / <em> / <i> / <span> 涓庡畨鍏ㄩ摼鎺ワ紱
 * 杩欓噷鍦ㄦ覆鏌撳墠缁熶竴璧颁竴娆?DOMParser 鐧藉悕鍗曪紝涓嶆妸鏈竻娲楀瓧绗︿覆鐩存帴浜ょ粰 v-html銆? * 鏃?DOM 鐜锛堟瀯寤烘湡/SSR锛夐€€鍖栦负杞箟鍚庣殑绾枃鏈紝鍐呭涓嶄涪澶便€? */

const ALLOWED_ATTRS = {
  A: ['href'],
  B: [],
  BR: [],
  EM: [],
  I: [],
  SPAN: [],
  STRONG: [],
}

const SAFE_HREF = /^(https?:\/\/|#|\/|\.\/|\.\.\/)/i

const ALLOWED_TAG_PATTERN = /<\/?(?:b|strong|em|i|span|br)\s*\/?>/gi
const PLACEHOLDER = '\u0000'

/**
 * 鏃?DOM 鏃剁殑淇濆畧闄嶇骇锛氬厛鎽樺嚭鐧藉悕鍗曟爣绛撅紝杞箟鍏朵綑鏂囨湰锛屽啀鎶婃爣绛炬斁鍥炪€? * 娴忚鍣ㄩ噷濮嬬粓璧?DOMParser 鍒嗘敮锛岃繖鏉″彧鍦ㄦ瀯寤烘湡 / 闈?DOM 鐜鐢熸晥銆? */
function fallbackSanitize(input) {
  const tags = []
  const masked = input.replace(ALLOWED_TAG_PATTERN, (tag) => {
    tags.push(tag.replace(/\s+/g, ' '))
    return `${PLACEHOLDER}${tags.length - 1}${PLACEHOLDER}`
  })

  const escaped = masked
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

  return escaped.replace(
    new RegExp(`${PLACEHOLDER}(\\d+)${PLACEHOLDER}`, 'g'),
    (_, index) => tags[Number(index)],
  )
}

function scrub(parent) {
  const doc = parent.ownerDocument
  if (!doc) return

  Array.from(parent.childNodes).forEach((node) => {
    if (node.nodeType === 3) return // text
    if (node.nodeType !== 1) {
      node.remove()
      return
    }

    const tag = node.tagName
    const allowed = ALLOWED_ATTRS[tag]

    if (!allowed) {
      // 闈炵櫧鍚嶅崟鏍囩锛氫繚鐣欐枃瀛楋紝涓㈡帀鏍囩銆?      const text = node.textContent || ''
      node.replaceWith(doc.createTextNode(text))
      return
    }

    Array.from(node.attributes).forEach((attr) => {
      const name = attr.name.toLowerCase()
      if (!allowed.includes(name)) {
        node.removeAttribute(attr.name)
        return
      }
      if (name === 'href' && !SAFE_HREF.test(attr.value || '')) {
        node.removeAttribute('href')
      }
    })

    scrub(node)
  })
}

export function sanitizeHtml(input) {
  if (typeof input !== 'string' || input.length === 0) return ''

  if (typeof window === 'undefined' || typeof window.DOMParser !== 'function') {
    return fallbackSanitize(input)
  }

  try {
    const doc = new window.DOMParser().parseFromString(
      `<body>${input}</body>`,
      'text/html',
    )
    if (!doc.body) return fallbackSanitize(input)
    scrub(doc.body)
    return doc.body.innerHTML
  } catch (error) {
    return fallbackSanitize(input)
  }
}

export default sanitizeHtml

