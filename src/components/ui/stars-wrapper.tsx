"use client";
import { useState, useEffect } from "react";
import { ShootingStars } from "./shooting-stars";
import { StarsBackground } from "./stars-background";

interface StarsWrapperProps {
  children?: React.ReactNode;
}

export const StarsWrapper: React.FC<StarsWrapperProps> = ({ children }) => {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return <div className="relative overflow-hidden">{children}</div>;
  }

  return (
    <div className="relative overflow-hidden">
      {/* Shooting Stars and Star Background */}
      <ShootingStars 
        minSpeed={15}
        maxSpeed={35}
        minDelay={800}
        maxDelay={3000}
        starColor="#FFFFFF"
        trailColor="#E0E7FF"
        starWidth={8}
        starHeight={1}
      />
      <StarsBackground 
        starDensity={0.0002}
        allStarsTwinkle={true}
        twinkleProbability={0.8}
        minTwinkleSpeed={0.3}
        maxTwinkleSpeed={0.8}
      />
      {children}
    </div>
  );
}; 