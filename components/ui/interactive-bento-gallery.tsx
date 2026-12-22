"use client";
import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  AnimatePresence,
  useDragControls,
  useTransform,
  type MotionValue,
  type PanInfo,
} from "framer-motion";
import { ExternalLink, X } from "lucide-react";
import { useEnterProgress } from "@/lib/use-scene-progress";

// MediaItemType defines the structure of a media item
export interface MediaItemType {
  id: number;
  type: string;
  title: string;
  desc: string;
  url: string;
  /** Grid columns the tile takes. */
  columns: 1 | 2;
  /** Width ÷ height, used until the file itself has loaded. */
  ratio: number;
  link?: string;
  tags?: string[];
}

// MediaItem component renders either a video or image based on item.type
const MediaItem = ({
  item,
  className,
  onClick,
  contain = false,
  onRatio,
}: {
  /** Reports the file's width ÷ height once known. */
  onRatio?: (ratio: number) => void;
  /** Show the whole image instead of filling the box. */
  contain?: boolean;
  item: MediaItemType;
  className?: string;
  onClick?: () => void;
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isInView, setIsInView] = useState(false);
  const [isBuffering, setIsBuffering] = useState(true);

  // Intersection Observer to detect if video is in view and play/pause accordingly
  useEffect(() => {
    const options = {
      root: null,
      rootMargin: "50px",
      threshold: 0.1,
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        setIsInView(entry.isIntersecting);
      });
    }, options);

    const video = videoRef.current;
    if (video) {
      observer.observe(video);
    }

    return () => {
      if (video) {
        observer.unobserve(video);
      }
    };
  }, []);

  // Handle video play/pause based on whether the video is in view or not
  useEffect(() => {
    let mounted = true;
    const video = videoRef.current;

    const handleVideoPlay = async () => {
      if (!video || !isInView || !mounted) return;

      try {
        if (video.readyState >= 3) {
          setIsBuffering(false);
          await video.play();
        } else {
          setIsBuffering(true);
          await new Promise((resolve) => {
            video.oncanplay = resolve;
          });
          if (mounted) {
            setIsBuffering(false);
            await video.play();
          }
        }
      } catch (error) {
        console.warn("Video playback failed:", error);
      }
    };

    if (isInView) {
      handleVideoPlay();
    } else if (video) {
      video.pause();
    }

    return () => {
      mounted = false;
      if (video) {
        video.pause();
        video.removeAttribute("src");
        video.load();
      }
    };
  }, [isInView]);

  if (item.type === "video") {
    return (
      <div className={`${className} relative overflow-hidden`}>
        <video
          ref={videoRef}
          className="w-full h-full object-cover"
          onLoadedMetadata={(e) => {
            const { videoWidth, videoHeight } = e.currentTarget;
            if (videoHeight) onRatio?.(videoWidth / videoHeight);
          }}
          onClick={onClick}
          playsInline
          muted
          loop
          preload="auto"
          style={{
            opacity: isBuffering ? 0.8 : 1,
            transition: "opacity 0.2s",
            transform: "translateZ(0)",
            willChange: "transform",
          }}
        >
          <source src={item.url} type="video/mp4" />
        </video>
        {isBuffering && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/10">
            <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          </div>
        )}
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={item.url}
      draggable={false}
      alt={item.title}
      className={`${className} ${contain ? "object-contain" : "object-cover"} cursor-pointer`}
      onClick={onClick}
      onLoad={(e) => {
        const { naturalWidth, naturalHeight } = e.currentTarget;
        if (naturalHeight) onRatio?.(naturalWidth / naturalHeight);
      }}
      loading="lazy"
      decoding="async"
    />
  );
};

const DOCK_SIZE = 7;

// GalleryModal component displays the selected media item in a modal
interface GalleryModalProps {
  selectedItem: MediaItemType;
  isOpen: boolean;
  onClose: () => void;
  setSelectedItem: (item: MediaItemType | null) => void;
  mediaItems: MediaItemType[];
  linkLabel?: string;
}
const GalleryModal = ({
  selectedItem,
  isOpen,
  onClose,
  setSelectedItem,
  mediaItems,
  linkLabel,
}: GalleryModalProps) => {
  const [dockPosition, setDockPosition] = useState({ x: 0, y: 0 });

  if (!isOpen) return null;

  // The dock shows the open project and its neighbours, so it fits a phone.
  const current = mediaItems.findIndex((item) => item.id === selectedItem.id);
  const first = Math.max(
    0,
    Math.min(current - Math.floor(DOCK_SIZE / 2), mediaItems.length - DOCK_SIZE)
  );
  const dockItems = mediaItems.slice(first, first + DOCK_SIZE);

  return (
    <>
      {/* Main Modal */}
      <motion.div
        initial={{ scale: 0.98 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0.98 }}
        transition={{
          type: "spring",
          stiffness: 400,
          damping: 30,
        }}
        className="fixed inset-0 w-full h-dvh backdrop-blur-lg overflow-hidden z-10"
      >
        {/* Main Content */}
        <div className="h-full flex flex-col">
          <div className="flex-1 px-3 pt-20 pb-24 flex items-center justify-center bg-background/60">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedItem.id}
                className="relative w-fit rounded-lg overflow-hidden shadow-md"
                initial={{ y: 20, scale: 0.97 }}
                animate={{
                  y: 0,
                  scale: 1,
                  transition: {
                    type: "spring",
                    stiffness: 500,
                    damping: 30,
                    mass: 0.5,
                  },
                }}
                exit={{
                  y: 20,
                  scale: 0.97,
                  transition: { duration: 0.15 },
                }}
                onClick={onClose}
              >
                <MediaItem
                  item={selectedItem}
                  contain
                  className="block h-auto w-auto min-w-64 max-w-[min(92vw,56rem)] max-h-[calc(100dvh-20rem)]"
                  onClick={onClose}
                />
                <div
                  className="w-0 min-w-full bg-[#1b1730] p-3 md:p-4"
                >
                  <h3 className="text-white text-base sm:text-lg md:text-xl font-semibold">
                    {selectedItem.title}
                  </h3>
                  <p className="text-white/80 text-xs sm:text-sm mt-1">
                    {selectedItem.desc}
                  </p>
                  {selectedItem.tags && selectedItem.tags.length > 0 ? (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {selectedItem.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] sm:text-xs font-semibold text-white/90"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  ) : null}
                  {selectedItem.link && selectedItem.link !== "#" ? (
                    <a
                      href={selectedItem.link}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-4 py-1.5
                                text-xs sm:text-sm font-semibold text-gray-900 transition-transform hover:scale-105"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      {linkLabel || "Visit"}
                    </a>
                  ) : null}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Close Button */}
        <motion.button
          className="absolute top-20 md:top-3 right-2 sm:right-2.5 md:right-3
                    p-2 rounded-full bg-gray-200/80 text-gray-700 hover:bg-gray-300/80
                    text-xs sm:text-sm backdrop-blur-sm "
          onClick={onClose}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          <X className="w-3 h-3" />
        </motion.button>
      </motion.div>

      {/* Draggable Dock */}
      <motion.div
        drag
        dragMomentum={false}
        dragElastic={0.1}
        initial={false}
        animate={{ x: dockPosition.x, y: dockPosition.y }}
        onDragEnd={(_, info) => {
          setDockPosition((prev) => ({
            x: prev.x + info.offset.x,
            y: prev.y + info.offset.y,
          }));
        }}
        className="fixed z-50 left-1/2 bottom-4 -translate-x-1/2 touch-none"
      >
        <motion.div
          className="relative rounded-xl bg-sky/20 backdrop-blur-xl
                   border border-blue/30 shadow-lg
                   cursor-grab active:cursor-grabbing"
        >
          <div className="flex items-center -space-x-2 px-3 py-2">
            {dockItems.map((item, index) => (
              <motion.div
                key={item.id}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedItem(item);
                }}
                style={{
                  zIndex:
                    selectedItem.id === item.id ? 30 : dockItems.length - index,
                }}
                className={`
                    relative group
                    w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 flex-shrink-0
                    rounded-lg overflow-hidden
                    cursor-pointer hover:z-20
                    ${
                      selectedItem.id === item.id
                        ? "ring-2 ring-white/70 shadow-lg"
                        : "hover:ring-2 hover:ring-white/30"
                    }
                `}
                initial={{ rotate: index % 2 === 0 ? -15 : 15 }}
                animate={{
                  scale: selectedItem.id === item.id ? 1.2 : 1,
                  rotate: selectedItem.id === item.id ? 0 : index % 2 === 0 ? -15 : 15,
                  y: selectedItem.id === item.id ? -8 : 0,
                }}
                whileHover={{
                  scale: 1.3,
                  rotate: 0,
                  y: -10,
                  transition: { type: "spring", stiffness: 400, damping: 25 },
                }}
              >
                <MediaItem
                  item={item}
                  className="w-full h-full"
                  onClick={() => setSelectedItem(item)}
                />
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/5 to-white/20" />
                {selectedItem.id === item.id && (
                  <motion.div
                    layoutId="activeGlow"
                    className="absolute -inset-2 bg-white/20 blur-xl"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.2 }}
                  />
                )}
              </motion.div>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </>
  );
};

const CORNERS = [
  "left-0 top-0 -translate-x-1/2 -translate-y-1/2",
  "right-0 top-0 translate-x-1/2 -translate-y-1/2",
  "bottom-0 left-0 -translate-x-1/2 translate-y-1/2",
  "bottom-0 right-0 translate-x-1/2 translate-y-1/2",
];

// Thin frame with a "+" on each corner. It draws itself once its tile has
// landed, at `from` of the assemble progress.
const TileFrame = ({
  progress,
  from,
}: {
  progress: MotionValue<number>;
  from: number;
}) => {
  const opacity = useTransform(progress, [from, from + 0.12], [0, 1]);
  const scale = useTransform(progress, [from, 1], [0, 1]);
  const rotate = useTransform(progress, [from, 1], [-90, 0]);

  return (
    <motion.div
      aria-hidden
      style={{ opacity }}
      className="pointer-events-none absolute inset-0 border border-foreground/25!"
    >
      {CORNERS.map((corner) => (
        <span key={corner} className={`absolute h-3.5 w-3.5 ${corner}`}>
          <motion.span style={{ scale, rotate }} className="absolute inset-0">
            <span className="absolute inset-x-0 top-1/2 h-[1.5px] -translate-y-1/2 bg-foreground" />
            <span className="absolute inset-y-0 left-1/2 w-[1.5px] -translate-x-1/2 bg-foreground" />
          </motion.span>
        </span>
      ))}
    </motion.div>
  );
};

// Space between tiles, and between a tile's frame and its image, in px.
const TILE_GAP = 18;
const FRAME_PAD = 6;

// BentoTile renders one grid tile. Its height follows the file's own shape, so
// designs are never cropped. It pops in oversized and settles into its slot
// while scrolling into view.
const BentoTile = ({
  item,
  index,
  columnWidth,
  isDragging,
  onSelect,
  onDragStart,
  onDragEnd,
}: {
  item: MediaItemType;
  index: number;
  columnWidth: number;
  isDragging: boolean;
  onSelect: (item: MediaItemType) => void;
  onDragStart: () => void;
  onDragEnd: (index: number, info: PanInfo) => void;
}) => {
  const slotRef = useRef<HTMLDivElement>(null);
  // Tiles are reordered with a mouse only; a finger on a tile scrolls the page.
  const dragControls = useDragControls();
  const [loadedRatio, setLoadedRatio] = useState<number | null>(null);
  const progress = useEnterProgress(slotRef, 0.3, (index % 4) * 0.03);
  const popOpacity = useTransform(progress, [0, 0.35], [0, 1]);
  const popScale = useTransform(progress, [0.15, 0.75], [1.35, 1]);

  const width = columnWidth * item.columns + TILE_GAP * (item.columns - 1);
  const height =
    (width - FRAME_PAD * 2) / (loadedRatio ?? item.ratio) + FRAME_PAD * 2;

  return (
    <div
      ref={slotRef}
      style={{
        gridColumn: `span ${item.columns}`,
        // rows are 1px tall, so the span is the height plus the gap below
        gridRow: `span ${Math.round(height + TILE_GAP)}`,
      }}
    >
      <motion.div
        className="relative cursor-pointer select-none md:cursor-move"
        onClick={() => !isDragging && onSelect(item)}
        style={{ opacity: popOpacity, scale: popScale, height: Math.round(height) }}
        drag
        dragListener={false}
        dragControls={dragControls}
        onPointerDown={(e) => {
          if (e.pointerType === "mouse") dragControls.start(e);
        }}
        dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
        dragElastic={1}
        onDragStart={onDragStart}
        onDragEnd={(e, info) => onDragEnd(index, info)}
      >
        <TileFrame progress={progress} from={0.75} />
        <MediaItem
          item={item}
          className="absolute inset-0 h-full w-full p-1.5"
          onRatio={setLoadedRatio}
          onClick={() => !isDragging && onSelect(item)}
        />
        <motion.div
          className="absolute inset-1.5 flex flex-col justify-end p-2 sm:p-3 md:p-4"
          initial={{ opacity: 0 }}
          whileHover={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
        >
          <div className="absolute inset-0 flex flex-col justify-end p-2 sm:p-3 md:p-4">
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
            <h3 className="relative text-white text-xs sm:text-sm md:text-base font-medium line-clamp-1">
              {item.title}
            </h3>
            <p className="relative text-white/70 text-[10px] sm:text-xs md:text-sm mt-0.5 line-clamp-2">
              {item.desc}
            </p>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

interface InteractiveBentoGalleryProps {
  mediaItems: MediaItemType[];
  title: string;
  description: string;
  linkLabel?: string;
}

const InteractiveBentoGallery: React.FC<InteractiveBentoGalleryProps> = ({
  mediaItems,
  title,
  description,
  linkLabel,
}) => {
  const [selectedItem, setSelectedItem] = useState<MediaItemType | null>(null);
  const [items, setItems] = useState(mediaItems);
  const [isDragging, setIsDragging] = useState(false);

  // Keep local order in sync when content changes (e.g. after a dashboard save)
  useEffect(() => {
    setItems(mediaItems);
  }, [mediaItems]);

  // Tile heights are worked out from the width of one column.
  const gridRef = useRef<HTMLDivElement>(null);
  const [columnWidth, setColumnWidth] = useState(230);
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const observer = new ResizeObserver(() => {
      const columns = getComputedStyle(grid).gridTemplateColumns.split(" ");
      setColumnWidth(parseFloat(columns[0]) || 230);
    });
    observer.observe(grid);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="container mx-auto px-4 py-4 md:py-8 max-w-5xl">
      <div className="mb-5 md:mb-8 text-center">
        <motion.h1
          className="text-2xl sm:text-3xl md:text-4xl font-bold bg-clip-text text-transparent
                   bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900
                   dark:from-white dark:via-gray-200 dark:to-white"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {title}
        </motion.h1>
        <motion.p
          className="mt-2 text-sm sm:text-base text-gray-600 dark:text-gray-400"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          {description}
        </motion.p>
      </div>
      <AnimatePresence>
        {selectedItem ? (
          <GalleryModal
            selectedItem={selectedItem}
            isOpen={true}
            onClose={() => setSelectedItem(null)}
            setSelectedItem={setSelectedItem}
            mediaItems={items}
            linkLabel={linkLabel}
          />
        ) : null}
      </AnimatePresence>
      <div
        ref={gridRef}
        className="grid grid-flow-dense auto-rows-[1px] grid-cols-2 sm:grid-cols-3 md:grid-cols-4"
        style={{ columnGap: TILE_GAP }}
      >
        {items.map((item, index) => (
          <BentoTile
            key={item.id}
            item={item}
            index={index}
            columnWidth={columnWidth}
            isDragging={isDragging}
            onSelect={setSelectedItem}
            onDragStart={() => setIsDragging(true)}
            onDragEnd={(idx, info) => {
              setIsDragging(false);
              const moveDistance = info.offset.x + info.offset.y;
              if (Math.abs(moveDistance) > 50) {
                const newItems = [...items];
                const draggedItem = newItems[idx];
                const targetIndex =
                  moveDistance > 0
                    ? Math.min(idx + 1, items.length - 1)
                    : Math.max(idx - 1, 0);
                newItems.splice(idx, 1);
                newItems.splice(targetIndex, 0, draggedItem);
                setItems(newItems);
              }
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default InteractiveBentoGallery;
