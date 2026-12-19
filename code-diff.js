// Signs are CSS decorations so they never enter the copied CSS.
function renderCodeDiff(block, groups) {
  const fragment = document.createDocumentFragment()
  function append(tag, text, className) {
    const node = document.createElement(tag)
    node.textContent = text
    if (className) node.className = className
    fragment.append(node)
  }
  for (const [selector, before, after] of groups) {
    if (fragment.childNodes.length) fragment.append('\n\n')
    append('span', selector, 'syntax-selector')
    fragment.append(' {\n')
    for (const line of before) append('del', '  '+line+'\n')
    for (const line of after) append('ins', '  '+line+'\n')
    fragment.append('}')
  }
  block.replaceChildren(fragment)
}
