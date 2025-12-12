'use client';

import type { FC } from 'react';

interface DynamoHandleProps {
  rotation: number;
}

export const DynamoHandle: FC<DynamoHandleProps> = ({ rotation }) => {
  return (
    <div
      className="absolute w-64 h-64 transition-transform duration-75 ease-linear"
      style={{ transform: `rotate(${rotation}deg)` }}
    >
      <svg
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        {/* Center pivot */}
        <circle
          cx="100"
          cy="100"
          r="12"
          className="fill-primary/80"
        />
        <circle
            cx="100"
            cy="100"
            r="6"
            className="fill-background"
        />

        {/* Arm */}
        <line
          x1="100"
          y1="100"
          x2="100"
          y2="30"
          className="stroke-primary"
          strokeWidth="8"
          strokeLinecap="round"
        />

        {/* Handle */}
        <g transform="translate(0, 5)">
            <rect
            x="88"
            y="10"
            width="24"
            height="40"
            rx="12"
            className="fill-primary"
            />
            <rect
            x="93"
            y="15"
            width="14"
            height="30"
            rx="7"
            className="fill-background/20"
            />
        </g>

      </svg>
    </div>
  );
};
