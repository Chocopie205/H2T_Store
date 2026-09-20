/**
 * H2T LifeWear - Core DOM Helper Utilities
 * Cung cấp các tiện ích tạo phần tử DOM an toàn, xử lý event delegation và modal
 */

export const dom = {
  /**
   * Tạo một DOM Element với thuộc tính, class và con
   * @param {string} tag
   * @param {object} attrs
   * @param {Array|string|HTMLElement} children
   * @returns {HTMLElement}
   */
  create(tag, attrs = {}, children = null) {
    const el = document.createElement(tag);

    Object.entries(attrs).forEach(([key, val]) => {
      if (key === 'className' || key === 'class') {
        el.className = val;
      } else if (key === 'style' && typeof val === 'object') {
        Object.assign(el.style, val);
      } else if (key.startsWith('on') && typeof val === 'function') {
        const eventName = key.substring(2).toLowerCase();
        el.addEventListener(eventName, val);
      } else if (val !== null && val !== undefined) {
        el.setAttribute(key, val);
      }
    });

    if (children !== null && children !== undefined) {
      if (Array.isArray(children)) {
        children.forEach(child => {
          if (typeof child === 'string' || typeof child === 'number') {
            el.appendChild(document.createTextNode(String(child)));
          } else if (child instanceof HTMLElement) {
            el.appendChild(child);
          }
        });
      } else if (typeof children === 'string' || typeof children === 'number') {
        el.textContent = String(children);
      } else if (children instanceof HTMLElement) {
        el.appendChild(children);
      }
    }

    return el;
  },

  /**
   * Lắng nghe sự kiện theo cơ chế Event Delegation
   * @param {HTMLElement} parent
   * @param {string} eventType
   * @param {string} selector
   * @param {Function} handler
   */
  on(parent, eventType, selector, handler) {
    if (!parent) return;
    parent.addEventListener(eventType, (e) => {
      const target = e.target.closest(selector);
      if (target && parent.contains(target)) {
        handler.call(target, e, target);
      }
    });
  },

  /**
   * Tìm kiếm một element theo selector
   * @param {string} selector
   * @param {HTMLElement} context
   * @returns {HTMLElement|null}
   */
  qs(selector, context = document) {
    return context.querySelector(selector);
  },

  /**
   * Tìm kiếm tất cả element theo selector
   * @param {string} selector
   * @param {HTMLElement} context
   * @returns {Array<HTMLElement>}
   */
  qsa(selector, context = document) {
    return Array.from(context.querySelectorAll(selector));
  }
};

export default dom;
