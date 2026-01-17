// نظام الإشعارات
class NotificationSystem {
    constructor() {
        this.notifications = [];
        this.unreadCount = 0;
        this.currentUserId = null;
        this.db = null;
        this.init();
    }

    init() {
        // تهيئة النظام
        this.setupEventListeners();
        this.loadCurrentUser();
    }

    setupEventListeners() {
        // إغلاق نافذة الإشعارات عند النقر خارجها
        document.addEventListener('click', (event) => {
            const notificationsModal = document.getElementById('notificationsModal');
            const notificationsContent = document.querySelector('.notifications-content');
            
            if (notificationsModal.classList.contains('show') && 
                !notificationsContent.contains(event.target) && 
                !event.target.closest('.notifications')) {
                this.closeNotifications();
            }
        });
    }

    loadCurrentUser() {
        // جلب معلومات المستخدم الحالي
        if (typeof currentUser !== 'undefined' && currentUser) {
            this.currentUserId = currentUser.id;
            this.db = firebase.database();
            this.setupFirebaseListeners();
        } else {
            // محاولة أخرى بعد تأخير
            setTimeout(() => this.loadCurrentUser(), 1000);
        }
    }

    setupFirebaseListeners() {
        if (!this.currentUserId || !this.db) return;

        // الاستماع للإشعارات الجديدة
        this.db.ref('notifications/' + this.currentUserId)
            .orderByChild('timestamp')
            .on('value', (snapshot) => {
                this.processNotifications(snapshot.val());
            });
    }

    processNotifications(notificationsData) {
        this.notifications = [];
        this.unreadCount = 0;

        if (notificationsData) {
            Object.keys(notificationsData).forEach(key => {
                const notification = notificationsData[key];
                notification.id = key;
                
                if (!notification.read) {
                    this.unreadCount++;
                }
                
                this.notifications.unshift(notification);
            });
        }

        this.updateBadge();
        
        // تحديث القائمة إذا كانت النافذة مفتوحة
        if (document.getElementById('notificationsModal').classList.contains('show')) {
            this.loadNotifications();
        }
    }

    openNotifications() {
        const notificationsModal = document.getElementById('notificationsModal');
        notificationsModal.classList.add('show');
        this.loadNotifications();
    }

    closeNotifications() {
        const notificationsModal = document.getElementById('notificationsModal');
        notificationsModal.classList.remove('show');
    }

    loadNotifications() {
        const notificationsList = document.getElementById('notificationsList');
        
        if (this.notifications.length === 0) {
            notificationsList.innerHTML = `
                <div class="empty-notifications">
                    <i class="fas fa-bell-slash"></i>
                    <p>لا توجد إشعارات جديدة</p>
                </div>
            `;
            return;
        }

        notificationsList.innerHTML = '';

        this.notifications.forEach(notification => {
            const notificationItem = this.createNotificationItem(notification);
            notificationsList.appendChild(notificationItem);
        });
    }

    createNotificationItem(notification) {
        const notificationItem = document.createElement('div');
        notificationItem.className = `notification-item ${notification.read ? '' : 'unread'}`;
        notificationItem.dataset.id = notification.id;
        
        let icon = 'fas fa-bell';
        let actionsHTML = '';
        
        switch(notification.type) {
            case 'friend_request':
                icon = 'fas fa-user-plus';
                actionsHTML = this.createFriendRequestActions(notification);
                break;
            case 'gift':
                icon = 'fas fa-gift';
                actionsHTML = this.createGiftActions(notification);
                break;
            case 'message':
                icon = 'fas fa-envelope';
                actionsHTML = this.createMessageActions(notification);
                break;
            case 'system':
                icon = 'fas fa-info-circle';
                actionsHTML = this.createSystemActions(notification);
                break;
        }
        
        notificationItem.innerHTML = `
            <i class="${icon} notification-icon"></i>
            <div class="notification-text">
                <div class="notification-title">${notification.title}</div>
                <div class="notification-message">${notification.message}</div>
                <div class="notification-time">${this.formatTime(notification.timestamp)}</div>
                ${actionsHTML}
            </div>
        `;

        notificationItem.addEventListener('click', (e) => {
            if (!e.target.closest('button')) {
                this.markAsRead(notification.id);
            }
        });

        return notificationItem;
    }

    createFriendRequestActions(notification) {
        return `
            <div class="notification-actions">
                <button class="notification-accept" onclick="notificationSystem.acceptFriendRequest('${notification.id}', '${notification.senderId}')">
                    <i class="fas fa-check"></i> قبول
                </button>
                <button class="notification-decline" onclick="notificationSystem.declineFriendRequest('${notification.id}')">
                    <i class="fas fa-times"></i> رفض
                </button>
            </div>
        `;
    }

    createGiftActions(notification) {
        return `
            <button class="notification-view" onclick="notificationSystem.viewGift('${notification.id}')">
                عرض الهدية
            </button>
        `;
    }

    createMessageActions(notification) {
        return `
            <button class="notification-view" onclick="notificationSystem.viewMessage('${notification.id}')">
                فتح الرسالة
            </button>
        `;
    }

    createSystemActions(notification) {
        return '';
    }

    addNotification(notificationData) {
        if (!this.currentUserId || !this.db) return;

        const notification = {
            ...notificationData,
            timestamp: firebase.database.ServerValue.TIMESTAMP,
            read: false
        };

        this.db.ref('notifications/' + this.currentUserId).push(notification);
    }

    markAsRead(notificationId) {
        if (!this.currentUserId || !this.db || !notificationId) return;

        this.db.ref('notifications/' + this.currentUserId + '/' + notificationId)
            .update({ read: true })
            .then(() => {
                // تحديث العداد المحلي
                const notification = this.notifications.find(n => n.id === notificationId);
                if (notification && !notification.read) {
                    notification.read = true;
                    this.unreadCount--;
                    this.updateBadge();
                }
            });
    }

    markAllAsRead() {
        if (!this.currentUserId || !this.db) return;

        const updates = {};
        this.notifications.forEach(notification => {
            if (!notification.read) {
                updates[notification.id + '/read'] = true;
            }
        });

        if (Object.keys(updates).length > 0) {
            this.db.ref('notifications/' + this.currentUserId).update(updates)
                .then(() => {
                    this.unreadCount = 0;
                    this.updateBadge();
                    this.loadNotifications();
                    showNotification('تم تحديد جميع الإشعارات كمقروءة', 'success');
                });
        }
    }

    clearAll() {
        if (!this.currentUserId || !this.db) return;

        if (confirm('هل أنت متأكد من مسح جميع الإشعارات؟')) {
            this.db.ref('notifications/' + this.currentUserId).remove()
                .then(() => {
                    this.notifications = [];
                    this.unreadCount = 0;
                    this.updateBadge();
                    this.loadNotifications();
                    showNotification('تم مسح جميع الإشعارات', 'success');
                });
        }
    }

    acceptFriendRequest(notificationId, senderId) {
        if (!this.currentUserId || !this.db) return;

        // قبول طلب الصداقة
        this.db.ref('friend_requests/' + this.currentUserId + '/' + senderId)
            .update({ status: 'accepted', timestamp: firebase.database.ServerValue.TIMESTAMP })
            .then(() => {
                // إضافة كأصدقاء
                this.db.ref('friends/' + this.currentUserId + '/' + senderId).set(true);
                this.db.ref('friends/' + senderId + '/' + this.currentUserId).set(true);
                
                // تعيين الإشعار كمقروء
                this.markAsRead(notificationId);
                
                // إرسال إشعار للمرسل
                this.sendNotification(senderId, {
                    type: 'system',
                    title: 'طلب صداقة مقبول',
                    message: `${currentUser.name} قام بقبول طلب الصداقة الخاص بك`
                });
                
                showNotification('تم قبول طلب الصداقة', 'success');
            });
    }

    declineFriendRequest(notificationId) {
        if (!this.currentUserId || !this.db) return;

        // رفض طلب الصداقة
        this.db.ref('friend_requests/' + this.currentUserId + '/' + notificationId)
            .update({ status: 'declined' })
            .then(() => {
                this.markAsRead(notificationId);
                showNotification('تم رفض طلب الصداقة', 'info');
            });
    }

    viewGift(notificationId) {
        this.markAsRead(notificationId);
        this.closeNotifications();
        openGiftModal();
    }

    viewMessage(notificationId) {
        this.markAsRead(notificationId);
        this.closeNotifications();
        openMessagesModal();
    }

    sendNotification(userId, notificationData) {
        if (!this.db || !userId) return;

        const notification = {
            ...notificationData,
            timestamp: firebase.database.ServerValue.TIMESTAMP,
            read: false
        };

        this.db.ref('notifications/' + userId).push(notification);
    }

    updateBadge() {
        const badge = document.getElementById('notificationsBadge');
        if (this.unreadCount > 0) {
            badge.textContent = this.unreadCount > 99 ? '99+' : this.unreadCount;
            badge.style.display = 'flex';
        } else {
            badge.style.display = 'none';
        }
    }

    formatTime(timestamp) {
        if (!timestamp) return '';

        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;

        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (minutes < 1) return 'الآن';
        if (minutes < 60) return `منذ ${minutes} دقيقة`;
        if (hours < 24) return `منذ ${hours} ساعة`;
        if (days < 7) return `منذ ${days} يوم`;

        return date.toLocaleDateString('ar-SA');
    }
}

// تهيئة نظام الإشعارات
const notificationSystem = new NotificationSystem();

// دالة لفتح نافذة الإشعارات
function openNotifications() {
    notificationSystem.openNotifications();
}

// دالة لإغلاق نافذة الإشعارات
function closeNotifications() {
    notificationSystem.closeNotifications();
}

// دالة لتعيين جميع الإشعارات كمقروءة
function markAllNotificationsAsRead() {
    notificationSystem.markAllAsRead();
}

// دالة لمسح جميع الإشعارات
function clearAllNotifications() {
    notificationSystem.clearAll();
}

// دالة لإرسال إشعار إلى مستخدم
function sendUserNotification(userId, type, title, message) {
    notificationSystem.sendNotification(userId, {
        type: type,
        title: title,
        message: message
    });
}

// دالة لإرسال إشعار نظام
function sendSystemNotification(title, message) {
    if (notificationSystem.currentUserId) {
        notificationSystem.sendNotification(notificationSystem.currentUserId, {
            type: 'system',
            title: title,
            message: message
        });
    }
}