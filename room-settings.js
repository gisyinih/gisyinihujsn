// إدارة إعدادات الغرفة - نسخة الاستقرار ومنع التكرار

const urlParams = new URLSearchParams(window.location.search);
const roomId = urlParams.get('roomId') || 'general';

// التحقق من الصلاحيات فقط إذا كنا في صفحة الإعدادات المنفصلة
if (window.location.pathname.includes('room-settings.html')) {
    firebase.auth().onAuthStateChanged(user => {
        if (user) {
            db.ref(`users/${user.uid}`).once('value').then(uSnap => {
                const userData = uSnap.val();
                db.ref(`rooms/${roomId}/staff/${user.uid}`).once('value').then(sSnap => {
                    const roomRank = sSnap.val();
                    const isOwner = userData && userData.rank === 'مالك';
                    const isManager = roomRank === 'مدير';

                    if (!isOwner && !isManager) {
                        alert("عذراً، هذه الصفحة للمسؤولين فقط!");
                        window.location.href = `koml.html?roomId=${roomId}`;
                    } else {
                        if (typeof loadInitialData === 'function') loadInitialData();
                    }
                });
            });
        } else {
            window.location.href = 'login.html';
        }
    });
}

function loadInitialData() {
    db.ref(`rooms/${roomId}`).once('value', snap => {
        const d = snap.val();
        if (d) {
            if(document.getElementById('roomName')) document.getElementById('roomName').value = d.name || "";
            if(document.getElementById('roomWelcome')) document.getElementById('roomWelcome').value = d.welcomeTitle || "";
            if(document.getElementById('roomPass')) document.getElementById('roomPass').value = d.password || "";
        }
    });
}

window.saveAllRoomSettings = function() {
    const name = document.getElementById('roomName').value.trim();
    const welcome = document.getElementById('roomWelcome').value.trim();
    if(!name) return;
    db.ref(`rooms/${roomId}`).update({ name, welcomeTitle: welcome }).then(() => {
        alert("تم الحفظ بنجاح ✨");
    });
};

window.unbanUser = function(uid) {
    db.ref(`rooms/${roomId}/banned/${uid}`).remove();
};

window.clearChat = function() {
    if (confirm("مسح كافة الرسائل؟")) db.ref(`messages/${roomId}`).remove();
};
