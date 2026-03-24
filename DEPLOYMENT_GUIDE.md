# उdhaar (Udhar) - Credit Ledger Mobile App
## Production-Ready Build & Deployment Guide

### 📋 Project Overview
A Hindi-first, simple credit ledger app for Indian shopkeepers to manage customer credit (udhar) and payments. Built with Angular 20, Ionic 8, and Capacitor for Android.

---

## ✅ What's Implemented (MVP)

### Core Features
✅ **Customer Management**
- Add/Edit/Delete customers
- Store name and mobile number
- Real-time balance tracking

✅ **Transaction Management**
- Log credit (उधार) transactions
- Log payment (भुगतान) transactions
- Attach notes to transactions
- Date tracking

✅ **Dashboard** 
- Total customers count
- Total udhar amount (red for debt)
- Quick navigation to customer list
- Hindi UI labels

✅ **Customer List**
- Search customers by name/mobile
- Display balance per customer
- Add/Delete operations
- Color-coded balance (red = debt, green = cleared)

✅ **Customer Detail**
- Transaction history (sorted by date)
- Current balance display
- Add transaction modal
- Delete transaction capability
- WhatsApp payment reminder (Hindi message)

✅ **State Management**
- RxJS BehaviorSubjects for reactive state
- LocalStorage persistence
- Lightweight (no NgRx)

✅ **UI/UX**
- Ionic components for native feel
- Large buttons for one-hand usage
- Hindi labels throughout
- Simple, non-technical design
- Color-coded balance (red for debt)
- Responsive cards and modals

✅ **AdMob Integration**
- Placeholder structure for banner ads
- Placeholder structure for interstitial ads
- Graceful fallback if not configured
- Ready for Play Store Ad Unit IDs

✅ **Storage**
- LocalStorage-based persistence
- No backend/server required

---

## 🚀 Quick Start (Development)

### Prerequisites
- **Node.js**: v22.12+ (Currently required by Angular CLI)
- **npm**: v10+
- **Android SDK** (for building APK)
- **Java Development Kit (JDK)**: 11 or 17

### Update Node.js (if needed)
```bash
# Check current version
node --version

# If < v22.12, download from https://nodejs.org/
# Or use nvm (Node Version Manager)
nvm install 22.12.0
nvm use 22.12.0
```

### Start Development Server
```bash
cd d:\MyUdhar\my-udhar

# Install dependencies (if not done)
npm install

# Start dev server
npm start
# App available at http://localhost:4200
```

---

## 🔨 Build APK for Play Store

### Step 1: Build Web Bundle
```bash
npm run build
```
Output: `dist/my-udhar/` folder with optimized Angular build

### Step 2: Add Android Platform
```bash
npx cap add android
```
Creates `android/` folder with native Android project

### Step 3: Sync Files to Android
```bash
npx cap sync android
```
Copies web assets to Android app

### Step 4: Build APK
```bash
cd android
./gradlew assembleRelease
```
Output: `android/app/build/outputs/apk/release/app-release-unsigned.apk`

### Step 5: Sign APK (for Play Store)
```bash
# Create keystore (do this once, keep it safe)
keytool -genkey -v -keystore my-udhar.jks -keyalg RSA -keysize 2048 -validity 10000 -alias my-udhar-key

# Sign the APK
jarsigner -verbose -sigalg SHA256withRSA -digestalg SHA-256 -keystore my-udhar.jks app-release-unsigned.apk my-udhar-key

# Verify signature
jarsigner -verify -verbose app-release-unsigned.apk

# Align APK (required by Play Store)
zipalign -v 4 app-release-unsigned.apk app-release-signed.apk
```
Output: `app-release-signed.apk` (ready for Play Store)

### Step 6: Upload to Play Store
1. Go to [Google Play Console](https://play.google.com/console)
2. Create app (if not exists)
3. Go to **Release** → **Production**
4. Upload the signed APK
5. Fill app details:
   - Title: "उधार खाता"
   - Description: Hindi description for shopkeepers
   - Category: Business
   - Content rating questionnaire
6. Review & publish

---

## 🎯 Configure AdMob (Before Release)

### Step 1: Get Ad Unit IDs from Google AdMob
1. Go to [Google AdMob](https://admob.google.com/)
2. Sign up with your Google account
3. Create app: "my-udhar"
4. Create Ad Units:
   - Banner Ad Unit ID (format: `ca-app-pub-xxxxxxxxxxxxxxxx/1234567890`)
   - Interstitial Ad Unit ID

### Step 2: Update Android App ID (AndroidManifest.xml)
```xml
<meta-data
    android:name="com.google.android.gms.ads.APPLICATION_ID"
    android:value="ca-app-pub-xxxxxxxxxxxxxxxx~zzzzzzzzzz"
/>
```

### Step 3: Update AdMobService (if full integration needed)
```typescript
// In src/app/core/services/admob.service.ts
// Replace placeholder ad IDs with your actual AdMob Ad Unit IDs
```

### Step 4: Configure in app.module.ts (future enhancement)
```typescript
// Add Google Mobile Ads SDK initialization
// Google ad library requires additional setup in native Android code
```

---

## 📁 Project Structure
```
my-udhar/
├── src/
│   ├── app/
│   │   ├── core/              # Business logic (services, models)
│   │   │   ├── models/        # Customer, Transaction interfaces
│   │   │   └── services/      # Data & API services
│   │   ├── features/          # Feature modules
│   │   │   ├── dashboard/     # Dashboard page
│   │   │   └── customers/     # Customer list & detail
│   │   ├── shared/            # Reusable components & pipes
│   │   │   ├── components/    # Empty state component
│   │   │   └── pipes/         # INR currency pipe
│   │   ├── home/              # Home redirect
│   │   ├── app.component.*    # Root component
│   │   ├── app.routes.ts      # Route configuration
│   │   └── app.module.ts      # App bootstrap
│   ├── main.ts                # Entry point
│   └── styles/                # Global styles
├── android/                   # Capacitor Android project
├── package.json               # Dependencies
└── capacitor.config.ts        # Capacitor config
```

---

## 🎨 UI Customization

### Color scheme (in SCSS files):
- Primary: `#667eea` (blue)
- Success: `#66bb6a` (green)
- Danger/Debt: `#d32f2f` (red)
- Neutral: `#f5f5f5` (light gray)

### Hindi Labels:
- Dashboard: "उधार खाता"
- Customers: "ग्राहक"
- Add: "जोड़ें"
- Delete: "हटाएं"
- Payment reminder: "रिमाइंडर भेजें"
- Transaction: "लेनदेन"
- Credit: "उधार"
- Payment: "भुगतान"

---

## 🧪 Local Testing

### Test on Browser
```bash
npm start
# Navigate to http://localhost:4200
```

### Test on Phone (via Capacitor Live Reload)
```bash
npx cap open android
# In Android Studio, run on emulator or device
```

---

## 📊 Storage Schema

### Customers (LocalStorage key: `udhar.customers.v1`)
```json
[
  {
    "id": "uuid",
    "name": "राज कुमार",
    "mobile": "9876543210",
    "createdAt": "2024-01-01T10:00:00Z",
    "updatedAt": "2024-01-01T10:00:00Z"
  }
]
```

### Transactions (LocalStorage key: `udhar.transactions.v1`)
```json
[
  {
    "id": "uuid",
    "customerId": "uuid",
    "type": "CREDIT|PAYMENT",
    "amount": 500,
    "date": "2024-01-01T10:00:00Z",
    "note": "नई खरीदारी",
    "createdAt": "2024-01-01T10:00:00Z"
  }
]
```

---

## 🔒 Production Checklist

- [ ] Node.js upgraded to v22.12+
- [ ] `npm run build` completes without errors
- [ ] Test app on physical device
- [ ] Verify all Hindi labels display correctly
- [ ] Test customer add/edit/delete
- [ ] Test transaction add/delete
- [ ] Test WhatsApp reminder links
- [ ] Test on slow 3G network
- [ ] Configure AdMob Ad Unit IDs
- [ ] Create signed APK with production keystore
- [ ] Test signed APK on device
- [ ] Upload to Play Store (Beta track first)
- [ ] Gather feedback, iterate

---

## 🐛 Troubleshooting

### APK Build Fails
```bash
# Clear Gradle cache
cd android
./gradlew clean
./gradlew assembleRelease
```

### Node Version Incompatibility
```bash
# Check version
node --version

# Should be >= 22.12 for Angular 20
# Upgrade via nvm or nodejs.org
```

### LocalStorage Not Persisting
- Clear browser cache/app data
- Check browser DevTools → Application → Local Storage

### WhatsApp Links Not Opening
- Ensure customer has valid 10-digit Indian mobile number
- WhatsApp must be installed on device

---

## 📞 Support & Feedback
For production issues or enhancements:
1. Test on emulator first
2. Check console logs (Chrome DevTools)
3. Review error messages in app alerts

---

## 📜 License & Deployment
- Built for Google Play Store (India region)
- No external backend required
- Data stored locally on device
- All communication via WhatsApp (user-initiated)

🚀 **Ready to Ship!**
