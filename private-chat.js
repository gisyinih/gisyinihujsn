// إدارة الرسائل الخاصة والسرية المتكاملة

// فتح الدردشة الخاصة من البروفايل (خيارات المستخدم)
window.openPrivateChatWithSelected = function() {
    if (!window.selectedUserId) {
        window.showNotification("يرجى اختيار مستخدم أولاً", "error");
        return;
    }
    
    // إغلاق نافذة البروفايل وفتح نافذة الخاص
    document.getElementById('userOptionsModal').style.display = 'none';
    const modal = document.getElementById('privateModal');
    modal.style.display = 'flex';
    
    // تعيين اسم الصديق في عنوان النافذة (اختياري للجمالية)
    window.showNotification(`محادثة سرية مع ${window.selectedUserData.username}`, "info");
    
    loadPrivateMessages(window.selectedUserId);
};

// تحميل وإرسال الرسائل الخاصة
function loadPrivateMessages(targetId) {
    const list = document.getElementById('privateChatList');
    if (!list) return;

    // إنشاء معرف فريد للمحادثة بين الشخصين (دائماً نفس المعرف لنفس الشخصين)
    const myId = window.currentUser.uid;
    const chatId = myId < targetId ? `${myId}_${targetId}` : `${targetId}_${myId}`;
    
    // الاستماع للرسائل في هذا المسار فقط
    db.ref(`privateMessages/${chatId}`).limitToLast(30).on('value', (snapshot) => {
        list.innerHTML = '';
        
        if (!snapshot.exists()) {
            list.innerHTML = '<p style="text-align:center; color:#666; font-size:11px; margin-top:20px;">ابدأ المحادثة السرية الآن.. لا أحد يراكم 🔒</p>';
            return;
        }

        snapshot.forEach(child => {
            const msg = child.val();
            const isMe = msg.senderId === myId;
            const div = document.createElement('div');
            
            // تصميم فقاعة الرسالة الخاصة
            div.style = `
                margin-bottom: 10px;
                padding: 10px 15px;
                border-radius: 15px;
                max-width: 80%;
                font-size: 13px;
                word-break: break-word;
                ${isMe ? 'background:rgba(255,215,0,0.1); border-right:3px solid var(--primary); margin-right:auto;' : 'background:rgba(255,255,255,0.05); border-left:3px solid #eee; margin-left:auto;'}
            `;
            
            div.innerHTML = `
                <div style="font-weight:bold; font-size:10px; color:var(--primary); margin-bottom:4px;">${isMe ? 'أنا' : msg.senderName}</div>
                <div style="color:#fff;">${msg.text}</div>
            `;
            list.appendChild(div);
        });
        list.scrollTop = list.scrollHeight;
    });

    // إعداد زر الإرسال الخاص بهذه المحادثة
    document.getElementById('btnSendPrivate').onclick = () => {
        const input = document.getElementById('privateMessageInput');
        const text = input.value.trim();
        
        if (!text) return;

        db.ref(`privateMessages/${chatId}`).push().set({
            senderId: myId,
            senderName: window.userData.username,
            text: text,
            timestamp: firebase.database.ServerValue.TIMESTAMP
        }).then(() => {
            input.value = '';
            input.focus();
        });
    };
}
