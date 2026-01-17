// نظام المتجر - روابط شارات مستقرة ومعالجة أمان
const STORE_ITEMS = [
    { id: 'trippy_slices', name: 'شارة الدوائر السحرية', icon: 'https://media.giphy.com/media/m5POqIBV5ahIhWxssN/giphy.gif', price: 5000, type: 'icon_badge' },
    { id: 'code_art', name: 'شارة الفن الكودي', icon: 'https://media.giphy.com/media/kujUVV9LrUB8Q84X2K/giphy.gif', price: 5000, type: 'icon_badge' },
    { id: 'donald_duck', name: 'شارة بطوط', icon: 'https://cdn-icons-png.flaticon.com/128/235/235359.png', price: 2000, type: 'icon_badge' },
    { id: 'winnie_pooh', name: 'شارة ويني', icon: 'https://cdn-icons-png.flaticon.com/128/235/235360.png', price: 2000, type: 'icon_badge' },
    { id: 'tweety_bird', name: 'شارة تويتي', icon: 'https://cdn-icons-png.flaticon.com/128/235/235361.png', price: 2000, type: 'icon_badge' },
    { id: 'color_gold', name: 'الاسم الذهبي', icon: 'fa-palette', price: 3000, type: 'color', value: '#FFD700' }
];

window.renderStore = function() {
    const list = document.getElementById('storeItemsList');
    if (!list) return;
    list.innerHTML = '';
    STORE_ITEMS.forEach(item => {
        const div = document.createElement('div');
        div.className = 'store-item';
        let iconHtml = (item.icon && item.icon.startsWith('http')) ? 
            `<img src="${item.icon}" style="width:45px;height:45px;object-fit:contain;">` : 
            `<i class="fas ${item.icon || 'fa-tag'}" style="color:var(--primary); font-size:24px;"></i>`;
        div.innerHTML = `${iconHtml}<div style="font-size:12px; font-weight:bold; margin:10px 0; color:#fff;">${item.name}</div><div style="color:#ffd700; font-weight:bold; margin-bottom:10px;">${item.price} نقطة</div><button class="buy-btn" onclick="window.buyItem('${item.id}')">شراء</button>`;
        list.appendChild(div);
    });
};

window.buyItem = function(itemId) {
    const item = STORE_ITEMS.find(i => i.id === itemId);
    if (!item || !window.userData) return;
    
    const userPts = parseInt(window.userData.points) || 0;
    if (userPts < item.price) return window.showNotification("نقاطك غير كافية!", "error");

    let currentBadges = window.userData.ownedBadges || [];
    if (item.type === 'icon_badge' && !currentBadges.includes(item.icon)) currentBadges.push(item.icon);

    const updates = { points: userPts - item.price, ownedBadges: currentBadges };
    if (item.type === 'color') updates.nameColor = item.value;

    db.ref('users/' + window.currentUser.uid).update(updates).then(() => {
        window.showNotification(`تمت إضافة ${item.name} لمجموعتك ✨`, "success");
    });
};
