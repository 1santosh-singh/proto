# DevPilot OSS Frontend

A modern, minimalist React frontend application for DevPilot OSS - an AI-powered platform that helps first-time open-source contributors find beginner-friendly GitHub issues and get step-by-step mentorship.

## Tech Stack

- **React 18** with functional components and hooks
- **Vite 6** as build tool
- **Tailwind CSS 3** for styling (utility-first, minimalist black & white design)
- **Lucide React** for icons
- **Axios** for API calls
- **ESLint** for code quality

## Quick Start

1. **Install dependencies**:
```bash
npm install
```

2. **Start development server**:
```bash
npm run dev
```

3. **Open your browser** and navigate to `http://localhost:5173`

## Available Scripts

- `npm run dev` - Start development server (port 5173)
- `npm run build` - Production build
- `npm run preview` - Preview production build
- `npm run lint` - Lint code

## Environment Variables

Create a `.env` file (optional):
```
VITE_API_URL=https://your-api-url.com
```

If `VITE_API_URL` is not set, the app will use mock data for development.

## Features

### 4 Main Screens

1. **Landing Page** - Hero section with call-to-action
2. **Repository Input** - GitHub URL input with validation
3. **Issue Dashboard** - Display of beginner-friendly issues
4. **Mentor Chat** - AI-powered step-by-step guidance

### Design System

- **Colors**: Pure black (#000000) and white (#ffffff) with gray variants
- **Typography**: System font stack
- **Style**: Minimalist, bold, clean with strong 2px black borders
- **Animations**: Subtle fadeIn and slideUp animations
- **Responsive**: Mobile-first design

## Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── Landing.jsx          # Landing page
│   │   ├── RepoInput.jsx        # URL input form
│   │   ├── IssueDashboard.jsx   # Issue cards display
│   │   └── MentorChat.jsx       # Chat interface
│   ├── services/
│   │   └── apiService.js        # API calls
│   ├── utils/
│   │   └── mockData.js          # Mock data for testing
│   ├── App.jsx                  # Main app component
│   ├── main.jsx                 # Entry point
│   └── index.css                # Global styles
├── public/
│   └── vite.svg                 # Favicon
├── index.html                   # HTML template
├── package.json                 # Dependencies
├── vite.config.js               # Vite config
├── tailwind.config.js           # Tailwind config
└── postcss.config.js            # PostCSS config
```

## Development

The app works with mock data by default. To connect to a real backend:

1. Set the `VITE_API_URL` environment variable
2. Ensure your backend provides these endpoints:
   - `POST /api/analyze` - Repository analysis
   - `POST /api/mentor/chat` - AI mentor chat

## Build for Production

```bash
npm run build
```

The built files will be in the `dist/` directory.

## Testing Checklist

- [ ] Landing page displays correctly
- [ ] "Start now" button navigates to input page
- [ ] URL validation works (valid/invalid URLs)
- [ ] Example repos fill input when clicked
- [ ] Loading state shows during analysis
- [ ] Dashboard displays issue cards correctly
- [ ] Issue cards are clickable
- [ ] Chat interface opens with selected issue
- [ ] Messages send and receive correctly
- [ ] Quick action buttons work
- [ ] Back button returns to dashboard
- [ ] Responsive design works on mobile/tablet/desktop
- [ ] Animations play smoothly
- [ ] Error states display correctly