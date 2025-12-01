
        // DOM Elements
        const chatContainer = document.getElementById('chatContainer');
        const messageInput = document.getElementById('messageInput');
        const sendButton = document.getElementById('sendButton');
        const typingIndicator = document.getElementById('typingIndicator');

        // API Configuration
        const API_URL = 'http://localhost:3000/api/v1/chat/send';

        // Auto-resize textarea
        messageInput.addEventListener('input', function() {
            this.style.height = 'auto';
            this.style.height = (this.scrollHeight) + 'px';
            
            // Enable/disable send button based on input
            sendButton.disabled = this.value.trim() === '';
        });

        // Send message on Enter key (Shift+Enter for new line)
        messageInput.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                if (!sendButton.disabled) {
                    sendMessage();
                }
            }
        });

        // Send message on button click
        sendButton.addEventListener('click', sendMessage);

        // Format timestamp
        function formatTimestamp(date) {
            return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        }

        // Create a message element
        function createMessage(role, content, timestamp) {
            const messageDiv = document.createElement('div');
            messageDiv.className = `message ${role}`;
            
            const avatar = document.createElement('div');
            avatar.className = 'avatar';
            
            const avatarIcon = document.createElement('i');
            avatarIcon.className = role === 'assistant' ? 'fas fa-robot' : 'fas fa-user';
            avatar.appendChild(avatarIcon);
            
            const messageContent = document.createElement('div');
            messageContent.className = 'message-content';
            
            const messageBubble = document.createElement('div');
            messageBubble.className = 'message-bubble';
            messageBubble.textContent = content;
            
            const timestampEl = document.createElement('div');
            timestampEl.className = 'timestamp';
            timestampEl.textContent = formatTimestamp(timestamp);
            
            messageContent.appendChild(messageBubble);
            messageContent.appendChild(timestampEl);
            
            if (role === 'assistant') {
                messageDiv.appendChild(avatar);
                messageDiv.appendChild(messageContent);
            } else {
                messageDiv.appendChild(messageContent);
                messageDiv.appendChild(avatar);
            }
            
            return messageDiv;
        }

        // Add message to chat
        function addMessage(role, content) {
            const messageElement = createMessage(role, content, new Date());
            chatContainer.insertBefore(messageElement, typingIndicator);
            
            // Scroll to bottom with smooth behavior
            setTimeout(() => {
                chatContainer.scrollTo({
                    top: chatContainer.scrollHeight,
                    behavior: 'smooth'
                });
            }, 100);
        }

        // Show/hide typing indicator
        function setTypingIndicator(show) {
            if (show) {
                typingIndicator.classList.add('active');
                chatContainer.scrollTo({
                    top: chatContainer.scrollHeight,
                    behavior: 'smooth'
                });
            } else {
                typingIndicator.classList.remove('active');
            }
        }

        // Send message to API
        async function sendMessage() {
            const userMessage = messageInput.value.trim();
            
            if (!userMessage) return;
            
            // Add user message to chat
            addMessage('user', userMessage);
            
            // Clear input and reset height
            messageInput.value = '';
            messageInput.style.height = 'auto';
            sendButton.disabled = true;
            
            // Show typing indicator
            setTypingIndicator(true);
            
            try {
                // Prepare request data
                const requestData = {
                    role: 'user',
                    message: userMessage
                };
                
                // Send to API
                console.log(requestData);
                
              const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
        "Content-Type": "application/json"
    },
    body: JSON.stringify(requestData)
});

                console.log(response);
                
                if (!response.ok) {
                    throw new Error(`API error: ${response.status}`);
                }
                
                const data = await response.json();
                
                // Hide typing indicator
                setTypingIndicator(false);
                
                // Add assistant message to chat
                if (data.assistant && data.assistant.message) {
                    addMessage('assistant', data.assistant.message);
                } else {
                    throw new Error('Invalid response format');
                }
                
            } catch (error) {
                // Hide typing indicator
                setTypingIndicator(false);
                
                // Show error message
                console.error('Error:', error);
                addMessage('assistant', 'Sorry, I encountered an error. Please try again.');
            }
        }

        // Initial welcome message (optional - can be removed)
        window.addEventListener('DOMContentLoaded', () => {
            setTimeout(() => {
                addMessage('assistant', 'Hello! How can I help you today?');
            }, 500);
        });
