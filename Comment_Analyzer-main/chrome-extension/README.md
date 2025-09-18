# Comment Analyzer Chrome Extension

A Chrome extension that analyzes comments for toxicity and integrates with Instagram to post safe comments directly from the platform.

## Features

- **Real-time Comment Analysis**: Analyze comments for toxicity levels using AI-powered detection
- **Instagram Integration**: Post comments directly to Instagram posts (only low-toxicity comments)
- **User Authentication**: Secure signup/login system with JWT tokens
- **Toxicity Breakdown**: Detailed analysis of different toxicity categories
- **Smart Filtering**: Automatically prevents posting of toxic comments
- **Context Menu Integration**: Right-click to analyze selected text
- **Responsive Design**: Works on both desktop and mobile Instagram

## Installation

### Prerequisites

1. **Instagram Developer Account**: You'll need to create an Instagram app to get API credentials
2. **Chrome Browser**: Version 88 or higher
3. **Node.js**: For running the backend server

### Setup Instructions

#### 1. Backend Server Setup

```bash
cd server
npm install
npm start
```

The server will run on `http://localhost:4000` by default.

#### 2. Instagram API Setup

1. Go to [Instagram Basic Display](https://developers.facebook.com/docs/instagram-basic-display-api/getting-started)
2. Create a new app
3. Add Instagram Basic Display product
4. Configure OAuth redirect URIs
5. Get your Client ID and Client Secret

#### 3. Chrome Extension Setup

1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode" in the top right
3. Click "Load unpacked" and select the `chrome-extension` folder
4. Update the Instagram credentials in `manifest.json` and `popup.js`:
   - Replace `YOUR_INSTAGRAM_CLIENT_ID` with your actual Client ID
   - Replace `YOUR_INSTAGRAM_CLIENT_SECRET` with your actual Client Secret

#### 4. Extension Icons

Replace the placeholder icon files in the `icons/` folder with actual PNG icons:
- `icon16.png` (16x16 pixels)
- `icon48.png` (48x48 pixels)
- `icon128.png` (128x128 pixels)

## Usage

### Authentication

1. Click the extension icon in your Chrome toolbar
2. Sign up with your email and password, or log in if you already have an account
3. Connect your Instagram account for posting functionality

### Comment Analysis

#### Method 1: Extension Popup
1. Click the extension icon
2. Type your comment in the text area
3. Click "Analyze Comment"
4. Review the toxicity breakdown and risk level
5. If the comment is safe (low risk), click "Post to Instagram"

#### Method 2: Instagram Integration
1. Navigate to any Instagram post
2. Type your comment in the comment box
3. Click the "Analyze" button that appears next to the comment box
4. Review the analysis results in the floating panel
5. Click "Post Safe Comment" if the analysis shows low toxicity

#### Method 3: Context Menu
1. Select any text on Instagram
2. Right-click and choose "Analyze selected text for toxicity"
3. View the analysis results

### Toxicity Levels

- **Low Risk (Green)**: Safe to post, contains minimal toxic content
- **Medium Risk (Yellow)**: Contains some concerning content, review before posting
- **High Risk (Red)**: Contains significant toxic content, not recommended for posting

### Toxicity Categories

The extension analyzes comments for:
- **Harassment**: Bullying, insults, personal attacks
- **Hate Speech**: Discriminatory language based on race, religion, etc.
- **Profanity**: Excessive use of offensive language
- **Threats**: Violent or threatening language
- **Identity Attacks**: Attacks on personal characteristics
- **Sexually Explicit**: Inappropriate sexual content

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/user/profile` - Get user profile (protected)

### Analysis
- `POST /api/analyze` - Analyze text for toxicity

## Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: Bcrypt encryption for passwords
- **CORS Protection**: Configured for Chrome extension origins
- **Input Validation**: Server-side validation for all inputs
- **Rate Limiting**: Built-in protection against abuse

## Configuration

### Environment Variables

Create a `.env` file in the server directory:

```env
PORT=4000
JWT_SECRET=your-secret-key-here
INSTAGRAM_CLIENT_ID=your-instagram-client-id
INSTAGRAM_CLIENT_SECRET=your-instagram-client-secret
```

### Extension Settings

The extension stores user preferences locally:
- User authentication tokens
- Instagram connection status
- Analysis history
- Toxicity threshold settings

## Development

### Project Structure

```
chrome-extension/
├── manifest.json          # Extension configuration
├── popup.html            # Extension popup interface
├── popup.css             # Popup styling
├── popup.js              # Popup functionality
├── background.js         # Background service worker
├── content.js            # Instagram page integration
├── content.css           # Content script styling
└── icons/                # Extension icons
    ├── icon16.png
    ├── icon48.png
    └── icon128.png

server/
├── server.js             # Main server file
├── auth.js               # Authentication module
├── package.json          # Dependencies
└── .env                  # Environment variables
```

### Adding New Features

1. **New Toxicity Categories**: Update the analysis logic in `server.js`
2. **Additional Social Platforms**: Extend the content script for other platforms
3. **Enhanced UI**: Modify the popup and content script styling
4. **Advanced Analytics**: Add user analytics and reporting features

## Troubleshooting

### Common Issues

1. **Instagram Connection Fails**
   - Verify your Instagram app credentials
   - Check that redirect URIs are configured correctly
   - Ensure your app is approved for the required permissions

2. **Analysis Not Working**
   - Check that the backend server is running
   - Verify the server URL in the extension code
   - Check browser console for error messages

3. **Extension Not Loading**
   - Ensure all files are in the correct directory structure
   - Check that manifest.json is valid
   - Verify that all required permissions are included

4. **Authentication Issues**
   - Clear browser storage and try again
   - Check that JWT_SECRET is set in environment variables
   - Verify that the server is accessible

### Debug Mode

Enable debug logging by adding this to the extension:

```javascript
// In popup.js or content.js
const DEBUG = true;

if (DEBUG) {
    console.log('Comment Analyzer Debug Mode Enabled');
}
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Create an issue in the repository
- Check the troubleshooting section
- Review the API documentation

## Changelog

### Version 1.0.0
- Initial release
- Basic comment analysis
- Instagram integration
- User authentication
- Toxicity filtering
- Context menu support 