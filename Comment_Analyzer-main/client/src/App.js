import React, { useState, useEffect, useRef } from 'react';
import {
  Shield,
  AlertTriangle,
  CheckCircle,
  Loader,
  BarChart3,
  TrendingUp,
  Mic,
  Menu,
  X
} from 'lucide-react';
import Footer from './components/Footer';

export default function CommentAnalysis() {
  const [inputText, setInputText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [microphoneSupported, setMicrophoneSupported] = useState(true);
  const [language, setLanguage] = useState('en-US');
  const [languageMismatch, setLanguageMismatch] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [suggestionsMode, setSuggestionsMode] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const recognitionRef = useRef(null);

  const setupSpeechRecognition = () => {
    try {
      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;

      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.lang = language;
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        recognition.onstart = () => {
          setIsListening(true);
          setError('');
        };
        
        recognition.onend = () => {
          setIsListening(false);
        };

        recognition.onresult = (event) => {
          if (event.results && event.results[0]) {
            const transcript = event.results[0][0].transcript;
            setInputText((prev) => (prev ? `${prev} ${transcript}` : transcript));
          }
        };

        recognition.onerror = (e) => {
          console.error('Speech recognition error', e);
          
          if (e.error === 'not-allowed') {
            setError('Microphone access denied. Please allow microphone access in your browser settings.');
            setMicrophoneSupported(false);
          } else if (e.error === 'no-speech') {
            setError('No speech detected. Please try again and speak clearly.');
          } else if (e.error === 'network') {
            setError('Network error occurred. Please check your connection.');
          } else {
            setError('Voice recognition error. Please try again.');
          }
          
          setIsListening(false);
        };

        recognitionRef.current = recognition;
      } else {
        console.warn('Speech Recognition not supported');
        setMicrophoneSupported(false);
      }
    } catch (err) {
      console.error('Speech recognition setup error:', err);
    }
  };
  
  useEffect(() => {
    document.title = 'Comment Analyzer';
    setupSpeechRecognition();
    
    // Check for URL parameters (suggestions mode)
    const urlParams = new URLSearchParams(window.location.search);
    const commentParam = urlParams.get('comment');
    const modeParam = urlParams.get('mode');
    
    if (commentParam && modeParam === 'suggestions') {
      setInputText(decodeURIComponent(commentParam));
      setSuggestionsMode(true);
      // Auto-analyze the comment
      analyzeText(decodeURIComponent(commentParam));
    }
  }, []);
  
  useEffect(() => {
    if (recognitionRef.current) {
      setupSpeechRecognition();
    }
  }, [language]);

  // Close mobile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      const mobileMenu = document.getElementById('mobile-menu');
      if (mobileMenu && !mobileMenu.contains(event.target) && 
          !event.target.closest('[aria-label="Menu"]')) {
        setMobileMenuOpen(false);
      }
    };
    
    // Close menu when pressing escape key
    const handleEscKey = (event) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscKey);
    };
  }, []);

  const startListening = () => {
    if (recognitionRef.current && !isListening) {
      setError('');
      try {
        recognitionRef.current.start();
      } catch (err) {
        console.error('Failed to start speech recognition:', err);
        setError('Could not start voice recognition. Please try again.');
      }
    } else if (!recognitionRef.current) {
      setError('Speech recognition is not available in your browser.');
    }
  };
  
  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      try {
        recognitionRef.current.stop();
      } catch (err) {
        console.error('Failed to stop speech recognition:', err);
      }
    }
  };

  const analyzeText = async (text) => {
    setIsAnalyzing(true);
    setError('');
    setResults(null);
    setLanguageMismatch(false);

    try {
      const response = await fetch('https://server-v4bh.onrender.com/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, selectedLanguage: language }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to analyze text');
      }

      const analysisResult = await response.json();
      setResults(analysisResult);
      
      if (analysisResult.detectedLanguage) {
        const isEnglishSelected = language === 'en-US';
        const isEnglishDetected = analysisResult.detectedLanguage === 'English';
        const isTwiSelected = language === 'ak-GH';
        const isTwiDetected = analysisResult.detectedLanguage === 'Twi (Ghana)';
        
        // Disable language mismatch detection for smell-related phrases
        const lowerText = text.toLowerCase();
        if (lowerText.includes('smell') || lowerText.includes('bɔn') || lowerText.includes('nka')) {
          setLanguageMismatch(false);
        } else {
          // Standard language mismatch detection
          const shouldShowMismatch = (isEnglishSelected && !isEnglishDetected) || 
                                    (isTwiSelected && !isTwiDetected);
          
          setLanguageMismatch(shouldShowMismatch);
        }
      }
    
      // Generate suggestions if in suggestions mode and comment is toxic
      if (suggestionsMode && analysisResult.isToxic) {
        generateSuggestions(text, analysisResult);
      }
    } catch (err) {
      setError(err.message || 'Failed to analyze text. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSubmit = () => {
    if (!inputText.trim()) {
      setError('Please enter some text to analyze');
      return;
    }
    analyzeText(inputText);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const getRiskColor = (level) => {
    switch (level) {
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getProgressColor = (value) => {
    if (value > 70) return 'bg-red-500';
    if (value > 40) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const generateSuggestions = (originalText, analysisResult) => {
    const suggestions = [];
    const lowerText = originalText.toLowerCase();
    
    // Generate suggestions based on toxicity categories
    if (analysisResult.toxicityLevels.harassment > 50) {
      suggestions.push({
        type: 'harassment',
        original: originalText,
        suggestion: originalText.replace(/\b(idiot|stupid|dumb|moron|loser|pathetic|worthless|useless|ugly|disgusting|fat)\b/gi, ''),
        explanation: 'Remove insulting words to make your comment more respectful.'
      });
    }
    
    if (analysisResult.toxicityLevels.profanity > 50) {
      suggestions.push({
        type: 'profanity',
        original: originalText,
        suggestion: originalText.replace(/\b(fuck|shit|damn|hell|crap|ass|bitch|bastard)\b/gi, ''),
        explanation: 'Remove profanity to keep your comment appropriate.'
      });
    }
    
    if (analysisResult.toxicityLevels.threat > 50) {
      suggestions.push({
        type: 'threat',
        original: originalText,
        suggestion: originalText.replace(/\b(kill|die|murder|suicide|rape)\b/gi, ''),
        explanation: 'Remove threatening language to make your comment safer.'
      });
    }
    
    // Add general improvement suggestions
    if (analysisResult.sentiment === 'negative') {
      suggestions.push({
        type: 'sentiment',
        original: originalText,
        suggestion: originalText + ' (Consider adding positive elements)',
        explanation: 'Try to include positive or constructive elements in your comment.'
      });
    }
    
    // If no specific suggestions, add a general one
    if (suggestions.length === 0) {
      suggestions.push({
        type: 'general',
        original: originalText,
        suggestion: 'Consider rephrasing your comment to be more respectful and constructive.',
        explanation: 'Try to express your thoughts in a more positive and respectful way.'
      });
    }
    
    setSuggestions(suggestions);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <a href="#" className="flex items-center space-x-3">
            <div className="p-2 bg-blue-600 rounded-lg">
              <Shield className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Comment Analyzer</h1>
              <p className="text-sm text-gray-600">AI-Powered Content Safety</p>
            </div>
          </a>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <a href="#features" className="text-gray-600 hover:text-blue-600">Features</a>
            <a href="#how-it-works" className="text-gray-600 hover:text-blue-600">How it works</a>
            <a href="#contact" className="text-gray-600 hover:text-blue-600">Contact</a>
          </div>
          
          {/* Mobile Menu Button */}
          <button 
            className="md:hidden p-2 rounded-lg hover:bg-gray-100" 
            aria-label="Menu" 
            onClick={toggleMobileMenu}
          >
            {mobileMenuOpen ? (
              <X className="h-6 w-6 text-gray-700" />
            ) : (
              <Menu className="h-6 w-6 text-gray-700" />
            )}
          </button>
        </div>
        
        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div id="mobile-menu" className="md:hidden bg-white border-t">
            <div className="px-4 py-2 space-y-1">
              <a href="#features" className="block py-2 text-gray-700 hover:text-blue-600">Features</a>
              <a href="#how-it-works" className="block py-2 text-gray-700 hover:text-blue-600">How it works</a>
              <a href="#contact" className="block py-2 text-gray-700 hover:text-blue-600">Contact</a>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        {/* Hero Section */}
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Analyze Comments with AI Intelligence
          </h2>
          <p className="text-lg text-gray-600">
            Advanced toxicity detection, sentiment analysis, and content safety powered by cutting-edge AI technology
          </p>
        </div>

        {/* Language Mismatch Warning */}
        {languageMismatch && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <div className="flex items-center">
              <AlertTriangle className="w-5 h-5 text-yellow-600 mr-2" />
              <span className="text-yellow-800">
                Language mismatch detected. Consider switching to {results?.detectedLanguage || 'the appropriate language'}.
              </span>
            </div>
          </div>
        )}
        
        {/* Input Form */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="mb-6">
            <label htmlFor="text-input" className="block text-lg font-semibold text-gray-800 mb-2">
              Enter text to analyze
            </label>
            <textarea
              id="text-input"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type or paste your text here for toxicity analysis... (Press Enter to submit)"
              className="w-full h-32 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
              disabled={isAnalyzing}
            />
            <div className="flex justify-between mt-2 text-sm text-gray-500">
              <span>{inputText.length} characters</span>
              <span>Maximum: 2000 characters</span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="flex items-center space-x-4">
              <button
                onClick={isListening ? stopListening : startListening}
                disabled={isAnalyzing || !microphoneSupported}
                className={`p-3 rounded-lg border-2 ${
                  isListening 
                    ? 'bg-blue-100 border-blue-500' 
                    : !microphoneSupported 
                    ? 'bg-gray-100 border-gray-300 opacity-50' 
                    : 'border-gray-300 hover:bg-gray-50'
                }`}
                title={!microphoneSupported ? "Microphone access required" : isListening ? "Click to stop" : "Click to speak"}
              >
                <Mic className={`w-5 h-5 ${isListening ? 'text-blue-600' : !microphoneSupported ? 'text-gray-400' : 'text-gray-600'}`} />
              </button>
              
              <div className="flex items-center">
                <label htmlFor="language-select" className="text-sm text-gray-600 mr-2">Language:</label>
                <select
                  id="language-select"
                  value={language}
                  onChange={(e) => {
                    setLanguage(e.target.value);
                    setLanguageMismatch(false);
                  }}
                  className="text-sm border border-gray-300 rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={isListening || isAnalyzing}
                >
                  <option value="en-US">English</option>
                  <option value="ak-GH">Twi (Ghana)</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleSubmit}
              disabled={isAnalyzing || !inputText.trim()}
              className="w-full sm:w-auto bg-blue-600 text-white font-semibold py-3 px-6 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isAnalyzing ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <BarChart3 className="w-5 h-5" />
                  <span>Analyze Text</span>
                </>
              )}
            </button>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
              <div className="flex items-center">
                <AlertTriangle className="w-5 h-5 mr-2" />
                <span>{error}</span>
              </div>
              
              {(error.includes('Microphone access denied') || !microphoneSupported) && (
                <div className="mt-3 text-sm bg-white rounded-lg p-3">
                  <p className="font-semibold mb-2">How to enable microphone access:</p>
                  <ol className="list-decimal pl-5 space-y-1">
                    <li>Click the lock/info icon in your browser's address bar</li>
                    <li>Find "Microphone" in the site permissions</li>
                    <li>Change the setting to "Allow"</li>
                    <li>Refresh this page</li>
                  </ol>
                  <p className="mt-2">Alternatively, you can type your text directly in the input field above.</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Loading State */}
        {isAnalyzing && (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <Loader className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-800 mb-2">Processing your text...</h3>
            <p className="text-gray-600">Our AI is analyzing the content for toxicity patterns</p>
          </div>
        )}

        {/* Results */}
        {results && !isAnalyzing && (
          <div className="space-y-6">
            {/* Summary Results */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
                <div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-2">Analysis Results</h3>
                  {results.detectedLanguage && (
                    <p className="text-sm text-gray-600">Detected Language: {results.detectedLanguage}</p>
                  )}
                </div>
                <div className={`px-4 py-2 rounded-lg border-2 font-semibold ${getRiskColor(results.riskLevel)}`}>
                  Risk Level: {results.riskLevel.charAt(0).toUpperCase() + results.riskLevel.slice(1)}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="text-center p-6 bg-gray-50 rounded-lg">
                  {results.isToxic ? (
                    <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <AlertTriangle className="w-8 h-8 text-red-600" />
                    </div>
                  ) : (
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <CheckCircle className="w-8 h-8 text-green-600" />
                    </div>
                  )}
                  <h4 className="text-xl font-bold mb-2 text-gray-800">
                    {results.isToxic ? 'Toxic Content Detected' : 'Content appears Clean'}
                  </h4>
                  <p className="text-sm text-gray-600 mb-3">Confidence: {results.confidence.toFixed(1)}%</p>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all duration-1000 ${results.isToxic ? 'bg-red-500' : 'bg-green-500'}`}
                      style={{ width: `${results.confidence}%` }}
                    ></div>
                  </div>
                </div>

                <div className="text-center p-6 bg-gray-50 rounded-lg">
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
                    results.sentiment === 'positive' ? 'bg-green-100' : results.sentiment === 'negative' ? 'bg-red-100' : 'bg-gray-100'
                  }`}>
                    <TrendingUp className={`w-8 h-8 ${
                      results.sentiment === 'positive' ? 'text-green-600' : results.sentiment === 'negative' ? 'text-red-600' : 'text-gray-600'
                    }`} />
                  </div>
                  <h4 className="text-xl font-bold mb-2 text-gray-800">
                    Sentiment: {results.sentiment.charAt(0).toUpperCase() + results.sentiment.slice(1)}
                  </h4>
                  <p className="text-sm text-gray-600">Overall emotional tone</p>
                </div>
              </div>
            </div>

            {/* Detailed Results */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-2xl font-bold text-gray-800 mb-6">Toxicity Breakdown</h3>
              <div className="space-y-4">
                {Object.entries(results.toxicityLevels).map(([category, value]) => (
                  <div key={category}>
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-semibold text-gray-800 capitalize">{category.replace('_', ' ')}</span>
                      <span className="font-bold text-gray-900">{value.toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className={`h-3 rounded-full transition-all duration-1000 ${getProgressColor(value)}`}
                        style={{ width: `${value}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg text-blue-800">
                <strong>Note:</strong> These percentages represent the likelihood of each type of toxic content. Lower percentages indicate safer content.
              </div>
              
              {results.feedback && (
                <div className="mt-4 p-4 bg-indigo-50 border border-indigo-200 rounded-lg">
                  <h4 className="font-semibold text-indigo-800 mb-2">Feedback:</h4>
                  <p className="text-indigo-700">{results.feedback}</p>
                </div>
              )}
              
              {/* Suggestions Section */}
              {suggestionsMode && suggestions.length > 0 && (
                <div className="mt-6 p-6 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <h4 className="text-xl font-bold text-yellow-800 mb-4">Suggestions to Improve Your Comment</h4>
                  <div className="space-y-4">
                    {suggestions.map((suggestion, index) => (
                      <div key={index} className="bg-white rounded-lg p-4 border border-yellow-300">
                        <h5 className="font-bold text-yellow-800 mb-2 capitalize">{suggestion.type} Improvement</h5>
                        <p className="text-gray-700 mb-3">{suggestion.explanation}</p>
                        <div className="bg-gray-50 rounded-lg p-3 mb-3">
                          <p className="text-sm font-semibold text-gray-800 mb-1">Suggestion:</p>
                          <p className="text-sm text-gray-700">{suggestion.suggestion}</p>
                        </div>
                        <button 
                          onClick={() => setInputText(suggestion.suggestion)}
                          className="px-4 py-2 bg-yellow-500 text-white font-semibold rounded-lg hover:bg-yellow-600 transition-colors"
                        >
                          Use This Suggestion
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Features Section */}
      <section id="features" className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Powerful Features</h2>
            <p className="text-lg text-gray-600">
              Advanced AI-powered tools to keep your content safe and respectful
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <div className="w-16 h-16 bg-blue-500 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-gray-800">Real-time Analysis</h3>
              <p className="text-gray-600">Instant toxicity detection powered by advanced AI models with lightning-fast processing</p>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <div className="w-16 h-16 bg-green-500 rounded-lg flex items-center justify-center mx-auto mb-4">
                <BarChart3 className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-gray-800">Detailed Metrics</h3>
              <p className="text-gray-600">Comprehensive breakdown of different toxicity categories with precise scoring</p>
            </div>
            <div className="bg-white rounded-lg shadow-md p-6 text-center">
              <div className="w-16 h-16 bg-purple-500 rounded-lg flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-gray-800">Smart Suggestions</h3>
              <p className="text-gray-600">AI-powered recommendations to improve your content and reduce toxicity</p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}