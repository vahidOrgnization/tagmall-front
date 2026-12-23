import React from "react";
const DotsLoading = ({
  size = 32,
  color = "var(--color-gray-800)",
  strokeWidth = 2,
  background = "transparent",
  opacity = 1,
  rotation = 0,
  flipHorizontal = false,
  flipVertical = false,
  padding = 0,
}) => {
  const viewBoxSize = 28 + padding * 2; // تغییر از 24 به 28
  const viewBoxOffset = -padding;
  const viewBox = `${viewBoxOffset} ${viewBoxOffset} ${viewBoxSize} ${viewBoxSize}`;
  const center = viewBoxSize / 2;
  const svgTransform = [
    rotation !== 0 ? `rotate(${rotation} ${center} ${center})` : "",
    flipHorizontal ? `translate(${center * 2} 0) scale(-1 1)` : "",
    flipVertical ? `translate(0 ${center * 2}) scale(1 -1)` : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={viewBox}
      width={size}
      height={size}
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={opacity}
    >
      <g transform={svgTransform}>
        {background !== "transparent" && (
          <rect
            x={viewBoxOffset}
            y={viewBoxOffset}
            width={viewBoxSize}
            height={viewBoxSize}
            fill={background}
          />
        )}
        <circle cx="4" cy="12" r="3" fill="currentColor">
          <animate
            id="SVGKiXXedfO"
            attributeName="cy"
            begin="0;SVGgLulOGrw.end+0.25s"
            calcMode="spline"
            dur="0.6s"
            keySplines=".33,.66,.66,1;.33,0,.66,.33"
            values="12;6;12"
          />
        </circle>
        <circle cx="12" cy="12" r="3" fill="currentColor">
          <animate
            attributeName="cy"
            begin="SVGKiXXedfO.begin+0.1s"
            calcMode="spline"
            dur="0.6s"
            keySplines=".33,.66,.66,1;.33,0,.66,.33"
            values="12;6;12"
          />
        </circle>
        <circle cx="20" cy="12" r="3" fill="currentColor">
          <animate
            id="SVGgLulOGrw"
            attributeName="cy"
            begin="SVGKiXXedfO.begin+0.2s"
            calcMode="spline"
            dur="0.6s"
            keySplines=".33,.66,.66,1;.33,0,.66,.33"
            values="12;6;12"
          />
        </circle>
      </g>
    </svg>
  );
};
export default DotsLoading;
