const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const fs = require("fs");

// دالة لقراءة البيانات
function readData() {
  const dataPath = path.join(__dirname, "data.json");
  try {
    if (!fs.existsSync(dataPath)) return [];
    const raw = fs.readFileSync(dataPath, "utf8");
    return JSON.parse(raw || "[]");
  } catch (err) {
    console.error("خطأ في قراءة data.json:", err);
    return [];
  }
}

// دالة لكتابة البيانات
function writeData(arr) {
  const dataPath = path.join(__dirname, "data.json");
  try {
    fs.writeFileSync(dataPath, JSON.stringify(arr, null, 2), "utf8");
    return true;
  } catch (err) {
    console.error("خطأ في كتابة data.json:", err);
    return false;
  }
}

// إنشاء نافذة البرنامج
function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 820,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  win.loadFile("index.html");
  // win.webContents.openDevTools();
}

// دالة النسخ الاحتياطي تلقائيًا
function backupData() {
  const localDataPath = path.join(__dirname, "data.json");
  const localBackupPath = path.join(__dirname, "data-backup.json");

  // النسخة المحلية
  try {
    fs.copyFileSync(localDataPath, localBackupPath);
  } catch (err) {
    console.error("فشل إنشاء النسخة المحلية:", err);
  }

  // النسخة على Google Drive
  const userHome = app.getPath("home"); // مجلد المستخدم
  const googleDriveFolder = path.join(userHome, "OneDrive", "WorkshopBackup");
  const googleDrivePath = path.join(googleDriveFolder, "data.json");

  try {
    if (!fs.existsSync(googleDriveFolder)) fs.mkdirSync(googleDriveFolder, { recursive: true });

    // إذا كان هناك بيانات جديدة في النسخة المحلية مش موجودة في نسخة الدريف
    let localData = readData();
    let driveData = [];
    if (fs.existsSync(googleDrivePath)) {
      const rawDrive = fs.readFileSync(googleDrivePath, "utf8");
      driveData = JSON.parse(rawDrive || "[]");
    }

    // دمج البيانات الجديدة فقط
    localData.forEach(item => {
      if (!driveData.find(d => String(d._localId) === String(item._localId))) {
        driveData.push(item);
      }
    });

    fs.writeFileSync(googleDrivePath, JSON.stringify(driveData, null, 2), "utf8");
    console.log("✔️ النسخة الاحتياطية على Google Drive تمت بنجاح");
    return "success";
  } catch (err) {
    console.error("❌ فشل النسخ على Google Drive:", err);
    return "error";
  }
}

// إعداد التطبيق
app.whenReady().then(() => {
  // تأكد وجود data.json
  const dataPath = path.join(__dirname, "data.json");
  if (!fs.existsSync(dataPath)) fs.writeFileSync(dataPath, "[]", "utf8");

  createWindow();

  // النسخ الاحتياطي عند تشغيل البرنامج
  backupData();

  // استقبال أمر النسخ من renderer
  ipcMain.on("backup-now", (event) => {
    const result = backupData();
    event.reply("backup-result", result);
  });

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
