// كلمة السر اللي هتدخل عليها الأدمن
const ADMIN_PASSWORD = "12345"; // ممكن تغيّرها لأي كلمة تحب

const loginBtn = document.getElementById("loginBtn");
const passwordInput = document.getElementById("passwordInput");
const errorMsg = document.getElementById("errorMsg");

loginBtn.addEventListener("click", function() {
    const enteredPassword = passwordInput.value;

    if(enteredPassword === ADMIN_PASSWORD) {
        // لو كلمة السر صحيحة نروح لصفحة الأدمن
        window.location.href = "admin.html"; // غير اسم الصفحة لو عندك صفحة الأدمن
    } else {
        // لو غلط نظهر رسالة الخطأ
        errorMsg.style.display = "block";
        passwordInput.value = "";
        passwordInput.focus();
    }
});
