# ContentCraft — Content Block Editor

A full-stack web application for creating and previewing styled content blocks in real time.

---

## Tech Stack

| Layer     | Technology              |
|-----------|-------------------------|
| Frontend  | HTML, CSS, JavaScript   |
| Backend   | Node.js, Express        |

---

## Features

- Two-column layout — editor on the left, live preview on the right
- Rich text editor with bold, italic, underline, and bullet list support
- Live preview that updates as you type
- HEX color picker synced with manual text input
- Client-side validation with inline error messages
- Server-side validation with structured error responses
- Background image URL accessibility check
- Toast notifications for success and error states

---

## Project Structure

```
contentcraft/
├── frontend/
│   ├── index.html       # Markup
│   ├── style.css        # Styles
│   └── app.js           # All frontend logic
└── backend/
    ├── server.js        # Express API
    └── package.json
```

---

## Getting Started

### Prerequisites

- Node.js v18 or above

### 1. Start the backend

```bash
cd backend
npm install
npm start
```

Server starts at `http://localhost:3001`

### 2. Open the frontend

Open `frontend/index.html` directly in your browser. No build step needed.

---

## API Reference

### `POST /api/content`

**Request body**

```json
{
  "heading": "Your Headline",
  "paragraph": "<p>Your content here</p>",
  "backgroundImage": "https://example.com/photo.jpg",
  "textColor": "#FFFFFF"
}
```

**Success — 200**

```json
{
  "success": true,
  "data": {
    "heading": "Your Headline",
    "paragraph": "<p>Your content here</p>",
    "backgroundImage": "https://example.com/photo.jpg",
    "textColor": "#FFFFFF"
  }
}
```

**Validation Error — 422**

```json
{
  "success": false,
  "errors": [
    { "field": "textColor", "message": "Must be a valid HEX color (e.g. #FF5733)." }
  ]
}
```

### Validations performed on the server

- All fields are required
- `textColor` must be a valid HEX code (`#RGB` or `#RRGGBB`)
- `backgroundImage` must be a valid, accessible URL (checked via HEAD request)
