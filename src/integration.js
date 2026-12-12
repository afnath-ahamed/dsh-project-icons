// Narrows the plugin to the workspace row's own icon slot. The native row keeps
// its markup, click handlers and title; the plugin only swaps the icon content
// and restores it on dispose.
const ROW = '[data-row-key^="workspace:"]'
const WRAPPER = 'data-dsh-project-icon-wrapper'

export function integrate(ctx, api) {
  const menu = ctx.contextMenus.register({
    id: 'dsh-project-icons.customize',
    target: 'workspace',
    order: 100,
    resolve: ({ workspaceId, displayTitle }) => workspaceId
      ? [{
          id: 'customize',
          label: api.label(),
          icon: { key: 'dsh-project-icons.edit' },
          run: () => api.open(workspaceId, displayTitle || ''),
        }]
      : [],
  })

  function iconHolder(row) {
    // First span of the row owns the folder glyph in the confirmed DOM.
    const span = row.querySelector(':scope > span')
    return span || row.firstElementChild
  }

  function decorate(row) {
    const id = row.dataset.rowKey.slice('workspace:'.length)
    const style = api.get(id)
    const holder = iconHolder(row)
    if (!holder) return
    let wrapper = holder.querySelector(`[${WRAPPER}]`)
    const visible = style && (style.kind !== 'default' || style.color)
    if (!visible) {
      wrapper?.remove()
      holder.querySelector(':scope > svg')?.removeAttribute('data-dsh-project-hidden')
      holder.removeAttribute('data-dsh-project-color')
      return
    }
    if (!wrapper) {
      wrapper = document.createElement('span')
      wrapper.setAttribute(WRAPPER, '')
      wrapper.className = 'dsh-project-icon'
      const native = holder.querySelector(':scope > svg')
      if (native) native.setAttribute('data-dsh-project-hidden', '')
      holder.append(wrapper)
    }
    // Re-render only on change: the observer watches our own mutations too,
    // so unconditional replaceChildren would loop forever.
    const signature = `${style.kind}:${style.value}:${style.color || ''}:${style.round ? 1 : 0}`
    if (wrapper.dataset.dshProjectStyle !== signature) {
      wrapper.dataset.dshProjectStyle = signature
      wrapper.replaceChildren(api.render(style, 16))
    }
    if (style.color) holder.setAttribute('data-dsh-project-color', style.color)
    else holder.removeAttribute('data-dsh-project-color')
  }

  function refresh() {
    for (const row of document.querySelectorAll(ROW)) decorate(row)
  }

  const observer = new MutationObserver(() => refresh())
  observer.observe(document.body, { childList: true, subtree: true })
  refresh()

  return {
    refresh,
    dispose() {
      observer.disconnect()
      menu?.()
      for (const wrapper of document.querySelectorAll(`[${WRAPPER}]`)) wrapper.remove()
      for (const hidden of document.querySelectorAll('[data-dsh-project-hidden]')) hidden.removeAttribute('data-dsh-project-hidden')
      for (const colored of document.querySelectorAll('[data-dsh-project-color]')) colored.removeAttribute('data-dsh-project-color')
    },
  }
}
