import { motion, useReducedMotion } from "framer-motion";
import { Sun, Waves } from "lucide-react";

export default function VillageBackdrop() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="village-scene" aria-hidden="true">
      <div className="sky-glow" />
      <motion.div className="sun-disc" animate={reduceMotion ? {} : { y: [0, -7, 0] }} transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}>
        <Sun size={38} strokeWidth={1.2} />
      </motion.div>
      <div className="cloud cloud-one" />
      <div className="cloud cloud-two" />
      <div className="cloud cloud-three" />
      <div className="distant-hills" />
      <div className="far-fields" />
      <div className="paddy-lines" />
      <div className="village-houses">
        <div className="house house-one"><i /><b /></div>
        <div className="house house-two"><i /><b /></div>
        <div className="house house-three"><i /><b /></div>
      </div>
      <div className="palm palm-one"><span className="trunk" /><span className="fronds" /></div>
      <div className="palm palm-two"><span className="trunk" /><span className="fronds" /></div>
      <div className="neem neem-one"><span /><i /><b /></div>
      <div className="neem neem-two"><span /><i /><b /></div>
      <div className="pond"><Waves size={54} strokeWidth={1} /></div>
      <div className="village-road" />
      <div className="foreground-grass grass-left" />
      <div className="foreground-grass grass-right" />
      <div className="fireflies"><i /><i /><i /><i /><i /></div>
      {!reduceMotion && (
        <div className="bird-flock">
          <span className="bird bird-a">⌁</span>
          <span className="bird bird-b">⌁</span>
          <span className="bird bird-c">⌁</span>
        </div>
      )}
      <div className="scene-shade" />
    </div>
  );
}