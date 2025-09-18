# Comment Analyzer with Instagram Integration

A comprehensive comment analysis platform with a web application and Chrome extension that integrates with Instagram to post safe comments directly from the platform.

## 🌟 Features

### Web Application
- **Real-time Comment Analysis**: Advanced AI-powered toxicity detection
- **Multi-language Support**: English and Twi (Ghana) language analysis
- **Voice Input**: Speech-to-text functionality for hands-free analysis
- **Detailed Toxicity Breakdown**: Analysis of harassment, hate speech, profanity, threats, identity attacks, and sexually explicit content
- **Responsive Design**: Works seamlessly on desktop and mobile devices

### Chrome Extension
- **Instagram Integration**: Post comments directly to Instagram posts
- **Smart Filtering**: Only allows posting of low-toxicity comments
- **User Authentication**: Secure signup/login system with JWT tokens
- **Context Menu Support**: Right-click to analyze selected text
- **Floating Analysis Panel**: Real-time analysis results on Instagram pages
- **Auto-analysis**: Automatically analyzes comments as you type

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- Chrome browser (v88 or higher)
- Instagram Developer Account (for API integration)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Comment_Analyzer-main
   ```

2. **Setup the backend server**
   ```bash
   cd server
   npm install
   npm start
   ```

3. **Setup the Chrome extension**
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked" and select the `chrome-extension` folder
   - Update Instagram credentials in the extension files

4. **Configure environment variables**
   Create a `.env` file in the server directory:
   ```env
   PORT=4000
   JWT_SECRET=your-secret-key-here
   INSTAGRAM_CLIENT_ID=your-instagram-client-id
   INSTAGRAM_CLIENT_SECRET=your-instagram-client-secret
   ```

## 📱 Usage

### Web Application
1. Open the web app in your browser
2. Type or speak your comment
3. Select your language (English or Twi)
4. Click "Analyze Text" to get toxicity analysis
5. Review the detailed breakdown and feedback

### Chrome Extension
1. **Authentication**: Sign up/login through the extension popup
2. **Instagram Connection**: Connect your Instagram account
3. **Comment Analysis**: 
   - Use the extension popup for manual analysis
   - Use the floating panel on Instagram pages
   - Right-click selected text for quick analysis
4. **Safe Posting**: Only low-toxicity comments can be posted to Instagram

## 🔧 Technical Architecture

### Backend (Node.js/Express)
- **Comment Analysis Engine**: Custom AI-powered toxicity detection
- **Authentication System**: JWT-based user management
- **Instagram API Integration**: OAuth flow and comment posting
- **Multi-language Support**: English and Twi analysis

### Frontend (React)
- **Modern UI/UX**: Beautiful, responsive interface
- **Voice Recognition**: Web Speech API integration
- **Real-time Analysis**: Instant feedback and results
- **Progressive Web App**: Works offline and on mobile

### Chrome Extension
- **Manifest V3**: Latest Chrome extension standards
- **Content Scripts**: Instagram page integration
- **Background Service Worker**: API communication and OAuth handling
- **Secure Storage**: Local storage for user data and tokens

## 🛡️ Security Features

- **JWT Authentication**: Secure token-based user sessions
- **Password Hashing**: Bcrypt encryption for user passwords
- **CORS Protection**: Configured for secure cross-origin requests
- **Input Validation**: Server-side validation for all inputs
- **Rate Limiting**: Protection against API abuse
- **Secure Storage**: Encrypted local storage in extension

## 📊 Toxicity Analysis

The system analyzes comments across multiple categories:

| Category | Description | Risk Level |
|----------|-------------|------------|
| **Harassment** | Bullying, insults, personal attacks | Medium-High |
| **Hate Speech** | Discriminatory language | High |
| **Profanity** | Excessive offensive language | Medium |
| **Threats** | Violent or threatening content | High |
| **Identity Attacks** | Attacks on personal characteristics | Medium-High |
| **Sexually Explicit** | Inappropriate sexual content | High |

### Risk Levels
- **🟢 Low Risk**: Safe to post, minimal toxic content
- **🟡 Medium Risk**: Some concerning content, review recommended
- **🔴 High Risk**: Significant toxic content, not recommended

## 🔌 API Endpoints

### Authentication
```
POST /api/auth/signup    # Register new user
POST /api/auth/login     # User login
GET  /api/user/profile   # Get user profile (protected)
```

### Analysis
```
POST /api/analyze        # Analyze text for toxicity
```

## 🎨 Customization

### Adding New Languages
1. Update the language detection logic in `server.js`
2. Add language-specific toxic words and phrases
3. Update the frontend language selector
4. Add language-specific feedback messages

### Extending Toxicity Categories
1. Add new category detection logic in `server.js`
2. Update the frontend to display new categories
3. Modify the Chrome extension to handle new categories

### Additional Social Platforms
1. Create new content scripts for target platforms
2. Update the manifest.json permissions
3. Implement platform-specific API integration

## 🐛 Troubleshooting

### Common Issues

**Instagram Connection Fails**
- Verify Instagram app credentials
- Check OAuth redirect URI configuration
- Ensure app has required permissions

**Analysis Not Working**
- Check backend server status
- Verify server URL in extension
- Check browser console for errors

**Extension Not Loading**
- Verify manifest.json is valid
- Check all required files are present
- Ensure proper directory structure

**Authentication Issues**
- Clear browser storage
- Verify JWT_SECRET is set
- Check server accessibility

## 📈 Performance

- **Analysis Speed**: < 2 seconds for most comments
- **Memory Usage**: Minimal impact on browser performance
- **Network Efficiency**: Optimized API calls and caching
- **Scalability**: Designed to handle high user loads

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Instagram API**: For social media integration
- **Web Speech API**: For voice recognition functionality
- **Chrome Extensions API**: For browser integration
- **React Community**: For the excellent frontend framework
- **Node.js Community**: For the robust backend platform

## 📞 Support

For support and questions:
- 📧 Create an issue in the repository
- 📖 Check the troubleshooting section
- 🔍 Review the API documentation
- 💬 Join our community discussions

## 🔄 Changelog

### Version 1.0.0 (Current)
- ✨ Initial release with web application
- 🔌 Chrome extension with Instagram integration
- 🔐 User authentication system
- 🌍 Multi-language support (English & Twi)
- 🎤 Voice input functionality
- 🛡️ Comprehensive toxicity analysis
- 📱 Responsive design for all devices

---

**Made with ❤️ for a safer online community**