import React from 'react';
import Svg, { Circle, Path } from 'react-native-svg';

export default function ListingsSvg({ size = 24, color = '#2563EB', opacity = 1 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ opacity }}>
      {/* 3 Left Bullet Circles */}
      <Circle cx="5.2" cy="6" r="2.2" fill={color} />
      <Circle cx="5.2" cy="12" r="2.2" fill={color} />
      <Circle cx="5.2" cy="18" r="2.2" fill={color} />

      {/* 3 Right Rounded Lines */}
      <Path
        d="M10.5 6H20"
        stroke={color}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <Path
        d="M10.5 12H20"
        stroke={color}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <Path
        d="M10.5 18H20"
        stroke={color}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
    </Svg>
  );
}
