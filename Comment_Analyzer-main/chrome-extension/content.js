// Content script for Instagram integration

class InstagramContentScript {
    constructor() {
        this.isInstagramPage = window.location.hostname.includes('instagram.com');
        this.commentAnalyzer = null;
        this.lastAnalyzedComment = ''; // Store the last analyzed comment for editing
        this.isAnalyzing = false; // Track analysis state
        this.init();
    }

    init() {
        if (this.isInstagramPage) {
            this.setupInstagramEnhancement();
        }
        
        // Listen for messages from background script
        chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
            this.handleMessage(request, sendResponse);
        });
    }

    setupInstagramEnhancement() {
        // Wait for Instagram to load
        this.waitForInstagramLoad().then(() => {
            this.injectCommentAnalyzer();
            this.observeCommentBoxes();
        });
    }

    async waitForInstagramLoad() {
        return new Promise((resolve) => {
            const checkLoaded = () => {
                // Check if Instagram comment box is loaded
                const commentBox = document.querySelector('textarea[aria-label*="comment"], textarea[placeholder*="comment"]');
                if (commentBox) {
                    resolve();
                } else {
                    setTimeout(checkLoaded, 500);
                }
            };
            checkLoaded();
        });
    }

    injectCommentAnalyzer() {
        // Create floating analysis panel
        this.createAnalysisPanel();
        
        // Add analyze button to comment boxes
        this.addAnalyzeButtons();
    }

    createAnalysisPanel() {
        const panel = document.createElement('div');
        panel.id = 'comment-analyzer-panel';
        panel.innerHTML = `
            <div class="analyzer-header">
                <span>Comment Analyzer</span>
                <button id="close-analyzer" class="close-btn">×</button>
            </div>
            <div class="analyzer-content">
                <div class="analysis-result">
                    <div class="risk-level">
                        <span id="risk-badge" class="risk-badge">Analyzing...</span>
                    </div>
                    <div class="toxicity-breakdown" id="toxicity-breakdown"></div>
                    <div class="feedback" id="feedback-text"></div>
                </div>
                <div class="analyzer-actions">
                    <button id="edit-comment" class="edit-btn">Edit Comment</button>
                </div>
            </div>
        `;
        
        panel.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            width: 300px;
            background: white;
            border-radius: 12px;
            box-shadow: 0 10px 25px rgba(0,0,0,0.15);
            z-index: 9999;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            display: none;
        `;
        
        document.body.appendChild(panel);
        
        // Add styles
        this.addPanelStyles();
        
        // Bind events
        document.getElementById('close-analyzer').addEventListener('click', () => {
            panel.style.display = 'none';
        });
        
        document.getElementById('edit-comment').addEventListener('click', () => {
            if (!this.isAnalyzing) {
                this.editComment();
            }
        });
    }

    addPanelStyles() {
        const styles = `
            #comment-analyzer-panel .analyzer-header {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 12px 16px;
                border-radius: 12px 12px 0 0;
                display: flex;
                justify-content: space-between;
                align-items: center;
                font-weight: 600;
            }
            
            #comment-analyzer-panel .close-btn {
                background: none;
                border: none;
                color: white;
                font-size: 20px;
                cursor: pointer;
                padding: 0;
                width: 24px;
                height: 24px;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            
            #comment-analyzer-panel .analyzer-content {
                padding: 16px;
            }
            
            #comment-analyzer-panel .risk-badge {
                display: inline-block;
                padding: 6px 12px;
                border-radius: 16px;
                font-size: 12px;
                font-weight: 600;
                text-transform: uppercase;
                background: #f8f9fa;
                color: #333;
            }
            
            #comment-analyzer-panel .risk-badge.low {
                background: #d4edda;
                color: #155724;
            }
            
            #comment-analyzer-panel .risk-badge.medium {
                background: #fff3cd;
                color: #856404;
            }
            
            #comment-analyzer-panel .risk-badge.high {
                background: #f8d7da;
                color: #721c24;
            }
            
            #comment-analyzer-panel .toxicity-breakdown {
                margin: 12px 0;
            }
            
            #comment-analyzer-panel .toxicity-bar {
                display: flex;
                align-items: center;
                margin-bottom: 8px;
                font-size: 12px;
            }
            
            #comment-analyzer-panel .toxicity-bar label {
                min-width: 80px;
                color: #666;
            }
            
            #comment-analyzer-panel .toxicity-bar .bar-container {
                flex: 1;
                height: 6px;
                background: #e1e5e9;
                border-radius: 3px;
                margin: 0 8px;
                overflow: hidden;
            }
            
            #comment-analyzer-panel .toxicity-bar .bar {
                height: 100%;
                border-radius: 3px;
                transition: width 0.3s ease;
            }
            
            #comment-analyzer-panel .toxicity-bar .bar.low { background: #28a745; }
            #comment-analyzer-panel .toxicity-bar .bar.medium { background: #ffc107; }
            #comment-analyzer-panel .toxicity-bar .bar.high { background: #dc3545; }
            
            #comment-analyzer-panel .feedback {
                font-size: 12px;
                color: #666;
                margin: 12px 0;
                padding: 8px;
                background: #f8f9fa;
                border-radius: 6px;
            }
            
            #comment-analyzer-panel .analyzer-actions {
                display: flex;
                gap: 8px;
                margin-top: 12px;
            }
            
            #comment-analyzer-panel .edit-btn {
                width: 100%;
                padding: 8px 12px;
                border: none;
                border-radius: 6px;
                font-size: 12px;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.2s;
                background: #f8f9fa;
                color: #667eea;
                border: 1px solid #667eea;
            }
            
            #comment-analyzer-panel .edit-btn:disabled {
                opacity: 0.5;
                cursor: not-allowed;
                background: #e9ecef;
                color: #6c757d;
                border-color: #dee2e6;
            }
            
            .analyze-btn {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                border: none;
                border-radius: 6px;
                padding: 6px 12px;
                font-size: 11px;
                font-weight: 600;
                cursor: pointer;
                margin-left: 8px;
                transition: all 0.2s;
            }
            
            .analyze-btn:hover {
                transform: translateY(-1px);
                box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
            }
            
            .analyze-btn.analyzing {
                opacity: 0.7;
                cursor: not-allowed;
            }
        `;
        
        const styleSheet = document.createElement('style');
        styleSheet.textContent = styles;
        document.head.appendChild(styleSheet);
    }

    addAnalyzeButtons() {
        // Find all comment boxes with multiple selectors for Instagram
        const selectors = [
            'textarea[aria-label*="comment"]',
            'textarea[placeholder*="comment"]', 
            'textarea[aria-label*="Comment"]',
            'textarea[placeholder*="Comment"]',
            'textarea[aria-label*="Add a comment"]',
            'textarea[placeholder*="Add a comment"]',
            'div[contenteditable="true"][aria-label*="comment"]',
            'div[contenteditable="true"][data-testid*="comment"]'
        ];
        
        let commentBoxes = [];
        selectors.forEach(selector => {
            const found = document.querySelectorAll(selector);
            found.forEach(box => {
                if (!commentBoxes.includes(box)) {
                    commentBoxes.push(box);
                }
            });
        });
        
        console.log('Found comment boxes:', commentBoxes.length);
        
        commentBoxes.forEach(box => {
            if (!box.dataset.analyzerAdded) {
                this.addAnalyzeButtonToBox(box);
                box.dataset.analyzerAdded = 'true';
            }
        });
    }

    addAnalyzeButtonToBox(commentBox) {
        // Find the parent container
        const container = commentBox.closest('form') || commentBox.parentElement;
        
        // Create analyze button
        const analyzeBtn = document.createElement('button');
        analyzeBtn.className = 'analyze-btn';
        analyzeBtn.textContent = 'Analyze';
        analyzeBtn.type = 'button';
        
        // Add button to container
        container.appendChild(analyzeBtn);
        
        // Bind analyze event
        analyzeBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            console.log('Analyze button clicked, showing prompt dialog');
            
            // Always show prompt dialog for user to paste their comment
            const commentText = prompt('Please paste your comment text here for analysis:');
            
            if (commentText && commentText.trim()) {
                console.log('User provided text via prompt:', commentText);
                this.lastAnalyzedComment = commentText.trim(); // Store for editing
                this.analyzeComment(commentText.trim());
            } else {
                console.log('No text provided or user cancelled');
            }
        });
        
        // Note: Auto-analyze disabled - using prompt dialog approach instead
        
        // Add suggestion button for toxic comments
        const suggestionBtn = document.createElement('button');
        suggestionBtn.className = 'suggestion-btn';
        suggestionBtn.textContent = 'Get Suggestions';
        suggestionBtn.type = 'button';
        suggestionBtn.style.display = 'none';
        
        container.appendChild(suggestionBtn);
        
        // Store references for later use
        commentBox.dataset.analyzeBtn = analyzeBtn;
        commentBox.dataset.suggestionBtn = suggestionBtn;
    }

    observeCommentBoxes() {
        // Observe for new comment boxes being added
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType === Node.ELEMENT_NODE) {
                        // Use the same selectors as addAnalyzeButtons
                        const selectors = [
                            'textarea[aria-label*="comment"]',
                            'textarea[placeholder*="comment"]', 
                            'textarea[aria-label*="Comment"]',
                            'textarea[placeholder*="Comment"]',
                            'textarea[aria-label*="Add a comment"]',
                            'textarea[placeholder*="Add a comment"]',
                            'div[contenteditable="true"][aria-label*="comment"]',
                            'div[contenteditable="true"][data-testid*="comment"]'
                        ];
                        
                        let commentBoxes = [];
                        selectors.forEach(selector => {
                            const found = node.querySelectorAll ? node.querySelectorAll(selector) : [];
                            found.forEach(box => {
                                if (!commentBoxes.includes(box)) {
                                    commentBoxes.push(box);
                                }
                            });
                        });
                        
                        commentBoxes.forEach(box => {
                            if (!box.dataset.analyzerAdded) {
                                this.addAnalyzeButtonToBox(box);
                                box.dataset.analyzerAdded = 'true';
                            }
                        });
                    }
                });
            });
        });
        
        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    async analyzeComment(text) {
        console.log('analyzeComment called with text:', text);
        
        if (!text.trim()) {
            console.log('Empty text, returning');
            return;
        }
        
        // Set analyzing state and disable edit button
        this.isAnalyzing = true;
        const editButton = document.getElementById('edit-comment');
        if (editButton) {
            editButton.disabled = true;
        }
        
        // Show analyzing state
        const panel = document.getElementById('comment-analyzer-panel');
        if (panel) {
            panel.style.display = 'block';
            
            const riskBadge = document.getElementById('risk-badge');
            if (riskBadge) {
                riskBadge.textContent = 'Analyzing...';
                riskBadge.className = 'risk-badge';
            }
        } else {
            console.log('Panel not found, creating it');
            this.createAnalysisPanel();
            // Try again after a short delay
            setTimeout(() => this.analyzeComment(text), 100);
            return;
        }
        
        try {
            console.log('Sending message to background script');
            // Send to background script for analysis
            const response = await new Promise((resolve) => {
                chrome.runtime.sendMessage({
                    action: 'analyzeComment',
                    text: text
                }, (response) => {
                    console.log('Got response from background:', response);
                    resolve(response);
                });
            });
            
            if (response && response.success) {
                console.log('Analysis successful');
                this.displayAnalysisResults(response.results);
            } else {
                console.log('Analysis failed:', response);
                this.showError(response?.error || 'Analysis failed');
            }
        } catch (error) {
            console.error('Analysis error:', error);
            this.showError('Analysis failed');
        } finally {
            // Re-enable edit button after analysis completes (success or failure)
            this.isAnalyzing = false;
            const editButton = document.getElementById('edit-comment');
            if (editButton) {
                editButton.disabled = false;
            }
        }
    }

    displayAnalysisResults(results) {
        const riskBadge = document.getElementById('risk-badge');
        const toxicityBreakdown = document.getElementById('toxicity-breakdown');
        const feedbackText = document.getElementById('feedback-text');
        
        // Update risk badge
        riskBadge.textContent = `Risk: ${results.riskLevel.toUpperCase()}`;
        riskBadge.className = `risk-badge ${results.riskLevel}`;
        
        // Update toxicity breakdown
        toxicityBreakdown.innerHTML = '';
        Object.entries(results.toxicityLevels).forEach(([category, value]) => {
            const bar = this.createToxicityBar(category, value);
            toxicityBreakdown.appendChild(bar);
        });
        
        // Update feedback
        feedbackText.textContent = results.feedback;
        
        // Show suggestion button for toxic comments
        if (results.riskLevel !== 'low') {
            this.showSuggestionButton();
        }
    }
    
    showSuggestionButton() {
        // Find the current comment box
        const commentBox = document.querySelector('textarea[aria-label*="comment"], textarea[placeholder*="comment"]');
        if (commentBox && commentBox.dataset.suggestionBtn) {
            const suggestionBtn = commentBox.dataset.suggestionBtn;
            suggestionBtn.style.display = 'inline-block';
            suggestionBtn.addEventListener('click', () => {
                this.openWebAppForSuggestions(commentBox.value);
            });
        }
    }
    
    openWebAppForSuggestions(comment) {
        // Open the web app in a new tab with the comment pre-filled
        const webAppUrl = 'https://client-0zs8.onrender.com';
        const encodedComment = encodeURIComponent(comment);
        const fullUrl = `${webAppUrl}?comment=${encodedComment}&mode=suggestions`;
        
        chrome.tabs.create({ url: fullUrl });
    }

    createToxicityBar(category, value) {
        const barDiv = document.createElement('div');
        barDiv.className = 'toxicity-bar';
        
        const label = document.createElement('label');
        label.textContent = category.replace('_', ' ');
        
        const barContainer = document.createElement('div');
        barContainer.className = 'bar-container';
        
        const bar = document.createElement('div');
        bar.className = `bar ${value > 70 ? 'high' : value > 40 ? 'medium' : 'low'}`;
        bar.style.width = `${value}%`;
        
        const percentage = document.createElement('span');
        percentage.textContent = `${value.toFixed(1)}%`;
        
        barContainer.appendChild(bar);
        barDiv.appendChild(label);
        barDiv.appendChild(barContainer);
        barDiv.appendChild(percentage);
        
        return barDiv;
    }

    showError(message) {
        const riskBadge = document.getElementById('risk-badge');
        riskBadge.textContent = 'Error';
        riskBadge.className = 'risk-badge high';
        
        const feedbackText = document.getElementById('feedback-text');
        feedbackText.textContent = message;
    }


    editComment() {
        // Show prompt with the last analyzed comment for editing
        if (this.lastAnalyzedComment) {
            const editedComment = prompt('Edit your comment:', this.lastAnalyzedComment);
            if (editedComment && editedComment.trim()) {
                console.log('User edited comment:', editedComment);
                this.lastAnalyzedComment = editedComment.trim();
                this.analyzeComment(editedComment.trim());
            }
        } else {
            // If no previous comment, act like analyze button
            const commentText = prompt('Please paste your comment text here for analysis:');
            if (commentText && commentText.trim()) {
                this.lastAnalyzedComment = commentText.trim();
                this.analyzeComment(commentText.trim());
            }
        }
    }


    handleMessage(request, sendResponse) {
        switch (request.action) {
            case 'analyzeSelectedText':
                this.analyzeComment(request.text);
                sendResponse({ success: true });
                break;
                
            default:
                sendResponse({ error: 'Unknown action' });
        }
    }

    extractTextFromElement(element) {
        // Note: This function is no longer used for Instagram (using prompt dialog instead)
        // Kept for potential future use with other sites
        if (!element) return '';
        
        let text = '';
        
        if (element.tagName === 'TEXTAREA' || element.tagName === 'INPUT') {
            text = element.value || '';
        } else if (element.contentEditable === 'true' || element.isContentEditable) {
            text = element.textContent || element.innerText || '';
            text = text.replace(/<[^>]*>/g, ''); // Clean up HTML tags
        } else {
            text = element.textContent || element.innerText || element.value || '';
        }
        
        return text.trim();
    }

    findNearbyText(element) {
        if (!element) return '';
        
        // Look for text in parent and sibling elements
        const container = element.closest('form') || element.parentElement;
        if (!container) return '';
        
        // Try to find any input or contenteditable elements in the container
        const inputs = container.querySelectorAll('input, textarea, [contenteditable="true"]');
        
        for (let input of inputs) {
            const text = this.extractTextFromElement(input);
            if (text) {
                console.log(`Found text in nearby element ${input.tagName}: "${text}"`);
                return text;
            }
        }
        
        return '';
    }
}

// Initialize content script
new InstagramContentScript(); 