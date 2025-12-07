document.addEventListener('DOMContentLoaded', () => {
  const chatForm = document.getElementById('chat-form');
  const userInput = document.getElementById('user-input');
  const chatBox = document.getElementById('chat-box');

  chatForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const userMessage = userInput.value.trim();
    if (!userMessage) {
      return;
    }

    // Add user message to chat box
    addMessageToChatBox('user', userMessage);

    // Clear the input field
    userInput.value = '';

    // Show loading animation
    const botMessageId = `bot-${Date.now()}`;
    showLoadingAnimation(botMessageId);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          conversation: [{ role: 'user', text: userMessage }],
        }),
      });

      const botMessageElement = document.getElementById(botMessageId);

      if (!response.ok) {
        updateBotMessage(botMessageElement, 'Failed to get response from server.');
        return;
      }

      const data = await response.json();

      if (data && data.result) {
        updateBotMessage(botMessageElement, data.result);
      } else {
        updateBotMessage(botMessageElement, 'Sorry, no response received.');
      }
    } catch (error) {
      console.error('Error:', error);
      const botMessageElement = document.getElementById(botMessageId);
      updateBotMessage(botMessageElement, 'Failed to get response from server.');
    }
  });

  function addMessageToChatBox(role, text) {
    const messageElement = document.createElement('div');
    messageElement.classList.add('chat-message', `${role}-message`);
    messageElement.textContent = text;
    chatBox.appendChild(messageElement);
    scrollToBottom();
  }

  function showLoadingAnimation(id) {
    const messageElement = document.createElement('div');
    messageElement.classList.add('chat-message', 'bot-message');
    messageElement.id = id;
    
    const loadingDots = document.createElement('div');
    loadingDots.classList.add('loading-dots');
    loadingDots.innerHTML = '<span></span><span></span><span></span>';
    
    messageElement.appendChild(loadingDots);
    chatBox.appendChild(messageElement);
    scrollToBottom();
  }

  function updateBotMessage(element, text) {
    if (element) {
      // Clear loading animation
      element.innerHTML = '';
      // Format and set new content
      element.innerHTML = formatMarkdown(text);
    }
    scrollToBottom();
  }

  function formatMarkdown(text) {
    // Convert headers (#, ##, ###)
    let formattedText = text.replace(/^### (.*$)/gim, '<h3>$1</h3>');
    formattedText = formattedText.replace(/^## (.*$)/gim, '<h2>$1</h2>');
    formattedText = formattedText.replace(/^# (.*$)/gim, '<h1>$1</h1>');
    
    // Convert bold (**)
    formattedText = formattedText.replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>');
    
    // Convert italics (*)
    formattedText = formattedText.replace(/\*(.*?)\*/gim, '<em>$1</em>');
    
    return formattedText;
  }

  function scrollToBottom() {
    chatBox.scrollTop = chatBox.scrollHeight;
  }
});
