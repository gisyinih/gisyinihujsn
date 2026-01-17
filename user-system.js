// نظام إدارة المستخدمين والرتب - نسخة القائمة المطورة والبحث
window.toggleUsersList = function() {
    const sidebar = document.getElementById('usersSidebar');
    if (sidebar) sidebar.classList.toggle('active');
};

window.listenForOnlineUsers = function() {
    const adminList = document.getElementById('adminList');
    const userList = document.getElementById('userList');
    if (!adminList || !userList || !window.currentUser) return;

    db.ref(`rooms/${window.roomId}/staff/${window.currentUser.uid}`).on('value', (snap) => {
        let myRoomRank = snap.val() || 'عضو';
        if (window.userData && window.userData.rank === 'مالك') myRoomRank = 'مالك';
        window.currentRoomRank = myRoomRank;

        const name = (window.userData && window.userData.username) ? window.userData.username : "جاري التحميل...";
        const avatar = (window.userData && window.userData.avatar) ? window.fixAvatar(window.userData.avatar) : "";
        const badges = (window.userData && window.userData.ownedBadges) ? window.userData.ownedBadges : [];

        const myPresenceRef = db.ref(`rooms/${window.roomId}/online/${window.currentUser.uid}`);
        myPresenceRef.set({
            uid: window.currentUser.uid,
            username: name,
            avatar: avatar,
            rank: myRoomRank,
            ownedBadges: badges,
            joinTime: firebase.database.ServerValue.TIMESTAMP
        });
        myPresenceRef.onDisconnect().remove();
    });

    db.ref(`rooms/${window.roomId}/online`).on('value', (snap) => {
        window.currentOnlineUsers = snap.val() || {};
        window.renderUserList();
    });
};

window.renderUserList = function(filterText = "") {
    const adminList = document.getElementById('adminList');
    const userList = document.getElementById('userList');
    if (!adminList || !userList) return;

    adminList.innerHTML = '';
    userList.innerHTML = '';

    const users = Object.values(window.currentOnlineUsers || {});
    const count = users.length;
    const oBadge = document.getElementById('onlineBadge');
    if (oBadge) oBadge.textContent = count;

    users.forEach(u => {
        if (!u.username || u.username === "جاري التحميل...") return;
        if (filterText && !u.username.toLowerCase().includes(filterText.toLowerCase())) return;

        const div = document.createElement('div');
        div.className = 'user-item';
        div.onclick = () => window.showUserOptions(u.uid, u.username);
        
        const colors = { 'مالك': '#FFD700', 'مدير': '#ff4757', 'مشرف': '#00ffff', 'مساعد': '#2ed573', 'VIP': '#ffa502', 'عضو': '#70a1ff' };
        const color = colors[u.rank] || '#70a1ff';

        let badgesHtml = "";
        if (u.ownedBadges && Array.isArray(u.ownedBadges)) {
            badgesHtml = '<div class="user-badges">';
            u.ownedBadges.forEach(url => {
                badgesHtml += `<img src="${url}" class="sidebar-badge-img">`;
            });
            badgesHtml += '</div>';
        }

        div.innerHTML = `
            <img src="${window.fixAvatar(u.avatar)}" style="width:35px; height:35px; border-radius:10px; border: 2px solid ${color}; object-fit:cover;">
            <div class="status-dot"></div>
            <div style="display:flex; flex-direction:column; gap:2px; flex:1;">
                <span style="font-size:12px; color:${color}; font-weight:900;">${u.username}</span>
                ${badgesHtml}
            </div>
            <span style="font-size:9px; color:#555; font-weight:bold;">${u.rank}</span>
        `;

        if (['مالك', 'مدير', 'مشرف', 'مساعد'].includes(u.rank)) adminList.appendChild(div);
        else userList.appendChild(div);
    });
};

window.filterUsers = function() {
    const text = document.getElementById('userSearchInput').value;
    window.renderUserList(text);
};

window.showUserOptions = function(userId, username) {
    const modal = document.getElementById('userOptionsModal');
    if (!modal) return;
    db.ref(`users/${userId}`).once('value').then(uSnap => {
        const data = uSnap.val() || {};
        db.ref(`rooms/${window.roomId}/staff/${userId}`).once('value').then(rSnap => {
            let roomRank = rSnap.val() || 'عضو';
            if (data.rank === 'مالك') roomRank = 'مالك';
            window.selectedUserId = userId;
            window.selectedUserData = data;
            document.getElementById('selectedUserName').textContent = data.username || username;
            document.getElementById('selectedUserAvatar').src = window.fixAvatar(data.avatar);
            const badgeEl = document.getElementById('selectedUserRankBadge');
            badgeEl.textContent = roomRank;
            const colors = { 'مالك': '#FFD700', 'مدير': '#ff4757', 'مشرف': '#00ffff', 'مساعد': '#2ed573', 'عضو': '#70a1ff' };
            badgeEl.style.background = colors[roomRank] || '#70a1ff';
            const container = document.getElementById('selectedUserBadges');
            container.innerHTML = "";
            if (data.ownedBadges && Array.isArray(data.ownedBadges)) {
                data.ownedBadges.forEach(url => { container.innerHTML += `<img src="${url}" style="width:30px; height:30px; object-fit:contain; margin:2px;">`; });
            }
            const adminPanel = document.getElementById('adminOptions');
            const isAdmin = (window.currentRoomRank === 'مالك' || window.currentRoomRank === 'مدير');
            adminPanel.style.display = (isAdmin && userId !== window.currentUser.uid) ? 'block' : 'none';
            modal.style.display = 'flex';
        });
    });
};
