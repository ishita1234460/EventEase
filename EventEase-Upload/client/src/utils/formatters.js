import { useEffect, useRef, useState } from 'react';

export const CATEGORY_STYLES = {
  Technology: {
    gradient: 'linear-gradient(135deg, #2563EB 0%, #7C3AED 100%)',
    bg: '#EFF6FF',
    color: '#2563EB',
    icon: 'bi-cpu-fill',
  },
  Hackathon: {
    gradient: 'linear-gradient(135deg, #7C3AED 0%, #EC4899 100%)',
    bg: '#F3E8FF',
    color: '#7C3AED',
    icon: 'bi-code-slash',
  },
  Cultural: {
    gradient: 'linear-gradient(135deg, #FF4D8D 0%, #FF7A00 100%)',
    bg: '#FFF1F6',
    color: '#E11D48',
    icon: 'bi-music-note-beamed',
  },
  Sports: {
    gradient: 'linear-gradient(135deg, #2563EB 0%, #06B6D4 100%)',
    bg: '#ECFEFF',
    color: '#0284C7',
    icon: 'bi-trophy-fill',
  },
  Photography: {
    gradient: 'linear-gradient(135deg, #FF7A00 0%, #F59E0B 100%)',
    bg: '#FFF7ED',
    color: '#EA580C',
    icon: 'bi-camera-fill',
  },
  Entrepreneurship: {
    gradient: 'linear-gradient(135deg, #4F46E5 0%, #2563EB 100%)',
    bg: '#EEF2FF',
    color: '#4338CA',
    icon: 'bi-rocket-takeoff-fill',
  },
  Dance: {
    gradient: 'linear-gradient(135deg, #FF4D8D 0%, #7C3AED 100%)',
    bg: '#FDF2F8',
    color: '#DB2777',
    icon: 'bi-stars',
  },
  'Art & Design': {
    gradient: 'linear-gradient(135deg, #9333EA 0%, #FF4D8D 100%)',
    bg: '#FAF5FF',
    color: '#9333EA',
    icon: 'bi-palette-fill',
  },
};

export function getCategoryStyle(category) {
  return (
    CATEGORY_STYLES[category] || {
      gradient: 'linear-gradient(135deg, #7C3AED 0%, #2563EB 100%)',
      bg: '#EDE9FE',
      color: '#7C3AED',
      icon: 'bi-calendar-event',
    }
  );
}

export function formatEventDate(dateString) {
  if (!dateString) return 'TBA';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function useCountUp(target, duration = 1200) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const end = Number(target) || 0;
    if (end === 0) {
      setCount(0);
      return;
    }
    let startTime = null;
    let rafId;

    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * end));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setCount(end);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target, duration]);

  return count;
}

export function useScrollReveal(trigger = true) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.95) {
      el.classList.add('revealed');
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: '0px 0px 80px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [trigger]);

  return ref;
}
