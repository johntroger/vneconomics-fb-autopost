// Xem plugin catalogSections trong vite.config.ts: mỗi phần của danh mục là một tệp tải riêng.
declare module '*.json?section=stats' { const value: unknown; export default value; }
declare module '*.json?section=posts' { const value: unknown; export default value; }
declare module '*.json?section=products' { const value: unknown; export default value; }
declare module '*.json?section=courses' { const value: unknown; export default value; }
declare module '*.json?section=glossary' { const value: unknown; export default value; }
