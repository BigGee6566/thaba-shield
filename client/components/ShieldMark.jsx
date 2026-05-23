import { Image } from 'react-native';

// Official ThabaShield brand mark (PNG, transparent background).
// Use this anywhere the logo appears: TopBar, Login, splash overlays.
// Do NOT use ThreeRingShield (SVG arcs) as the brand logo — that is a
// decorative "three-layer concept" diagram only.
export default function ShieldMark({ size = 32 }) {
  return (
    <Image
      source={require('../assets/thabashield-mark.png')}
      style={{ width: size, height: size }}
      resizeMode="contain"
      accessibilityLabel="ThabaShield"
    />
  );
}
