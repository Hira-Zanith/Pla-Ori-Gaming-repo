import { cloneElement, isValidElement } from 'react'
import { translate } from './language.js'

const textAttributes = ['aria-label', 'aria-description', 'title', 'alt', 'placeholder']

/** Translate React's render output, preserving element types, keys, refs and handlers.
 * No DOM mutations or component recreation: an open activity keeps its own reducer.
 * Each component that creates text calls this at its own render boundary.
 */
export function localizeTree(node, language) {
  if (typeof node === 'string') return translate(node, language)
  if (Array.isArray(node)) {
    const result = []
    let text = ''
    const flush = () => { if (text) result.push(translate(text, language)); text = '' }
    for (const [index, child] of node.entries()) {
      if (typeof child === 'string' || typeof child === 'number') text += child
      else {
        flush()
        const localized = localizeTree(child, language)
        // A component can pass static siblings to another component as a
        // nested children array. Give unkeyed siblings stable source positions;
        // keep authored list keys and component identity across languages.
        result.push(isValidElement(localized) && localized.key === null
          ? cloneElement(localized, { key: `__village-${index}` })
          : localized)
      }
    }
    flush()
    return result
  }
  if (!isValidElement(node) || node.props['data-no-translate']) return node
  const props = {}
  if (typeof node.type === 'string') {
    for (const key of textAttributes) {
      if (typeof node.props[key] === 'string') props[key] = translate(node.props[key], language)
    }
  }
  if (Object.hasOwn(node.props, 'children')) {
    const children = localizeTree(node.props.children, language)
    // JSX's static siblings need no keys. Pass them as individual children so
    // React keeps that distinction; nested mapped lists retain their own keys.
    return cloneElement(node, props, ...(Array.isArray(children) ? children : [children]))
  }
  return cloneElement(node, props)
}
