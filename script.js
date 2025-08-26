
const translations = {
    ru: {
        categories: 'Категории',
        'add-ad': 'Добавить объявление',
        'admin-panel': 'Админ панель',
        search: 'Поиск...',
        'min-price': 'Мин цена (грн)',
        'max-price': 'Макс цена (грн)',
        city: 'Город',
        apply: 'Применить',
        'main-page': 'Главная',
        name: 'Название',
        price: 'Цена (грн)',
        description: 'Описание',
        username: 'Ваш Telegram username (без @)',
        submit: 'Отправить',
        password: 'Пароль',
        'approve': 'Одобрить',
        'reject': 'Отклонить',
        'message-seller': 'Написать продавцу'
    },
    uk: {
        categories: 'Категорії',
        'add-ad': 'Додати оголошення',
        'admin-panel': 'Адмін панель',
        search: 'Пошук...',
        'min-price': 'Мін ціна (грн)',
        'max-price': 'Макс ціна (грн)',
        city: 'Місто',
        apply: 'Застосувати',
        'main-page': 'Головна',
        name: 'Назва',
        price: 'Ціна (грн)',
        description: 'Опис',
        username: 'Ваш Telegram username (без @)',
        submit: 'Відправити',
        password: 'Пароль',
        'approve': 'Схвалити',
        'reject': 'Відхилити',
        'message-seller': 'Написати продавцю'
    }
};

let currentLang = 'ru';

function updateLanguage() {
    document.querySelectorAll('[data-lang]').forEach(el => {
        el.textContent = translations[currentLang][el.dataset.lang];
    });
    document.querySelectorAll('[data-lang-placeholder]').forEach(el => {
        el.placeholder = translations[currentLang][el.dataset.langPlaceholder];
    });
}

async function loadCategories() {
    const res = await fetch('/api/categories');
    const cats = await res.json();
    const list = document.getElementById('categories-list');
    list.innerHTML = '';
    cats.forEach(cat => {
        const li = document.createElement('li');
        li.textContent = cat.charAt(0).toUpperCase() + cat.slice(1); // Capitalize
        li.onclick = () => loadAds({category: cat});
        list.appendChild(li);
    });

    // Also populate add form select
    const select = document.getElementById('ad-category');
    select.innerHTML = '';
    cats.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat;
        option.textContent = cat.charAt(0).toUpperCase() + cat.slice(1);
        select.appendChild(option);
    });
}

async function loadAds(filters = {}) {
    let url = '/api/ads?';
    Object.keys(filters).forEach(key => {
        url += `${key}=${encodeURIComponent(filters[key])}&`;
    });
    const res = await fetch(url);
    const ads = await res.json();
    const list = document.getElementById('ads-list');
    list.innerHTML = '';
    ads.forEach(ad => {
        const div = document.createElement('div');
        div.className = 'ad';
        div.innerHTML = `
            <h3>${ad.name}</h3>
            <p>Категория: ${ad.category}</p>
            <p>Цена: ${ad.price} грн</p>
            <p>${ad.description}</p>
            <p>Город: ${ad.city || 'Не указан'}</p>
            <button onclick="messageSeller('${ad.seller_username}')">${translations[currentLang]['message-seller']}</button>
        `;
        list.appendChild(div);
    });
}

function messageSeller(username) {
    // Open Telegram chat
    window.open(`https://t.me/${username}`, '_blank');
    // Or for Mini App: Telegram.WebApp.openTelegramLink(`https://t.me/${username}`);
}

document.addEventListener('DOMContentLoaded', () => {
    updateLanguage();
    loadCategories();
    loadAds();

    // Theme toggle
    const themeBtn = document.getElementById('theme-toggle');
    themeBtn.onclick = () => {
        document.body.classList.toggle('light');
        document.body.classList.toggle('dark');
        themeBtn.textContent = document.body.classList.contains('dark') ? '🌙' : '☀️';
    };

    // Lang toggle
    const langBtn = document.getElementById('lang-toggle');
    langBtn.onclick = () => {
        currentLang = currentLang === 'ru' ? 'uk' : 'ru';
        langBtn.textContent = currentLang.toUpperCase();
        updateLanguage();
    };

    // Add ad modal
    const addBtn = document.getElementById('add-ad-btn');
    const addModal = document.getElementById('add-ad-modal');
    const addClose = addModal.querySelector('.close');
    addBtn.onclick = () => addModal.style.display = 'block';
    addClose.onclick = () => addModal.style.display = 'none';

    const addForm = document.getElementById('add-ad-form');
    addForm.onsubmit = async (e) => {
        e.preventDefault();
        const data = {
            name: document.getElementById('ad-name').value,
            category: document.getElementById('ad-category').value,
            price: parseFloat(document.getElementById('ad-price').value),
            description: document.getElementById('ad-description').value,
            seller_username: document.getElementById('ad-username').value,
            city: document.getElementById('ad-city').value
        };
        await fetch('/api/ads', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(data)
        });
        addModal.style.display = 'none';
        alert('Объявление отправлено на рассмотрение!');
    };

    // Filters
    const applyBtn = document.getElementById('apply-filters');
    applyBtn.onclick = () => {
        const filters = {
            search: document.getElementById('search-input').value,
            min_price: document.getElementById('min-price').value,
            max_price: document.getElementById('max-price').value,
            city: document.getElementById('city-filter').value
        };
        loadAds(filters);
    };

    // Admin modal
    const adminBtn = document.getElementById('admin-btn');
    const adminModal = document.getElementById('admin-modal');
    const adminClose = adminModal.querySelector('.close');
    adminBtn.onclick = () => adminModal.style.display = 'block';
    adminClose.onclick = () => adminModal.style.display = 'none';

    const adminLogin = document.getElementById('admin-login');
    adminLogin.onclick = async () => {
        const password = document.getElementById('admin-password').value;
        const res = await fetch('/api/admin/pending', {
            headers: {'Authorization': password}
        });
        if (res.ok) {
            const pending = await res.json();
            const pendingDiv = document.getElementById('pending-ads');
            pendingDiv.style.display = 'block';
            pendingDiv.innerHTML = '';
            pending.forEach(ad => {
                const div = document.createElement('div');
                div.className = 'ad';
                div.innerHTML = `
                    <h3>${ad.name}</h3>
                    <p>Категория: ${ad.category}</p>
                    <p>Цена: ${ad.price} грн</p>
                    <p>${ad.description}</p>
                    <p>Username: @${ad.seller_username}</p>
                    <p>Город: ${ad.city || 'Не указан'}</p>
                    <button onclick="adminAction(${ad.id}, 'approve')">${translations[currentLang]['approve']}</button>
                    <button onclick="adminAction(${ad.id}, 'reject')">${translations[currentLang]['reject']}</button>
                `;
                pendingDiv.appendChild(div);
            });
        } else {
            alert('Неверный пароль!');
        }
    };
});

async function adminAction(adId, action) {
    const password = document.getElementById('admin-password').value;
    await fetch(`/api/admin/${action}/${adId}`, {
        method: 'POST',
        headers: {'Authorization': password}
    });
    alert(`Объявление ${action === 'approve' ? 'одобрено' : 'отклонено'}!`);
    // Reload pending
    document.getElementById('admin-login').click();
}

// For Telegram Mini App integration
if (window.Telegram && window.Telegram.WebApp) {
    Telegram.WebApp.ready();
    Telegram.WebApp.expand();
}