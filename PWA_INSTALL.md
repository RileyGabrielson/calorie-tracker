# Installing Calorie Tracker as a Progressive Web App (PWA)

This app can be installed directly on your iPhone as a Progressive Web App without needing an Apple Developer account!

## Development (Local Testing)

1. **Start the development server:**
   ```bash
   npm start
   ```
   Then press `w` to open in web browser, or visit the URL shown in the terminal.

2. **Test on your iPhone:**
   - Make sure your iPhone and computer are on the same Wi-Fi network
   - Find your computer's local IP address (e.g., `192.168.1.100`)
   - On your iPhone, open Safari and go to: `http://YOUR_IP_ADDRESS:8081`
   - The app should load in Safari

## Production Build

1. **Build the web app:**
   ```bash
   npm run build:web
   ```
   This creates a `web-build` folder with the production-ready PWA.

2. **Deploy to a hosting service:**
   - Upload the `web-build` folder to services like:
     - **Vercel** (free): `vercel deploy web-build`
     - **Netlify** (free): Drag and drop the `web-build` folder
     - **GitHub Pages**: Push to a GitHub repo and enable Pages
     - **Firebase Hosting**: `firebase deploy --only hosting`
     - Any static hosting service

## Installing on iPhone

Once the app is deployed (or running locally):

1. **Open Safari** on your iPhone (Chrome won't work for PWA installation)

2. **Navigate to your app URL** (the deployed URL or local network URL)

3. **Tap the Share button** (square with arrow pointing up) at the bottom of Safari

4. **Scroll down and tap "Add to Home Screen"**

5. **Customize the name** if desired (default: "Calorie Tracker")

6. **Tap "Add"** in the top right

7. The app icon will appear on your home screen and can be opened like a native app!

## Features

- ✅ Works offline (data stored locally in SQLite)
- ✅ Full-screen experience (no browser UI)
- ✅ App icon on home screen
- ✅ Dark theme optimized for iPhone
- ✅ No App Store required!

## Notes

- The app uses SQLite which works perfectly in the browser via WebAssembly
- All data is stored locally on your device
- The app will update automatically when you deploy a new version
- Make sure to use Safari for installation (other browsers have limited PWA support on iOS)
