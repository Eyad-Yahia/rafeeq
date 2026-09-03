import { useEffect } from "react";
import { useAccessibilityStore } from "../store/useAccessibilityStore";

export function useAccessibilityDOMInjection() {
  const textSize = useAccessibilityStore(state => state.textSize);
  const fontType = useAccessibilityStore(state => state.fontType);
  const highlightMode = useAccessibilityStore(state => state.highlightMode);
  const textMagnifier = useAccessibilityStore(state => state.textMagnifier);
  const contrast = useAccessibilityStore(state => state.contrast);
  const saturation = useAccessibilityStore(state => state.saturation);
  const readingRuler = useAccessibilityStore(state => state.readingRuler);
  const readingMaskType = useAccessibilityStore(state => state.readingMaskType);
  const focusRing = useAccessibilityStore(state => state.focusRing);
  const pauseAnimations = useAccessibilityStore(state => state.pauseAnimations);
  const hideImages = useAccessibilityStore(state => state.hideImages);
  const muteMedia = useAccessibilityStore(state => state.muteMedia);
  const lineHeight = useAccessibilityStore(state => state.lineHeight);
  const letterSpacing = useAccessibilityStore(state => state.letterSpacing);
  const wordSpacing = useAccessibilityStore(state => state.wordSpacing);
  const largeCursor = useAccessibilityStore(state => state.largeCursor);
  const colorCorrection = useAccessibilityStore(state => state.colorCorrection);

  useEffect(() => {
    document.documentElement.style.fontSize = `${textSize}%`;
  }, [textSize]);

  useEffect(() => {
    const classes = [
      { state: contrast === "invert", className: "acc-invert" },
      { state: contrast === "light", className: "acc-light-mode" },
      { state: contrast === "yellow-black", className: "acc-yellow-black" },
      { state: saturation === "mono", className: "acc-grayscale" },
      { state: fontType === "dyslexia", className: "acc-dyslexia" },
      { state: fontType === "legible", className: "acc-legible" },
      { state: highlightMode === "links" || highlightMode === "both", className: "acc-highlight-links" },
      { state: highlightMode === "headers" || highlightMode === "both", className: "acc-highlight-headers" },
      { state: pauseAnimations, className: "acc-pause-animations" },
      { state: hideImages, className: "acc-hide-images" },
      { state: focusRing, className: "acc-focus-ring" },
      { state: lineHeight === 1, className: "acc-line-height-1" },
      { state: lineHeight === 2, className: "acc-line-height-2" },
      { state: letterSpacing === 1, className: "acc-letter-spacing-1" },
      { state: letterSpacing === 2, className: "acc-letter-spacing-2" },
      { state: letterSpacing === 3, className: "acc-letter-spacing-3" },
      { state: wordSpacing === 1, className: "acc-word-spacing-1" },
      { state: wordSpacing === 2, className: "acc-word-spacing-2" },
      { state: wordSpacing === 3, className: "acc-word-spacing-3" },
    ];
    classes.forEach(({ state, className }) => {
      if (state) document.documentElement.classList.add(className);
      else document.documentElement.classList.remove(className);
    });
  }, [contrast, saturation, fontType, highlightMode, pauseAnimations, hideImages, focusRing, lineHeight, letterSpacing, wordSpacing]);

  useEffect(() => {
    const classNames = [
      "acc-large-cursor-black",
      "acc-large-cursor-white"
    ];
    document.documentElement.classList.remove(...classNames);
    if (largeCursor === "big-black") document.documentElement.classList.add("acc-large-cursor-black");
    if (largeCursor === "big-white") document.documentElement.classList.add("acc-large-cursor-white");
  }, [largeCursor]);

  useEffect(() => {
    const classNames = [
      "acc-color-correction-protanopia",
      "acc-color-correction-deuteranopia",
      "acc-color-correction-tritanopia"
    ];
    document.documentElement.classList.remove(...classNames);
    if (colorCorrection !== "none") {
      document.documentElement.classList.add(`acc-color-correction-${colorCorrection}`);
    }
  }, [colorCorrection]);

  useEffect(() => {
    if (hideImages) {
      document.querySelectorAll("a").forEach(link => {
        const imgs = link.querySelectorAll("img, picture");
        if (imgs.length > 0 && link.textContent?.trim() === "") {
          link.setAttribute("data-acc-hidden", "true");
          link.setAttribute("aria-hidden", "true");
          link.setAttribute("tabindex", "-1");
        }
      });
    } else {
      document.querySelectorAll('a[data-acc-hidden="true"]').forEach(link => {
        link.removeAttribute("data-acc-hidden");
        link.removeAttribute("aria-hidden");
        link.removeAttribute("tabindex");
      });
    }
  }, [hideImages]);

  useEffect(() => {
    const updateMedia = () => {
      document.querySelectorAll("video, audio").forEach(el => {
        (el as HTMLMediaElement).muted = muteMedia;
      });
    };
    
    updateMedia();

    if (muteMedia) {
      let timeoutId: number | null = null;
      const observer = new MutationObserver((mutations) => {
        let shouldUpdate = false;
        for (const mutation of mutations) {
          if (mutation.addedNodes.length > 0) {
            for (let i = 0; i < mutation.addedNodes.length; i++) {
              const node = mutation.addedNodes[i];
              if (node.nodeName === 'VIDEO' || node.nodeName === 'AUDIO') {
                shouldUpdate = true;
              } else if (node.nodeType === 1 && (node as Element).querySelectorAll("video, audio").length > 0) {
                shouldUpdate = true;
              }
            }
          }
        }
        if (shouldUpdate) {
          if (timeoutId) window.clearTimeout(timeoutId);
          timeoutId = window.setTimeout(() => updateMedia(), 200);
        }
      });
      observer.observe(document.body, { childList: true, subtree: true });
      return () => {
        observer.disconnect();
        if (timeoutId) window.clearTimeout(timeoutId);
      };
    }
  }, [muteMedia]);

  useEffect(() => {
    if (!textMagnifier) return;

    let magnifiedElement: HTMLElement | null = null;

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target || target === document.body || target === document.documentElement) return;
      
      if (target.closest('[role="dialog"]') || target.closest('[aria-modal="true"]')) return;

      const validTags = ['P', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'SPAN', 'A', 'BUTTON', 'LI', 'LABEL'];
      if (validTags.includes(target.nodeName)) {
        magnifiedElement = target;
        target.classList.add('acc-magnified-element');
      }
    };

    const handleMouseOut = (e: MouseEvent) => {
      if (magnifiedElement) {
        magnifiedElement.classList.remove('acc-magnified-element');
        magnifiedElement = null;
      }
    };

    document.addEventListener('mouseover', handleMouseOver);
    document.addEventListener('mouseout', handleMouseOut);

    return () => {
      document.removeEventListener('mouseover', handleMouseOver);
      document.removeEventListener('mouseout', handleMouseOut);
      if (magnifiedElement) {
        magnifiedElement.classList.remove('acc-magnified-element');
      }
    };
  }, [textMagnifier]);
}
