'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';

/**
 * MasherLogo
 *
 * A bold, dynamic SVG-based logo component featuring a gradient-outlined
 * rounded rectangle and a pill-shaped badge for "UBC". Fully responsive
 * with props for width, height, and colors.
 */
interface MasherLogoProps {
  width?: number;
  height?: number;
  badgeWidth?: number;
  badgeHeight?: number;
  colors?: [string, string];
  className?: string;
}

export default function MasherLogo({
  width = 2000,
  height = 600,
  colors = ['#FF4D4D', '#4D7FFF'],
  className = '',
}: MasherLogoProps) {
  const [isHovered, setIsHovered] = useState(false);

  const textVariants = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    hover: { scale: 1.05 },
  };

  // Center text calculations
  const textX = width / 2;
  const textY = height / 2;
  const textFontSize = height * 0.6;

  return (
    <motion.div
      className={`relative inline-block ${className}`}
      style={{ width, height }}
      initial="initial"
      animate="animate"
      whileHover="hover"
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
    >
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="transition-all duration-300"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient
            id="masher-gradient"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
          >
            <motion.stop
              offset="0%"
              stopColor={colors[0]}
              animate={{
                stopColor: isHovered ? colors[1] : colors[0],
              }}
              transition={{ duration: 0.3 }}
            />
            <motion.stop
              offset="100%"
              stopColor={colors[1]}
              animate={{
                stopColor: isHovered ? colors[0] : colors[1],
              }}
              transition={{ duration: 0.3 }}
            />
          </linearGradient>
        </defs>

        {/* MASHER Text */}
        <motion.text
          x={textX}
          y={textY}
          textAnchor="middle"
          fill="url(#masher-gradient)"
          fontSize={textFontSize}
          fontWeight="bold"
          variants={textVariants}
          transition={{ duration: 0.3 }}
          className="font-bold select-none"
          dominantBaseline="middle"
          letterSpacing="2"
        >
          MASHER
        </motion.text>
      </svg>
    </motion.div>
  );
} 