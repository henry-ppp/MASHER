"use client";
import { useState, useEffect } from "react";
import { ShootingStars } from "./shooting-stars";
import { StarsBackground } from "./stars-background";

interface LoginHeroProps {
  isVisible: boolean;
  isExiting: boolean;
}

export const LoginHero: React.FC<LoginHeroProps> = ({ isVisible, isExiting }) => {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  return (
    <div 
      className={`hidden lg:block relative w-0 flex-1 h-screen flex items-center justify-center transition-transform duration-500 ease-in-out ${
        isVisible ? 'translate-x-0' : 'translate-x-full'
      } ${isExiting ? 'translate-x-full' : ''}`}
    >
      <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600 relative overflow-hidden h-full">
        {/* Shooting Stars and Star Background - Only on client */}
        {isClient && (
          <>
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
          </>
        )}
        
        <div className="absolute inset-0 flex items-center z-10">
          <div className="ml-12 text-left">
            <h2 className="text-4xl font-bold text-white mb-4">
              Welcome to UBC TA Management
            </h2>
            <p className="text-xl text-white opacity-90">
              Streamline your teaching assistant experience with our comprehensive management platform.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}; 