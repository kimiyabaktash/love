// Tiny DOM builder. Children may be nodes, strings, arrays or falsy values.
export function el(tag, props = {}, ...children) {
  const node = tag === 'svg' || props.svg ? document.createElementNS('http://www.w3.org/2000/svg', tag) : document.createElement(tag)
  for (const [key, value] of Object.entries(props)) {
    if (value == null || value === false || key === 'svg') continue
    if (key === 'class') node.setAttribute('class', value)
    else if (key === 'dataset') Object.assign(node.dataset, value)
    else if (key.startsWith('on') && typeof value === 'function') node.addEventListener(key.slice(2), value)
    else if (key in node && typeof value !== 'string') node[key] = value
    else node.setAttribute(key, value === true ? '' : value)
  }
  append(node, children)
  return node
}

function append(node, children) {
  for (const child of children.flat(Infinity)) {
    if (child == null || child === false || child === '') continue
    node.append(child instanceof Node ? child : document.createTextNode(String(child)))
  }
}

export const asset = name => `public/assets/${name}`
