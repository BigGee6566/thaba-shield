import Svg, { Path, G, Circle } from 'react-native-svg';
import { dark } from '../lib/theme';

/**
 * ThabaShield three-ring logo — SVG (Identity/blue, API/red, Safety/green).
 * Used on login screen, TopBar, and marketing site.
 */
export default function ThreeRingShield({ size = 60 }) {
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.38;

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {/* Shield background */}
      <Path
        d={`M ${cx} ${size * 0.05} L ${size * 0.9} ${size * 0.25} L ${size * 0.9} ${size * 0.55} Q ${cx} ${size * 0.98} ${size * 0.1} ${size * 0.55} L ${size * 0.1} ${size * 0.25} Z`}
        fill={dark.bg.elev}
        stroke={dark.brand.blue}
        strokeWidth={size * 0.03}
      />
      {/* Identity ring — blue (top) */}
      <Path
        d={`M ${cx - r * 0.6} ${cy - r * 0.35} A ${r} ${r} 0 0 1 ${cx + r * 0.6} ${cy - r * 0.35}`}
        fill="none"
        stroke={dark.brand.blue}
        strokeWidth={size * 0.07}
        strokeLinecap="round"
      />
      {/* API ring — red (middle) */}
      <Path
        d={`M ${cx - r * 0.75} ${cy} A ${r * 0.8} ${r * 0.8} 0 0 1 ${cx + r * 0.75} ${cy}`}
        fill="none"
        stroke={dark.status.red}
        strokeWidth={size * 0.07}
        strokeLinecap="round"
      />
      {/* Safety ring — green (bottom) */}
      <Path
        d={`M ${cx - r * 0.55} ${cy + r * 0.4} A ${r * 0.65} ${r * 0.65} 0 0 1 ${cx + r * 0.55} ${cy + r * 0.4}`}
        fill="none"
        stroke={dark.status.green}
        strokeWidth={size * 0.07}
        strokeLinecap="round"
      />
    </Svg>
  );
}
