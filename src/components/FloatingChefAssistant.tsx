import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CHEF_HAT_IMAGE, CHEF_HUMAN_IMAGE } from '../data/kitchenData';
import type { AssistantForm } from '../types/kitchen';

interface FloatingChefAssistantProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
  form: AssistantForm;
  isChatOpen: boolean;
  isHidden?: boolean;
  bottomSafeOffset?: number;
  onToggleForm: () => void;
  onOpenChat: () => void;
}

// Match original PNG aspect ratios separately per form:
// chef_hat_13dc4ac8.png: 435x394 (~1.10:1)
// chef_character1_49b4b221.png: 1280x1824 (~0.702:1)
const HAT_SIZE = { width: 68, height: 62 };
const HUMAN_SIZE = { width: 184, height: 262 };
const EDGE_MARGIN = 12;
const TOP_SAFE = 48;
const BOTTOM_NAV_SAFE = 84;
const DRAG_THRESHOLD_PX = 6;
const DOUBLE_TAP_WINDOW_MS = 250;

export const FloatingChefAssistant: React.FC<FloatingChefAssistantProps> = ({
  containerRef,
  form,
  isChatOpen,
  isHidden = false,
  bottomSafeOffset = 0,
  onToggleForm,
  onOpenChat,
}) => {
  const [containerSize, setContainerSize] = useState({ width: 393, height: 852 });
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);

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

  const clickTimerRef = useRef<number | null>(null);

  // Preload both transparent PNG assets so morphing never flickers or stalls
  useEffect(() => {
    const hatPreload = new Image();
    hatPreload.src = CHEF_HAT_IMAGE;
    const humanPreload = new Image();
    humanPreload.src = CHEF_HUMAN_IMAGE;
  }, []);

  const getSizeForForm = useCallback((targetForm: AssistantForm) => {
    return targetForm === 'hat' ? HAT_SIZE : HUMAN_SIZE;
  }, []);

  const clampPosition = useCallback(
    (x: number, y: number, targetForm: AssistantForm, bounds: { width: number; height: number }) => {
      const { width, height } = getSizeForForm(targetForm);
      const minX = EDGE_MARGIN;
      const maxX = Math.max(EDGE_MARGIN, bounds.width - width - EDGE_MARGIN);
      const minY = TOP_SAFE;
      const maxY = Math.max(TOP_SAFE, bounds.height - (BOTTOM_NAV_SAFE + bottomSafeOffset) - height);

      return {
        x: Math.min(Math.max(x, minX), maxX),
        y: Math.min(Math.max(y, minY), maxY),
      };
    },
    [getSizeForForm, bottomSafeOffset]
  );

  const formRef = useRef<AssistantForm>(form);
  formRef.current = form;

  // Measure mobile container bounds and set default bottom-right position
  useEffect(() => {
    const updateBounds = () => {
      const el = containerRef.current;
      const width = el ? el.clientWidth : 393;
      const height = el ? el.clientHeight : 852;
      const activeForm = formRef.current;

      setContainerSize((prev) =>
        prev.width === width && prev.height === height ? prev : { width, height }
      );

      setPosition((prev) => {
        if (!prev) {
          const size = getSizeForForm(activeForm);
          return {
            x: Math.max(EDGE_MARGIN, width - size.width - EDGE_MARGIN),
            y: Math.max(TOP_SAFE, height - (BOTTOM_NAV_SAFE + bottomSafeOffset) - size.height - 8),
          };
        }
        const next = clampPosition(prev.x, prev.y, activeForm, { width, height });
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
  }, [containerRef, clampPosition, getSizeForForm, bottomSafeOffset]);

  // Preserve current edge/position and prevent clipping when morphing between hat and human
  const prevFormRef = useRef<AssistantForm>(form);
  useEffect(() => {
    if (prevFormRef.current === form) return;
    const prevSize = getSizeForForm(prevFormRef.current);
    const nextSize = getSizeForForm(form);
    prevFormRef.current = form;

    setPosition((prev) => {
      if (!prev) return prev;
      const prevCenterX = prev.x + prevSize.width / 2;
      const isRightSide = prevCenterX >= containerSize.width / 2;
      const targetX = isRightSide
        ? containerSize.width - nextSize.width - EDGE_MARGIN
        : EDGE_MARGIN;
      const deltaY = (prevSize.height - nextSize.height) / 2;
      const next = clampPosition(targetX, prev.y + deltaY, form, containerSize);
      return next.x === prev.x && next.y === prev.y ? prev : next;
    });
  }, [form, containerSize, clampPosition, getSizeForForm]);

  useEffect(() => {
    return () => {
      if (clickTimerRef.current !== null) {
        window.clearTimeout(clickTimerRef.current);
      }
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!position) return;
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

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;

    const dx = e.clientX - drag.startClientX;
    const dy = e.clientY - drag.startClientY;

    if (!drag.hasMoved && Math.hypot(dx, dy) > DRAG_THRESHOLD_PX) {
      drag.hasMoved = true;
      setIsDragging(true);
      if (clickTimerRef.current !== null) {
        window.clearTimeout(clickTimerRef.current);
        clickTimerRef.current = null;
      }
    }

    if (drag.hasMoved) {
      const next = clampPosition(drag.startPosX + dx, drag.startPosY + dy, form, containerSize);
      setPosition(next);
    }
  };

  const finishInteraction = (e: React.PointerEvent<HTMLDivElement>, cancelled = false) => {
    const drag = dragStateRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore if pointer already released
    }

    const didDrag = drag.hasMoved;
    dragStateRef.current.active = false;
    dragStateRef.current.pointerId = null;
    dragStateRef.current.hasMoved = false;
    setIsDragging(false);

    if (cancelled) return;

    if (didDrag) {
      setPosition((prev) => {
        if (!prev) return prev;
        const { width } = getSizeForForm(form);
        const centerX = prev.x + width / 2;
        const snapToRight = centerX >= containerSize.width / 2;
        const snappedX = snapToRight
          ? containerSize.width - width - EDGE_MARGIN
          : EDGE_MARGIN;
        return clampPosition(snappedX, prev.y, form, containerSize);
      });
      return;
    }

    if (clickTimerRef.current !== null) {
      window.clearTimeout(clickTimerRef.current);
      clickTimerRef.current = null;
      onToggleForm();
    } else {
      clickTimerRef.current = window.setTimeout(() => {
        clickTimerRef.current = null;
        onOpenChat();
      }, DOUBLE_TAP_WINDOW_MS);
    }
  };

  if (!position) return null;

  const currentSize = getSizeForForm(form);

  return (
    <div
      role="button"
      tabIndex={isChatOpen || isHidden ? -1 : 0}
      aria-label={
        form === 'hat'
          ? 'AI小厨助手厨师帽形态，单击打开对话，双击变身人形小厨，支持拖动'
          : 'AI小厨助手人形形态，单击打开对话，双击切回厨师帽，支持拖动'
      }
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpenChat();
        }
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(e) => finishInteraction(e, false)}
      onPointerCancel={(e) => finishInteraction(e, true)}
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        width: `${currentSize.width}px`,
        height: `${currentSize.height}px`,
      }}
      className={`fixed z-40 bg-transparent touch-none select-none cursor-grab active:cursor-grabbing ${
        isDragging
          ? 'transition-none scale-105'
          : 'transition-[left,top,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]'
      } ${isChatOpen || isHidden ? 'opacity-0 pointer-events-none invisible' : 'opacity-100'}`}
      aria-hidden={isChatOpen || isHidden}
    >
      <AnimatePresence mode="wait">
        {form === 'hat' ? (
          <motion.div
            key="hat-form"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="w-full h-full bg-transparent flex items-center justify-center"
          >
            <img
              src={CHEF_HAT_IMAGE}
              alt="AI小厨帽"
              draggable={false}
              className="w-full h-full object-contain pointer-events-none select-none drop-shadow-[0_4px_10px_rgba(66,72,63,0.22)]"
            />
          </motion.div>
        ) : (
          <motion.div
            key="human-form"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            className="w-full h-full bg-transparent flex items-center justify-center"
          >
            <img
              src={CHEF_HUMAN_IMAGE}
              alt="AI小厨师"
              draggable={false}
              className="w-full h-full object-contain pointer-events-none select-none drop-shadow-[0_6px_14px_rgba(66,72,63,0.22)]"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
