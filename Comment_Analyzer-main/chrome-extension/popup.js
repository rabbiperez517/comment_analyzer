class CommentAnalyzerPopup {
    constructor() {
        this.analysisResults = null;
        this.init();
    }

    async init() {
        this.bindEvents();
    }

    bindEvents() {
        // Analysis events
        document.getElementById('analyze-btn').addEventListener('click', () => this.analyzeComment());

        // Input events
        document.getElementById('comment-input').addEventListener('input', (e) => {
            document.getElementById('char-count').textContent = e.target.value.length;
        });

        // Modal events
        document.getElementById('close-error').addEventListener('click', () => this.hideError());
    }


    async analyzeComment() {
        const comment = document.getElementById('comment-input').value.trim();
        
        if (!comment) {
            this.showError('Please enter a comment to analyze');
            return;
        }

        try {
            document.getElementById('analyze-btn').disabled = true;
            document.getElementById('analyze-btn').textContent = 'Analyzing...';

            const response = await fetch('https://server-v4bh.onrender.com/api/analyze', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: comment, selectedLanguage: 'en-US' })
            });

            if (response.ok) {
                this.analysisResults = await response.json();
                this.displayResults();
            } else {
                const error = await response.json();
                this.showError(error.message || 'Analysis failed');
            }
        } catch (error) {
            this.showError('Network error. Please try again.');
        } finally {
            document.getElementById('analyze-btn').disabled = false;
            document.getElementById('analyze-btn').textContent = 'Analyze Comment';
        }
    }

    displayResults() {
        const results = this.analysisResults;
        
        // Update risk badge
        const riskBadge = document.getElementById('risk-badge');
        riskBadge.textContent = `Risk: ${results.riskLevel.toUpperCase()}`;
        riskBadge.className = `risk-badge ${results.riskLevel}`;

        // Update toxicity breakdown
        const toxicityBars = document.getElementById('toxicity-bars');
        toxicityBars.innerHTML = '';
        
        Object.entries(results.toxicityLevels).forEach(([category, value]) => {
            const bar = this.createToxicityBar(category, value);
            toxicityBars.appendChild(bar);
        });

        // Update sentiment
        document.getElementById('sentiment-text').textContent = results.sentiment.charAt(0).toUpperCase() + results.sentiment.slice(1);

        // Update feedback
        document.getElementById('feedback-text').textContent = results.feedback;

        // Show results
        document.getElementById('results').classList.remove('hidden');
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
        percentage.className = 'percentage';
        percentage.textContent = `${value.toFixed(1)}%`;
        
        barContainer.appendChild(bar);
        barDiv.appendChild(label);
        barDiv.appendChild(barContainer);
        barDiv.appendChild(percentage);
        
        return barDiv;
    }



    showError(message, type = 'error') {
        const errorMessage = document.getElementById('error-message');
        const errorModal = document.getElementById('error-modal');
        
        if (errorMessage && errorModal) {
            errorMessage.textContent = message;
            errorModal.classList.remove('hidden');
            
            if (type === 'success') {
                errorMessage.style.color = '#28a745';
            }
        }
    }

    hideError() {
        const errorModal = document.getElementById('error-modal');
        if (errorModal) {
            errorModal.classList.add('hidden');
        }
    }

}

// Initialize the popup when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new CommentAnalyzerPopup();
}); 