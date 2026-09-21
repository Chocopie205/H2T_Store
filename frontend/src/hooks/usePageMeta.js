import { useEffect } from 'react';

/**
 * Hook quản lý tiêu đề, mô tả SEO và class của html/body theo từng trang
 * @param {object} options
 * @param {string} options.title - Tiêu đề trang
 * @param {string} [options.description] - Mô tả meta description
 * @param {string} [options.htmlClass] - Class gắn thêm trên thẻ <html> (ví dụ 'scroll-smooth')
 * @param {string} [options.bodyClass] - Class gắn trên thẻ <body>
 */
export function usePageMeta({
  title,
  description,
  htmlClass = 'scroll-smooth',
  bodyClass = 'bg-white text-ink font-sans antialiased min-h-screen flex flex-col selection:bg-sand/20 selection:text-ink',
} = {}) {
  useEffect(() => {
    if (title) {
      document.title = title;
    }

    if (description) {
      let metaDesc = document.querySelector('meta[name="description"]');
      if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.name = 'description';
        document.head.appendChild(metaDesc);
      }
      metaDesc.content = description;
    }

    const prevHtmlClass = document.documentElement.className;
    const prevBodyClass = document.body.className;

    if (htmlClass) {
      document.documentElement.className = htmlClass;
    }

    if (bodyClass) {
      document.body.className = bodyClass;
    }

    return () => {
      document.documentElement.className = prevHtmlClass;
      document.body.className = prevBodyClass;
    };
  }, [title, description, htmlClass, bodyClass]);
}

export default usePageMeta;
