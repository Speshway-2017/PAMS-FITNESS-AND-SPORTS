import React from "react";
import { motion } from "framer-motion";
import fitnessLoginHeroImg from "../../assets/fitness_login_hero.jpg";
import sportsLoginHeroImg from "../../assets/sports_login_hero.jpg";

/**
 * Clean 2D flat vector cartoon gym/sports illustration for the right side
 * of the PAMS Fitness & Sports login page, with subtle breathing/floating motion.
 * No text, no logo, no watermark.
 */
export default function FitnessLoginIllustration({ className = "", isSportsMode = false }) {
  const imageSrc = isSportsMode ? sportsLoginHeroImg : fitnessLoginHeroImg;
  const altText = isSportsMode
    ? "PAMS Sports Athlete Illustration"
    : "PAMS Fitness Workout Illustration";

  return (
    <div
      className={`relative w-full h-full flex items-center justify-center bg-[#FAFAFA] overflow-hidden select-none p-5 ${className}`}
      aria-hidden="true"
    >
      <motion.div
        className="relative z-10 w-full h-full flex items-center justify-center"
        animate={{ y: [0, -5, 0], scale: [1, 1.01, 1] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      >
        <img
          src={imageSrc}
          alt={altText}
          className="w-full h-auto max-w-full max-h-full object-contain rounded-2xl shadow-xs"
          loading="eager"
        />
      </motion.div>
    </div>
  );
}
