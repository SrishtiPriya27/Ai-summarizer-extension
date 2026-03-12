document.addEventListener('DOMContentLoaded', () => {
  const summarizePageBtn = document.getElementById('summarize-page');
  const summarizeSelectionBtn = document.getElementById('summarize-selection');
  const loadingDiv = document.getElementById('loading');
  const errorContainer = document.getElementById('error-container');
  const resultContainer = document.getElementById('result-container');
  const summaryContent = document.getElementById('summary-content');
  const copyBtn = document.getElementById('copy-btn');

  // Backend URL (ensure it matches the running Node server)
  const API_URL = 'http://localhost:3000/summarize';

  function showLoading() {
    loadingDiv.classList.remove('hidden');
    errorContainer.classList.add('hidden');
    resultContainer.classList.add('hidden');
  }

  function showError(msg) {
    loadingDiv.classList.add('hidden');
    errorContainer.textContent = msg;
    errorContainer.classList.remove('hidden');
    resultContainer.classList.add('hidden');
  }

  function showResult(htmlContent) {
    loadingDiv.classList.add('hidden');
    errorContainer.classList.add('hidden');
    summaryContent.innerHTML = htmlContent;
    resultContainer.classList.remove('hidden');
  }

  async function fetchSummary(text) {
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text }),
      });

      if (!response.ok) {
        let errStr = response.statusText;
        try {
          const errData = await response.json();
          if (errData.error) errStr = errData.error;
        } catch(e) {}
        throw new Error(`Server error: ${errStr}`);
      }

      const data = await response.json();
      return data.summary;
    } catch (err) {
      console.error(err);
      
      // If it's a FetchError (TypeError), the server might actually be down
      if (err instanceof TypeError || err.message === 'Failed to fetch') {
        throw new Error('Failed to reach server. Is node server.js running on port 3000?');
      }
      
      // Otherwise, it's an error thrown by our own check above
      throw err;
    }
  }

  // Helper to format basic markdown to HTML for popup
  function formatMarkdown(text) {
    let html = text.replace(/^### (.*$)/gim, '<strong>$1</strong><br>');
    html = html.replace(/^## (.*$)/gim, '<strong>$1</strong><br>');
    html = html.replace(/^# (.*$)/gim, '<strong>$1</strong><br>');
    html = html.replace(/\*\*(.*)\*\*/gim, '<strong>$1</strong>');
    html = html.replace(/\*(.*)\*/gim, '<em>$1</em>');
    // Basic ul
    html = html.replace(/^\* (.*$)/gim, '<li>$1</li>');
    html = html.replace(/<li>(.*)<\/li>/gim, '<ul><li>$1</li></ul>');
    html = html.replace(/<\/ul>\n<ul>/gim, '\n');
    // Paragraphs
    html = html.split('\n\n').map(p => {
       if(p.startsWith('<ul>')) return p;
       return `<p>${p.replace(/\n/g, '<br>')}</p>`;
    }).join('');
    return html;
  }

  summarizePageBtn.addEventListener('click', async () => {
    showLoading();
    
    // Get active tab using chrome.tabs API
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const activeTab = tabs[0];
      
      // Execute content script function to extract text
      chrome.scripting.executeScript({
        target: { tabId: activeTab.id },
        func: () => document.body.innerText,
      }, async (injectionResults) => {
        if (chrome.runtime.lastError) {
           showError('Cannot summarize restricted pages (like Chrome settings or new tab pages). Try a regular website!');
           return;
        }
        if (!injectionResults || !injectionResults[0]) {
           showError('Failed to read page content.');
           return;
        }
        
        const pageText = injectionResults[0].result;
        if (!pageText || pageText.trim().length === 0) {
           showError('No text found on this page.');
           return;
        }

        try {
          const summary = await fetchSummary(pageText);
          showResult(formatMarkdown(summary));
        } catch (err) {
          showError(err.message);
        }
      });
    });
  });

  summarizeSelectionBtn.addEventListener('click', async () => {
    showLoading();

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const activeTab = tabs[0];
      
      chrome.scripting.executeScript({
        target: { tabId: activeTab.id },
        func: () => window.getSelection().toString(),
      }, async (injectionResults) => {
        if (chrome.runtime.lastError) {
           showError('Cannot summarize restricted pages (like Chrome settings or new tab pages). Try a regular website!');
           return;
        }
        if (!injectionResults || !injectionResults[0]) {
           showError('Failed to read selected text.');
           return;
        }
        
        const selectedText = injectionResults[0].result;
        if (!selectedText || selectedText.trim().length === 0) {
           showError('No text selected! Please highlight some text on the page.');
           return;
        }

        try {
          const summary = await fetchSummary(selectedText);
          showResult(formatMarkdown(summary));
        } catch (err) {
          showError(err.message);
        }
      });
    });
  });

  copyBtn.addEventListener('click', () => {
    const textToCopy = summaryContent.innerText;
    navigator.clipboard.writeText(textToCopy).then(() => {
      const originalSvg = copyBtn.innerHTML;
      copyBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--success-color)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';
      setTimeout(() => {
        copyBtn.innerHTML = originalSvg;
      }, 2000);
    }).catch(err => {
      console.error('Failed to copy text: ', err);
    });
  });
});
