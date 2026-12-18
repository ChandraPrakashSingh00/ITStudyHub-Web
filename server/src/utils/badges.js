// Badges are worked out from the user's stats every time (nothing stored), so they can never get out of sync
const BADGES = [
  { id: 'first-steps', name: 'First Steps', description: 'Complete your first resource', icon: 'footprints', metric: 'completed', goal: 1 },
  { id: 'bookworm', name: 'Bookworm', description: 'Complete 10 resources', icon: 'book', metric: 'completed', goal: 10 },
  { id: 'quiz-starter', name: 'Quiz Starter', description: 'Attempt your first quiz', icon: 'play', metric: 'attempts', goal: 1 },
  { id: 'perfect-score', name: 'Perfect Score', description: 'Score 100% in a quiz', icon: 'target', metric: 'perfectScores', goal: 1 },
  { id: 'quiz-master', name: 'Quiz Master', description: 'Score 80% or more in 5 different quizzes', icon: 'trophy', metric: 'quizzesAbove80', goal: 5 },
  { id: 'curious', name: 'Curious Mind', description: 'Ask your first doubt', icon: 'help', metric: 'doubts', goal: 1 },
  { id: 'helper', name: 'Helper', description: 'Answer 5 doubts', icon: 'heart', metric: 'answers', goal: 5 },
  { id: 'problem-solver', name: 'Problem Solver', description: 'Get one of your answers accepted', icon: 'check', metric: 'accepted', goal: 1 },
  { id: 'streak-3', name: 'On Fire', description: 'Study 3 days in a row', icon: 'flame', metric: 'longestStreak', goal: 3 },
  { id: 'streak-7', name: 'Week Warrior', description: 'Study 7 days in a row', icon: 'flame', metric: 'longestStreak', goal: 7 },
  { id: 'streak-30', name: 'Unstoppable', description: 'Study 30 days in a row', icon: 'zap', metric: 'longestStreak', goal: 30 },
];

export function computeBadges(stats) {
  return BADGES.map(({ metric, ...badge }) => {
    const value = stats[metric] || 0;
    return { ...badge, progress: Math.min(value, badge.goal), earned: value >= badge.goal };
  });
}
