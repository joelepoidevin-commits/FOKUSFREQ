import { useStore } from "@/lib/store";
import { Trophy, Zap, Flame } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { motion } from "framer-motion";

export function GamificationHUD() {
  const gamification = useStore((s: any) => s.gamification);
  
  const xpProgress = (gamification.currentLevelXP / gamification.nextLevelXP) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 dark:from-purple-500/20 dark:to-pink-500/20 rounded-lg p-4 border-2 border-purple-300 dark:border-purple-600"
      data-testid="gamification-hud"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-full p-2">
            <Trophy className="w-5 h-5 text-white" data-testid="icon-trophy" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                Level {gamification.level}
              </span>
              <span className="text-xs text-gray-500 dark:text-gray-400" data-testid="text-xp">
                {gamification.currentLevelXP}/{gamification.nextLevelXP} XP
              </span>
            </div>
            <Progress 
              value={xpProgress} 
              className="h-2 w-32 mt-1" 
              data-testid="progress-xp"
            />
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5" data-testid="stat-total-xp">
            <Zap className="w-4 h-4 text-yellow-500" />
            <div className="text-right">
              <div className="text-xs text-gray-500 dark:text-gray-400">Total XP</div>
              <div className="text-sm font-bold text-gray-700 dark:text-gray-200">
                {gamification.totalXP}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5" data-testid="stat-streak">
            <Flame className="w-4 h-4 text-orange-500" />
            <div className="text-right">
              <div className="text-xs text-gray-500 dark:text-gray-400">Streak</div>
              <div className="text-sm font-bold text-gray-700 dark:text-gray-200">
                {gamification.currentStreak} days
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4 mt-3 text-xs text-gray-600 dark:text-gray-400">
        <span data-testid="stat-tasks-completed">
          ✓ {gamification.tasksCompleted} tasks
        </span>
        <span data-testid="stat-goals-completed">
          ⭐ {gamification.goalsCompleted} goals
        </span>
        <span data-testid="stat-longterm-goals-completed">
          🏆 {gamification.longTermGoalsCompleted} major goals
        </span>
      </div>
    </motion.div>
  );
}
