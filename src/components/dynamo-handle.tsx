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
        <circle
          cx="100"
          cy="100"
          r="20"
          className="stroke-primary"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <line
          x1="100"
          y1="100"
          x2="100"
          y2="25"
          className="stroke-primary"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <rect
          x="90"
          y="10"
          width="20"
          height="30"
          rx="5"
          className="fill-primary"
        />
      </svg>
    </div>
  );
};
