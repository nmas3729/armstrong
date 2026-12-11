"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import PhotoLightbox, {
  type LightboxPhoto,
} from "@/components/PhotoLightbox";

type CoverState = {
  currentIndex: number;
  previousIndex: number | null;
};

export default function CollectionPhotoCard({
  photos,
  title,
  index,
}: {
  photos: readonly LightboxPhoto[];
  title: string;
  index: string;
}) {
  const [cover, setCover] = useState<CoverState>({
    currentIndex: 0,
    previousIndex: null,
  });
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isCardInView, setIsCardInView] = useState(true);
  const [isDocumentVisible, setIsDocumentVisible] = useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const returnFocusRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const button = buttonRef.current;
    if (!button || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsCardInView(entry.isIntersecting),
      { rootMargin: "150px" },
    );
    observer.observe(button);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setPrefersReducedMotion(mediaQuery.matches);
    updatePreference();
    mediaQuery.addEventListener("change", updatePreference);
    return () => mediaQuery.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    const updateVisibility = () =>
      setIsDocumentVisible(document.visibilityState === "visible");
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    return () =>
      document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  useEffect(() => {
    if (
      isHovered ||
      isFocused ||
      lightboxIndex !== null ||
      !isCardInView ||
      !isDocumentVisible ||
      prefersReducedMotion ||
      photos.length < 2
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setCover((current) => ({
        previousIndex: current.currentIndex,
        currentIndex: (current.currentIndex + 1) % photos.length,
      }));
    }, 4000);
    return () => window.clearInterval(timer);
  }, [
    isDocumentVisible,
    isCardInView,
    isFocused,
    isHovered,
    lightboxIndex,
    photos.length,
    prefersReducedMotion,
  ]);

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);
  const coverIndices =
    cover.previousIndex === null
      ? [cover.currentIndex]
      : [cover.previousIndex, cover.currentIndex];

  return (
    <article className="category-card">
      <button
        className="collection-card-button"
        ref={buttonRef}
        type="button"
        aria-label={`View all ${photos.length} ${
          photos.length === 1 ? "photo" : "photos"
        } in ${title.toLowerCase()}`}
        aria-haspopup="dialog"
        onClick={() => {
          returnFocusRef.current = buttonRef.current;
          setLightboxIndex(cover.currentIndex);
        }}
        onPointerEnter={() => setIsHovered(true)}
        onPointerLeave={() => setIsHovered(false)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
      >
        <span className="category-title">{title}</span>
        <span className="category-image-wrap collection-image-wrap">
          <span className="collection-image-stack">
            {coverIndices.map((photoIndex) => {
              const photo = photos[photoIndex];
              return (
                <Image
                  key={photo.src}
                  className={`category-image collection-cover-image${photoIndex === cover.currentIndex ? " collection-cover-image-active" : ""}`}
                  src={photo.src}
                  alt={photoIndex === cover.currentIndex ? photo.alt : ""}
                  aria-hidden={photoIndex !== cover.currentIndex}
                  fill
                  sizes="(max-width: 700px) 92vw, (max-width: 1050px) 45vw, 30vw"
                  loading="lazy"
                />
              );
            })}
          </span>
          <span className="category-index" aria-hidden="true">
            {index}
          </span>
          <span className="collection-card-meta" aria-hidden="true">
            <span className="collection-card-hint">
              View all {photos.length}{" "}
              {photos.length === 1 ? "photo" : "photos"}
            </span>
            <span className="collection-card-counter">
              {cover.currentIndex + 1} / {photos.length}
            </span>
          </span>
        </span>
      </button>
      {lightboxIndex !== null && (
        <PhotoLightbox
          photos={photos}
          title={`${title} photos`}
          selectedIndex={lightboxIndex}
          onIndexChange={setLightboxIndex}
          onClose={closeLightbox}
          returnFocusRef={returnFocusRef}
          showCounter
        />
      )}
    </article>
  );
}
