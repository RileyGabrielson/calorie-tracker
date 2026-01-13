# Deploying Calorie Tracker

Your app has been built! The production files are in the `dist` folder.

## Option 1: Deploy to Free Hosting (Recommended)

### Vercel (Easiest)
1. Install Vercel CLI: `npm install -g vercel`
2. Run: `vercel --prod` from the project root
3. Follow the prompts
4. Your app will be live at a URL like `https://your-app.vercel.app`
5. Open that URL on your iPhone and install as PWA

### Netlify
1. Install Netlify CLI: `npm install -g netlify-cli`
2. Run: `netlify deploy --prod --dir=dist`
3. Follow the prompts
4. Your app will be live at a URL like `https://your-app.netlify.app`

### GitHub Pages
1. Push your code to GitHub
2. Go to repository Settings → Pages
3. Set source to `dist` folder
4. Your app will be live at `https://yourusername.github.io/calorie-tracker`

## Option 2: Serve Locally (Temporary)

After building, you can serve the production build locally:

```bash
npm run serve
```

Then access it on your iPhone at `http://10.0.0.188:3002`

## Option 3: Use Python Simple Server

If you have Python installed:

```bash
cd dist
python3 -m http.server 3002
```

Then access at `http://10.0.0.188:3002` on your iPhone.

## Installing on iPhone

Once the app is accessible via URL:

1. Open Safari on your iPhone (not Chrome)
2. Navigate to your app URL
3. Tap the Share button (square with arrow)
4. Tap "Add to Home Screen"
5. Customize the name if desired
6. Tap "Add"

The app will now work offline and can be opened like a native app!
