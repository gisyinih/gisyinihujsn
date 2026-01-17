// نظام الهدايا الملكي المطور - نسخة ملصقات Stickers الشفافة والمزامنة العالمية

const GIFTS_DATA = [
    { id: 'stk_nursing', name: 'ملصق تمريض', icon: 'https://media.giphy.com/media/4nnfs3W3oudLW/giphy.gif', price: 1000 },
    { id: 'stk_team17', name: 'ملصق شفاف', icon: 'https://media.giphy.com/media/bbKXN2ao6CaFLjrrdZ/giphy.gif', price: 1200 },
    { id: 'stk_balloons_blue', name: 'بالونات زرقاء', icon: 'https://media.giphy.com/media/yZaIiaicWYuw8/giphy.gif', price: 800 },
    { id: 'stk_balloons_colorful', name: 'بالونات ملونة', icon: 'https://media.giphy.com/media/qC6LAkGfECrMF0Hdzo/giphy.gif', price: 1500 },
    { id: 'stk_bday_gift', name: 'هدية ميلاد', icon: 'https://media.giphy.com/media/Jw1zgbtCp4zakZcz9e/giphy.gif', price: 2000 },
    { id: 'stk_gift_cute', name: 'هدية كيوت', icon: 'https://media.giphy.com/media/VkDZ0AlqQ56mxBUiLP/giphy.gif', price: 1800 },
    { id: 'stk_cake', name: 'كيكة ميلاد', icon: 'https://media.giphy.com/media/ZF2zqYA54tln9OhMuE/giphy.gif', price: 2500 },
    { id: 'stk_gift_happy', name: 'هدية سعيدة', icon: 'https://media.giphy.com/media/dEAq6ccdEXB9b0XvfI/giphy.gif', price: 3000 },
    { id: 'stk_animal_crossing', name: 'هدية الغابة', icon: 'https://media.giphy.com/media/XE7hLtlphwAK70mP3i/giphy.gif', price: 3500 },
    { id: 'stk_lets_visible', name: 'هدية مرئية', icon: 'https://media.giphy.com/media/wc45fSI9HBwliNFsB2/giphy.gif', price: 1200 },
    { id: 'stk_gift_pink', name: 'هدية وردية', icon: 'https://media.giphy.com/media/cYI0tSHCt2ewgTVd7m/giphy.gif', price: 2200 },
    { id: 'stk_green_top', name: 'هدية خضراء', icon: 'https://media.giphy.com/media/8ZslH3LYx4sqgogjAP/giphy.gif', price: 1500 },
    { id: 'stk_gift_blue_ribbon', name: 'هدية فيونكة', icon: 'https://media.giphy.com/media/finhkcVn0VH9fMiTuG/giphy.gif', price: 2800 },
    { id: 'stk_play_polska', name: 'ملصق اللعب', icon: 'https://media.giphy.com/media/0Zib8eo8L3hNMAONMl/giphy.gif', price: 4000 },
    { id: 'stk_balloon_party', name: 'بالون حفلة', icon: 'https://media.giphy.com/media/3o6gDTXXtZWZK1pPyM/giphy.gif', price: 900 },
    { id: 'stk_visme', name: 'احتفال ملون', icon: 'https://media.giphy.com/media/BxjxCICUcCm63U5weE/giphy.gif', price: 5000 },
    { id: 'stk_happy_birthday', name: 'ميلاد سعيد', icon: 'https://media.giphy.com/media/l1J9C7tZSbwmuuN6o/giphy.gif', price: 3000 },
    { id: 'stk_birthday_par', name: 'بارتي ميلاد', icon: 'https://media.giphy.com/media/oQzGGTeqFOjZEsgpar/giphy.gif', price: 4500 }
];

window.renderGifts = function() {
    const grid = document.getElementById('giftsGrid');
    if (!grid) return;
    grid.innerHTML = '';
    GIFTS_DATA.forEach(gift => {
        const div = document.createElement('div');
        div.className = 'gift-item';
        div.onclick = () => window.sendGiftToUser(gift);
        div.innerHTML = `
            <img src="${gift.icon}" style="width:65px; height:65px; object-fit:contain; border-radius:10px;">
            <div class="gift-name" style="font-size:11px; margin-top:5px; font-weight:900;">${gift.name}</div>
            <div class="gift-price" style="color:var(--primary); font-weight:bold; font-size:10px;">${gift.price} 💰</div>
        `;
        grid.appendChild(div);
    });
};

window.sendGiftToUser = function(gift) {
    if (!window.selectedUserId) {
        window.showNotification("يرجى اختيار مستخدم أولاً!", "warning");
        return;
    }

    if (window.userData.points < gift.price) {
        window.showNotification("نقاطك لا تكفي لإتمام الإهداء!", "error");
        return;
    }

    // خصم النقاط من المرسل
    db.ref('users/' + window.currentUser.uid + '/points').transaction(c => (c || 0) - gift.price);
    
    // إضافة 50% من القيمة للمستلم
    const bonus = Math.floor(gift.price * 0.5);
    db.ref('users/' + window.selectedUserId + '/points').transaction(c => (c || 0) + bonus);

    // تسجيل حدث الهدية في الغرفة ليراه الجميع
    db.ref(`rooms/${window.roomId}/giftEvents`).push().set({
        giftIcon: gift.icon,
        giftName: gift.name,
        senderName: window.userData.username,
        receiverName: window.selectedUserData.username,
        timestamp: firebase.database.ServerValue.TIMESTAMP
    });

    window.showNotification(`تم إرسال ${gift.name} بنجاح ✨`, "success");
    document.getElementById('giftModal').style.display = 'none';
    if (document.getElementById('userOptionsModal')) document.getElementById('userOptionsModal').style.display = 'none';
};

window.listenForGifts = function() {
    db.ref(`rooms/${window.roomId}/giftEvents`).on('child_added', snap => {
        const event = snap.val();
        if (!event || (Date.now() - event.timestamp) > 10000) return;

        const container = document.getElementById('giftAnimationContainer');
        if (container) {
            const giftDiv = document.createElement('div');
            giftDiv.className = 'flying-gift-container';
            giftDiv.innerHTML = `
                <div class="gift-announcement">
                    <b>${event.senderName}</b> أهدى <b>${event.receiverName}</b>
                    <div style="color:var(--primary); font-weight:900;">${event.giftName}</div>
                </div>
                <img src="${event.giftIcon}" class="flying-gift-img">
            `;
            container.appendChild(giftDiv);
            
            const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2013/2013-preview.mp3');
            audio.volume = 0.3;
            audio.play().catch(() => {});

            setTimeout(() => giftDiv.remove(), 5000);
        }
    });
};
