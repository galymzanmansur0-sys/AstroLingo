// Жұлдыз Chat with Gemini API
export class ZhuldyzChat {
    constructor() {
        this.isOpen = false;
        this.apiKey = null; // Will be set from config or environment
        this.apiUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';
        this.init();
    }

    init() {
        // Try to get API key from localStorage or prompt user
        const savedKey = localStorage.getItem('gemini_api_key');
        if (savedKey) {
            this.apiKey = savedKey;
        }
    }

    toggleChat() {
        const chat = document.getElementById('zhuldyz-chat');
        if (!chat) return;

        this.isOpen = !this.isOpen;
        
        if (this.isOpen) {
            chat.classList.remove('hidden');
            // Check if chat is unlocked (after stage 5 or 10)
            this.checkChatUnlock();
        } else {
            chat.classList.add('hidden');
        }
    }

    checkChatUnlock() {
        // Chat unlocks after stage 5
        const userData = window.app?.userData;
        if (!userData) return;

        const progress = userData.getProgress();
        const stage5Completed = progress['stage-5']?.completed;
        
        if (!stage5Completed && !this.apiKey) {
            this.showSetupMessage();
        }
    }

    showSetupMessage() {
        const messagesContainer = document.getElementById('chat-messages');
        if (!messagesContainer) return;

        messagesContainer.innerHTML = `
            <div class="message zhuldyz">
                Сәлем! Менімен сөйлесу үшін алдымен 5-ші кезеңді аяқтау керек. 
                Сондай-ақ, Google Gemini API кілті қажет. 
                Кілтті <a href="https://makersuite.google.com/app/apikey" target="_blank">осы жерден</a> ала аласың.
            </div>
        `;
    }

    async sendMessage() {
        const input = document.getElementById('chat-input');
        const messagesContainer = document.getElementById('chat-messages');
        
        if (!input || !messagesContainer) return;

        const message = input.value.trim();
        if (!message) return;

        // Check if chat is unlocked
        const userData = window.app?.userData;
        if (!userData) return;

        const progress = userData.getProgress();
        const stage5Completed = progress['stage-5']?.completed;
        
        if (!stage5Completed) {
            this.addMessage('zhuldyz', 'Алдымен 5-ші кезеңді аяқтау керек!');
            return;
        }

        if (!this.apiKey) {
            // Prompt for API key
            const apiKey = prompt('Google Gemini API кілтін енгізіңіз:');
            if (apiKey) {
                this.apiKey = apiKey;
                localStorage.setItem('gemini_api_key', apiKey);
            } else {
                return;
            }
        }

        // Add user message
        this.addMessage('user', message);
        input.value = '';

        // Show loading
        const loadingId = this.addMessage('zhuldyz', 'Ойланып жатыр...', true);

        try {
            const response = await this.callGeminiAPI(message);
            this.updateMessage(loadingId, 'zhuldyz', response);
        } catch (error) {
            console.error('Chat error:', error);
            this.updateMessage(loadingId, 'zhuldyz', 'Кешіріңіз, қате орын алды. Қайталап көріңіз.');
        }
    }

    addMessage(sender, text, isLoading = false) {
        const messagesContainer = document.getElementById('chat-messages');
        if (!messagesContainer) return null;

        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}`;
        messageDiv.textContent = text;
        if (isLoading) {
            messageDiv.dataset.loading = 'true';
        }
        
        messagesContainer.appendChild(messageDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;

        return messageDiv;
    }

    updateMessage(messageElement, sender, text) {
        if (typeof messageElement === 'string' || typeof messageElement === 'number') {
            // If it's an ID, find the element
            const messagesContainer = document.getElementById('chat-messages');
            const messages = messagesContainer?.querySelectorAll('.message');
            messageElement = messages?.[parseInt(messageElement)];
        }
        
        if (messageElement) {
            messageElement.textContent = text;
            messageElement.className = `message ${sender}`;
            delete messageElement.dataset.loading;
            
            const messagesContainer = document.getElementById('chat-messages');
            if (messagesContainer) {
                messagesContainer.scrollTop = messagesContainer.scrollHeight;
            }
        }
    }

    async callGeminiAPI(userMessage) {
        if (!this.apiKey) {
            throw new Error('API key not set');
        }

        const prompt = `Сен – Жұлдыз, мейірімді астрономиялық көмекші. Қазақ тілінде ғана жауап бер, достық және қызықты стильде. Балаларға арналған түсінікті тілде сөйле. Сұрақ: ${userMessage}`;

        const response = await fetch(`${this.apiUrl}?key=${this.apiKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: prompt
                    }]
                }]
            })
        });

        if (!response.ok) {
            throw new Error(`API error: ${response.status}`);
        }

        const data = await response.json();
        
        if (data.candidates && data.candidates[0] && data.candidates[0].content) {
            return data.candidates[0].content.parts[0].text;
        }
        
        throw new Error('Invalid response from API');
    }

    // Show feedback during lessons
    showLessonFeedback(isCorrect, message) {
        const feedbackContainer = document.getElementById('zhuldyz-lesson-feedback');
        if (!feedbackContainer) return;

        feedbackContainer.textContent = message;
        feedbackContainer.style.display = 'block';
        
        setTimeout(() => {
            feedbackContainer.style.display = 'none';
        }, 3000);
    }
}

