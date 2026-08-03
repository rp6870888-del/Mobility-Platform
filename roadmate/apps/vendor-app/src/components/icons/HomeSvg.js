import React from 'react';
import Svg, { Path, Rect } from 'react-native-svg';

export default function HomeSvg({ size = 24, color = '#2563EB', opacity = 1 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ opacity }}>
      {/* Roof */}
      <Path
        d="M2.5 10.5L12 2.8L21.5 10.5"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Chimney */}
      <Path
        d="M16.5 6.5V3.8H18.8V8.3"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* House Body */}
      <Path
        d="M4.5 9.5V19.5C4.5 20.3 5.2 21 6 21H18C18.8 21 19.5 20.3 19.5 19.5V9.5"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* 2x2 Grid Windows */}
      <Rect x="8.2" y="10.2" width="2.8" height="2.8" rx="0.6" fill={color} />
      <Rect x="13" y="10.2" width="2.8" height="2.8" rx="0.6" fill={color} />
      <Rect x="8.2" y="13.8" width="2.8" height="2.8" rx="0.6" fill={color} />
      <Rect x="13" y="13.8" width="2.8" height="2.8" rx="0.6" fill={color} />
      {/* Arched Door */}
      <Path
        d="M10 21V17.2C10 16.1 10.9 15.2 12 15.2C13.1 15.2 14 16.1 14 17.2V21"
        fill={color}
      />
    </Svg>
  );
}
