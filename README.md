# AI Webpage Summarizer

A Chrome extension that uses Google Generative AI (Gemini) to quickly summarize webpages and selected text.

## Features

- 📄 Summarize entire webpages with a single click
- ✂️ Summarize selected text on any webpage
- 🤖 Powered by Google Generative AI (Gemini 2.5 Flash)
- ⚡ Fast and efficient summarization
- 🔒 Privacy-focused with local processing

## Project Structure

```
ai-summarizer/
├── backend/           # Express.js backend server
│   ├── server.js      # Main server file
│   ├── package.json   # Backend dependencies
│   └── .env           # Environment variables
├── extension/         # Chrome extension files
│   ├── manifest.json  # Extension configuration
│   ├── popup.html     # UI popup
│   ├── popup.js       # Popup logic
│   ├── popup.css      # Popup styles
│   └── content.js     # Content script
└── README.md          # This file
```

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Google Generative AI API key ([Get one here](https://makersuite.google.com/app/apikey))
- Chrome browser

## Installation

### 1. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory:

```env
GEMINI_API_KEY=your_api_key_here
PORT=3000
```

### 2. Chrome Extension Setup

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable **Developer mode** (toggle in top right)
3. Click **Load unpacked**
4. Select the `extension/` folder from this project

## Usage

### Starting the Backend

```bash
cd backend
npm start          # Production mode
# or
npm run dev        # Development mode with nodemon
```

The server will run on `http://localhost:3000` (or the port specified in `.env`)

### Using the Extension

1. Click the extension icon in your Chrome toolbar
2. Click **Summarize Current Page** to summarize the entire page
3. Or select text on a webpage and use the context menu to summarize just that text
4. The summary will appear in the popup

## API Endpoints

The backend provides the following API:

### POST `/summarize`

Summarizes provided text.

**Request:**
```json
{
  "text": "Your text to summarize here..."
}
```

**Response:**
```json
{
  "summary": "Summarized text..."
}
```

## Technologies Used

- **Frontend**: JavaScript, HTML, CSS
- **Backend**: Node.js, Express.js
- **AI Engine**: Google Generative AI (Gemini)
- **Extension**: Chrome Manifest V3

## Dependencies

### Backend
- `express` - Web framework
- `@google/generative-ai` - Google AI API client
- `cors` - Cross-Origin Resource Sharing
- `dotenv` - Environment variable management
- `nodemon` - Development server (dev dependency)

## Environment Variables

Create a `.env` file in the backend directory:

```env
GEMINI_API_KEY=your_gemini_api_key
PORT=3000
```

## Troubleshooting

- **Extension not connecting to backend**: Ensure the backend server is running on `http://localhost:3000`
- **API key error**: Verify your GEMINI_API_KEY is correct in the `.env` file
- **CORS errors**: Check that CORS is properly enabled in the Express server
- **Extension not loading**: Make sure you're loading it as an unpacked extension in developer mode

## Development

### Running in Development Mode

```bash
# Terminal 1 - Start the backend with auto-reload
cd backend
npm run dev

# Terminal 2 - The extension auto-reloads when you modify files
# Just refresh the extension or webpage to see changes
```

## Contributing

Contributions are welcome! Feel free to submit issues and pull requests.

## License

This project is open source and available under the MIT License.

## Author

Created with ❤️ for faster web reading and comprehension.

---

**Note:** Remember to keep your `GEMINI_API_KEY` private and never commit it to version control.
