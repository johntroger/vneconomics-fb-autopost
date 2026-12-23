import { useEffect, useRef, useState } from 'react';

/** true từ lúc phần tử sắp vào màn hình, để khối phía dưới chỉ gọi mạng khi cần. */
export function useSeen<T extends Element>(margin = '500px') {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    if (!('IntersectionObserver' in window)) return setSeen(true);
    const io = new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && setSeen(true), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [seen, margin]);
  return { ref, seen };
}
