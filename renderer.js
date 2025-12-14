const { log } = require("console");
const fs = require("fs");
const path = require("path");

// path data.json جنب البرنامج
const dataPath = path.join(__dirname, "data.json");

// ======= Helpers =======
function readData() {
  try {
    if (!fs.existsSync(dataPath)) return [];
    const raw = fs.readFileSync(dataPath, "utf8");
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (e) {
    console.error("readData err:", e);
    return [];
  }
}
function writeData(arr) {
  try {
    fs.writeFileSync(dataPath, JSON.stringify(arr, null, 2), "utf8");
    return true;
  } catch (e) {
    console.error("writeData err:", e);
    return false;
  }
}

function nextId() {
  const arr = readData();
  if (!arr.length) return 1;
  const max = arr.reduce((m, it) => Math.max(m, Number(it._localId || 0)), 0);
  return max + 1;
}

// ======= صفحة التسجيل (user.html) =======
if (document.getElementById("formRegistration")) {
  const form = document.getElementById("formRegistration");
  const addBtn = document.getElementById("addBtn");
  const msg = document.getElementById("msg");
  const receiveDateInput = document.getElementById("receiveDate");
  const selectEl = document.getElementById("receiveStatus");
  const idInput = document.getElementById("id");

  if (receiveDateInput && !receiveDateInput.value) {
    const today = new Date().toISOString().split("T")[0];
    receiveDateInput.value = today;
  }

  if (idInput) {
    idInput.value = nextId();
  }

  addBtn.addEventListener("click", (e) => {
    e.preventDefault();

    const data = {
      _localId: idInput.value.trim() || nextId(),
      clientName: document.getElementById("clientName").value.trim(),
      mobile: document.getElementById("mobile").value.trim(),
      deviceType: document.getElementById("deviceType").value.trim(),
      description: document.getElementById("description").value.trim(),
      brand: document.getElementById("brand").value.trim(),
      job: document.getElementById("job").value.trim(),
      receiveStatus: selectEl.options[selectEl.selectedIndex].text.trim(),
      problem: document.getElementById("problem").value.trim(),
      parts: document.getElementById("parts").value.trim(),
      price: Number(document.getElementById("price").value) || 0,
      remaining: Number(document.getElementById("remaining").value) || 0,
      deposit: Number(document.getElementById("deposit").value) || 0,
      receiveDate: receiveDateInput.value || new Date().toISOString().split("T")[0],
      deliveryDate: "",
      notes: document.getElementById("notes").value.trim(),
      createdAt: new Date().toISOString()
    };

    if (!data.clientName || !data.mobile) {
      showMessage("الاسم ورقم الجوال مطلوبين", "error");
      return;
    }

    const arr = readData();
    arr.push(data);
    const ok = writeData(arr);
    if (ok) {
      showMessage("تم حفظ البيانات بنجاح", "success");
      form.reset();
      receiveDateInput.value = new Date().toISOString().split("T")[0];
      if (idInput) idInput.value = nextId();
    } else {
      showMessage("فشل الحفظ", "error");
    }
  });

  function showMessage(text, type = "info") {
    msg.textContent = text;
    msg.className = "msg " + type;
    setTimeout(() => {
      msg.textContent = "";
      msg.className = "msg";
    }, 3000);
  }

  // تشغيل Auto-Fill عند كتابة اسم العميل
const nameInput = document.getElementById("clientName");
const mobileInput = document.getElementById("mobile");

if (nameInput && mobileInput) {
  nameInput.addEventListener("input", function () {
    const name = nameInput.value.trim();

    let arr = readData();
    const found = arr.find(it => it.clientName.trim() === name);

    if (found) {
      mobileInput.value = found.mobile;   // كتابه رقم الموبايل تلقائي
    }
  });


  mobileInput.addEventListener("input", function () {
    const mobile = mobileInput.value.trim();

    let arr = readData();
    const found = arr.find(it => it.mobile.trim() === mobile);

    if (found) {
      nameInput.value = found.clientName;
    }
  });
}

}

// ======= صفحة الادمن (admin.html) =======
if (document.getElementById("list")) {
  const listEl = document.getElementById("list");
  const reloadBtn = document.getElementById("reloadBtn");
  const exportBtn = document.getElementById("exportBtn");
  const receiveStatusBox = document.getElementById("receiveStatusBox");
  const receiveStatus = document.getElementById("receiveStatus");
  const searchInput = document.getElementById("searchInput");

  function escapeHtml(str) {
    if (!str && str !== 0) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  // دالة عرض البيانات
  function renderList(filter = "") {
    let arr = readData();

    // فلترة حسب select حالة التسليم
    const status = receiveStatus.value;
    if (status === "done") {
      arr = arr.filter(it => it.receiveStatus === "تم التسليم");
    } else if (status === "pending") {
      arr = arr.filter(it => it.receiveStatus === "لم يتم التسليم");
    }

    // فلترة البحث
    if (filter) {
      const f = filter.toLowerCase();
      arr = arr.filter(it =>
        (it.clientName || "").toLowerCase().includes(f) ||
        (it.mobile || "").toLowerCase().includes(f) ||
        String(it._localId || "").toLowerCase().includes(f)
      );
    }

    arr.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    listEl.innerHTML = arr.map(it => `
      <div class="card-record" 
           style="border: 3px solid ${it.receiveStatus === 'تم التسليم' ? 'green' : 'transparent'};">
        <div class="left">
          <strong>${escapeHtml(it.clientName)}</strong><br>
          <span>${escapeHtml(it.mobile)}</span><br>
          <strong>${escapeHtml(it.job)}</strong>
        </div>
        <div class="center">
          <div><strong>ID:</strong> ${escapeHtml(it._localId)}</div>
          <div><strong>المعدة:</strong> ${escapeHtml(it.deviceType)} — ${escapeHtml(it.brand)}</div>
          <div><strong>العطل:</strong> ${escapeHtml(it.problem)}</div>
          <strong>السعر:</strong> ${escapeHtml(it.price)} 
          <strong>العربون:</strong> ${escapeHtml(it.deposit)} 
          <strong>الباقي:</strong> ${escapeHtml(it.remaining)} 
          <div><strong>تاريخ الاستلام:</strong> ${escapeHtml(it.receiveDate)}</div>
          <div><strong>تاريخ التسليم:</strong> ${escapeHtml(it.deliveryDate)}</div>
          <div><strong>حالة التسليم:</strong> ${escapeHtml(it.receiveStatus)}</div>
          <div><strong>الملاحظات:</strong> ${escapeHtml(it.notes)}</div>
        </div>
        <div class="right">
          <button class="btn small" onclick='printReceipt(${JSON.stringify(it).replace(/'/g,"\\'")})'>طباعة وصل</button>
          <button class="btn small secondary" onclick='openEdit(${JSON.stringify(it).replace(/'/g,"\\'")})'>تعديل</button>
          <button class="btn small danger" onclick='deleteRecord(${JSON.stringify(it._localId)})'>حذف</button>
        </div>
      </div>
    `).join("");

    if (!arr.length) listEl.innerHTML = `<p>لا توجد بيانات للعرض.</p>`;
  }

  // فلترة عند تغيير select
  receiveStatusBox.addEventListener("change", () => renderList(searchInput.value || ""));
  // البحث متوافق مع الفلترة
  searchInput.addEventListener("input", () => renderList(searchInput.value || ""));

  // طباعة الوصل
  window.printReceipt = function(record) {
    const shopName = "ورشة المعلم ";
    const html = `
      <!doctype html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>وصل استلام</title>
        <style>
          body { font-family: Arial, Tahoma; direction: rtl; padding: 18px; }
          .wrap { max-width:380px; margin:0 auto; }
          h2 { text-align:center; margin-bottom:6px; }
          .line { border-top:1px dashed #444; margin:10px 0; }
          .row { display:flex; justify-content:space-between; margin:6px 0; }
          .small { font-size:13px; color:#444; }
        </style>
      </head>
      <body>
        <div class="wrap">
          <h2>${shopName}</h2>
          <div class="line"></div>
          <div class="row"><div>رقم المعدة:</div><div>${escapeHtml(record._localId)}</div></div>
          <div class="row"><div>اسم العميل:</div><div>${escapeHtml(record.clientName)}</div></div>
          <div class="row"><div>الوظيفة:</div><div>${escapeHtml(record.job)}</div></div>
          <div class="row"><div>الجوال:</div><div>${escapeHtml(record.mobile)}</div></div>
          <div class="row"><div>تاريخ الاستلام:</div><div>${escapeHtml(record.receiveDate)}</div></div>
          <div class="row"><div>الوصف:</div><div>${escapeHtml(record.description)}</div></div>
          <div class="row"><div>الاعطال:</div><div>${escapeHtml(record.problem)}</div></div>
          <div class="row"><div>العربون:</div><div>${escapeHtml(record.deposit)}</div></div>
          <div class="line"></div>
          <div class="small">للتواصل: 01212199451</div>
          <div style="height:30px;"></div>
        </div>
      </body>
      </html>
    `;
    const printWin = window.open('', '', 'width=420,height=520');
    printWin.document.write(html);
    printWin.document.close();
    printWin.focus();
    setTimeout(()=> printWin.print(), 500);
  };

  let currentEditId = null;

  // فتح التعديل
  window.openEdit = function(record) {
    currentEditId = record._localId;
    document.getElementById("editClientName").value = record.clientName || "";
    document.getElementById("editMobile").value = record.mobile || "";
    document.getElementById("editJob").value = record.job || "";
    document.getElementById("editDeviceType").value = record.deviceType || "";
    document.getElementById("editBrand").value = record.brand || "";
    document.getElementById("editDescription").value = record.description || "";
    document.getElementById("editProblem").value = record.problem || "";
    document.getElementById("editPrice").value = record.price || 0;
    document.getElementById("editDeposit").value = record.deposit || 0;
    document.getElementById("editParts").value = record.parts || "";
    document.getElementById("editRemaining").value = record.remaining || 0;
    document.getElementById("editReceiveDate").value = record.receiveDate || "";
    document.getElementById("editDeliveryDate").value = record.deliveryDate || "";
    document.getElementById("editNotes").value = record.notes || "";
    const editReceiveStatus = document.getElementById("editReceiveStatus");
    [...editReceiveStatus.options].forEach((op, i) => {
      if (op.text === record.receiveStatus) editReceiveStatus.selectedIndex = i;
    });
    document.getElementById("editModal").style.display = "block";
  };

  // حفظ التعديلات
  document.getElementById("saveEditBtn").addEventListener("click", () => {
    if (!currentEditId) return;
    const arr = readData();
    const idx = arr.findIndex(it => String(it._localId) === String(currentEditId));
    if (idx === -1) return alert("السجل غير موجود");

    arr[idx].clientName = document.getElementById("editClientName").value;
    arr[idx].clientJob = document.getElementById("editJob").value;
    arr[idx].mobile = document.getElementById("editMobile").value;
    arr[idx].deviceType = document.getElementById("editDeviceType").value;
    arr[idx].brand = document.getElementById("editBrand").value;
    arr[idx].description = document.getElementById("editDescription").value;
    arr[idx].problem = document.getElementById("editProblem").value;
    arr[idx].price = Number(document.getElementById("editPrice").value) || 0;
    arr[idx].deposit = Number(document.getElementById("editDeposit").value) || 0;
    arr[idx].parts = document.getElementById("editParts").value;
    arr[idx].remaining = Number(document.getElementById("editRemaining").value) || 0;
    arr[idx].receiveDate = document.getElementById("editReceiveDate").value;
    arr[idx].deliveryDate = document.getElementById("editDeliveryDate").value;
    arr[idx].receiveStatus = document.getElementById("editReceiveStatus").selectedOptions[0].textContent;
    arr[idx].notes = document.getElementById("editNotes").value;

    writeData(arr);
    renderList(searchInput.value || "");
    document.getElementById("editModal").style.display = "none";
    currentEditId = null;
  });

  document.getElementById("cancelEditBtn").addEventListener("click", () => {
    document.getElementById("editModal").style.display = "none";
    currentEditId = null;
  });

  // حذف سجل
  window.deleteRecord = function(localId) {
    if (!confirm("هل متأكد من حذف هذا السجل؟")) return;
    let arr = readData();
    arr = arr.filter(it => String(it._localId) !== String(localId));
    writeData(arr);
    renderList(searchInput.value || "");
  };

  reloadBtn.addEventListener("click", () => renderList(searchInput.value || ""));

  // تصدير بيانات
  exportBtn.addEventListener("click", () => {
    const exportPath = path.join(__dirname, `data-export-${Date.now()}.json`);
    const backupMsg1 = document.getElementById("backupMsg1");
    fs.copyFileSync(dataPath, exportPath);
    backupMsg1.textContent = "تم التصدير إلى: " + exportPath;
    setTimeout(() => backupMsg1.textContent = "", 3000);
  });

  const { ipcRenderer } = require("electron");
  const backupBtn = document.getElementById("exportBtn");
  const backupMsg = document.getElementById("backupMsg");

  backupBtn.addEventListener("click", () => {
    ipcRenderer.send("backup-now");
    backupMsg.textContent = "جاري إنشاء النسخة الاحتياطية...";
  });

  ipcRenderer.on("backup-result", (event, result) => {
    if (result === "success") {
      backupMsg.textContent = "✔️ تم حفظ نسخة البيانات على Google Drive";
      backupMsg.className = "success";
    } else {
      backupMsg.textContent = "❌ فشل النسخ الاحتياطي";
      backupMsg.className = "error";
    }
    setTimeout(() => {
      backupMsg.textContent = "";
      backupMsg.className = "";
    }, 3000);
  });

  // عرض البيانات أول مرة
  renderList();
}


// ======= صفحة البحث (search.html) =======
if (document.getElementById("searchResults")) {
  const resultsBox = document.getElementById("searchResults");
  const searchInput = document.getElementById("searchPageInput");

function renderSearch() {
  let arr = readData();
  const value = searchInput.value.trim();

  if (!value) {
    resultsBox.innerHTML = "";
    return;
  }

  const isNumeric = /^\d+$/.test(value);

  let result = [];

  if (isNumeric) {
    // لو عدد الأرقام 11 → موبايل
    if (value.length <= 11 && value.length >= 4) {
      result = arr.filter(it => String(it.mobile) === value);
    } 
    else {
      // نبحث في ID وفي الموبايل معاً
      result = arr.filter(it =>
        String(it._localId) === value ||
        String(it.mobile) === value
      );
    }
  } else {
    // لو فيها حروف → ID فقط
    result = arr.filter(it => String(it._localId) === value);
  }

  if (!result.length) {
    resultsBox.innerHTML = `<p>لا توجد نتائج.</p>`;
    return;
  }

  resultsBox.innerHTML = result.map(it => `
    <div class="search-cont" data-id="${it._localId}">

      <!-- readonly fields -->
      <div><label>رقم المعدة (ID)</label><input type="text" value="${it._localId}" disabled></div>
      <div><label>اسم العميل</label><input type="text" value="${it.clientName}" disabled></div>
      <div><label>رقم العميل</label><input type="text" value="${it.mobile}" disabled></div>
      <div><label>مهنة العميل</label><input type="text" value="${it.job}" disabled></div>
      <div><label>نوع المعدة</label><input type="text" value="${it.deviceType}" disabled></div>
      <div><label>الوصف</label><input type="text" value="${it.description}" disabled></div>
      <div><label>الماركة</label><input type="text" value="${it.brand}" disabled></div>
      <div><label>الاعطال</label><input type="text" value="${it.problem}" disabled></div>
      <div><label>تاريخ الاستلام</label><input type="text" value="${it.receiveDate}" disabled></div>      
      <div><label>العربون</label><input type="text" value="${it.deposit}" class="depositBox" disabled> </div>

      <!-- editable -->
      <div>
        <label>السعر</label>
        <input type="number" class="priceBox" value="${it.price || 0}" data-id="${it._localId}" ${it.priceLocked ? "disabled" : ""}>
      </div>
      <div>
        <label>الباقي</label>
        <input type="text" class="remainingBox" value="${it.remaining || 0}" data-id="${it._localId}" disabled>
      </div>

      <div>
        <label>قطع الغيار</label>
        <input type="text" class="partsBox" value="${it.parts || ''}" data-id="${it._localId}">
      </div>

      <div>
        <label>تاريخ التسليم</label>
        <input type="date" class="deliveryDateBox" value="${it.deliveryDate || ""}" data-id="${it._localId}">
      </div>

      <div>
        <label>حالة التسليم</label>
        <select class="receiveStatusBox" data-id="${it._localId}" ${it.receiveStatus === "تم التسليم" ? "disabled" : ""}>
          <option value="pending" ${it.receiveStatus === "لم يتم التسليم" ? "selected" : ""}>لم يتم التسليم</option>
          <option value="done" ${it.receiveStatus === "تم التسليم" ? "selected" : ""}>تم التسليم</option>
        </select>
      </div>


      <div>
        <label>ملاحظات</label>
        <textarea class="notesBox" data-id="${it._localId}">${it.notes || ""}</textarea>
      </div>

      <button class="saveNotesBtn btn" data-id="${it._localId}">حفظ التعديلات</button>
    </div>
  `).join("");
}

        // <label>حالة التسليم</label>
        // <input type="text" class="receiveStatus" value="${it.receiveStatus || ""}" data-id="${it._localId}">


resultsBox.addEventListener("input", function(e) {
  if (e.target.classList.contains("priceBox")) {
    const localId = e.target.getAttribute("data-id");

    const parent = resultsBox.querySelector(`.search-cont[data-id="${localId}"]`);
    if (!parent) return;

    // العربون الصحيح
    const deposit = Number(parent.querySelector(".depositBox").value) || 0;

    // السعر
    const price = Number(e.target.value) || 0;

    // الحساب
    const remaining = price - deposit;

    // خانة الباقي (readonly)
    parent.querySelector(".remainingBox").value = remaining;
  }
});



  // حفظ البيانات بدون تعطيل باقي الـ inputs
const msgBox = document.getElementById("searchMsg"); // عنصر صغير فوق النتائج

resultsBox.addEventListener("click", function(e) {
  if (e.target && e.target.classList.contains("saveNotesBtn")) {
    const localId = e.target.getAttribute("data-id");
    const parent = resultsBox.querySelector(`.search-cont[data-id="${localId}"]`);
    if (!parent) return;

    const notes = parent.querySelector(`.notesBox[data-id="${localId}"]`).value.trim();
    const parts = parent.querySelector(`.partsBox[data-id="${localId}"]`).value.trim();
    const deliveryDate = parent.querySelector(`.deliveryDateBox[data-id="${localId}"]`).value;
    const receiveStatus = parent.querySelector(`.receiveStatusBox[data-id="${localId}"]`).selectedOptions[0].textContent;
    // const receiveStatus = parent.querySelector(`.receiveStatusBox[data-id="${localId}"]`).options[selectEl.selectedIndex].text;
    const price = Number(parent.querySelector(`.priceBox[data-id="${localId}"]`).value) || 0;
    const remaining = Number(parent.querySelector(`.remainingBox[data-id="${localId}"]`).value) || 0;

    let arr = readData();
    const idx = arr.findIndex(it => String(it._localId) === localId);
    if (idx === -1) {
      showMessage("السجل غير موجود", "error");
      return;
    }
    const oldPrice = arr[idx].price || 0;   // السعر القديم
    const wasLocked = arr[idx].priceLocked;
    arr[idx].notes = notes;
    arr[idx].parts = parts;
    arr[idx].deliveryDate = deliveryDate;
    arr[idx].receiveStatus = receiveStatus;
    arr[idx].remaining = remaining;

    // 🔥 اقفل السعر بعد التعديل لأول مرة فقط

// تحديث السعر لو اتغير فقط
if (price !== oldPrice) {
  arr[idx].price = price;
    if (!arr[idx].priceLocked) {
      arr[idx].priceLocked = true;
    }
  // اقفل السعر لو دي أول مرة يتغير فيها
  if (!wasLocked) {
    arr[idx].priceLocked = true;
  }
}

    const ok = writeData(arr);
    if (ok){ showMessage("تم حفظ البيانات بنجاح", "success");
      setTimeout(() => location.reload(), 1000);
    }
    else showMessage("فشل حفظ البيانات", "error");
  }
});

function showMessage(text, type = "info") {
  if (!msgBox) return;
  msgBox.textContent = text;
  msgBox.className = "msg " + type;
  setTimeout(() => {
    msgBox.textContent = "";
    msgBox.className = "msg";
  }, 2500);
}

  // البحث عند كتابة الرقم
  searchInput.addEventListener("input", () => renderSearch(searchInput.value.trim()));

  // عرض أول مرة عند تحميل الصفحة
  renderSearch("");
}

