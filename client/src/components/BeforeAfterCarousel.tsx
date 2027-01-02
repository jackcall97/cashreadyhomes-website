import { useEffect, useRef, useState, type TouchEvent, type TransitionEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Photo = {
  src: string;
  srcSet: string;
  width: number;
  height: number;
  alt: string;
};

export type BeforeAfterPair = {
  room: string;
  firstLabel: string;
  before: Photo;
  after: Photo;
};

const GAP = 16;
const TRANSITION = "transform 320ms cubic-bezier(0.22, 0.61, 0.36, 1)";

type Gesture = {
  id: number;
  x: number;
  y: number;
  width: number;
  base: number;
  offset: number;
  axis: "x" | "y" | null;
  samples: { x: number; t: number }[];
};

export default function BeforeAfterCarousel({ pairs }: { pairs: BeforeAfterPair[] }) {
  const count = pairs.length;
  const [active, setActive] = useState(0);
  const [near, setNear] = useState(false);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const position = useRef(1);
  const target = useRef(1);
  const animating = useRef(false);
  const timer = useRef<number | null>(null);
  const gesture = useRef<Gesture | null>(null);
  const suppressClick = useRef(false);

  const logical = (p: number) => ((p - 1) % count + count) % count;
  const transformFor = (p: number, offset = 0) =>
    `translate3d(calc(${-p * 100}% + ${-p * GAP + offset}px), 0, 0)`;

  const clearTimer = () => {
    if (timer.current !== null) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
  };

  const paint = (p: number, offset: number, animate: boolean) => {
    const track = trackRef.current;
    if (!track) return;
    track.style.transition = animate ? TRANSITION : "none";
    track.style.transform = transformFor(p, offset);
  };

  const finish = () => {
    clearTimer();
    animating.current = false;
    position.current = target.current;
    if (position.current === 0 || position.current === count + 1) {
      position.current = logical(position.current) + 1;
      target.current = position.current;
      paint(position.current, 0, false);
      // Commit the reset to the equivalent slide before the next animation.
      if (trackRef.current) void trackRef.current.offsetWidth;
    }
    setActive((current) => {
      const next = logical(position.current);
      return current === next ? current : next;
    });
  };

  const animateTo = (p: number) => {
    clearTimer();
    target.current = p;
    setActive(logical(p));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      paint(p, 0, false);
      finish();
      return;
    }
    paint(p, 0, true);
    animating.current = true;
    timer.current = window.setTimeout(finish, 400);
  };

  // Freeze an interrupted animation at its current visual position.
  const interrupt = () => {
    if (!animating.current) return 0;
    const track = trackRef.current;
    const viewport = viewportRef.current;
    clearTimer();
    animating.current = false;
    if (!track || !viewport) return 0;
    const matrix = new DOMMatrixReadOnly(getComputedStyle(track).transform);
    const width = viewport.clientWidth;
    const destination = target.current;
    const offset = matrix.m41 + destination * (width + GAP);
    position.current = destination;
    if (destination === 0 || destination === count + 1) {
      position.current = logical(destination) + 1;
      target.current = position.current;
    }
    paint(position.current, offset, false);
    if (track) void track.offsetWidth;
    return offset;
  };

  const goTo = (getTarget: (current: number) => number) => {
    // Continue from the current visual position if an earlier animation is running.
    if (gesture.current?.axis === "x") {
      // The active position is already the starting point of this drag.
    } else {
      interrupt();
    }
    gesture.current = null;
    animateTo(getTarget(position.current));
  };

  const prevSlide = () => goTo((p) => p - 1);
  const nextSlide = () => goTo((p) => p + 1);
  const selectSlide = (index: number) => goTo(() => index + 1);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    if (!("IntersectionObserver" in window)) {
      setNear(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: "600px 0px" }
    );
    observer.observe(viewport);
    return () => observer.disconnect();
  }, []);

  useEffect(() => () => clearTimer(), []);

  const onTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    suppressClick.current = false;
    if (e.touches.length !== 1) {
      const hadGesture = gesture.current;
      gesture.current = null;
      if (hadGesture?.axis === "x") animateTo(position.current);
      return;
    }
    const t = e.touches[0];
    gesture.current = {
      id: t.identifier,
      x: t.clientX,
      y: t.clientY,
      width: viewportRef.current?.clientWidth ?? 1,
      base: 0,
      offset: 0,
      axis: null,
      samples: [{ x: t.clientX, t: performance.now() }],
    };
  };

  const onTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    const g = gesture.current;
    if (!g) return;
    if (e.touches.length !== 1) {
      gesture.current = null;
      if (g.axis === "x") animateTo(position.current);
      return;
    }
    const t = Array.from(e.touches).find((touch) => touch.identifier === g.id);
    if (!t) return;
    const dx = t.clientX - g.x;
    const dy = t.clientY - g.y;
    if (!g.axis) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 10) return;
      g.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (g.axis === "x") {
        g.base = interrupt();
      }
    }
    if (g.axis !== "x") return;

    const now = performance.now();
    g.samples.push({ x: t.clientX, t: now });
    while (g.samples.length > 2 && now - g.samples[0].t > 100) g.samples.shift();
    g.offset = Math.max(-g.width, Math.min(g.width, g.base + dx));
    suppressClick.current = true;
    paint(position.current, g.offset, false);
  };

  const release = (e: TouchEvent<HTMLDivElement>, cancelled = false) => {
    const g = gesture.current;
    gesture.current = null;
    if (!g || g.axis !== "x") return;
    const t = Array.from(e.changedTouches).find((touch) => touch.identifier === g.id);
    const dx = t ? t.clientX - g.x : g.offset - g.base;
    const now = performance.now();
    const first = g.samples[0];
    const last = g.samples[g.samples.length - 1];
    const elapsed = last.t - first.t;
    const velocity = elapsed > 0 && now - last.t < 100 ? (last.x - first.x) / elapsed : 0;

    let direction = 0;
    if (!cancelled) {
      const offset = g.base + dx;
      const flick = Math.abs(dx) >= 15 && Math.abs(velocity) >= 0.4;
      if (flick) {
        direction = velocity < 0 ? 1 : -1;
      } else if (Math.abs(offset) >= g.width * 0.2) {
        direction = offset < 0 ? 1 : -1;
      }
    }
    suppressClick.current = true;
    animateTo(position.current + direction);
  };

  const onTransitionEnd = (e: TransitionEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget && e.propertyName === "transform" && animating.current) {
      finish();
    }
  };

  const slides = [
    { index: count - 1, clone: true },
    ...pairs.map((_, index) => ({ index, clone: false })),
    { index: 0, clone: true },
  ];

  return (
    <div
      className="max-w-4xl mx-auto"
      onKeyDown={(e) => {
        if (e.altKey || e.ctrlKey || e.metaKey) return;
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          prevSlide();
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          nextSlide();
        }
      }}
    >
      <div
        ref={viewportRef}
        className="relative overflow-hidden rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1a3d1a]"
        role="group"
        aria-label="Before and after photos"
        tabIndex={0}
        data-swipe="before-after-carousel"
        style={{ touchAction: "pan-y" }}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={(e) => release(e)}
        onTouchCancel={(e) => release(e, true)}
        onPointerDown={() => { suppressClick.current = false; }}
        onClickCapture={(e) => {
          if (suppressClick.current && e.detail !== 0) {
            e.preventDefault();
            e.stopPropagation();
            suppressClick.current = false;
          }
        }}
      >
        <div
          ref={trackRef}
          data-carousel-track=""
          className="flex"
          style={{
            gap: GAP,
            transform: transformFor(1),
            transition: "none",
            willChange: "transform",
          }}
          onTransitionEnd={onTransitionEnd}
        >
          {slides.map(({ index, clone }, slideNumber) => {
            const pair = pairs[index];
            const distance = Math.abs(index - active);
            const adjacent = distance === 0 || distance === 1 || distance === count - 1;
            const hidden = clone || index !== active;
            return (
              <div
                key={slideNumber}
                className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                style={{ flex: "0 0 100%", minWidth: 0 }}
                aria-hidden={hidden}
                data-carousel-slide={index}
                data-carousel-clone={clone ? "true" : undefined}
              >
                {(["before", "after"] as const).map((side) => {
                  const photo = pair[side];
                  return (
                    <div key={side} className="relative rounded-2xl overflow-hidden aspect-[4/3] bg-gray-100">
                      <img
                        src={photo.src}
                        srcSet={photo.srcSet}
                        sizes="(max-width: 639px) calc(100vw - 32px), (max-width: 927px) calc(50vw - 24px), 440px"
                        width={photo.width}
                        height={photo.height}
                        alt={clone ? "" : photo.alt}
                        loading={near && adjacent ? "eager" : "lazy"}
                        decoding="async"
                        draggable={false}
                        className="w-full h-full object-cover select-none"
                      />
                      <div className="before-after-label">{side === "before" ? pair.firstLabel : "AFTER"}</div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
      <div className="text-center mt-4" aria-live="polite">
        <span className="block text-[#1a3d1a] font-bold text-lg">Fishkill, NY: bought as-is, renovated by our team</span>
        <span className="block text-gray-500 text-sm mt-1">
          {pairs[active].room} · {active + 1} of {count}
        </span>
      </div>
      <div className="flex items-center justify-between mt-6">
        <button type="button" aria-label="Previous before and after photos" onClick={prevSlide} className="p-3 rounded-full border-2 border-gray-200 hover:border-[#F5C518] hover:bg-[#F5C518] transition-all group">
          <ChevronLeft className="w-5 h-5 text-gray-600 group-hover:text-[#1a3d1a]" />
        </button>
        <div className="text-center">
          <div className="flex gap-2 justify-center mt-2">
            {pairs.map((pair, i) => (
              <button
                type="button"
                key={i}
                aria-label={`Show ${pair.room.toLowerCase()} photos`}
                aria-pressed={i === active}
                onClick={() => selectSlide(i)}
                className={`w-2.5 h-2.5 rounded-full transition-all ${i === active ? "bg-[#F5C518] w-6" : "bg-gray-300"}`}
              />
            ))}
          </div>
        </div>
        <button type="button" aria-label="Next before and after photos" onClick={nextSlide} className="p-3 rounded-full border-2 border-gray-200 hover:border-[#F5C518] hover:bg-[#F5C518] transition-all group">
          <ChevronRight className="w-5 h-5 text-gray-600 group-hover:text-[#1a3d1a]" />
        </button>
      </div>
    </div>
  );
}
