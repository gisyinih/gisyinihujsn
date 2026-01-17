// المحرك الشامل والنهائي لدردشات ابن هادي - نسخة البوتات والذكاء التفاعلي

window.roomId = new URLSearchParams(window.location.search).get('roomId') || 'general';
const STABLE_AVATAR = "https://ui-avatars.com/api/?background=random&color=fff&name=User";

window.fixAvatar = function(url) {
    if (!url || typeof url !== 'string' || url.length < 10) return STABLE_AVATAR;
    return url;
};

// 1. فحص الدخول والمزامنة
firebase.auth().onAuthStateChanged(async (user) => {
    if (user) {
        window.currentUser = user;
        console.log("✅ النظام متصل - جميع الوظائف نشطة");

        const snapshot = await db.ref('users/' + user.uid).once('value');
        if (snapshot.exists()) {
            window.userData = snapshot.val();
        } else {
            const defaultData = { username: user.email.split('@')[0], avatar: STABLE_AVATAR, points: 100, rank: 'عضو' };
            await db.ref('users/' + user.uid).set(defaultData);
            window.userData = defaultData;
        }

        startChatSystems();
        
        // تفعيل بوت الترحيب فور الدخول
        if (typeof window.initWelcomeBot === 'function') window.initWelcomeBot();

        // مراقبة رتبة المستخدم في الغرفة الحالية
        db.ref(`rooms/${window.roomId}/staff/${user.uid}`).on('value', snap => {
            window.currentRoomRank = snap.val() || 'عضو';
            updateRankUI(); 
        });

        // مزامنة البيانات العامة
        db.ref('users/' + user.uid).on('value', (snap) => {
            if (snap.exists()) {
                window.userData = snap.val();
                updateRankUI();
                const pointsBadge = document.getElementById('userPointsBadge');
                if (pointsBadge) pointsBadge.textContent = parseInt(window.userData.points) || 0;
            }
        });

    } else {
        const path = window.location.pathname;
        if (path.includes('koml.html') || path.includes('rooms.html') || path.includes('profile.html')) {
            window.location.replace('login.html');
        }
    }
});

function startChatSystems() {
    setupCoreButtonEvents();
    if (typeof window.listenForMessages === 'function') window.listenForMessages();
    if (typeof window.listenForOnlineUsers === 'function') window.listenForOnlineUsers();
    if (typeof window.listenForFriendRequests === 'function') window.listenForFriendRequests();
    if (typeof window.listenForMarriageRequests === 'function') window.listenForMarriageRequests();
    if (typeof window.listenForGifts === 'function') window.listenForGifts();
    if (typeof window.renderStore === 'function') window.renderStore();
    if (typeof window.listenForBackgroundChanges === 'function') window.listenForBackgroundChanges();
    if (typeof monitorUserStatus === 'function') monitorUserStatus(window.currentUser.uid);
}

function updateRankUI() {
    if (!window.userData) return;
    const isOwner = (window.userData.rank === 'مالك');
    const isManager = (window.currentRoomRank === 'مدير');
    const hasAccess = isOwner || isManager;

    const btnRoom = document.getElementById('btnRoomSettings');
    if (btnRoom) btnRoom.style.display = hasAccess ? 'flex' : 'none';

    const btnAdmin = document.getElementById('btnAdminPanel');
    if (btnAdmin) btnAdmin.style.display = isOwner ? 'flex' : 'none';
}

function setupCoreButtonEvents() {
    const bind = (id, func) => { 
        const el = document.getElementById(id); 
        if (el) {
            el.onclick = null;
            el.onclick = () => { if(typeof func === 'function') func(); }; 
        }
    };
    
    bind('btnSend', window.sendMessage);
    bind('btnToggleUsers', window.toggleUsersList);
    bind('btnLeaderboard', window.loadLeaderboard);
    
    const btnRoom = document.getElementById('btnRoomSettings');
    if (btnRoom) {
        btnRoom.onclick = () => { window.location.href = 'room-settings.html?roomId=' + window.roomId; };
    }

    const input = document.getElementById('messageInput');
    if (input) {
        input.onkeypress = (e) => { if (e.key === 'Enter') window.sendMessage(); };
    }
}

window.toggleUsersList = function() { 
    const s = document.getElementById('usersSidebar'); 
    if(s) s.classList.toggle('active'); 
};
