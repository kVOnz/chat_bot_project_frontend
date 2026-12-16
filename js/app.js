import { chatService } from './chat.js';

document.addEventListener('DOMContentLoaded', () => {
    console.log('Chat Bot App initialized');
});

window.app = { chat: chatService };