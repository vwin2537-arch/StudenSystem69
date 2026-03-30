const SHEET_DEFINITIONS = {
  Users: ['ID', 'Username', 'Password', 'Name', 'Role'],
  Sessions: ['SessionToken', 'UserID', 'Username', 'Name', 'Role', 'CreatedAt', 'ExpiresAt'],
  AttendanceLog: ['LogID', 'Date', 'Name', 'Time_In', 'Time_Out', 'Task_Report', 'Photo_URL', 'Status'],
  WorkCycles: ['CycleID', 'UserID', 'Name', 'Start_Date', 'End_Date', 'Required_Work_Days', 'Status'],
  WorkPlans: ['PlanID', 'Submission_ID', 'CycleID', 'UserID', 'Name', 'Plan_Date', 'Plan_Status', 'Notes', 'Completed_LogID', 'Created_At', 'Submitted_At', 'Approved_At'],
  ScheduleRequests: ['ReqID', 'CycleID', 'UserID', 'Name', 'Original_Date', 'Requested_Date', 'Reason', 'Status', 'Created_At', 'Decision_At'],
};

const SESSION_DURATION_MS = 12 * 60 * 60 * 1000;

function doGet() {
  try {
    const initResult = initializeApp();
    return jsonSuccess_({
      status: 'ok',
      timestamp: toIsoString_(new Date()),
      spreadsheetId: initResult.spreadsheetId,
      sheetNames: initResult.sheetNames,
    });
  } catch (error) {
    return jsonError_(getErrorMessage_(error));
  }
}

function doPost(e) {
  try {
    const request = parseRequest_(e);
    ensureSetup_();

    switch (request.action) {
      case 'initializeApp':
        return jsonSuccess_(initializeApp());
      case 'login':
        return jsonSuccess_(login(request.payload));
      case 'logout':
        return jsonSuccess_(logout(request.payload, request.sessionToken));
      case 'getSessionUser':
        return jsonSuccess_(getSessionUser(request.payload, request.sessionToken));
      case 'getUserAppData':
        return jsonSuccess_(getUserAppData(request.payload, request.sessionToken));
      case 'getAdminAppData':
        return jsonSuccess_(getAdminAppData(request.payload, request.sessionToken));
      default:
        throw new Error(`ไม่รองรับ action: ${request.action || 'unknown'}`);
    }
  } catch (error) {
    return jsonError_(getErrorMessage_(error));
  }
}

function initializeApp() {
  const spreadsheet = ensureSetup_();
  return {
    spreadsheetId: spreadsheet.getId(),
    sheetNames: spreadsheet.getSheets().map(function (sheet) {
      return sheet.getName();
    }),
  };
}

function login(payload) {
  const username = normalizeText_(payload.username);
  const password = String(payload.password || '');

  if (!username || !password) {
    throw new Error('กรุณากรอก username และ password');
  }

  const users = readSheetRows_('Users');
  const user = users.find(function (item) {
    return normalizeText_(item.Username) === username && String(item.Password || '') === password;
  });

  if (!user) {
    throw new Error('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');
  }

  const session = createSessionForUser_(user);

  return {
    id: user.ID,
    username: user.Username,
    name: user.Name,
    role: user.Role,
    sessionToken: session.SessionToken,
  };
}

function logout(payload, sessionToken) {
  const token = resolveSessionToken_(payload, sessionToken);

  if (token) {
    deleteSessionToken_(token);
  }

  return null;
}

function getSessionUser(payload, sessionToken) {
  const session = requireSession_(resolveSessionToken_(payload, sessionToken));
  return sessionToUser_(session);
}

function getUserAppData(payload, sessionToken) {
  const session = requireSession_(resolveSessionToken_(payload, sessionToken));
  const targetUserId = session.Role === 'Admin' ? toTrimmedString_(payload.userId) || session.UserID : session.UserID;
  const user = getUserById_(targetUserId);

  if (!user) {
    throw new Error('ไม่พบข้อมูลผู้ใช้งาน');
  }

  return buildUserAppData_(user);
}

function getAdminAppData(payload, sessionToken) {
  const session = requireSession_(resolveSessionToken_(payload, sessionToken));

  if (String(session.Role || '') !== 'Admin') {
    throw new Error('ไม่มีสิทธิ์เข้าถึงข้อมูลผู้ดูแล');
  }

  return buildAdminAppData_();
}

function buildUserAppData_(user) {
  const workCycles = sortRowsByDateDesc_(
    readSheetRows_('WorkCycles').filter(function (row) {
      return String(row.UserID || '') === String(user.ID || '');
    }),
    'Start_Date',
  );

  const currentCycle =
    workCycles.find(function (row) {
      return normalizeText_(row.Status) === 'active';
    }) || null;

  const workPlans = sortRowsByDateDesc_(
    readSheetRows_('WorkPlans').filter(function (row) {
      return String(row.UserID || '') === String(user.ID || '');
    }),
    'Plan_Date',
  );

  const attendanceLogs = sortRowsByDateDesc_(
    readSheetRows_('AttendanceLog').filter(function (row) {
      return normalizeText_(row.Name) === normalizeText_(user.Name);
    }),
    'Date',
  );

  const scheduleRequests = sortRowsByDateDesc_(
    readSheetRows_('ScheduleRequests').filter(function (row) {
      return String(row.UserID || '') === String(user.ID || '');
    }),
    'Created_At',
  );

  return {
    currentCycle: currentCycle,
    workCycles: workCycles,
    workPlans: workPlans,
    attendanceLogs: attendanceLogs,
    scheduleRequests: scheduleRequests,
  };
}

function buildAdminAppData_() {
  const workCycles = sortRowsByDateDesc_(readSheetRows_('WorkCycles'), 'Start_Date');
  const pendingPlans = sortRowsByDateDesc_(
    readSheetRows_('WorkPlans').filter(function (row) {
      return normalizeText_(row.Plan_Status) === 'pending';
    }),
    'Created_At',
  );
  const pendingScheduleRequests = sortRowsByDateDesc_(
    readSheetRows_('ScheduleRequests').filter(function (row) {
      return normalizeText_(row.Status) === 'pending';
    }),
    'Created_At',
  );
  const attendanceToday = sortRowsByDateDesc_(
    readSheetRows_('AttendanceLog').filter(function (row) {
      return isSameDayAsToday_(row.Date);
    }),
    'Date',
  );

  return {
    stats: {
      activeCycles: workCycles.filter(function (row) {
        return normalizeText_(row.Status) === 'active';
      }).length,
      attendanceToday: attendanceToday.length,
      pendingPlans: pendingPlans.length,
      pendingScheduleRequests: pendingScheduleRequests.length,
    },
    workCycles: workCycles,
    pendingPlans: pendingPlans,
    pendingScheduleRequests: pendingScheduleRequests,
    attendanceToday: attendanceToday,
  };
}

function ensureSetup_() {
  const spreadsheet = openSpreadsheet_();

  Object.keys(SHEET_DEFINITIONS).forEach(function (sheetName) {
    ensureSheet_(spreadsheet, sheetName, SHEET_DEFINITIONS[sheetName]);
  });

  ensureDefaultAdmin_();
  return spreadsheet;
}

function openSpreadsheet_() {
  const properties = PropertiesService.getScriptProperties();
  const spreadsheetId = properties.getProperty('APP_SPREADSHEET_ID');

  if (spreadsheetId) {
    return SpreadsheetApp.openById(spreadsheetId);
  }

  const spreadsheet = SpreadsheetApp.create('Attendance System Data');
  properties.setProperty('APP_SPREADSHEET_ID', spreadsheet.getId());
  return spreadsheet;
}

function ensureSheet_(spreadsheet, sheetName, requiredHeaders) {
  const sheet = spreadsheet.getSheetByName(sheetName) || spreadsheet.insertSheet(sheetName);
  const existingHeaders = getSheetHeaders_(sheet);

  if (!existingHeaders.length) {
    sheet.getRange(1, 1, 1, requiredHeaders.length).setValues([requiredHeaders]);
    sheet.setFrozenRows(1);
    return sheet;
  }

  const missingHeaders = requiredHeaders.filter(function (header) {
    return existingHeaders.indexOf(header) === -1;
  });

  if (missingHeaders.length) {
    sheet
      .getRange(1, existingHeaders.length + 1, 1, missingHeaders.length)
      .setValues([missingHeaders]);
  }

  sheet.setFrozenRows(1);
  return sheet;
}

function ensureDefaultAdmin_() {
  const users = readSheetRows_('Users');
  const hasAdmin = users.some(function (user) {
    return normalizeText_(user.Role) === 'admin';
  });

  if (hasAdmin) {
    return;
  }

  appendRow_('Users', {
    ID: createId_('USR'),
    Username: getScriptProperty_('DEFAULT_ADMIN_USERNAME', 'admin'),
    Password: getScriptProperty_('DEFAULT_ADMIN_PASSWORD', 'admin1234'),
    Name: getScriptProperty_('DEFAULT_ADMIN_NAME', 'ผู้ดูแลระบบ'),
    Role: 'Admin',
  });
}

function createSessionForUser_(user) {
  deleteMatchingRows_('Sessions', function (row) {
    return String(row.UserID || '') === String(user.ID || '');
  });

  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_DURATION_MS);
  const session = {
    SessionToken: Utilities.getUuid(),
    UserID: user.ID,
    Username: user.Username,
    Name: user.Name,
    Role: user.Role,
    CreatedAt: toIsoString_(now),
    ExpiresAt: toIsoString_(expiresAt),
  };

  appendRow_('Sessions', session);
  return session;
}

function requireSession_(sessionToken) {
  const session = getValidSession_(sessionToken);

  if (!session) {
    throw new Error('Session หมดอายุ');
  }

  return session;
}

function getValidSession_(sessionToken) {
  if (!sessionToken) {
    return null;
  }

  const session = readSheetRows_('Sessions').find(function (row) {
    return String(row.SessionToken || '') === String(sessionToken);
  });

  if (!session) {
    return null;
  }

  if (isExpired_(session.ExpiresAt)) {
    deleteSessionToken_(sessionToken);
    return null;
  }

  return session;
}

function deleteSessionToken_(sessionToken) {
  return deleteMatchingRows_('Sessions', function (row) {
    return String(row.SessionToken || '') === String(sessionToken);
  });
}

function getUserById_(userId) {
  return (
    readSheetRows_('Users').find(function (row) {
      return String(row.ID || '') === String(userId || '');
    }) || null
  );
}

function sessionToUser_(session) {
  return {
    id: session.UserID,
    username: session.Username,
    name: session.Name,
    role: session.Role,
  };
}

function readSheetRows_(sheetName) {
  const sheet = getSheet_(sheetName);
  const headers = getSheetHeaders_(sheet);
  const lastRow = sheet.getLastRow();

  if (!headers.length || lastRow < 2) {
    return [];
  }

  const values = sheet.getRange(2, 1, lastRow - 1, headers.length).getValues();

  return values
    .map(function (row) {
      const item = {};
      headers.forEach(function (header, index) {
        item[header] = normalizeCellValue_(header, row[index]);
      });
      return item;
    })
    .filter(function (row) {
      return headers.some(function (header) {
        return String(row[header] || '') !== '';
      });
    });
}

function appendRow_(sheetName, rowData) {
  const sheet = getSheet_(sheetName);
  const headers = getSheetHeaders_(sheet);
  const row = headers.map(function (header) {
    return rowData[header] != null ? rowData[header] : '';
  });
  sheet.appendRow(row);
}

function deleteMatchingRows_(sheetName, predicate) {
  const sheet = getSheet_(sheetName);
  const rows = readSheetRows_(sheetName);
  const rowNumbers = [];

  rows.forEach(function (row, index) {
    if (predicate(row)) {
      rowNumbers.push(index + 2);
    }
  });

  rowNumbers
    .reverse()
    .forEach(function (rowNumber) {
      sheet.deleteRow(rowNumber);
    });

  return rowNumbers.length;
}

function getSheet_(sheetName) {
  const sheet = openSpreadsheet_().getSheetByName(sheetName);

  if (!sheet) {
    throw new Error(`ไม่พบชีต ${sheetName}`);
  }

  return sheet;
}

function getSheetHeaders_(sheet) {
  const lastColumn = sheet.getLastColumn();

  if (!lastColumn) {
    return [];
  }

  return sheet
    .getRange(1, 1, 1, lastColumn)
    .getValues()[0]
    .map(function (value) {
      return String(value || '').trim();
    })
    .filter(function (value) {
      return value !== '';
    });
}

function sortRowsByDateDesc_(rows, fieldName) {
  return rows.slice().sort(function (left, right) {
    const leftTime = parseDateValue_(left[fieldName]);
    const rightTime = parseDateValue_(right[fieldName]);
    return rightTime - leftTime;
  });
}

function parseDateValue_(value) {
  if (!value) {
    return 0;
  }

  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? 0 : date.getTime();
}

function isExpired_(value) {
  return parseDateValue_(value) <= new Date().getTime();
}

function isSameDayAsToday_(value) {
  if (!value) {
    return false;
  }

  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value) === todayString_();
  }

  return Utilities.formatDate(date, Session.getScriptTimeZone(), 'yyyy-MM-dd') === todayString_();
}

function todayString_() {
  return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
}

function normalizeCellValue_(header, value) {
  if (value == null || value === '') {
    return '';
  }

  if (value instanceof Date) {
    if (header === 'Date' || /_Date$/.test(header)) {
      return Utilities.formatDate(value, Session.getScriptTimeZone(), 'yyyy-MM-dd');
    }

    if (/^Time_/.test(header)) {
      return Utilities.formatDate(value, Session.getScriptTimeZone(), 'HH:mm:ss');
    }

    return toIsoString_(value);
  }

  return String(value);
}

function resolveSessionToken_(payload, sessionToken) {
  return toTrimmedString_(sessionToken) || toTrimmedString_(payload.sessionToken);
}

function parseRequest_(e) {
  const raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
  const parsed = JSON.parse(raw || '{}');

  return {
    action: String(parsed.action || '').trim(),
    payload: parsed.payload && typeof parsed.payload === 'object' ? parsed.payload : {},
    sessionToken: toTrimmedString_(parsed.sessionToken),
  };
}

function jsonSuccess_(data) {
  return ContentService.createTextOutput(
    JSON.stringify({
      ok: true,
      data: data,
    }),
  ).setMimeType(ContentService.MimeType.JSON);
}

function jsonError_(message) {
  return ContentService.createTextOutput(
    JSON.stringify({
      ok: false,
      error: message,
    }),
  ).setMimeType(ContentService.MimeType.JSON);
}

function getErrorMessage_(error) {
  if (error && error.message) {
    return String(error.message);
  }

  return 'เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ';
}

function normalizeText_(value) {
  return toTrimmedString_(value).toLowerCase();
}

function toTrimmedString_(value) {
  return String(value || '').trim();
}

function toIsoString_(date) {
  return Utilities.formatDate(date, 'Asia/Bangkok', "yyyy-MM-dd'T'HH:mm:ssXXX");
}

function createId_(prefix) {
  return `${prefix}-${Utilities.getUuid()}`;
}

function getScriptProperty_(key, fallbackValue) {
  const value = PropertiesService.getScriptProperties().getProperty(key);
  return value == null || value === '' ? fallbackValue : value;
}
