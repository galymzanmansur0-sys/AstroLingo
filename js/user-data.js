// User Data Management with localStorage
export class UserData {
    constructor() {
        this.storageKey = 'astrolingo_user';
        this.statsKey = 'astrolingo_stats';
        this.progressKey = 'astrolingo_progress';
        this.comicsKey = 'astrolingo_comics';
        this.themeKey = 'astrolingo_theme';
    }

    // User profile
    getUser() {
        const data = localStorage.getItem(this.storageKey);
        return data ? JSON.parse(data) : null;
    }

    setUser(userData) {
        localStorage.setItem(this.storageKey, JSON.stringify(userData));
    }

    // Stats (XP, level, streak, hearts)
    getStats() {
        const defaultStats = {
            xp: 0,
            level: 1,
            streak: 0,
            hearts: 5,
            lastStreakDate: null
        };

        const stats = localStorage.getItem(this.statsKey);
        if (!stats) {
            this.setStats(defaultStats);
            return defaultStats;
        }

        const parsed = JSON.parse(stats);

        // Check streak
        this.updateStreak(parsed);

        return parsed;
    }

    setStats(stats) {
        localStorage.setItem(this.statsKey, JSON.stringify(stats));
    }

    updateStreak(stats) {
        const today = new Date().toDateString();
        const lastDate = stats.lastStreakDate ? new Date(stats.lastStreakDate).toDateString() : null;

        if (lastDate === today) {
            // Already updated today
            return;
        }

        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toDateString();

        if (lastDate === yesterdayStr) {
            // Continue streak
            stats.streak += 1;
        } else if (lastDate !== today) {
            // Streak broken
            stats.streak = 1;
        }

        stats.lastStreakDate = new Date().toISOString();
        this.setStats(stats);
    }

    addXP(amount) {
        const stats = this.getStats();
        stats.xp += amount;

        // Check level up
        const newLevel = this.calculateLevel(stats.xp);
        if (newLevel > stats.level) {
            stats.level = newLevel;
            this.onLevelUp(newLevel);
        }

        this.setStats(stats);
        return stats;
    }

    calculateLevel(xp) {
        // Level formula: every 100 XP = 1 level
        return Math.floor(xp / 100) + 1;
    }

    getXPForNextLevel() {
        const stats = this.getStats();
        const currentLevelXP = (stats.level - 1) * 100;
        const nextLevelXP = stats.level * 100;
        return nextLevelXP - currentLevelXP;
    }

    onLevelUp(newLevel) {
        // Show level up animation/notification
        console.log(`Level up! New level: ${newLevel}`);
        // You can trigger UI update here
    }

    useHeart() {
        const stats = this.getStats();
        if (stats.hearts > 0) {
            stats.hearts -= 1;
            this.setStats(stats);
            return true;
        }
        return false;
    }

    restoreHearts() {
        const stats = this.getStats();
        stats.hearts = 5;
        this.setStats(stats);
    }

    // Progress tracking
    getProgress() {
        const progress = localStorage.getItem(this.progressKey);
        return progress ? JSON.parse(progress) : {};
    }

    setProgress(stageId, lessonProgress) {
        const progress = this.getProgress();
        progress[stageId] = lessonProgress;
        localStorage.setItem(this.progressKey, JSON.stringify(progress));
    }

    getStageProgress(stageId) {
        const progress = this.getProgress();
        return progress[stageId] || { completed: false, currentLesson: 0 };
    }

    completeStage(stageId) {
        const progress = this.getProgress();
        progress[stageId] = {
            completed: true,
            currentLesson: 0,
            completedAt: new Date().toISOString()
        };
        localStorage.setItem(this.progressKey, JSON.stringify(progress));

        // Unlock next stage
        this.unlockNextStage(stageId);
    }

    unlockNextStage(completedStageId) {
        const stages = this.getStages();
        const currentIndex = stages.findIndex(s => s.id === completedStageId);
        if (currentIndex >= 0 && currentIndex < stages.length - 1) {
            const nextStage = stages[currentIndex + 1];
            const progress = this.getProgress();
            if (!progress[nextStage.id]) {
                progress[nextStage.id] = { completed: false, currentLesson: 0, unlocked: true };
                localStorage.setItem(this.progressKey, JSON.stringify(progress));
            }
        }
    }

    isStageUnlocked(stageId) {
        if (stageId === 'stage-1') return true; // First stage always unlocked

        const stages = this.getStages();
        const currentIndex = stages.findIndex(s => s.id === stageId);
        if (currentIndex <= 0) return true;

        const previousStage = stages[currentIndex - 1];
        const progress = this.getProgress();
        return progress[previousStage.id]?.completed === true;
    }

    getStages() {
        // This will be defined in learning-path.js, but we need it here for progress
        return window.learningPathStages || [];
    }

    // Collectible comics
    getComics() {
        const comics = localStorage.getItem(this.comicsKey);
        return comics ? JSON.parse(comics) : [];
    }

    unlockComic(comicData) {
        const comics = this.getComics();
        if (!comics.find(c => c.id === comicData.id)) {
            comics.push({
                ...comicData,
                collectedAt: new Date().toISOString()
            });
            localStorage.setItem(this.comicsKey, JSON.stringify(comics));
        }
    }

    logout() {
        localStorage.removeItem(this.storageKey);
        localStorage.removeItem(this.progressKey);
        localStorage.removeItem(this.comicsKey);
        localStorage.removeItem(this.statsKey);
        localStorage.removeItem(this.themeKey);
    }

    // Theme preference
    getTheme() {
        return localStorage.getItem(this.themeKey) || 'dark';
    }

    setTheme(theme) {
        localStorage.setItem(this.themeKey, theme);
    }
}

