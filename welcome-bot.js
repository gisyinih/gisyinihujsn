// بوت الترحيب الذكي - دردشات ابن هادي

window.initWelcomeBot = function() {
    if (!window.roomId || !window.userData) return;

    // التحقق هل تم الترحيب بهذا المستخدم في هذه الجلسة؟
    const sessionKey = `bot_greeted_${window.roomId}_${window.currentUser.uid}`;
    const alreadyGreeted = sessionStorage.getItem(sessionKey);

    if (!alreadyGreeted) {
        // تأخير بسيط لضمان ظهور الرسالة بعد تحميل الشات
        setTimeout(() => {
            const roomName = document.getElementById('roomTitle') ? document.getElementById('roomTitle').textContent : "الغرفة";
            
            // إرسال رسالة الترحيب كرسالة نظام (System Message)
            db.ref(`messages/${window.roomId}`).push().set({
                senderName: "🤖 بوت الترحيب",
                content: `<div style="background:rgba(46, 213, 115, 0.1); border:1px solid #2ed573; padding:10px; border-radius:12px; text-align:center;">
                            أهلاً بك يا <b style="color:var(--primary)">${window.userData.username}</b> ✨<br>
                            في <b style="color:#2ed573">${roomName}</b>.. نتمنى لك وقتاً سعيداً!<br>
                            <small style="color:#aaa;">يرجى الالتزام بالقوانين واحترام الجميع 🛡️</small>
                          </div>`,
                isSystem: true,
                rank: "النظام",
                timestamp: firebase.database.ServerValue.TIMESTAMP
            }).then(() => {
                sessionStorage.setItem(sessionKey, 'true');
            });
        }, 2000);
    }
};

// وظيفة اختيارية: الرد على الكلمات المفتاحية
window.botResponseCheck = function(messageText) {
    const text = messageText.toLowerCase();
    if (text === 'قوانين' || text === '!rules') {
        window.showNotification("🤖 البوت: يمنع السب والقذف أو نشر الروابط الخارجية.", "info");
    }
};
