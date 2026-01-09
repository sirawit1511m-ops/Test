# LIFF Demo App - Chicken Farm Daily Reports

A comprehensive LINE Frontend Framework (LIFF) application built with Next.js for chicken farm daily reporting and management.

## 🚀 Features

### Core Functionality
- 🔐 **LINE Login Integration** - Secure authentication with LINE accounts
- 👤 **User Profile Management** - LINE user profile with farm name customization
- � **Daily Farm Reports** - Comprehensive chicken farm data collection
- 📈 **Report History** - View and track reporting progress with consecutive days counter
- � **User Management** - Individual user sheets and centralized monitoring
- 🌐 **Bilingual Support** - Thai and English language interface

### Advanced Features
- � **Detailed Reporting** - Egg collection by size, feed consumption, chicken health
- 🏥 **Health Tracking** - Sick chicken causes recorded in Thai with detailed symptoms
- 📱 **Mobile Optimized** - Responsive design for all devices
- ☁️ **Cloud Storage** - Data stored in Google Sheets via Google Apps Script
- 🔄 **Real-time Sync** - Automatic data synchronization across devices

## Getting Started

### Prerequisites

- Node.js 18+ 
- A LINE Developers account
- A LINE Channel (Messaging API)
- A LIFF app configured in LINE Developers Console

### Setup

1. **Clone and Install Dependencies**
   ```bash
   cd liff-demo1
   npm install
   ```

2. **Configure Environment Variables**
   
   Update the `.env.local` file with your LIFF ID and Apps Script URL:
   ```env
   NEXT_PUBLIC_LIFF_ID=your-liff-id-here
   NEXT_PUBLIC_APPS_SCRIPT_URL=https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec
   ```

   To get your LIFF ID:
   - Go to [LINE Developers Console](https://developers.line.biz/)
   - Select your provider and channel
   - Go to LIFF tab
   - Create a new LIFF app or use existing one
   - Copy the LIFF ID

3. **Configure Google Apps Script for Reports**
   
   See `GOOGLE_APPS_SCRIPT_MAIN.md` for complete setup instructions:
   - Use the single `ChickenFarmReports_Main.gs` file
   - Create a Google Apps Script project
   - Set up a Google Sheet for storing reports
   - Deploy the script as a web app
   - Configure the endpoint URL in your environment

4. **Configure LIFF App Settings**
   
   In LINE Developers Console, configure your LIFF app:
   - **Endpoint URL**: Your deployed app URL (e.g., `https://yourdomain.com`)
   - **Size**: Full (recommended for this demo)
   - **Scope**: profile, openid
   - **Bot Link Feature**: On (optional)

## Development

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Building and Deployment

Build for production:

```bash
npm run build
npm start
```

### Deployment Options

1. **Vercel** (Recommended)
   - Connect your GitHub repository to Vercel
   - Add your environment variables in Vercel dashboard
   - Deploy automatically on push

2. **Other Platforms**
   - Netlify, Heroku, or any platform supporting Next.js
   - Ensure environment variables are configured

## Project Structure

```
app/
├── components/          # React components
│   ├── UserProfile.tsx  # User profile display
│   ├── LiffInfo.tsx     # LIFF context information
│   └── ReportForm.tsx   # Daily farm report form
├── hooks/               # Custom React hooks
│   └── useLiff.ts       # LIFF state management
├── services/            # API services
│   └── reportService.ts # Google Apps Script integration
├── types/               # TypeScript type definitions
│   ├── liff.ts          # LIFF-related interfaces
│   └── report.ts        # Report data interfaces
├── globals.css          # Global styles
├── layout.tsx           # Root layout
└── page.tsx             # Main application page
```

## Key Components

### useLiff Hook
Custom React hook that manages LIFF initialization, authentication state, and provides utility functions:
- `login()` - Initiate LINE login
- `logout()` - Log out from LINE
- `sendMessage()` - Send message to chat
- `openWindow()` - Open external URLs
- `closeWindow()` - Close LIFF window

### UserProfile Component
Displays LINE user information:
- Profile picture
- Display name
- User ID
- Status message

### ReportForm Component
Comprehensive form for daily chicken farm reporting:
- Egg collection by size (0-5)
- Feed volume tracking (kg)
- Mortality reporting
- Current livestock count
- Form validation and submission

### ReportService
Google Apps Script integration service:
- HTTP POST to Apps Script endpoint
- Error handling and retry logic
- Connection testing utilities

## 🐔 Farm Report Features

### Comprehensive Daily Reporting
- **Egg Collection**: Record eggs by size (S, M, L, Damaged)
- **Feed Management**: Track daily feed volume in kilograms
- **Health Monitoring**: Record sick chickens with Thai symptom descriptions
- **Livestock Tracking**: Monitor dead chickens and current population
- **Farm Management**: Editable farm names with localStorage persistence

### Data Management
- **Individual User Sheets**: Each farmer gets their own Google Sheet
- **Centralized Monitoring**: Admin view of all farmers
- **Report History**: Track consecutive reporting days
- **Thai Language Support**: Sick chicken causes recorded in Thai
- **Real-time Sync**: Automatic data synchronization

## LIFF Features Demonstrated

- ✅ LIFF initialization and ready state
- ✅ User authentication and profile access
- ✅ Context information (chat type, view type)
- ✅ Environment detection (platform, client)
- ✅ Message sending (in LINE client)
- ✅ External link opening
- ✅ Window management

## Testing

### In Development
- Test in browser for basic functionality
- Use LIFF Inspector for debugging

### In LINE Client
1. Deploy your app to a public URL
2. Update LIFF endpoint URL in LINE Developers Console
3. Add LIFF app to your LINE Official Account
4. Test in LINE mobile app

## 🛠️ Tech Stack

- **Frontend**: Next.js 15.5.4 with TypeScript
- **Styling**: Tailwind CSS
- **LINE Integration**: LIFF SDK
- **Backend**: Google Apps Script
- **Storage**: Google Sheets
- **Build Tool**: Turbopack

## 📋 API Endpoints

The Google Apps Script provides these endpoints:
- `POST` - Submit daily reports
- `GET_HISTORY` - Retrieve user's report history  
- `GET_FARM_NAME` - Get user's farm name
- `UPDATE_FARM_NAME` - Update user's farm name
- `GET_ALL_FARMERS` - Admin: Get all registered farmers
- `REGISTER_FARMER` - Register new farmer
- `GET_USER_INFO` - Get user information

## 🎯 Quick Start

1. Clone the repository
2. Run `npm install`
3. Configure `.env.local` with your LIFF ID
4. Set up Google Apps Script (see `GOOGLE_APPS_SCRIPT_MAIN.md`)
5. Run `npm run dev`
6. Open in browser or LINE app

## 🔧 Troubleshooting

### Connection Issues
- Use the "Test Connection" button in development mode
- Check browser console for detailed error logs
- Verify Google Apps Script URL is correct

### History Not Loading
- Ensure user is logged in with LINE
- Check that Google Apps Script is deployed correctly
- Verify API endpoints are responding

## Learn More

- [LIFF Documentation](https://developers.line.biz/en/docs/liff/)
- [Next.js Documentation](https://nextjs.org/docs)
- [LINE Developers](https://developers.line.biz/)

## License

This project is for demonstration purposes. Check LINE's terms of service for production use.
