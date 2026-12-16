import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { VEGETABLE_BASKET_IMAGE } from '../data/kitchenData';

interface FloatingVegetableBasketProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
  basketRef: React.RefObject<HTMLButtonElement | null>;
  position: { x: number; y: number } | null;
  onPositionChange: React.Dispatch<React.SetStateAction<{ x: number; y: number } | null>>;
  basketCount: number;
  isHidden: boolean;
  hasBottomNav: boolean;
  bottomSafeOffset?: number;
  isHoveringDrop: boolean;
  bounceKey: number;
  onOpenCookingLab: () => void;
}

// Match original PNG aspect ratio: image_0077c50c.png is 1312x1199 (~1.094:1)
const BASKET_SIZE = { width: 78, height: 71 };
const EDGE_MARGIN = 10;
const TOP_SAFE = 44;
const BOTTOM_NAV_SAFE = 84;
const BOTTOM_SUBPAGE_SAFE = 18;
const DRAG_THRESHOLD_PX = 6;
const DOUBLE_CLICK_IGNORE_MS = 320;

export const FloatingVegetableBasket: React.FC<FloatingVegetableBasketProps> = ({
  containerRef,
  basketRef,
  position,
  onPositionChange,
  basketCount,
  isHidden,
  hasBottomNav,
  bottomSafeOffset = 0,
  isHoveringDrop,
  bounceKey,
  onOpenCookingLab,
}) => {
  const [containerSize, setContainerSize] = useState({ width: 393, height: 852 });
  const [isDragging, setIsDragging] = useState(false);
  const [isBouncing, setIsBouncing] = useState(false);

  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startClientX: number;
    startClientY: number;
    startPosX: number;
    startPosY: number;
    hasMoved: boolean;
  }>({
    active: false,
    pointerId: null,
    startClientX: 0,
    startClientY: 0,
    startPosX: 0,
    startPosY: 0,
    hasMoved: false,
  });

  const lastTapTimeRef = useRef<number>(0);

  // Preload transparent basket PNG
  useEffect(() => {
    const img = new Image();
    img.src = VEGETABLE_BASKET_IMAGE;
  }, []);

  // Play gentle bounce animation whenever bounceKey increments
  useEffect(() => {
    if (bounceKey <= 0) return;
    setIsBouncing(true);
    const timer = window.setTimeout(() => setIsBouncing(false), 480);
    return () => window.clearTimeout(timer);
  }, [bounceKey]);

  const clampPosition = useCallback(
    (
      x: number,
      y: number,
      bounds = containerSize,
      bottomSafe = (hasBottomNav ? BOTTOM_NAV_SAFE : BOTTOM_SUBPAGE_SAFE) + bottomSafeOffset
    ) => {
      const minX = EDGE_MARGIN;
      const maxX = Math.max(EDGE_MARGIN, bounds.width - BASKET_SIZE.width - EDGE_MARGIN);
      const minY = TOP_SAFE;
      const maxY = Math.max(TOP_SAFE, bounds.height - bottomSafe - BASKET_SIZE.height);

      return {
        x: Math.min(Math.max(x, minX), maxX),
        y: Math.min(Math.max(y, minY), maxY),
      };
    },
    [containerSize, hasBottomNav, bottomSafeOffset]
  );

  // Track mobile container dimensions; keep position persistent across page switches (NO edge snap)
  useEffect(() => {
    const bottomSafe = (hasBottomNav ? BOTTOM_NAV_SAFE : BOTTOM_SUBPAGE_SAFE) + bottomSafeOffset;
    const updateBounds = () => {
      const el = containerRef.current;
      const width = el ? el.clientWidth : 393;
      const height = el ? el.clientHeight : 852;
      setContainerSize((prev) =>
        prev.width === width && prev.height === height ? prev : { width, height }
      );

      onPositionChange((prev) => {
        if (!prev) {
          return {
            x: EDGE_MARGIN + 4,
            y: Math.max(TOP_SAFE, height - bottomSafe - BASKET_SIZE.height - 6),
          };
        }
        const next = clampPosition(prev.x, prev.y, { width, height }, bottomSafe);
        return next.x === prev.x && next.y === prev.y ? prev : next;
      });
    };

    updateBounds();
    window.addEventListener('resize', updateBounds);
    const observer =
      typeof ResizeObserver !== 'undefined' && containerRef.current
        ? new ResizeObserver(updateBounds)
        : null;
    if (observer && containerRef.current) {
      observer.observe(containerRef.current);
    }
    return () => {
      window.removeEventListener('resize', updateBounds);
      observer?.disconnect();
    };
  }, [containerRef, hasBottomNav, bottomSafeOffset, clampPosition, onPositionChange]);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!position || isHidden) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);

    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startPosX: position.x,
      startPosY: position.y,
      hasMoved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const drag = dragStateRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;

    const dx = e.clientX - drag.startClientX;
    const dy = e.clientY - drag.startClientY;

    if (!drag.hasMoved && Math.hypot(dx, dy) > DRAG_THRESHOLD_PX) {
      drag.hasMoved = true;
      setIsDragging(true);
    }

    if (drag.hasMoved) {
      onPositionChange(clampPosition(drag.startPosX + dx, drag.startPosY + dy));
    }
  };

  const finishInteraction = (e: React.PointerEvent<HTMLButtonElement>, cancelled = false) => {
    const drag = dragStateRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore if already released
    }

    const didDrag = drag.hasMoved;
    dragStateRef.current = {
      active: false,
      pointerId: null,
      startClientX: 0,
      startClientY: 0,
      startPosX: 0,
      startPosY: 0,
      hasMoved: false,
    };
    setIsDragging(false);

    if (cancelled || didDrag) {
      // 拖动结束：保留当前任意释放位置，不吸附边缘，不触发点击
      return;
    }

    // 单击进入烹饪界面；双击不执行额外操作
    const now = Date.now();
    if (now - lastTapTimeRef.current < DOUBLE_CLICK_IGNORE_MS) {
      return;
    }
    lastTapTimeRef.current = now;
    onOpenCookingLab();
  };

  if (!position) return null;

  return (
    <motion.button
      ref={basketRef}
      type="button"
      aria-label="悬浮菜篮子，可自由拖动，单击进入烹饪界面"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenCookingLab();
        }
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(e) => finishInteraction(e, false)}
      onPointerCancel={(e) => finishInteraction(e, true)}
      animate={
        isBouncing
          ? { scale: [1, 1.18, 0.94, 1.06, 1], y: [0, -8, 2, -2, 0] }
          : isHoveringDrop
            ? { scale: 1.14, y: -3 }
            : isDragging
              ? { scale: 1.06, y: -2 }
              : { scale: 1, y: 0 }
      }
      transition={
        isBouncing
          ? { duration: 0.45, ease: 'easeOut' }
          : { type: 'spring', stiffness: 380, damping: 24 }
      }
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        width: `${BASKET_SIZE.width}px`,
        height: `${BASKET_SIZE.height}px`,
      }}
      className={`fixed z-40 bg-transparent border-0 p-0 touch-none select-none focus:outline-none ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      } ${isHidden ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
    >
      <div className="relative w-full h-full bg-transparent flex items-center justify-center">
        {/* 拖入靠近时的柔和绿色光晕 */}
        <div
          aria-hidden="true"
          className={`absolute inset-0.5 rounded-full bg-[#91A982]/50 blur-md pointer-events-none transition-all duration-200 ${
            isHoveringDrop ? 'opacity-100 scale-115' : 'opacity-0 scale-90'
          }`}
        />
        <img
          src={VEGETABLE_BASKET_IMAGE}
          alt="悬浮菜篮子"
          draggable={false}
          style={{
            filter: isHoveringDrop
              ? 'drop-shadow(0 0 14px rgba(145, 169, 130, 0.9))'
              : 'drop-shadow(0 5px 11px rgba(66, 72, 63, 0.22))',
          }}
          className="relative w-full h-full object-contain pointer-events-none select-none transition-[filter] duration-200"
        />
        <span className="absolute -top-0.5 -right-0.5 min-w-[20px] h-[20px] px-1 rounded-full bg-[#E99A68] text-white text-[10.5px] font-bold flex items-center justify-center shadow-sm tabular-nums pointer-events-none">
          {basketCount}
        </span>
        {isHoveringDrop && (
          <span className="absolute -top-6 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-[#5B7350] text-white text-[10px] font-semibold whitespace-nowrap shadow-sm pointer-events-none">
            松手加入
          </span>
        )}
      </div>
    </motion.button>
  );
};
