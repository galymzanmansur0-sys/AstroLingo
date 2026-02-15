// Lesson Engine - Handles lesson flow and questions
import { UserData } from './user-data.js';
import { questions } from './questions.js';
import { learningContent } from './learning-content.js';

export class LessonEngine {
    constructor(app) {
        this.app = app;
        this.currentStage = null;
        this.currentLesson = 0;
        this.lessons = [];
        this.userData = new UserData();
        this.showingContent = false;
        this.stageAnswers = []; // Track answers for the stage
        this.allCorrect = false; // Track if all answers are correct

        this.setupEventListeners();
    }

    setupEventListeners() {
        // Direct event binding with cleanup of old listeners
        const nextBtn = document.getElementById('next-question-btn');
        if (nextBtn) {
            // Clone to remove existing listeners
            const newNextBtn = nextBtn.cloneNode(true);
            nextBtn.parentNode.replaceChild(newNextBtn, nextBtn);

            newNextBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Next button clicked');
                this.nextQuestion();
            });
        }

        const startQuizBtn = document.getElementById('start-quiz-btn');
        if (startQuizBtn) {
            // Clone to remove existing listeners
            const newStartBtn = startQuizBtn.cloneNode(true);
            startQuizBtn.parentNode.replaceChild(newStartBtn, startQuizBtn);

            newStartBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Start Quiz button clicked');
                this.startQuiz();
            });
        }

        const finishBtn = document.getElementById('finish-quiz-btn');
        if (finishBtn) {
            // Clone to remove existing listeners
            const newFinishBtn = finishBtn.cloneNode(true);
            finishBtn.parentNode.replaceChild(newFinishBtn, finishBtn);

            newFinishBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Finish Quiz button clicked');
                this.completeStage();
            });
        }
    }

    startLesson(stageId, userData) {
        console.log('LessonEngine: startLesson called for', stageId);
        this.currentStage = stageId;
        this.userData = userData;
        this.currentLesson = 0;
        this.lessons = this.getLessonsForStage(stageId);
        this.stageAnswers = []; // Reset answers for new stage
        this.allCorrect = false;

        if (this.lessons.length === 0) {
            // Show message that lessons are coming soon
            const questionEl = document.getElementById('lesson-question');
            if (questionEl) {
                questionEl.textContent = 'Бұл кезең үшін сабақтар әлі дайындалуда. Жақында қосылады! 🚀';
            }
            return;
        }

        // Check if we have learning content for this stage
        if (learningContent[stageId]) {
            this.showLearningContent(stageId);
        } else {
            this.loadLesson(this.currentLesson);
        }
    }

    showLearningContent(stageId) {
        this.showingContent = true;
        const content = learningContent[stageId];
        const contentEl = document.getElementById('lesson-learning-content');
        const questionEl = document.getElementById('lesson-question');
        const optionsEl = document.getElementById('lesson-options');
        const feedbackEl = document.getElementById('lesson-feedback');
        const startQuizBtn = document.getElementById('start-quiz-btn');
        const nextBtn = document.getElementById('next-question-btn');

        if (!contentEl) return;

        // Hide quiz elements
        if (questionEl) questionEl.classList.add('hidden');
        if (optionsEl) optionsEl.classList.add('hidden');
        if (feedbackEl) feedbackEl.classList.add('hidden');
        if (nextBtn) nextBtn.classList.add('hidden');
        const finishBtn = document.getElementById('finish-quiz-btn');
        if (finishBtn) finishBtn.classList.add('hidden');

        // Show learning content
        let html = `<h2 class="learning-title">${content.title}</h2>`;
        content.sections.forEach(section => {
            html += `
                <div class="learning-section">
                    <h3 class="learning-heading">${section.heading}</h3>
                    <div class="learning-text">${section.content.split('\n').map(line => line.trim() ? `<p>${line}</p>` : '').join('')}</div>
                </div>
            `;
        });
        contentEl.innerHTML = html;
        contentEl.classList.remove('hidden');

        // Show start quiz button
        if (startQuizBtn) {
            startQuizBtn.classList.remove('hidden');
            startQuizBtn.onclick = () => {
                this.startQuiz();
            };
        }
    }

    startQuiz() {
        this.showingContent = false;
        const contentEl = document.getElementById('lesson-learning-content');
        const startQuizBtn = document.getElementById('start-quiz-btn');
        const questionEl = document.getElementById('lesson-question');
        const optionsEl = document.getElementById('lesson-options');

        if (contentEl) contentEl.classList.add('hidden');
        if (startQuizBtn) startQuizBtn.classList.add('hidden');
        if (questionEl) questionEl.classList.remove('hidden');
        if (optionsEl) optionsEl.classList.remove('hidden');

        // Hide other quiz buttons
        const nextBtn = document.getElementById('next-question-btn');
        const finishBtn = document.getElementById('finish-quiz-btn');
        if (nextBtn) nextBtn.classList.add('hidden');
        if (finishBtn) finishBtn.classList.add('hidden');

        this.stageAnswers = [];
        this.currentLesson = 0;
        this.loadLesson(this.currentLesson);
    }

    generateDefaultLessons(stageId) {
        // Generate 3 default lessons for stages without specific content
        const stageInfo = window.learningPathStages?.find(s => s.id === stageId);
        const stageTitle = stageInfo?.title || 'Кезең';

        return [
            {
                question: `${stageTitle} туралы не білесің?`,
                options: [
                    'Ештеңе білмеймін',
                    'Біраз білемін',
                    'Көп нәрсе білемін',
                    'Толық білемін'
                ],
                correct: 1,
                explanation: `Бұл кезең үшін сабақтар дайындалуда. Жақында толық мазмұн қосылады!`
            },
            {
                question: `${stageTitle} қызықты ма?`,
                options: [
                    'Иә, өте қызықты',
                    'Орташа',
                    'Қызықты емес',
                    'Білмеймін'
                ],
                correct: 0,
                explanation: 'Астрономия – өте қызықты ғылым! Күте тұрыңыз, жақында көптеген қызықты сабақтар қосылады.'
            },
            {
                question: 'Астрономияны үйренуді жалғастырамыз ба?',
                options: [
                    'Иә, әрине!',
                    'Мүмкін',
                    'Жоқ',
                    'Білмеймін'
                ],
                correct: 0,
                explanation: 'Керемет! Астрономияны үйрену саяхатыңыз жалғасады. Келесі кезеңдерге көшіңіз!'
            }
        ];
    }

    getLessonsForStage(stageId) {
        // Check if we have questions for this stage in our database
        if (questions[stageId]) {
            return questions[stageId];
        }

        // Use legacy hardcoded data or generate defaults if not found
        // (Keeping this for robustness during development)
        return this.generateDefaultLessons(stageId);
    }

    loadLesson(lessonIndex) {
        if (lessonIndex >= this.lessons.length) {
            this.completeStage();
            return;
        }

        const lesson = this.lessons[lessonIndex];
        this.currentLesson = lessonIndex;

        // Update progress
        const progress = this.userData.getStageProgress(this.currentStage);
        progress.currentLesson = lessonIndex;
        this.userData.setProgress(this.currentStage, progress);

        // Update UI
        this.renderLesson(lesson);
        this.updateProgressBar();
    }

    renderLesson(lesson) {
        const questionEl = document.getElementById('lesson-question');
        const optionsEl = document.getElementById('lesson-options');
        const feedbackEl = document.getElementById('lesson-feedback');
        const nextBtn = document.getElementById('next-question-btn');
        const contentEl = document.getElementById('lesson-learning-content');
        const startQuizBtn = document.getElementById('start-quiz-btn');

        if (!questionEl || !optionsEl) return;

        // Hide learning content if showing
        if (contentEl) contentEl.classList.add('hidden');
        if (startQuizBtn) startQuizBtn.classList.add('hidden');

        // Show question elements
        questionEl.classList.remove('hidden');
        optionsEl.classList.remove('hidden');

        // Question
        questionEl.textContent = lesson.question;

        // Options - shuffle them
        optionsEl.innerHTML = '';
        const shuffledOptions = this.shuffleOptions(lesson.options, lesson.correct);
        shuffledOptions.forEach((option) => {
            const btn = document.createElement('button');
            btn.className = 'option-btn';
            btn.textContent = option.text;
            btn.dataset.index = option.originalIndex;
            btn.addEventListener('click', () => this.handleAnswer(option.originalIndex, lesson));
            optionsEl.appendChild(btn);
        });

        // Hide feedback and button elements
        if (feedbackEl) {
            feedbackEl.classList.add('hidden');
            feedbackEl.textContent = '';
        }
        if (nextBtn) {
            nextBtn.classList.add('hidden');
        }
        const finishBtn = document.getElementById('finish-quiz-btn');
        if (finishBtn) {
            finishBtn.classList.add('hidden');
        }
    }

    // Shuffle options and keep track of correct answer
    shuffleOptions(options, correctIndex) {
        const optionsWithIndex = options.map((text, index) => ({
            text,
            originalIndex: index
        }));

        for (let i = optionsWithIndex.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [optionsWithIndex[i], optionsWithIndex[j]] = [optionsWithIndex[j], optionsWithIndex[i]];
        }

        return optionsWithIndex;
    }

    handleAnswer(selectedIndex, lesson) {
        const options = document.querySelectorAll('.option-btn');
        const feedbackEl = document.getElementById('lesson-feedback');
        const nextBtn = document.getElementById('next-question-btn');
        const isCorrect = selectedIndex === lesson.correct;

        // Track answer for this lesson
        this.stageAnswers.push(isCorrect);

        // Disable all buttons
        options.forEach(btn => {
            btn.disabled = true;
            if (parseInt(btn.dataset.index) === lesson.correct) {
                btn.classList.add('correct');
            } else if (parseInt(btn.dataset.index) === selectedIndex && !isCorrect) {
                btn.classList.add('incorrect');
            }
        });

        // Show feedback
        if (feedbackEl) {
            feedbackEl.textContent = isCorrect
                ? `✅ Дұрыс! ${lesson.explanation}`
                : `❌ Дұрыс емес. ${lesson.explanation}`;
            feedbackEl.className = `lesson-feedback ${isCorrect ? 'correct' : 'incorrect'}`;
            feedbackEl.classList.remove('hidden');
        }

        // Show next button or finish button regardless of answer correctness
        if (nextBtn) {
            const isLastQuestion = this.currentLesson === this.lessons.length - 1;
            if (isLastQuestion) {
                nextBtn.classList.add('hidden');
                const finishBtn = document.getElementById('finish-quiz-btn');
                if (finishBtn) {
                    finishBtn.classList.remove('hidden');
                    finishBtn.textContent = 'Квизді аяктау';
                }
            } else {
                nextBtn.classList.remove('hidden');
                nextBtn.textContent = 'Келесі';
                const finishBtn = document.getElementById('finish-quiz-btn');
                if (finishBtn) {
                    finishBtn.classList.add('hidden');
                }
            }
        }

        // Play sounds
        if (isCorrect) {
            if (window.app?.audioManager) window.app.audioManager.playSuccess();
        } else {
            if (window.app?.audioManager) window.app.audioManager.playError();
        }

        // Update UI
        if (window.app) {
            window.app.updateUI();
        }
    }

    // Return to learning content (no longer used)
    backToContent() {
        const contentEl = document.getElementById('lesson-learning-content');
        const questionEl = document.getElementById('lesson-question');
        const optionsEl = document.getElementById('lesson-options');
        const feedbackEl = document.getElementById('lesson-feedback');
        const nextBtn = document.getElementById('next-question-btn');

        if (contentEl) contentEl.classList.remove('hidden');
        if (questionEl) questionEl.classList.add('hidden');
        if (optionsEl) optionsEl.classList.add('hidden');
        if (feedbackEl) feedbackEl.classList.add('hidden');
        if (nextBtn) nextBtn.classList.add('hidden');

        this.showingContent = true;
        this.showLearningContent(this.currentStage);
    }

    updateProgressBar() {
        const progressFill = document.getElementById('lesson-progress-fill');
        const progressText = document.getElementById('lesson-progress-text');

        if (progressFill && progressText) {
            const progress = ((this.currentLesson + 1) / this.lessons.length) * 100;
            progressFill.style.width = `${progress}%`;
            progressText.textContent = `${this.currentLesson + 1}/${this.lessons.length}`;
        }
    }

    nextQuestion() {
        this.loadLesson(this.currentLesson + 1);
    }

    completeStage() {
        // Calculate the number of correct answers
        const correctCount = this.stageAnswers.filter(answer => answer === true).length;
        const totalQuestions = this.lessons.length;

        // Threshold: 19 for stage-2 (25 questions), 9 for others
        const threshold = this.currentStage === 'stage-2' ? 19 : 9;

        if (correctCount < threshold) {
            // Show failure message if correct answers are less than threshold
            alert(`Сіз ${correctCount}/${totalQuestions} сұраққа дұрыс жауап бердіңіз. Келесі кезеңге өту үшін кемінде ${threshold} дұрыс жауап қажет. Қайтадан байқап көріңіз!`);

            // Restart the stage
            this.startLesson(this.currentStage, this.userData);
            return;
        }

        // Mark stage as completed
        this.userData.completeStage(this.currentStage);


        // Unlock comic if available for this stage
        import('./comics.js').then(({ comics }) => {
            const unlockedComic = comics.find(c => c.unlockStage === parseInt(this.currentStage.split('-')[1]));
            if (unlockedComic) {
                this.userData.unlockComic({
                    id: unlockedComic.id,
                    title: unlockedComic.title,
                    icon: unlockedComic.thumb,
                    fact: `Сіз жаңа комикс жинағын аштыңыз: ${unlockedComic.title}!`
                });
            }
        });

        // Show completion message
        alert(`Құттықтаймыз! "${stageInfo?.title || 'Кезең'}" аяқталды! Сіз ${correctCount} сұраққа дұрыс жауап бердіңіз. 🎉`);

        // Return to main screen
        if (window.app) {
            window.app.showScreen('main');
            window.app.updateUI();
            window.app.learningPath.render();
            window.app.renderComics();
        }
    }

}

// Event listeners are now handled in the constructor

