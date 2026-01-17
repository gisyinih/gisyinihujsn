// المحرك المركزي الموحد لدردشات ابن هادي - نسخة الاستقرار العالمي للمزامنة
const firebaseConfig = {
    apiKey: "AIzaSyBpXttCdB3QXFY_EtJHvulTnHnQF87skJY",
    authDomain: "poor-ko.firebaseapp.com",
    databaseURL: "https://poor-ko-default-rtdb.firebaseio.com",
    projectId: "poor-ko",
    storageBucket: "poor-ko.firebasestorage.app",
    messagingSenderId: "308580632283",
    appId: "1:308580632283:web:ce43d2ec53af9cce372efe",
    measurementId: "G-NB3HK0V93P"
};

if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.database();

let deviceId = localStorage.getItem('chat_device_id');
if (!deviceId) {
    deviceId = 'dev_' + Math.random().toString(36).substr(2, 9) + Date.now();
    localStorage.setItem('chat_device_id', deviceId);
}
window.deviceId = deviceId;

window.toggleQuickTools = function() { const m = document.getElementById('quickTools'); if(m) m.classList.toggle('active'); };
window.toggleUsersList = function() { const s = document.getElementById('usersSidebar'); if(s) s.classList.toggle('active'); };
window.mentionUser = function(n) { const i = document.getElementById('messageInput'); if(i && !i.value.includes(`@${n}`)) { i.value = `@${n} ` + i.value; i.focus(); } };
window.showNotification = function(msg, type = 'info') { 
    const b = document.getElementById('notification'); 
    const t = document.getElementById('notificationMessage'); 
    if(b && t) { b.className = `notification ${type} show`; t.textContent = msg; setTimeout(() => b.classList.remove('show'), 3000); } 
};
window.fixAvatar = function(u) { return (!u || typeof u !== 'string' || u.includes('placeholder')) ? "https://ui-avatars.com/api/?background=random&color=fff&name=User" : u; };
