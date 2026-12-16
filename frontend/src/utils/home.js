import { RANKS } from '../components/Home/constants';

export const getRankProgress = (totalPoints) => {
  const currentIndex = RANKS.reduce(
    (acc, rank, idx) => (totalPoints >= rank.minPoints ? idx : acc),
    0
  );

  const currentRank = RANKS[currentIndex];
  const nextRank = RANKS[currentIndex + 1] ?? null;

  const progressPercent = nextRank
    ? Math.min(
        100,
        Math.round(
          ((totalPoints - currentRank.minPoints) /
            (nextRank.minPoints - currentRank.minPoints)) *
            100
        )
      )
    : 100;

  return {
    level: currentIndex + 1,
    currentRank,
    nextRank,
    progressPercent,
  };
};

export const getCompletedTasksCount = (history) =>
  history.reduce((sum, quest) => sum + quest.steps.length, 0);