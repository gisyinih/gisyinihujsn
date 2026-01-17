// نظام الزواج الافتراضي ومركز الإشعارات - نسخة الاستقرار القصوى

// 1. إرسال طلب زواج
window.sendMarriageProposal = function() {
    if (!window.selectedUserId || window.selectedUserId === window.currentUser.uid) {
        window.showNotification("لا يمكنك الزواج من نفسك!", "error");
        return;
    }

    if (window.userData.partnerId) {
        window.showNotification("أنت متزوج بالفعل!", "warning");
        return;
    }

    db.ref(`marriageRequests/${window.selectedUserId}/${window.currentUser.uid}`).set({
        senderName: window.userData.username,
        senderAvatar: window.fixAvatar(window.userData.avatar),
        status: 'pending',
        timestamp: firebase.database.ServerValue.TIMESTAMP
    }).then(() => {
        window.showNotification("تم إرسال طلب الزواج بنجاح ❤️", "success");
        if (document.getElementById('userOptionsModal')) document.getElementById('userOptionsModal').style.display = 'none';
    });
};

// 2. مراقبة الطلبات وتحديث شارة الإشعارات
window.listenForMarriageRequests = function() {
    if (!window.currentUser) return;

    db.ref(`marriageRequests/${window.currentUser.uid}`).on('value', snap => {
        const requests = snap.val() || {};
        const pending = Object.entries(requests).filter(([id, r]) => r.status === 'pending');
        
        // تحديث شارة الجرس
        const badge = document.getElementById('marriageBadge');
        if (badge) {
            badge.textContent = pending.length;
            badge.style.display = pending.length > 0 ? 'block' : 'none';
        }

        // عرض القائمة في النافذة
        const list = document.getElementById('marriageRequestList');
        if (list) {
            list.innerHTML = pending.length === 0 ? '<p style="color:#aaa; font-size:12px; padding:20px;">لا توجد طلبات جديدة</p>' : '';
            pending.forEach(([senderId, data]) => {
                const div = document.createElement('div');
                div.className = 'proposal-card';
                div.innerHTML = `
                    <div style="display:flex; align-items:center; justify-content:space-between; background:rgba(255,255,255,0.05); padding:10px; border-radius:15px; border:1px solid #ff4757;">
                        <div style="display:flex; align-items:center; gap:10px;">
                            <img src="${data.senderAvatar}" style="width:35px; height:35px; border-radius:50%; border:1px solid #ff4757;">
                            <span style="color:#fff; font-size:13px; font-weight:bold;">${data.senderName}</span>
                        </div>
                        <div style="display:flex; gap:5px;">
                            <button onclick="window.acceptMarriage('${senderId}', '${data.senderName}')" style="background:#2ed573; border:none; padding:5px 10px; border-radius:8px; font-size:10px; font-weight:bold; cursor:pointer;">موافقة ❤️</button>
                            <button onclick="window.rejectMarriage('${senderId}')" style="background:#ff4757; border:none; padding:5px 10px; border-radius:8px; font-size:10px; font-weight:bold; color:#fff; cursor:pointer;">رفض</button>
                        </div>
                    </div>
                `;
                list.appendChild(div);
            });
        }
    });
};

// 3. إتمام الزواج وإعلان الفرح
window.acceptMarriage = function(partnerId, partnerName) {
    const myId = window.currentUser.uid;
    const myName = window.userData.username;

    const updates = {};
    updates[`users/${myId}/partnerId`] = partnerId;
    updates[`users/${myId}/partnerName`] = partnerName;
    updates[`users/${partnerId}/partnerId`] = myId;
    updates[`users/${partnerId}/partnerName`] = myName;
    updates[`marriageRequests/${myId}/${partnerId}`] = null; // مسح الطلب

    db.ref().update(updates).then(() => {
        window.showNotification("مبروك! تم إتمام الزواج بنجاح 💍❤️", "success");
        if (document.getElementById('marriageModal')) document.getElementById('marriageModal').style.display = 'none';
        
        // إعلان ذهبي للجميع
        db.ref(`messages/${window.roomId}`).push().set({
            senderName: "🎊 مباركة ملكية",
            content: `<div style="text-align:center; padding:15px; background:rgba(255,215,0,0.1); border:2px solid #FFD700; border-radius:20px; color:#FFD700; font-weight:bold;">💍❤️ نبارك لـ <b>${myName}</b> و <b>${partnerName}</b> بمناسبة زواجهما!</div>`,
            isSystem: true,
            timestamp: firebase.database.ServerValue.TIMESTAMP
        });
    });
};

window.rejectMarriage = function(partnerId) {
    db.ref(`marriageRequests/${window.currentUser.uid}/${partnerId}`).remove();
    window.showNotification("تم رفض طلب الزواج", "info");
};
