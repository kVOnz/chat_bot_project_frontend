const BOT_AVATAR = 'https://cdn-icons-png.flaticon.com/512/4712/4712039.png';
const USER_AVATAR = 'https://cdn-icons-png.flaticon.com/512/847/847969.png';

export class ChatService {
    constructor() {
        this.messagesContainer = document.getElementById('chat-messages');
        this.messageInput = document.getElementById('message-input');
        this.sendBtn = document.getElementById('send-btn');
        this.clearBtn = document.getElementById('clear-chat-btn');
        this.typingIndicator = document.getElementById('typing-indicator');
        this.isTyping = false;
        this.init();
    }

    init() {
        this.sendBtn.addEventListener('click', () => this.sendMessage());
        this.messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') { e.preventDefault(); this.sendMessage(); }
        });
        this.clearBtn.addEventListener('click', () => this.clearChat());
        this.loadHistory();
    }

    async sendMessage() {
        const text = this.messageInput.value.trim();
        if (!text) {
            this.messageInput.style.borderColor = 'var(--error)';
            setTimeout(() => { this.messageInput.style.borderColor = ''; }, 1000);
            return;
        }

        if (text.length > 4096) {
            this.addMessage('Сообщение слишком длинное', 'bot');
            return;
        }
        
        if (this.isTyping) return;

        this.addMessage(text, 'user');
        this.messageInput.value = '';
        this.saveMessage(text, 'user');
        this.showTyping();

        try {
            // запрос к бэкy
            const response = await fetch('http://localhost:8000/chat/message/demo', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ text: text })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            const botText = data.bot_reply || 'Извините, произошла ошибка на сервере.';

            await this.delay(600);

            this.hideTyping();
            this.addMessage(botText, 'bot');
            this.saveMessage(botText, 'bot');

        } catch (error) {
            console.error('Ошибка связи с сервером:', error);
            this.hideTyping();
            this.addMessage('Ошибка соединения с сервером. Проверьте, запущен ли бэкенд.', 'bot');
        }
    }

    addMessage(text, sender) {
        const isUser = sender === 'user';
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;
        const time = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
        messageDiv.innerHTML = `
            <img src="${isUser ? USER_AVATAR : BOT_AVATAR}" alt="${isUser ? 'Пользователь' : 'Бот'}" class="message-avatar">
            <div class="message-content">
                <p>${this.escapeHtml(text)}</p>
                <span class="message-time">${time}</span>
            </div>
        `;
        this.messagesContainer.appendChild(messageDiv);
        this.scrollToBottom();
    }

    showTyping() {
        this.isTyping = true;
        this.typingIndicator.classList.remove('hidden');
        this.messageInput.disabled = true;
        this.sendBtn.disabled = true;
        this.scrollToBottom();
    }

    hideTyping() {
        this.isTyping = false;
        this.typingIndicator.classList.add('hidden');
        this.messageInput.disabled = false;
        this.sendBtn.disabled = false;
        this.messageInput.focus();
    }

    clearChat() {
        this.messagesContainer.innerHTML = '';
        localStorage.removeItem('chatHistory');
        this.addMessage('Чат очищен. Чем могу помочь?', 'bot');
    }

    loadHistory() {
        const history = JSON.parse(localStorage.getItem('chatHistory') || '[]');
        history.forEach(msg => this.addMessage(msg.text, msg.sender));
    }

    saveMessage(text, sender) {
        const history = JSON.parse(localStorage.getItem('chatHistory') || '[]');
        history.push({ text, sender, time: Date.now() });
        localStorage.setItem('chatHistory', JSON.stringify(history));
    }

    scrollToBottom() { this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight; }
    delay(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

export const chatService = new ChatService();