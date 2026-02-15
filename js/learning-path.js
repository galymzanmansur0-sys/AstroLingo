// Learning Path Management
import { UserData } from './user-data.js';
import { questions } from './questions.js';

export class LearningPath {
    constructor(app) {
        this.app = app;
        this.userData = new UserData();
        this.stages = this.initializeStages();
        // Make stages available globally for user-data.js
        window.learningPathStages = this.stages;
        // Make questions available globally
        window.questions = questions;
    }

    initializeStages() {
        return [
            {
                id: 'stage-1',
                number: 1,
                title: 'Астрономия ғылымымен танысу',
                description: 'Астрономия деген не? Ғарышты зерттеу неден басталды?',
                icon: '🌌'
            },
            {
                id: 'stage-2',
                number: 2,
                title: 'Күн жүйесінің құпиялары',
                description: 'Күн, планеталар және олардың қозғалысы',
                icon: '☀️'
            },
            {
                id: 'stage-3',
                number: 3,
                title: 'Жердің ғарыштағы орны',
                description: 'Жер планетасы және оның ерекшеліктері',
                icon: '🌍'
            },
            {
                id: 'stage-4',
                number: 4,
                title: 'Ай мен оның фазалары',
                description: 'Айдың қозғалысы, фазалары және тайпалары',
                icon: '🌙'
            },
            {
                id: 'stage-5',
                number: 5,
                title: 'Марс - қызыл планета',
                description: 'Марс туралы қызықты фактілер',
                icon: '🔴'
            },
            {
                id: 'stage-6',
                number: 6,
                title: 'Юпитер - газдық алып',
                description: 'Ең үлкен планета және оның серіктері',
                icon: '🪐'
            },
            {
                id: 'stage-7',
                number: 7,
                title: 'Жұлдыздар деген не?',
                description: 'Жұлдыздардың түрлері, түзілуі және өмір циклі',
                icon: '⭐'
            },
            {
                id: 'stage-8',
                number: 8,
                title: 'Галактикалар әлемі',
                description: 'Біздің галактикамыз және басқалары',
                icon: '🌠'
            },
            {
                id: 'stage-9',
                number: 9,
                title: 'Қара тесіктер',
                description: 'Қара тесіктердің құпиялары',
                icon: '🕳️'
            },
            {
                id: 'stage-10',
                number: 10,
                title: 'Экзопланеталар және өмір іздеу',
                description: 'Басқа жұлдыздардың айналасындағы планеталар',
                icon: '🪐'
            },
            {
                id: 'stage-11',
                number: 11,
                title: 'Қазақ ғарышкерлері',
                description: 'Қазақстанның ғарыш тарихы',
                icon: '🚀'
            },
            {
                id: 'stage-12',
                number: 12,
                title: 'Телескоптар мен бақылау',
                description: 'Ғарышты қалай зерттейміз?',
                icon: '🔭'
            },
            {
                id: 'stage-13',
                number: 13,
                title: 'Ғарыш миссиялары',
                description: 'Адамзаттың ғарышқа саяхаты',
                icon: '🛸'
            },
            {
                id: 'stage-14',
                number: 14,
                title: 'Созвездиелер',
                description: 'Аспандағы суреттер',
                icon: '✨'
            },
            {
                id: 'stage-15',
                number: 15,
                title: 'Метеориттер және кометалар',
                description: 'Ғарыштық объектілер',
                icon: '☄️'
            },
            {
                id: 'stage-16',
                number: 16,
                title: 'Күн тотығуы және ай тотығуы',
                description: 'Аспандағы құбылыстар',
                icon: '🌑'
            },
            {
                id: 'stage-17',
                number: 17,
                title: 'Ғарыш уақыты',
                description: 'Уақыт пен кеңістік',
                icon: '⏰'
            },
            {
                id: 'stage-18',
                number: 18,
                title: 'Ғарыштық бағдарламалар',
                description: 'Болашақ миссиялар',
                icon: '🛰️'
            },
            {
                id: 'stage-19',
                number: 19,
                title: 'Ғарыштық технологиялар',
                description: 'Ғарышты зерттеу құралдары',
                icon: '🔬'
            },
            {
                id: 'stage-20',
                number: 20,
                title: 'Ғарыштың болашағы',
                description: 'Астрономияның дамуы',
                icon: '🌟'
            }
        ];
    }

    render() {
        const pathContainer = document.getElementById('learning-path');
        if (!pathContainer) return;

        pathContainer.innerHTML = '';

        this.stages.forEach(stage => {
            const isUnlocked = this.userData.isStageUnlocked(stage.id);
            const progress = this.userData.getStageProgress(stage.id);

            const stageCard = document.createElement('div');
            stageCard.className = `stage-card ${!isUnlocked ? 'locked' : ''}`;
            stageCard.dataset.stageId = stage.id;

            // Remove card click, use button instead
            // Button click handler will be added after rendering

            // Calculate progress based on actual number of questions in stage
            const stageQuestions = window.questions?.[stage.id] || [];
            const totalQuestions = stageQuestions.length || 10;
            const progressPercent = progress.completed ? 100 :
                (progress.currentLesson / totalQuestions) * 100;

            stageCard.innerHTML = `
                ${!isUnlocked ? '<div class="lock-icon">🔒</div>' : ''}
                <div class="stage-number">${stage.icon} Кезең ${stage.number}</div>
                <div class="stage-title">${stage.title}</div>
                <div class="stage-description">${stage.description}</div>
                ${isUnlocked ? `
                    <div class="stage-progress">
                        <div class="stage-progress-fill" style="width: ${progressPercent}%"></div>
                    </div>
                    <button class="stage-start-btn" data-stage-id="${stage.id}">
                        ${progress.completed ? '🔄 Қайталау' : '🚀 Бастау'}
                    </button>
                ` : `
                    <button class="stage-start-btn locked-btn" disabled>
                        🔒 Бұғатталған
                    </button>
                `}
            `;

            pathContainer.appendChild(stageCard);
        });

        // Add event listeners to start buttons
        pathContainer.querySelectorAll('.stage-start-btn:not(.locked-btn)').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation(); // Prevent card click
                e.preventDefault();

                const stageId = btn.dataset.stageId;
                console.log('Button clicked for stage:', stageId);

                if (this.app) {
                    console.log('App instance found, starting lesson...');
                    this.app.startLesson(stageId);
                } else {
                    console.error('App instance is not defined in LearningPath!');
                    // Fallback to global if this.app is missing for some reason
                    if (window.app) {
                        console.log('Falling back to window.app');
                        window.app.startLesson(stageId);
                    }
                }
            });
        });
    }
}

