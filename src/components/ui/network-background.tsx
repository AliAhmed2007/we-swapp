'use client';

import { motion } from 'framer-motion';

interface NetworkBackgroundProps {
  className?: string;
  opacity?: number;
}

const NODES = [
  { cx: 140, cy: 110, r: 4.5, delay: 0 },
  { cx: 290, cy: 85, r: 3.5, delay: 0.6 },
  { cx: 430, cy: 150, r: 5, delay: 1.2 },
  { cx: 560, cy: 95, r: 3.5, delay: 0.4 },
  { cx: 680, cy: 175, r: 4.5, delay: 1.5 },
  { cx: 210, cy: 265, r: 4, delay: 0.9 },
  { cx: 365, cy: 290, r: 5.5, delay: 0.2 },
  { cx: 525, cy: 260, r: 4, delay: 1.1 },
  { cx: 665, cy: 335, r: 4.5, delay: 0.7 },
  { cx: 175, cy: 440, r: 4, delay: 1.4 },
  { cx: 330, cy: 475, r: 4.5, delay: 0.3 },
  { cx: 495, cy: 430, r: 5, delay: 0.8 },
  { cx: 640, cy: 505, r: 3.5, delay: 1.6 },
  { cx: 255, cy: 615, r: 4.5, delay: 0.5 },
  { cx: 435, cy: 600, r: 4, delay: 1.0 },
  { cx: 610, cy: 640, r: 5, delay: 0.1 },
];

const EDGES: Array<[number, number]> = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [1, 6], [2, 6], [2, 7], [3, 7], [4, 8],
  [5, 6], [6, 7], [7, 8],
  [5, 9], [6, 10], [6, 11], [7, 11], [8, 12],
  [9, 10], [10, 11], [11, 12],
  [9, 13], [10, 13], [10, 14], [11, 14], [12, 15], [13, 14], [14, 15],
];

export function NetworkBackground({ className = '', opacity = 0.45 }: NetworkBackgroundProps) {
  return (
    <div className={`pointer-events-none select-none overflow-hidden ${className}`} aria-hidden="true">
      {/* Soft drifting geometric rings */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
        className="absolute -top-20 -right-20 w-80 h-80 rounded-full border border-[#10d08a]/20"
      />
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
        className="absolute -bottom-24 right-12 w-72 h-72 rounded-full border border-dashed border-emerald-200/20"
      />
      <motion.div
        animate={{ scale: [1, 1.12, 1], opacity: [0.22, 0.38, 0.22] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-12 right-16 w-64 h-64 rounded-full blur-3xl"
        style={{ background: 'radial-gradient(circle, #10d08a 0%, transparent 70%)' }}
      />

      {/* Minimized Interconnected Network SVG */}
      <svg
        viewBox="0 0 760 720"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full"
        style={{ opacity }}
      >
        {/* Connection edges */}
        {EDGES.map(([a, b], idx) => {
          const n1 = NODES[a];
          const n2 = NODES[b];
          return (
            <motion.line
              key={`edge-${idx}`}
              x1={n1.cx}
              y1={n1.cy}
              x2={n2.cx}
              y2={n2.cy}
              stroke="#6ee7b7"
              strokeWidth="1.15"
              strokeOpacity="0.32"
              initial={{ pathLength: 0.7, opacity: 0.2 }}
              animate={{ opacity: [0.16, 0.45, 0.16] }}
              transition={{
                duration: 4.5 + (idx % 4),
                repeat: Infinity,
                delay: (idx % 5) * 0.4,
                ease: 'easeInOut',
              }}
            />
          );
        })}

        {/* Glowing network nodes */}
        {NODES.map((node, idx) => (
          <g key={`node-${idx}`}>
            <motion.circle
              cx={node.cx}
              cy={node.cy}
              r={node.r * 2.4}
              fill="#10d08a"
              fillOpacity="0.16"
              animate={{ scale: [1, 1.5, 1], opacity: [0.12, 0.35, 0.12] }}
              transition={{
                duration: 3.6 + (idx % 3),
                repeat: Infinity,
                delay: node.delay,
                ease: 'easeInOut',
              }}
              style={{ transformOrigin: `${node.cx}px ${node.cy}px` }}
            />
            <circle cx={node.cx} cy={node.cy} r={node.r} fill="#a7f3d0" fillOpacity="0.85" />
          </g>
        ))}
      </svg>
    </div>
  );
}
