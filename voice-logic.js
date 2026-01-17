// نظام المقاعد الصوتية والجلوس - دردشات ابن هادي

window.initVoiceSeats = function() {
    if (!window.roomId) return;

    // مراقبة حالة المقاعد في هذه الغرفة
    db.ref(`rooms/${window.roomId}/seats`).on('value', snap => {
        const seats = snap.val() || {};
        
        // تحديث الـ 5 مقاعد في الواجهة
        for (let i = 1; i <= 5; i++) {
            const seatEl = document.getElementById(`seat-${i}`);
            if (!seatEl) continue;

            const occupant = seats[i];
            if (occupant) {
                // المقعد محجوز
                seatEl.innerHTML = `<img src="${window.fixAvatar(occupant.avatar)}" title="${occupant.username}"><div class="seat-num">${i}</div>`;
                seatEl.style.borderColor = "#2ed573"; // أخضر يعني مشغول
            } else {
                // المقعد فارغ
                seatEl.innerHTML = `<i class="fas fa-microphone-slash"></i><div class="seat-num">${i}</div>`;
                seatEl.style.borderColor = "var(--primary)"; // ذهبي يعني متاح
            }
        }
    });
};

window.takeSeat = function(seatNum) {
    if (!window.currentUser || !window.userData) return;

    const seatRef = db.ref(`rooms/${window.roomId}/seats/${seatNum}`);
    
    seatRef.once('value').then(snap => {
        if (snap.exists()) {
            const occupant = snap.val();
            // إذا كان المستخدم هو نفسه الجالس، يقوم من المقعد
            if (occupant.uid === window.currentUser.uid) {
                seatRef.remove();
                window.showNotification("لقد قمت من المقعد", "info");
            } else {
                window.showNotification("هذا المقعد محجوز حالياً!", "warning");
            }
        } else {
            // التحقق هل المستخدم جالس على مقعد آخر؟ (اختياري)
            // حجز المقعد
            seatRef.set({
                uid: window.currentUser.uid,
                username: window.userData.username,
                avatar: window.fixAvatar(window.userData.avatar)
            }).then(() => {
                window.showNotification(`أنت الآن على المقعد رقم ${seatNum} 🎤`, "success");
            });
        }
    });
};
