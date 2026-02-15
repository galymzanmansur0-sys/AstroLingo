// AstroLingo Main Application
import { SpaceScene } from './space-scene.js';
import { UserData } from './user-data.js';
import { LearningPath } from './learning-path.js';
import { LessonEngine } from './lesson-engine.js';
import { AudioManager } from './audio-manager.js';

class AstroLingo {
    constructor() {
        this.spaceScene = null;
        this.userData = new UserData();
        this.learningPath = new LearningPath(this);
        this.lessonEngine = new LessonEngine(this);
        this.audioManager = new AudioManager();

        this.currentScreen = 'onboarding';
        this.currentMainView = 'home-view';
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.checkExistingUser();
        this.initSpaceScene();
        this.initTheme();
        this.registerServiceWorker();
    }

    registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('./sw.js')
                .then((registration) => {
                    console.log('Service Worker registered:', registration);
                })
                .catch((error) => {
                    console.log('Service Worker registration failed:', error);
                });
        }
    }

    setupEventListeners() {
        // Registration form
        const startBtn = document.getElementById('start-btn');
        if (startBtn) {
            startBtn.addEventListener('click', () => this.handleRegistration());
        }

        // Intro Next button
        const introNextBtn = document.getElementById('intro-next-btn');
        if (introNextBtn) {
            introNextBtn.addEventListener('click', () => {
                document.getElementById('zhuldyz-intro').classList.add('hidden');
                document.getElementById('registration-form').classList.remove('hidden');
            });
        }

        // Enter key on registration inputs
        const inputs = document.querySelectorAll('#registration-form input');
        inputs.forEach(input => {
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.handleRegistration();
                }
            });
        });


        // Back to main button
        const backBtn = document.getElementById('back-to-main');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                this.showScreen('main');
            });
        }

        // Main Navigation
        document.querySelectorAll('.nav-item[data-target]').forEach(item => {
            item.addEventListener('click', () => {
                const targetId = item.dataset.target;
                this.switchMainView(targetId);

                // Update active nav
                document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
                item.classList.add('active');
            });
        });


        // Logout button
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                if (confirm('Профильдегі сеансыңызды аяқтағыңыз келеді ме?')) {
                    this.userData.logout();
                    this.showOnboarding();
                    // Reset form
                    document.getElementById('username-input').value = '';
                    document.getElementById('age-input').value = '';
                    document.getElementById('city-input').value = '';
                }
            });
        }

        // Theme toggle
        const themeToggleBtn = document.getElementById('theme-toggle');
        if (themeToggleBtn) {
            themeToggleBtn.addEventListener('click', () => this.toggleTheme());
        }
    }

    checkExistingUser() {
        const user = this.userData.getUser();
        if (user) {
            // User already registered, skip onboarding
            this.showScreen('main');
            this.updateUI();
            this.learningPath.render();
            this.renderComics();
        } else {
            // Show onboarding
            this.showOnboarding();
        }
    }

    showOnboarding() {
        this.showScreen('onboarding');

        const zhuldyzIntro = document.getElementById('zhuldyz-intro');
        const registrationForm = document.getElementById('registration-form');

        if (zhuldyzIntro) zhuldyzIntro.classList.remove('hidden');
        if (registrationForm) registrationForm.classList.add('hidden');
    }

    handleRegistration() {
        const username = document.getElementById('username-input').value.trim();
        const age = parseInt(document.getElementById('age-input').value);
        const city = document.getElementById('city-input').value.trim();

        if (!username || !age || !city) {
            alert('Барлық өрістерді толтырыңыз!');
            return;
        }

        if (age < 7 || age > 18) {
            alert('Жасы 7-18 аралығында болуы керек!');
            return;
        }

        // Save user data
        this.userData.setUser({
            username,
            age,
            city,
            createdAt: new Date().toISOString()
        });

        // Show welcome message
        this.showWelcomeMessage();
        this.audioManager.startAmbient();
        this.audioManager.playSuccess();

        // Switch to main screen after animation
        setTimeout(() => {
            this.showScreen('main');
            this.updateUI();
            this.learningPath.render();
            this.renderComics();
        }, 3000);
    }

    showWelcomeMessage() {
        const user = this.userData.getUser();
        const zhuldyzText = document.getElementById('zhuldyz-text');
        if (zhuldyzText) {
            zhuldyzText.textContent = `Сәлем, ${user.username}! Мен сені астрономия ғылымында алға жетелейтін жасанды көмекшімін. Алға бас!`;
        }

        // Rocket animation
        setTimeout(() => {
            if (zhuldyzText) {
                zhuldyzText.textContent = 'Ал ендеше, кеттік! 🚀';
            }
        }, 2000);
    }

    showScreen(screenName) {
        // Hide all screens
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });

        // Show target screen
        const targetScreen = document.getElementById(`${screenName}-screen`);
        if (targetScreen) {
            targetScreen.classList.add('active');
            this.currentScreen = screenName;

            // Update UI when showing main screen
            if (screenName === 'main') {
                this.updateUI();
                if (this.currentMainView === 'home-view') {
                    this.learningPath.render();
                } else if (this.currentMainView === 'comics-view') {
                    this.renderComics();
                } else if (this.currentMainView === 'profile-view') {
                    this.updateProfileUI();
                }
            }
        }
    }

    switchMainView(viewId) {
        // Hide all views
        document.querySelectorAll('.view-section').forEach(view => {
            view.classList.remove('active');
        });

        // Show target view
        const targetView = document.getElementById(viewId);
        if (targetView) {
            targetView.classList.add('active');
            this.currentMainView = viewId;

            // Trigger specific renders
            if (viewId === 'comics-view') {
                this.renderComics();
            } else if (viewId === 'profile-view') {
                this.updateProfileUI();
            }
        }
    }

    updateProfileUI() {
        const user = this.userData.getUser();
        if (!user) return;

        const stats = this.userData.getStats();

        const profileUser = document.getElementById('profile-username');
        if (profileUser) profileUser.textContent = user.username;

        const comics = this.userData.getComics();
        const profileComicsCount = document.getElementById('profile-comics-count');
        if (profileComicsCount) profileComicsCount.textContent = `${comics.length}/20`;

        // Render achievements (simple list based on stages)
        const achievementsList = document.getElementById('achievements-list');
        if (achievementsList) {
            achievementsList.innerHTML = '';
            // Example: Achievement for every 5 levels
            for (let i = 5; i <= 20; i += 5) {
                const stageKey = `stage-${i}`;
                if (this.userData.isStageUnlocked(`stage-${i + 1}`) || (this.userData.getProgress()[stageKey]?.completed)) {
                    achievementsList.innerHTML += `<div class="achievement-item">🏆 ${i} Деңгей Бағындырушысы</div>`;
                }
            }
            if (achievementsList.innerHTML === '') {
                achievementsList.innerHTML = '<span style="color:gray">Әзірге жетістіктер жоқ. Оқуды жалғастырыңыз!</span>';
            }
        }
    }

    updateUI() {
        const user = this.userData.getUser();
        if (!user) return;

        // Update username displays
        const welcomeUsername = document.getElementById('welcome-username');
        const displayUsername = document.getElementById('display-username');

        if (welcomeUsername) welcomeUsername.textContent = user.username;
        if (displayUsername) displayUsername.textContent = user.username;
    }

    initSpaceScene() {
        const canvas = document.getElementById('space-canvas');
        if (canvas) {
            this.spaceScene = new SpaceScene(canvas);
            this.spaceScene.init();
        }
    }

    startLesson(stageId) {
        this.showScreen('lesson');
        this.lessonEngine.startLesson(stageId, this.userData);
    }

    async renderComics() {
        const comicsGrid = document.getElementById('comics-grid');
        if (!comicsGrid) return;

        const { comics: allComics } = await import('./comics.js');
        const unlockedComics = this.userData.getComics();

        comicsGrid.innerHTML = '';

        allComics.forEach(comic => {
            const isUnlocked = unlockedComics.find(c => c.id === comic.id);
            const comicEl = document.createElement('div');
            comicEl.className = `card-item ${!isUnlocked ? 'locked' : ''}`;

            comicEl.innerHTML = `
                <div class="card-image">${comic.thumb || '📚'}</div>
                <div class="card-title">${comic.title}</div>
                ${isUnlocked ? `<div class="card-fact">Оқу үшін бас!</div>` : `<div class="card-fact">${comic.unlockStage}-кезеңді өткенде ашылады</div>`}
            `;

            if (isUnlocked) {
                comicEl.addEventListener('click', () => this.openComicViewer(comic));
            }

            comicsGrid.appendChild(comicEl);
        });
    }

    openComicViewer(comic) {
        const viewer = document.getElementById('comic-viewer');
        const container = document.getElementById('comic-panels-container');
        const closeBtn = document.getElementById('close-comic');

        if (!viewer || !container) return;

        container.innerHTML = `<h2 class="comic-modal-title">${comic.title}</h2>`;

        comic.panels.forEach(panel => {
            const panelEl = document.createElement('div');
            panelEl.className = 'comic-panel';
            panelEl.innerHTML = `
                <img src="${panel.image}" alt="Panel" class="comic-image">
                <p class="comic-text">${panel.text}</p>
            `;
            container.appendChild(panelEl);
        });

        viewer.classList.remove('hidden');

        closeBtn.onclick = () => {
            viewer.classList.add('hidden');
        };

        viewer.onclick = (e) => {
            if (e.target === viewer) viewer.classList.add('hidden');
        };
    }

    initTheme() {
        const savedTheme = this.userData.getTheme();
        if (savedTheme === 'light') {
            document.body.classList.add('light-theme');
            const themeToggleBtn = document.getElementById('theme-toggle');
            if (themeToggleBtn) themeToggleBtn.textContent = '🌙';
        }
    }

    toggleTheme() {
        const isLight = document.body.classList.toggle('light-theme');
        const theme = isLight ? 'light' : 'dark';
        this.userData.setTheme(theme);

        const themeToggleBtn = document.getElementById('theme-toggle');
        if (themeToggleBtn) {
            themeToggleBtn.textContent = isLight ? '🌙' : '☀️';
        }

        // Update Three.js scene colors if necessary
        if (this.spaceScene) {
            // Optional: adjust space scene background or fog if needed
            // this.spaceScene.updateColors(theme);
        }
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.app = new AstroLingo();
});

// Export for use in other modules
export { AstroLingo };

