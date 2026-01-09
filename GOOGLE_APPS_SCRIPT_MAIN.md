# Google Apps Script - Main File

## 📄 Single Source of Truth

**File:** `ChickenFarmReports_Main.gs`

This is the **ONLY** Google Apps Script file needed for the LIFF Demo application. All previous versions have been consolidated into this single, comprehensive file.

## 🚀 Features

### Core Functionality
- ✅ Store chicken farm daily reports
- ✅ Individual user sheets for each farmer
- ✅ Users tab for comprehensive management
- ✅ Thai language support for sick chicken causes

### User Management
- ✅ Register farmers with LINE user ID and farm name
- ✅ Track consecutive days of reporting
- ✅ View complete report history per user
- ✅ Automatic sheet creation for new users

### API Endpoints
- ✅ `POST` - Submit daily reports
- ✅ `GET_HISTORY` - Retrieve user's report history
- ✅ `GET_FARM_NAME` - Get user's farm name
- ✅ `UPDATE_FARM_NAME` - Update user's farm name
- ✅ `GET_ALL_FARMERS` - Admin: Get all registered farmers
- ✅ `REGISTER_FARMER` - Register new farmer
- ✅ `GET_USER_INFO` - Get user information

## 📊 Sheet Structure

### Automatic Sheet Creation
The script automatically creates these sheets:

1. **Users** - Central user management
   - Line User ID, Display Name, Farm Name, Registration Date, Status

2. **AllReports** - Consolidated reports from all users
   - All report data with timestamps and user information

3. **Individual User Sheets** - One per farmer
   - Named: `User_{LineUserID}`
   - Contains only that user's reports for easy monitoring

## 🔧 Setup Instructions

1. **Create Google Apps Script Project**
   - Go to [script.google.com](https://script.google.com)
   - Create new project
   - Replace Code.gs with content from `ChickenFarmReports_Main.gs`

2. **Create Google Sheets**
   - Create new Google Sheets file
   - Copy the Sheet ID from URL
   - Update `SHEET_ID` constant in the script

3. **Deploy Web App**
   - Deploy as web app
   - Execute permissions: "Anyone"
   - Copy the web app URL

4. **Configure Frontend**
   - Set `NEXT_PUBLIC_APPS_SCRIPT_URL` in `.env.local`
   - Use the web app URL from step 3

## 🎯 Latest Updates

- ✅ Consolidated from multiple versions
- ✅ Updated column headers: "Reporter Name" → "Line Name"
- ✅ Thai sick chicken causes support
- ✅ Enhanced error handling
- ✅ Comprehensive API coverage
- ✅ Individual user monitoring

## ⚠️ Important Notes

- **This is the ONLY file you need** - don't use any other .gs files
- **All features included** - complete functionality in one file
- **Production ready** - tested and optimized
- **UTF-8 support** - handles Thai text properly

## 📝 Version History

- **Latest** - Main consolidated version with all features
- ~~Enhanced~~ - Merged into Main
- ~~Updated~~ - Merged into Main
- ~~Original~~ - Merged into Main

---

**Use only `ChickenFarmReports_Main.gs` for your Google Apps Script deployment!** 🎉