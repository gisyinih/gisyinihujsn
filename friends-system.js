// إدارة نظام طلبات الصداقة والارتباط الاجتماعي

window.sendFriendRequest = function() {
    if (!window.selectedUserId || window.selectedUserId === window.currentUser.uid) {
        window.showNotification("لا يمكنك إضافة نفسك!", "error");
        return;
    }
    
    db.ref(`friendRequests/${window.selectedUserId}/${window.currentUser.uid}`).set({
        senderName: window.userData.username,
        senderAvatar: window.fixAvatar(window.userData.avatar),
        status: 'pending',
        timestamp: firebase.database.ServerValue.TIMESTAMP
    }).then(() => {
        window.showNotification("تم إرسال طلب الصداقة بنجاح ✅", "success");
        if (document.getElementById('userOptionsModal')) document.getElementById('userOptionsModal').style.display = 'none';
    });
};

window.listenForFriendRequests = function() {
    if (!window.currentUser) return;
    
    db.ref(`friendRequests/${window.currentUser.uid}`).on('value', snap => {
        const requests = snap.val() || {};
        const pending = Object.entries(requests).filter(([id, r]) => r.status === 'pending');
        
        // تحديث الشارة الحمراء
        const badge = document.getElementById('friendBadge');
        if (badge) {
            badge.textContent = pending.length;
            badge.style.display = pending.length > 0 ? 'block' : 'none';
        }

        // عرض القائمة في النافذة
        const list = document.getElementById('friendsList');
        if (list) {
            list.innerHTML = pending.length === 0 ? '<p style="color:#aaa; font-size:12px; padding:20px;">لا توجد طلبات جديدة</p>' : '';
            pending.forEach(([senderId, data]) => {
                const div = document.createElement('div');
                div.style = "display:flex; align-items:center; justify-content:space-between; background:rgba(255,255,255,0.05); padding:10px; border-radius:15px; margin-bottom:10px; border:1px solid rgba(255,255,255,0.1);";
                div.innerHTML = `
                    <div style="display:flex; align-items:center; gap:10px">
                        <img src="${data.senderAvatar}" style="width:35px; height:35px; border-radius:50%">
                        <span style="font-size:13px; color:#fff; font-weight:bold;">${data.senderName}</span>
                    </div>
                    <div style="display:flex; gap:5px">
                        <button onclick="window.acceptFriend('${senderId}')" style="background:#2ed573; border:none; color:white; padding:6px 12px; border-radius:8px; cursor:pointer; font-size:11px; font-weight:bold;">قبول</button>
                        <button onclick="window.rejectFriend('${senderId}')" style="background:#ff4757; border:none; color:white; padding:6px 12px; border-radius:8px; cursor:pointer; font-size:11px; font-weight:bold;">رفض</button>
                    </div>
                `;
                list.appendChild(div);
            });
        }
    });
};

window.acceptFriend = function(id) {
    db.ref(`friendRequests/${window.currentUser.uid}/${id}`).update({ status: 'accepted' });
    db.ref(`users/${window.currentUser.uid}/friends/${id}`).set(true);
    db.ref(`users/${id}/friends/${window.currentUser.uid}`).set(true);
    window.showNotification("مبروك! أصبحتم أصدقاء الآن ✨", "success");
};

window.rejectFriend = function(id) {
    db.ref(`friendRequests/${window.currentUser.uid}/${id}`).remove();
    window.showNotification("تم رفض الطلب بنجاح", "info");
};
