// نظام إدارة الرسائل والمزامنة العالمية - نسخة الاستقرار الفوري للهواتف
window.listenForMessages = function() {
    const container = document.getElementById('messagesContainer');
    if (!container) return;
    db.ref(`messages/${window.roomId}`).off();
    db.ref(`messages/${window.roomId}`).limitToLast(50).on('child_added', (snapshot) => {
        const msg = snapshot.val();
        if (document.getElementById(`msg-${snapshot.key}`)) return;

        const msgDiv = document.createElement('div');
        msgDiv.id = `msg-${snapshot.key}`;
        
        if (msg.isSystem) {
            msgDiv.className = 'system-msg-style';
            msgDiv.innerHTML = `<i class="fas fa-bullhorn" style="margin-left:8px;"></i> ${msg.content}`;
        } else {
            const isMine = msg.senderId === (window.currentUser ? window.currentUser.uid : null);
            msgDiv.className = `message ${isMine ? 'my-message' : ''}`;
            const rankColors = { 'مالك': '#FFD700', 'مدير': '#ff4757', 'مشرف': '#00ffff', 'عضو': '#70a1ff' };
            const baseColor = msg.nameColor || rankColors[msg.rank] || '#70a1ff';
            
            let badgesHtml = "";
            if (msg.ownedBadges && Array.isArray(msg.ownedBadges)) {
                badgesHtml = '<div class="msg-badges">';
                msg.ownedBadges.forEach(url => {
                    badgesHtml += `<img src="${url}" class="msg-badge-img">`;
                });
                badgesHtml += '</div>';
            }

            msgDiv.innerHTML = `
                <div class="msg-wrapper">
                    <img src="${window.fixAvatar(msg.senderAvatar)}" class="sender-avatar" onclick="window.showUserOptions('${msg.senderId}', '${msg.senderName}')">
                    <div class="msg-body">
                        <div class="msg-header">
                            <span class="sender-name ${msg.nameBg || ''}" style="color:${baseColor};" onclick="window.mentionUser('${msg.senderName}')">${msg.senderName}</span>
                            <span class="sender-rank">(${msg.rank || 'عضو'})</span>
                        </div>
                        <div class="msg-content-wrapper">
                            <div class="msg-text">${msg.content}</div>
                            ${badgesHtml}
                        </div>
                    </div>
                </div>
            `;
        }
        container.appendChild(msgDiv);
        container.scrollTop = container.scrollHeight;
    });
};

window.sendMessage = function() {
    const input = document.getElementById('messageInput');
    if (!input || !input.value.trim() || !window.currentUser) return;
    const text = input.value.trim();
    input.value = '';
    db.ref('users/' + window.currentUser.uid).once('value').then(snap => {
        const u = snap.val() || {};
        db.ref(`messages/${window.roomId}`).push().set({
            senderId: window.currentUser.uid,
            senderName: u.username,
            senderAvatar: window.fixAvatar(u.avatar),
            rank: window.currentRoomRank || u.rank || 'عضو',
            nameColor: u.nameColor || '',
            nameBg: u.nameBg || '',
            ownedBadges: u.ownedBadges || [],
            content: text,
            timestamp: firebase.database.ServerValue.TIMESTAMP
        });
    });
};
