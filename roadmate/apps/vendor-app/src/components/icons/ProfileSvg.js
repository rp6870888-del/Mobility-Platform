import React from 'react';
import Svg, { Path, Circle, G } from 'react-native-svg';

export default function ProfileSvg({ size = 24, color = '#2563EB', opacity = 1 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ opacity }}>
      {/* User Head */}
      <Circle cx="12" cy="7" r="4.2" fill={color} />

      {/* User Shoulder Bust */}
      <Path
        d="M4.5 19.5C4.5 15.4 7.9 12 12 12C16.1 12 19.5 15.4 19.5 19.5H4.5Z"
        fill={color}
      />

      {/* Bottom Right Badge Circle */}
      <G transform="translate(11.5, 11.5)">
        <Circle cx="5.5" cy="5.5" r="5.2" fill="#FFFFFF" stroke={color} strokeWidth="2" />
        <Circle cx="5.5" cy="4" r="1.5" stroke={color} strokeWidth="1.5" />
        <Path d="M3.2 8C3.8 6.9 4.6 6.4 5.5 6.4C6.4 6.4 7.2 6.9 7.8 8" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
        <Path d="M7.2 7.8L9.8 5.2" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      </G>
    </Svg>
  );
}
