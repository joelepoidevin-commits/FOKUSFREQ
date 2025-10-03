import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useStore } from "@/lib/store";
import { Sparkles, Star, Trophy, Flame, Zap } from "lucide-react";
import type { CelebrationSize } from "@shared/schema";

const celebrationIcons = {
  task: Zap,
  goal: Star,
  longTermGoal: Trophy,
  achievement: Sparkles,
  levelUp: Flame,
  streak: Flame,
};

const celebrationColors = {
  task: "#10b981",
  goal: "#f59e0b",
  longTermGoal: "#ec4899",
  achievement: "#8b5cf6",
  levelUp: "#3b82f6",
  streak: "#ef4444",
};

interface ConfettiPieceProps {
  color: string;
  delay: number;
  size: CelebrationSize;
}

const ConfettiPiece = ({ color, delay, size }: ConfettiPieceProps) => {
  const randomX = Math.random() * 100 - 50;
  const randomRotate = Math.random() * 360;
  const randomDuration = 1 + Math.random() * 0.5;
  
  const distance = size === "large" ? 800 : size === "medium" ? 500 : 300;

  return (
    <motion.div
      initial={{ 
        x: 0, 
        y: 0, 
        rotate: 0,
        opacity: 1,
        scale: size === "large" ? 1.5 : size === "medium" ? 1.2 : 1,
      }}
      animate={{
        x: randomX,
        y: distance,
        rotate: randomRotate,
        opacity: 0,
        scale: 0.5,
      }}
      transition={{
        duration: randomDuration,
        delay,
        ease: "easeOut",
      }}
      className="absolute"
    >
      <div
        style={{
          width: size === "large" ? "16px" : size === "medium" ? "12px" : "8px",
          height: size === "large" ? "16px" : size === "medium" ? "12px" : "8px",
          backgroundColor: color,
          borderRadius: "50%",
        }}
      />
    </motion.div>
  );
};

export function CelebrationLayer() {
  const celebrationQueue = useStore((s: any) => s.celebrationQueue);
  const consumeCelebration = useStore((s: any) => s.consumeCelebration);
  
  const currentCelebration = celebrationQueue?.[0];

  useEffect(() => {
    if (currentCelebration) {
      const timeout = setTimeout(() => {
        consumeCelebration(currentCelebration.id);
      }, currentCelebration.size === "large" ? 4000 : currentCelebration.size === "medium" ? 3000 : 2000);

      return () => clearTimeout(timeout);
    }
  }, [currentCelebration, consumeCelebration]);

  if (!currentCelebration) return null;

  const Icon = celebrationIcons[currentCelebration.type as keyof typeof celebrationIcons];
  const color = celebrationColors[currentCelebration.type as keyof typeof celebrationColors];
  const { size, message, xpGained } = currentCelebration;

  const confettiCount = size === "large" ? 40 : size === "medium" ? 25 : 15;
  const confettiColors = ["#3b82f6", "#ec4899", "#f59e0b", "#10b981", "#8b5cf6", "#ef4444"];

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={currentCelebration.id}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center"
        data-testid="celebration-layer"
      >
        {size === "large" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.3 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-gradient-to-br from-purple-500/30 via-pink-500/30 to-blue-500/30"
            style={{
              backdropFilter: "blur(2px)",
            }}
          />
        )}

        <div className="relative flex flex-col items-center gap-4">
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{
              type: "spring",
              stiffness: 260,
              damping: 20,
            }}
            className="relative"
          >
            <motion.div
              animate={{
                scale: [1, 1.2, 1],
                rotate: [0, 5, -5, 0],
              }}
              transition={{
                duration: 0.6,
                repeat: size === "large" ? 3 : size === "medium" ? 2 : 1,
                repeatType: "reverse",
              }}
              style={{ backgroundColor: color }}
              className="rounded-full p-6 shadow-2xl"
            >
              <Icon className="w-16 h-16 text-white" />
            </motion.div>

            {Array.from({ length: confettiCount }).map((_, i) => (
              <ConfettiPiece
                key={i}
                color={confettiColors[i % confettiColors.length]}
                delay={i * 0.02}
                size={size}
              />
            ))}
          </motion.div>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="bg-white dark:bg-gray-800 rounded-2xl px-8 py-6 shadow-2xl border-4"
            style={{ borderColor: color }}
          >
            <motion.h2
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              transition={{
                type: "spring",
                stiffness: 200,
                damping: 10,
                delay: 0.4,
              }}
              className="text-3xl font-bold text-center mb-2"
              style={{ color }}
            >
              {message}
            </motion.h2>
            
            {xpGained !== undefined && xpGained > 0 && (
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="text-xl text-center font-semibold text-gray-700 dark:text-gray-300"
              >
                +{xpGained} XP
              </motion.p>
            )}
          </motion.div>

          {size === "large" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 1, 0] }}
              transition={{
                duration: 2,
                times: [0, 0.1, 0.9, 1],
                repeat: 1,
              }}
              className="absolute -bottom-20"
            >
              {[...Array(8)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ scale: 0, x: 0, y: 0 }}
                  animate={{
                    scale: [0, 1.5, 0],
                    x: Math.cos((i * Math.PI) / 4) * 100,
                    y: Math.sin((i * Math.PI) / 4) * 100,
                  }}
                  transition={{
                    duration: 1.5,
                    delay: i * 0.1,
                    ease: "easeOut",
                  }}
                  className="absolute"
                >
                  <Star
                    className="w-8 h-8"
                    style={{ color }}
                    fill={color}
                  />
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
