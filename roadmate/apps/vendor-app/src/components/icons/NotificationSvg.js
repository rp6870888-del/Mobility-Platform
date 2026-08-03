import React from 'react';
import Svg, { Path } from 'react-native-svg';

export default function NotificationSvg({ size = 24, color = '#2563EB', opacity = 1 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ opacity }}>
      {/* Main Bell Body & Top Dome */}
      <Path
        d="M11.5 2.5C10.8 2.5 10.2 3.1 10.2 3.8V4.5C7.4 5.3 5.5 7.9 5.5 11V15.5L4 17H19L17.5 15.5V11C17.5 7.9 15.6 5.3 12.8 4.5V3.8C12.8 3.1 12.2 2.5 11.5 2.5Z"
        fill={color}
      />
      {/* Bottom Clapper Dome */}
      <Path
        d="M9.5 18.5C9.5 19.6 10.4 20.5 11.5 20.5C12.6 20.5 13.5 19.6 13.5 18.5H9.5Z"
        fill={color}
      />
      {/* Sound Wave Vibration Arcs */}
      <Path
        d="M17.5 4.2C19.5 5.8 20.8 8.2 21 11"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <Path
        d="M15.2 6.2C16.6 7.4 17.5 9.1 17.7 11"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </Svg>
  );
}
