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
        if (this.isTyping) return;

        this.addMessage(text, 'user');
        this.messageInput.value = '';
        this.saveMessage(text, 'user');
        this.showTyping();

        await this.delay(1500);
        const response = this.getMockResponse(text);
        this.hideTyping();
        this.addMessage(response, 'bot');
        this.saveMessage(response, 'bot');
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

    getMockResponse(text) {
        const lower = text.toLowerCase();
        if (lower.includes('привет') || lower.includes('здравствуй')) return 'Здравствуйте! Чем могу помочь?';
        if (lower.includes('тариф') || lower.includes('цена')) return 'Тарифы:\n- Базовый (100 Мбит/с) — 500р/мес\n- Оптимальный (300 Мбит/с) — 800р/мес\n- Максимальный (1 Гбит/с) — 1200р/мес';
        if (lower.includes('не работает') || lower.includes('проблем')) return 'Проверьте:\n1) Индикатор на роутере\n2) Кабель\n3) Перезагрузите роутер';
        if (lower.includes('скорость') || lower.includes('тормозит')) return 'Проверьте скорость интернета на speedtest.net. Норма для тарифа от 70 Мбит/c';
        if (lower.includes('роутер') || lower.includes('wi-fi')) return 'Попробуйте:\n1) Перезагрузить роутер\n2) Проверить кабель\n 3) Сменить канал wi-fi';
        if (lower.includes('время') || lower.includes('который час')) return 'Сейчас самое время сделать перерыв';
        if (lower.includes('оплат')) return 'Оплатить можно через личный кабинет, приложение или через банки-партнеры';
        if (lower.includes('баланс')) return 'Баланс можно посмотреть в личном кабинете';
        if (lower.includes('спасибо') || lower.includes('благодар')) return 'Обращайтесь!';
        return 'Извините, я не понял вопрос. Попробуйте переформулировать.';
    }
}

export const chatService = new ChatService();