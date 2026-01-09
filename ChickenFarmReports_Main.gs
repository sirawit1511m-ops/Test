/**
 * Google Apps Script for Chicken Farm Daily Reports - MAIN VERSION
 * 
 * This is the complete and latest version of the Google Apps Script for the LIFF Demo application.
 * 
 * Features:
 * - Store chicken farm reports with individual user sheets
 * - Users tab for comprehensive user management
 * - Register farmers with LINE user ID, display name, and configurable farm name
 * - Track consecutive days of reporting
 * - View report history per user
 * - Individual sheets per user for easier monitoring
 * - Thai language support for sick chicken causes
 * - Complete API endpoints for all frontend operations
 * 
 * Setup Instructions:
 * 1. Create a new Google Apps Script project at script.google.com
 * 2. Replace the default Code.gs content with this script
 * 3. Create a new Google Sheets file - the script will auto-create required sheets:
 *    - "Users" for user registration and management
 *    - "AllReports" for consolidated reports
 *    - Individual sheets for each user (created automatically)
 * 4. Copy the sheet ID from the URL and update SHEET_ID below
 * 5. Deploy as a web app with execute permissions for "Anyone"
 * 6. Copy the web app URL and use it in your LIFF app environment variables
 */

// Configuration - Replace with your actual Google Sheet ID
const SHEET_ID = 'XXXX';
const USERS_SHEET_NAME = 'Users';
const ALL_REPORTS_SHEET_NAME = 'AllReports';
const FARMERS_SHEET_NAME = 'Farmers'; // Keep for backward compatibility

/**
 * Main function to handle all web app requests
 */
function doGet(e) {
  const method = e.parameter.method || 'GET';
  
  console.log('Received request with method:', method);
  
  if (method === 'POST') {
    return handlePost(e);
  } else if (method === 'REGISTER_FARMER') {
    return handleRegisterFarmer(e);
  } else if (method === 'UPDATE_FARM_NAME') {
    return handleUpdateFarmName(e);
  } else if (method === 'GET_FARM_NAME') {
    return handleGetFarmName(e);
  } else if (method === 'GET_HISTORY') {
    return handleGetHistory(e);
  } else if (method === 'GET_ALL_FARMERS') {
    return handleGetAllFarmers(e);
  } else if (method === 'GET_USER_INFO') {
    return handleGetUserInfo(e);
  } else {
    return createResponse(true, 'Enhanced Chicken Farm Report API is running');
  }
}

/**
 * Handle actual POST requests (for form submissions)
 */
function doPost(e) {
  try {
    console.log('Received POST request');
    
    let data;
    if (e.postData && e.postData.contents) {
      data = JSON.parse(e.postData.contents);
    } else if (e.parameter && e.parameter.data) {
      data = JSON.parse(e.parameter.data);
    } else {
      return createResponse(false, 'No data received in POST request');
    }
    
    console.log('POST data:', data);
    
    // Route based on action
    if (data.action === 'REGISTER_FARMER') {
      return handleRegisterFarmerPost(data);
    } else if (data.action === 'UPDATE_FARM_NAME') {
      return handleUpdateFarmNamePost(data);
    } else {
      // Default to report submission
      return handleReportSubmission(data);
    }
    
  } catch (error) {
    console.error('Error in doPost:', error);
    return createResponse(false, 'Server error: ' + error.toString());
  }
}

/**
 * Handle POST requests for submitting reports
 */
function handlePost(e) {
  try {
    console.log('Handling POST request');
    
    let data;
    if (e.parameter && e.parameter.data) {
      data = JSON.parse(e.parameter.data);
    } else if (e.postData && e.postData.contents) {
      data = JSON.parse(e.postData.contents);
    } else {
      return createResponse(false, 'No data received in request');
    }
    
    console.log('Received report data:', data);
    
    if (!validateReportData(data)) {
      return createResponse(false, 'Invalid report data structure');
    }
    
    // Auto-register user if not exists
    if (data.userId) {
      ensureUserExists(data.userId, data.name, data.farmName);
    }
    
    // Save to Google Sheets (both consolidated and individual user sheet)
    const rowId = saveToSheet(data);
    
    // Calculate consecutive days for this user
    let consecutiveDays = 1;
    if (data.userId) {
      consecutiveDays = calculateConsecutiveDays(data.userId);
    }
    
    return createResponse(true, 'Report saved successfully', rowId, consecutiveDays);
    
  } catch (error) {
    console.error('Error processing POST request:', error);
    return createResponse(false, 'Server error: ' + error.toString());
  }
}

/**
 * Handle report submission from POST
 */
function handleReportSubmission(data) {
  try {
    console.log('Handling report submission');
    
    if (!validateReportData(data)) {
      return createResponse(false, 'Invalid report data structure');
    }
    
    // Auto-register user if not exists
    if (data.userId) {
      ensureUserExists(data.userId, data.name, data.farmName);
    }
    
    // Save to Google Sheets
    const rowId = saveToSheet(data);
    
    // Calculate consecutive days for this user
    let consecutiveDays = 1;
    if (data.userId) {
      consecutiveDays = calculateConsecutiveDays(data.userId);
    }
    
    return createResponse(true, 'Report saved successfully', rowId, consecutiveDays);
    
  } catch (error) {
    console.error('Error submitting report:', error);
    return createResponse(false, 'Server error: ' + error.toString());
  }
}

/**
 * Ensure user exists in Users sheet
 */
function ensureUserExists(lineUserId, displayName, farmName) {
  try {
    const usersSheet = getUsersSheet();
    const userRow = findUserRow(lineUserId);
    
    if (userRow < 0) {
      // User doesn't exist, create new entry
      const timestamp = new Date().toISOString();
      usersSheet.appendRow([
        lineUserId,
        displayName || 'Unknown User',
        farmName || displayName || 'Unknown Farm',
        timestamp,
        timestamp, // Last active
        1, // Total reports
        true, // Is active
        '', // Notes
        '' // Custom fields
      ]);
      
      // Create individual user sheet
      createUserSheet(lineUserId, farmName || displayName || 'Unknown Farm');
    } else {
      // User exists, update last active and increment report count
      const currentReports = usersSheet.getRange(userRow, 6).getValue() || 0;
      usersSheet.getRange(userRow, 5).setValue(new Date().toISOString()); // Last active
      usersSheet.getRange(userRow, 6).setValue(currentReports + 1); // Increment reports
      
      // Update farm name if provided and different
      if (farmName) {
        const currentFarmName = usersSheet.getRange(userRow, 3).getValue();
        if (currentFarmName !== farmName) {
          usersSheet.getRange(userRow, 3).setValue(farmName);
        }
      }
    }
  } catch (error) {
    console.error('Error ensuring user exists:', error);
  }
}

/**
 * Create individual farm sheet for reports
 */
function createFarmSheet(farmName) {
  try {
    const ss = SpreadsheetApp.openById(SHEET_ID);
    const sheetName = farmName; // ใช้ชื่อฟาร์มเป็นชื่อ Sheet
    
    let farmSheet = ss.getSheetByName(sheetName);
    if (!farmSheet) {
      farmSheet = ss.insertSheet(sheetName);
      
      // Set up headers
      farmSheet.appendRow([
        'Report Date',
        'User Display Name',
        'User ID',
        'Size S Eggs',
        'Size M Eggs', 
        'Size L Eggs',
        'Damaged Eggs',
        'Total Eggs',
        'Feed Volume (kg)',
        'Dead Chickens',
        'Sick Chickens',
        'Sick Chicken Causes',
        'Current Chicken Count',
        'Notes'
      ]);
      
      // Format headers
      const headerRange = farmSheet.getRange(1, 1, 1, 14);
      headerRange.setBackground('#4285f4');
      headerRange.setFontColor('#ffffff');
      headerRange.setFontWeight('bold');
    }
    
    return farmSheet;
  } catch (error) {
    console.error('Error creating farm sheet:', error);
    return null;
  }
}

/**
 * Create individual user sheet for reports (kept for backward compatibility)
 */
function createUserSheet(lineUserId, farmName) {
  return createFarmSheet(farmName);
}

/**
 * Handle farmer registration from POST
 */
function handleRegisterFarmerPost(data) {
  try {
    console.log('Handling farmer registration from POST');
    
    if (!data.lineUserId || !data.farmName) {
      return createResponse(false, 'LINE User ID and Farm Name are required');
    }
    
    const usersSheet = getUsersSheet();
    const userRow = findUserRow(data.lineUserId);
    
    if (userRow > 0) {
      return createResponse(false, 'This user is already registered');
    }
    
    // Register new user
    const timestamp = new Date().toISOString();
    const rowData = [
      data.lineUserId,
      data.displayName || data.farmName,
      data.farmName,
      timestamp, // Created at
      timestamp, // Last active
      0, // Total reports
      true, // Is active
      data.notes || '', // Notes
      '' // Custom fields
    ];
    
    usersSheet.appendRow(rowData);
    
    // Create individual user sheet
    createUserSheet(data.lineUserId, data.farmName);
    
    // Also add to Farmers sheet for backward compatibility
    const farmersSheet = getFarmersSheet();
    farmersSheet.appendRow([
      data.lineUserId,
      data.farmName,
      timestamp,
      true
    ]);
    
    return createResponse(true, 'User registered successfully');
    
  } catch (error) {
    console.error('Error registering user:', error);
    return createResponse(false, 'Server error: ' + error.toString());
  }
}

/**
 * Handle farmer registration
 */
function handleRegisterFarmer(e) {
  try {
    console.log('Handling REGISTER_FARMER request');
    
    let data;
    if (e.parameter && e.parameter.data) {
      data = JSON.parse(e.parameter.data);
    } else {
      return createResponse(false, 'No data received');
    }
    
    const { lineUserId, farmName, displayName } = data;
    
    if (!lineUserId || !farmName) {
      return createResponse(false, 'Missing lineUserId or farmName');
    }
    
    // Check if user already exists
    const userRow = findUserRow(lineUserId);
    
    if (userRow > 0) {
      return createResponse(false, 'User already registered');
    }
    
    // Add new user
    const timestamp = new Date().toISOString();
    const usersSheet = getUsersSheet();
    usersSheet.appendRow([
      lineUserId,
      displayName || farmName,
      farmName,
      timestamp,
      timestamp,
      0,
      true,
      '',
      ''
    ]);
    
    // Create individual user sheet
    createUserSheet(lineUserId, farmName);
    
    // Backward compatibility
    const farmersSheet = getFarmersSheet();
    farmersSheet.appendRow([lineUserId, farmName, timestamp, true]);
    
    return createResponse(true, 'User registered successfully');
    
  } catch (error) {
    console.error('Error registering user:', error);
    return createResponse(false, 'Server error: ' + error.toString());
  }
}

/**
 * Handle farm name update
 */
function handleUpdateFarmName(e) {
  try {
    console.log('Handling UPDATE_FARM_NAME request');
    
    let data;
    if (e.parameter && e.parameter.data) {
      data = JSON.parse(e.parameter.data);
    } else {
      return createResponse(false, 'No data received');
    }
    
    const { lineUserId, farmName } = data;
    
    if (!lineUserId || !farmName) {
      return createResponse(false, 'Missing lineUserId or farmName');
    }
    
    const userRow = findUserRow(lineUserId);
    if (userRow < 0) {
      return createResponse(false, 'User not found');
    }
    
    // Update farm name in Users sheet
    const usersSheet = getUsersSheet();
    usersSheet.getRange(userRow, 3).setValue(farmName);
    usersSheet.getRange(userRow, 5).setValue(new Date().toISOString()); // Update last active
    
    // Update in Farmers sheet for backward compatibility
    const farmerRow = findFarmerRow(lineUserId);
    if (farmerRow > 0) {
      const farmersSheet = getFarmersSheet();
      farmersSheet.getRange(farmerRow, 2).setValue(farmName);
    }
    
    return createResponse(true, 'Farm name updated successfully');
    
  } catch (error) {
    console.error('Error updating farm name:', error);
    return createResponse(false, 'Server error: ' + error.toString());
  }
}

/**
 * Handle farm name update from POST
 */
function handleUpdateFarmNamePost(data) {
  try {
    if (!data.lineUserId || !data.farmName) {
      return createResponse(false, 'LINE User ID and Farm Name are required');
    }
    
    const userRow = findUserRow(data.lineUserId);
    if (userRow < 0) {
      return createResponse(false, 'User not found');
    }
    
    const usersSheet = getUsersSheet();
    usersSheet.getRange(userRow, 3).setValue(data.farmName);
    usersSheet.getRange(userRow, 5).setValue(new Date().toISOString());
    
    return createResponse(true, 'Farm name updated successfully');
    
  } catch (error) {
    console.error('Error updating farm name:', error);
    return createResponse(false, 'Server error: ' + error.toString());
  }
}

/**
 * Get farm name for a user
 */
function handleGetFarmName(e) {
  try {
    console.log('Handling GET_FARM_NAME request');
    
    let data;
    if (e.parameter && e.parameter.data) {
      data = JSON.parse(e.parameter.data);
    } else {
      return createResponse(false, 'No data received');
    }
    
    const { lineUserId } = data;
    
    if (!lineUserId) {
      return createResponse(false, 'Missing lineUserId');
    }
    
    const userRow = findUserRow(lineUserId);
    
    if (userRow > 0) {
      const usersSheet = getUsersSheet();
      const farmName = usersSheet.getRange(userRow, 3).getValue();
      return ContentService.createTextOutput(JSON.stringify({
        success: true,
        farmName: farmName
      })).setMimeType(ContentService.MimeType.JSON);
    } else {
      return createResponse(false, 'User not found');
    }
    
  } catch (error) {
    console.error('Error getting farm name:', error);
    return createResponse(false, 'Server error: ' + error.toString());
  }
}

/**
 * Get user information
 */
function handleGetUserInfo(e) {
  try {
    console.log('Handling GET_USER_INFO request');
    
    let data;
    if (e.parameter && e.parameter.data) {
      data = JSON.parse(e.parameter.data);
    } else {
      return createResponse(false, 'No data received');
    }
    
    const { lineUserId } = data;
    
    if (!lineUserId) {
      return createResponse(false, 'Missing lineUserId');
    }
    
    const userRow = findUserRow(lineUserId);
    
    if (userRow > 0) {
      const usersSheet = getUsersSheet();
      const values = usersSheet.getRange(userRow, 1, 1, 9).getValues()[0];
      
      const userInfo = {
        lineUserId: values[0],
        displayName: values[1],
        farmName: values[2],
        createdAt: values[3],
        lastActive: values[4],
        totalReports: values[5],
        isActive: values[6],
        notes: values[7],
        customFields: values[8]
      };
      
      return ContentService.createTextOutput(JSON.stringify({
        success: true,
        userInfo: userInfo
      })).setMimeType(ContentService.MimeType.JSON);
    } else {
      return createResponse(false, 'User not found');
    }
    
  } catch (error) {
    console.error('Error getting user info:', error);
    return createResponse(false, 'Server error: ' + error.toString());
  }
}

/**
 * Get report history for a user
 */
function handleGetHistory(e) {
  try {
    console.log('Handling GET_HISTORY request');
    
    let data;
    if (e.parameter && e.parameter.data) {
      data = JSON.parse(e.parameter.data);
    } else {
      return createResponse(false, 'No data received');
    }
    
    const { lineUserId } = data;
    
    if (!lineUserId) {
      return createResponse(false, 'Missing lineUserId');
    }
    
    // Get user's farm name first
    const userRow = findUserRow(lineUserId);
    let farmName = '';
    
    if (userRow > 0) {
      const usersSheet = getUsersSheet();
      farmName = usersSheet.getRange(userRow, 3).getValue();
    }
    
    // Try to get from farm sheet first
    const ss = SpreadsheetApp.openById(SHEET_ID);
    let reports = [];
    
    if (farmName) {
      let farmSheet = ss.getSheetByName(farmName);
      
      if (farmSheet) {
        // Get reports from farm sheet
        const dataRange = farmSheet.getDataRange();
        const values = dataRange.getValues();
        
        // Skip first row (headers)
        for (let i = 1; i < values.length; i++) {
          // Filter only this user's reports
          if (values[i][2] === lineUserId) { // User ID column
            const report = {
              name: values[i][1], // User Display Name
              timestamp: values[i][0], // Report Date
              farmName: farmName,
              eggVolumes: {
                sizeS: values[i][3] || 0,
                sizeM: values[i][4] || 0,
                sizeL: values[i][5] || 0,
                damaged: values[i][6] || 0,
              },
              feedVolumeKg: values[i][8] || 0,
              deadChickenVolume: values[i][9] || 0,
              currentChickenCount: values[i][12] || 0,
              sickChickenCount: values[i][10] || 0,
              sickChickenCauses: values[i][11] ? values[i][11].split(', ') : [],
            };
            reports.push(report);
          }
        }
      }
    }
    
    // Fallback to AllReports sheet if no farm sheet found
    if (reports.length === 0) {
      const allReportsSheet = getAllReportsSheet();
      const dataRange = allReportsSheet.getDataRange();
      const values = dataRange.getValues();
      
      const headers = values[0];
      const userIdIndex = headers.indexOf('User ID');
      
      if (userIdIndex >= 0) {
        for (let i = 1; i < values.length; i++) {
          if (values[i][userIdIndex] === lineUserId) {
            const report = {
              name: values[i][1],
              timestamp: values[i][2],
              farmName: values[i][12] || '',
              eggVolumes: {
                sizeS: values[i][3] || 0,
                sizeM: values[i][4] || 0,
                sizeL: values[i][5] || 0,
                damaged: values[i][6] || 0,
              },
              feedVolumeKg: values[i][7] || 0,
              deadChickenVolume: values[i][8] || 0,
              currentChickenCount: values[i][9] || 0,
              sickChickenCount: values[i][10] || 0,
              sickChickenCauses: values[i][11] ? values[i][11].split(', ') : [],
            };
            reports.push(report);
          }
        }
      }
    }
    
    // Sort by timestamp descending (newest first)
    reports.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    // Calculate today's egg totals (sum all users in the same farm)
    let todayEggs = { sizeS: 0, sizeM: 0, sizeL: 0, damaged: 0, total: 0 };
    const today = new Date();
    const todayString = Utilities.formatDate(today, Session.getScriptTimeZone(), 'yyyy-MM-dd');
    
    if (farmName) {
      let farmSheet = ss.getSheetByName(farmName);
      if (farmSheet) {
        const dataRange = farmSheet.getDataRange();
        const values = dataRange.getValues();
        
        // Sum all reports from today (all users in this farm)
        for (let i = 1; i < values.length; i++) {
          const reportDate = new Date(values[i][0]);
          const reportDateString = Utilities.formatDate(reportDate, Session.getScriptTimeZone(), 'yyyy-MM-dd');
          
          if (reportDateString === todayString) {
            todayEggs.sizeS += values[i][3] || 0;
            todayEggs.sizeM += values[i][4] || 0;
            todayEggs.sizeL += values[i][5] || 0;
            todayEggs.damaged += values[i][6] || 0;
          }
        }
        
        todayEggs.total = todayEggs.sizeS + todayEggs.sizeM + todayEggs.sizeL + todayEggs.damaged;
      }
    }
    
    // Calculate consecutive days
    const consecutiveDays = calculateConsecutiveDays(lineUserId);
    
    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      reports: reports,
      consecutiveDays: consecutiveDays,
      todayEggs: todayEggs,
      farmName: farmName
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    console.error('Error getting history:', error);
    return createResponse(false, 'Server error: ' + error.toString());
  }
}

/**
 * Get all registered farmers/users
 */
function handleGetAllFarmers(e) {
  try {
    console.log('Handling GET_ALL_FARMERS request');
    
    const usersSheet = getUsersSheet();
    const dataRange = usersSheet.getDataRange();
    const values = dataRange.getValues();
    
    const farmers = [];
    for (let i = 1; i < values.length; i++) {
      farmers.push({
        lineUserId: values[i][0],
        displayName: values[i][1],
        farmName: values[i][2],
        registeredAt: values[i][3],
        lastActive: values[i][4],
        totalReports: values[i][5],
        isActive: values[i][6],
        notes: values[i][7]
      });
    }
    
    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      farmers: farmers
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    console.error('Error getting farmers:', error);
    return createResponse(false, 'Server error: ' + error.toString());
  }
}

/**
 * Calculate consecutive days of reporting for a user
 */
function calculateConsecutiveDays(userId) {
  try {
    // Get user's farm name
    const userRow = findUserRow(userId);
    let farmName = '';
    
    if (userRow > 0) {
      const usersSheet = getUsersSheet();
      farmName = usersSheet.getRange(userRow, 3).getValue();
    }
    
    const ss = SpreadsheetApp.openById(SHEET_ID);
    let userDates = [];
    
    // Try farm sheet first
    if (farmName) {
      let farmSheet = ss.getSheetByName(farmName);
      
      if (farmSheet) {
        const dataRange = farmSheet.getDataRange();
        const values = dataRange.getValues();
        
        // Get dates from farm sheet (skip first row - headers, filter by userId)
        for (let i = 1; i < values.length; i++) {
          if (values[i][2] === userId && values[i][0]) { // User ID and Report Date columns
            const date = new Date(values[i][0]);
            const dateString = Utilities.formatDate(date, Session.getScriptTimeZone(), 'yyyy-MM-dd');
            if (!userDates.includes(dateString)) {
              userDates.push(dateString);
            }
          }
        }
      }
    } else {
      // Fallback to AllReports sheet
      const allReportsSheet = getAllReportsSheet();
      const dataRange = allReportsSheet.getDataRange();
      const values = dataRange.getValues();
      
      const headers = values[0];
      const userIdIndex = headers.indexOf('User ID');
      const timestampIndex = headers.indexOf('Timestamp');
      
      if (userIdIndex >= 0 && timestampIndex >= 0) {
        for (let i = 1; i < values.length; i++) {
          if (values[i][userIdIndex] === userId) {
            const date = new Date(values[i][timestampIndex]);
            const dateString = Utilities.formatDate(date, Session.getScriptTimeZone(), 'yyyy-MM-dd');
            if (!userDates.includes(dateString)) {
              userDates.push(dateString);
            }
          }
        }
      }
    }
    
    if (userDates.length === 0) {
      return 1;
    }
    
    // Sort dates descending
    userDates.sort((a, b) => new Date(b) - new Date(a));
    
    // Count consecutive days from today backwards
    let consecutiveDays = 0;
    const today = new Date();
    
    let checkDate = new Date(today);
    for (let i = 0; i < userDates.length; i++) {
      const checkDateString = Utilities.formatDate(checkDate, Session.getScriptTimeZone(), 'yyyy-MM-dd');
      
      if (userDates.includes(checkDateString)) {
        consecutiveDays++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }
    
    return Math.max(consecutiveDays, 1);
    
  } catch (error) {
    console.error('Error calculating consecutive days:', error);
    return 1;
  }
}

/**
 * Find user row by LINE user ID in Users sheet
 */
function findUserRow(lineUserId) {
  try {
    const usersSheet = getUsersSheet();
    const dataRange = usersSheet.getDataRange();
    const values = dataRange.getValues();
    
    for (let i = 1; i < values.length; i++) {
      if (values[i][0] === lineUserId) {
        return i + 1; // Return 1-based row index
      }
    }
    
    return -1; // Not found
  } catch (error) {
    console.error('Error finding user:', error);
    return -1;
  }
}

/**
 * Find farmer row by LINE user ID (for backward compatibility)
 */
function findFarmerRow(lineUserId) {
  try {
    const farmersSheet = getFarmersSheet();
    const dataRange = farmersSheet.getDataRange();
    const values = dataRange.getValues();
    
    for (let i = 1; i < values.length; i++) {
      if (values[i][0] === lineUserId) {
        return i + 1; // Return 1-based row index
      }
    }
    
    return -1; // Not found
  } catch (error) {
    console.error('Error finding farmer:', error);
    return -1;
  }
}

/**
 * Validate report data structure
 */
function validateReportData(data) {
  if (!data || typeof data !== 'object') {
    console.error('Data is not an object');
    return false;
  }
  
  const requiredFields = ['name', 'timestamp', 'eggVolumes'];
  for (const field of requiredFields) {
    if (!(field in data)) {
      console.error('Missing required field:', field);
      return false;
    }
  }
  
  if (!data.eggVolumes || typeof data.eggVolumes !== 'object') {
    console.error('eggVolumes is not an object');
    return false;
  }
  
  return true;
}

/**
 * Save report data to Google Sheets (both consolidated and individual user sheet)
 */
function saveToSheet(data) {
  try {
    const allReportsSheet = getAllReportsSheet();
    
    // Calculate total eggs
    const totalEggs = (data.eggVolumes.sizeS || 0) + 
                     (data.eggVolumes.sizeM || 0) + 
                     (data.eggVolumes.sizeL || 0) + 
                     (data.eggVolumes.damaged || 0);
    
    // Prepare row data for AllReports sheet
    const allReportsRowData = [
      data.name, // Line Name
      data.timestamp, // Timestamp
      data.eggVolumes.sizeS || 0,
      data.eggVolumes.sizeM || 0,
      data.eggVolumes.sizeL || 0,
      data.eggVolumes.damaged || 0,
      data.feedVolumeKg || 0,
      data.deadChickenVolume || 0,
      data.currentChickenCount || 0,
      data.sickChickenCount || 0,
      Array.isArray(data.sickChickenCauses) ? data.sickChickenCauses.join(', ') : '',
      data.userId || '',
      data.farmName || data.name
    ];
    
    allReportsSheet.appendRow(allReportsRowData);
    
    // Save to individual farm sheet if farmName is provided
    if (data.farmName || data.name) {
      const ss = SpreadsheetApp.openById(SHEET_ID);
      const farmName = data.farmName || data.name;
      let farmSheet = ss.getSheetByName(farmName);
      
      if (!farmSheet) {
        farmSheet = createFarmSheet(farmName);
      }
      
      if (farmSheet) {
        // Prepare row data for farm sheet
        const farmRowData = [
          data.timestamp, // Report Date
          data.name, // User Display Name
          data.userId || '', // User ID
          data.eggVolumes.sizeS || 0,
          data.eggVolumes.sizeM || 0,
          data.eggVolumes.sizeL || 0,
          data.eggVolumes.damaged || 0,
          totalEggs, // Total Eggs
          data.feedVolumeKg || 0,
          data.deadChickenVolume || 0,
          data.sickChickenCount || 0,
          Array.isArray(data.sickChickenCauses) ? data.sickChickenCauses.join(', ') : '',
          data.currentChickenCount || 0,
          '' // Notes
        ];
        
        farmSheet.appendRow(farmRowData);
      }
    }
    
    return allReportsSheet.getLastRow();
    
  } catch (error) {
    console.error('Error saving to sheet:', error);
    throw error;
  }
}

/**
 * Get or create Users sheet
 */
function getUsersSheet() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sheet = ss.getSheetByName(USERS_SHEET_NAME);
  
  if (!sheet) {
    sheet = ss.insertSheet(USERS_SHEET_NAME);
    sheet.appendRow([
      'LINE User ID',
      'LINE Account Name',
      'Farm Name',
      'Created At',
      'Last Active',
      'Total Reports',
      'Is Active',
      'Notes',
      'Custom Fields'
    ]);
    
    // Format headers
    const headerRange = sheet.getRange(1, 1, 1, 9);
    headerRange.setBackground('#34a853');
    headerRange.setFontColor('#ffffff');
    headerRange.setFontWeight('bold');
    
    // Set column widths
    sheet.setColumnWidth(1, 150); // LINE User ID
    sheet.setColumnWidth(2, 150); // LINE Account Name
    sheet.setColumnWidth(3, 120); // Farm Name
    sheet.setColumnWidth(4, 150); // Created At
    sheet.setColumnWidth(5, 150); // Last Active
    sheet.setColumnWidth(6, 100); // Total Reports
    sheet.setColumnWidth(7, 80);  // Is Active
    sheet.setColumnWidth(8, 200); // Notes
    sheet.setColumnWidth(9, 200); // Custom Fields
  }
  
  return sheet;
}

/**
 * Get or create AllReports sheet
 */
function getAllReportsSheet() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sheet = ss.getSheetByName(ALL_REPORTS_SHEET_NAME);
  
  if (!sheet) {
    sheet = ss.insertSheet(ALL_REPORTS_SHEET_NAME);
    sheet.appendRow([
      'Line Name',
      'Timestamp',
      'Size S Eggs',
      'Size M Eggs',
      'Size L Eggs',
      'Damaged Eggs',
      'Feed Volume (kg)',
      'Dead Chickens',
      'Current Chicken Count',
      'Sick Chickens',
      'Sick Chicken Causes',
      'User ID',
      'Farm Name'
    ]);
    
    // Format headers
    const headerRange = sheet.getRange(1, 1, 1, 13);
    headerRange.setBackground('#1a73e8');
    headerRange.setFontColor('#ffffff');
    headerRange.setFontWeight('bold');
  }
  
  return sheet;
}

/**
 * Get or create Farmers sheet (for backward compatibility)
 */
function getFarmersSheet() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sheet = ss.getSheetByName(FARMERS_SHEET_NAME);
  
  if (!sheet) {
    sheet = ss.insertSheet(FARMERS_SHEET_NAME);
    sheet.appendRow([
      'LINE User ID',
      'Farm Name',
      'Registered At',
      'Is Active'
    ]);
  }
  
  return sheet;
}

/**
 * Create JSON response with CORS headers
 */
function createResponse(success, message, rowId = null, consecutiveDays = null) {
  const response = {
    success: success,
    message: message
  };
  
  if (rowId !== null) {
    response.rowId = rowId;
  }
  
  if (consecutiveDays !== null) {
    response.consecutiveDays = consecutiveDays;
  }
  
  return ContentService
    .createTextOutput(JSON.stringify(response))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Setup function to initialize all required sheets
 * Run this once after creating the script
 */
function setupSheets() {
  try {
    console.log('Setting up sheets...');
    
    // Create all required sheets
    getUsersSheet();
    getAllReportsSheet();
    getFarmersSheet();
    
    console.log('All sheets created successfully!');
    return 'Setup completed successfully';
    
  } catch (error) {
    console.error('Error setting up sheets:', error);
    return 'Error: ' + error.toString();
  }
}