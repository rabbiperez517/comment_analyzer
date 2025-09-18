// Background service worker for Comment Toxicity Analyzer

// Handle extension installation
chrome.runtime.onInstalled.addListener((details) => {
    if (details.reason === 'install') {
        console.log('Comment Toxicity Analyzer extension installed');
        // Set up initial storage
        chrome.storage.local.set({
            settings: {
                autoAnalyze: true,
                toxicityThreshold: 'medium'
            }
        });
    }
});

// Handle messages from popup and content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    switch (request.action) {
        case 'analyzeComment':
            handleCommentAnalysis(request.text, sendResponse);
            return true; // Keep message channel open for async response
            
        default:
            sendResponse({ error: 'Unknown action' });
    }
});

// Handle comment analysis
async function handleCommentAnalysis(text, sendResponse) {
    try {
        const response = await fetch('https://server-v4bh.onrender.com/api/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text, selectedLanguage: 'en-US' })
        });

        if (response.ok) {
            const results = await response.json();
            sendResponse({ success: true, results });
        } else {
            const error = await response.json();
            sendResponse({ success: false, error: error.message });
        }
    } catch (error) {
        sendResponse({ success: false, error: 'Network error' });
    }
}


// Update badge when on Instagram pages
chrome.tabs.onActivated.addListener(async (activeInfo) => {
    try {
        const tab = await chrome.tabs.get(activeInfo.tabId);
        if (tab.url?.includes('instagram.com')) {
            chrome.action.setBadgeText({ text: 'ON' });
            chrome.action.setBadgeBackgroundColor({ color: '#28a745' });
        } else {
            chrome.action.setBadgeText({ text: '' });
        }
    } catch (error) {
        // Tab might not be accessible
    }
}); 