import React from 'react';
import { getBezierPath, EdgeProps } from '@xyflow/react';

export function AnimatedEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  markerEnd,
}: EdgeProps) {
  const [edgePath] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  return (
    <>
      <path
        id={id}
        className="react-flow__edge-path opacity-30"
        d={edgePath}
        markerEnd={markerEnd}
        style={{...style, strokeWidth: 2, stroke: '#555'}}
      />
      <path
        d={edgePath}
        fill="none"
        stroke="#4ade80"
        strokeWidth={3}
        className="react-flow__edge-path animate-[dashdraw_1s_linear_infinite]"
        strokeDasharray="5 15"
      />
    </>
  );
}

export const edgeTypes = {
  animated: AnimatedEdge,
};
