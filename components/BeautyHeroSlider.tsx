"use client";

import Link from 'next/link';
import { useEffect, useState } from 'react';

type Slide = {
  id: string | number;
  image: string;
  desktopImage?: string | null;
  mobileImage?: string | null;
  showDesktop?: boolean;
  showMobile?: boolean;
  link?: string | null;
};

const fallbackSlides: Slide[] = [
  { id: 'default-1', image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1800&q=90', link: '/booking' },
  { id: 'default-2', image: 'https://images.unsplash.com/photo-1552693673-1bf958298935?auto=format&fit=crop&w=1800&q=90', link: '/services' },
  { id: 'default-3', image: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1800&q=90', link: '/services?category=wedding' },
];

export default function BeautyHeroSlider({ slides = [] }: { slides?: Slide[] }) {
  const items = slides.length ? slides : fallbackSlides;
  const [isMobile, setIsMobile] = useState(false);
  const visibleItems = items.filter(slide => isMobile ? slide.showMobile !== false : slide.showDesktop !== false);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [touchStart, setTouchStart] = useState<number | null>(null);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 700px)');
    const update = () => setIsMobile(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => { setActive(0); }, [isMobile]);

  useEffect(() => {
    if (paused || visibleItems.length < 2) return;
    const timer = window.setInterval(() => setActive(current => (current + 1) % visibleItems.length), 5500);
    return () => window.clearInterval(timer);
  }, [paused, visibleItems.length]);

  const goTo = (index: number) => setActive((index + visibleItems.length) % visibleItems.length);
  const next = () => goTo(active + 1);
  const prev = () => goTo(active - 1);

  return (
    <section
      className="beauty-hero beauty-hero-slider beauty-hero-image-only"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={e => setTouchStart(e.changedTouches[0]?.clientX ?? null)}
      onTouchEnd={e => {
        if (touchStart === null) return;
        const end = e.changedTouches[0]?.clientX ?? touchStart;
        const distance = end - touchStart;
        if (Math.abs(distance) > 45) (distance < 0 ? next : prev)();
        setTouchStart(null);
      }}
      aria-roledescription="carousel"
      aria-label="Featured beauty images"
    >
      {visibleItems.map((slide, index) => (
        <div key={slide.id} className={'beauty-hero-slide' + (index === active ? ' is-active' : '') + (slide.showDesktop === false ? ' no-desktop' : '') + (slide.showMobile === false ? ' no-mobile' : '')} aria-hidden={index !== active}>
          <Link href={slide.link || '/booking'} className="beauty-hero-image-only-link" tabIndex={index === active ? 0 : -1} aria-label="View beauty services">
            <picture>
              <source media="(max-width: 700px)" srcSet={slide.mobileImage || slide.image} />
              <img src={slide.desktopImage || slide.image} alt="The Royal Beauty at-home beauty services" fetchPriority={index === 0 ? 'high' : 'auto'} loading={index === 0 ? 'eager' : 'lazy'} decoding="async" />
            </picture>
          </Link>
        </div>
      ))}
      {visibleItems.length > 1 && (
        <>
          <button type="button" className="beauty-hero-arrow beauty-hero-prev" onClick={prev} aria-label="Previous slide">‹</button>
          <button type="button" className="beauty-hero-arrow beauty-hero-next" onClick={next} aria-label="Next slide">›</button>
          <div className="beauty-hero-dots" role="tablist" aria-label="Hero slides">
            {visibleItems.map((slide, index) => (
              <button key={slide.id} type="button" className={'beauty-hero-dot' + (index === active ? ' is-active' : '')} onClick={() => goTo(index)} aria-label={'Go to slide ' + (index + 1)} aria-selected={index === active} role="tab" />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
