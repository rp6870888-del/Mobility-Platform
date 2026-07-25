import React from 'react';
import Svg, { Path, Rect, Circle, G } from 'react-native-svg';

export default function ManageSvg({ size = 24, color = '#2563EB', opacity = 1 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ opacity }}>
      {/* Clipboard Body */}
      <Rect
        x="3.5"
        y="4.5"
        width="13"
        height="17"
        rx="2"
        stroke={color}
        strokeWidth="2"
      />
      {/* Top Clip Latch */}
      <Path
        d="M8 4.5V3C8 2.4 8.4 2 9 2H11C11.6 2 12 2.4 12 3V4.5"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <Circle cx="10" cy="3.2" r="0.8" fill={color} />

      {/* Inner List Lines */}
      <Circle cx="6.5" cy="9.2" r="1.2" fill={color} />
      <Path d="M9.5 9.2H13.5" stroke={color} strokeWidth="1.8" strokeLinecap="round" />

      <Circle cx="6.5" cy="13.2" r="1.2" fill={color} />
      <Path d="M9.5 13.2H12" stroke={color} strokeWidth="1.8" strokeLinecap="round" />

      {/* Bottom-Right Gear Badge */}
      <G transform="translate(10.5, 10.5)">
        <Circle cx="6.5" cy="6.5" r="5" fill="#FFFFFF" stroke={color} strokeWidth="2" />
        <Circle cx="6.5" cy="6.5" r="2" stroke={color} strokeWidth="1.8" />
        <Path
          d="M6.5 0.8V2.5M6.5 10.5V12.2M0.8 6.5H2.5M10.5 6.5H12.2"
          stroke={color}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </G>
    </Svg>
  );
}
