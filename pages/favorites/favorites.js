document.addEventListener('DOMContentLoaded', function() {
    
    resetFavoritesSettings();
    loadSavedSettings();
    
    loadFavorites();
});

function resetFavoritesSettings() {
    const defaultSettings = {
        'category': 'Любая',
        'source': 'Любой'
    };
    
    Object.keys(defaultSettings).forEach(settingName => {
        const storageKey = `favorites_${settingName}`;
        const savedValue = localStorage.getItem(storageKey);
        
        if (!savedValue) {
            localStorage.setItem(storageKey, defaultSettings[settingName]);
        }
    });
}

function loadFavorites() {
    
    const quotesContainer = document.getElementById('quotes-container');
    if (!quotesContainer) {
        console.error('Контейнер цитат не найден');
        return;
    }
    
    const favorites = JSON.parse(localStorage.getItem('quoteFavorites')) || [];
    
    if (favorites.length === 0) {
        quotesContainer.innerHTML = `
            <div class="no-quotes-message">
                <h3>Нет избранных цитат</h3>
                <p>Добавляйте понравившиеся цитаты на главной странице</p>
            </div>
        `;
        return;
    }
    
    const category = localStorage.getItem('favorites_category') || 'Любая';
    const source = localStorage.getItem('favorites_source') || 'Любой';
    
    const categoryMap = {
        'Любая': 'any',
        'Любовь': 'love',
        'Мудрость': 'wisdom',
        'Дружба': 'friendship',
        'Книги': 'books',
        'Фильмы': 'movies'
    };
    
    const filteredQuotes = favorites.filter(quote => {
      
        let categoryMatch = true;
        if (category !== 'Любая') {
            const englishCategory = categoryMap[category] || category.toLowerCase();
            
            if (englishCategory === 'books') {
                categoryMatch = (quote.category === 'books') || 
                               (quote.source && quote.source.includes('Книга:'));
            } else if (englishCategory === 'movies') {
                categoryMatch = (quote.category === 'movies') || 
                               (quote.source && quote.source.includes('Фильм:'));
            } else {
                categoryMatch = quote.category && 
                               quote.category.toLowerCase() === englishCategory.toLowerCase();
            }
        }
        
        let sourceMatch = true;
        if (source !== 'Любой') {
            if (source === 'Книги') {
                sourceMatch = (quote.source && quote.source.includes('Книга:')) || 
                             (quote.category === 'books');
            } else if (source === 'Фильмы') {
                sourceMatch = (quote.source && quote.source.includes('Фильм:')) || 
                             (quote.category === 'movies');
            }
        }
        
        return categoryMatch && sourceMatch;
    });
    
    if (filteredQuotes.length === 0) {
        quotesContainer.innerHTML = `
            <div class="no-quotes-message">
                <h3>Нет цитат по выбранным фильтрам</h3>
                <p>Измените настройки фильтрации</p>
                <p>Всего цитат в избранном: ${favorites.length}</p>
                <button onclick="showAllFavorites()" style="margin-top: 10px; padding: 8px 16px; background: #007bff; color: white; border: none; border-radius: 5px; cursor: pointer;">
                    Показать все избранные
                </button>
            </div>
        `;
        return;
    }
    
    quotesContainer.innerHTML = '';
    filteredQuotes.forEach((quote, index) => {
        const categoryNames = {
            'love': 'Любовь',
            'wisdom': 'Мудрость',
            'friendship': 'Дружба',
            'books': 'Книги',
            'movies': 'Фильмы',
            'all': 'Разное'
        };
        
        const russianCategory = categoryNames[quote.category] || quote.category || 'Не указана';
        
        const card = document.createElement('div');
        card.className = 'quote-card';
        card.innerHTML = `
            <div class="quote-text">"${quote.quote}"</div>
            <div class="quote-author">— ${quote.author}</div>
            <div class="quote-meta">
                <span class="quote-category">${russianCategory}</span>
                <span class="quote-source">${quote.source || ''}</span>
                <span class="quote-date">${quote.timestamp || 'Дата не указана'}</span>
            </div>
            <div class="quote-actions">
                <button class="quote-action-btn share-btn" title="Копировать" onclick="shareFavoriteQuote(${index})">
                    <img src="../../images/download.png" alt="Копировать">
                </button>
                <button class="quote-action-btn delete-btn" title="Удалить из избранного" onclick="removeFromFavorites(${index})">
                    <img src="../../images/trash.png" alt="Удалить">
                </button>
            </div>
        `;
        quotesContainer.appendChild(card);
    });
}

function showAllFavorites() {
    localStorage.setItem('favorites_category', 'Любая');
    localStorage.setItem('favorites_source', 'Любой');
    loadFavorites();
}

function shareFavoriteQuote(index) {
    const favorites = JSON.parse(localStorage.getItem('quoteFavorites')) || [];
    if (favorites[index]) {
        const quote = favorites[index];
        let textToCopy = `"${quote.quote}"\n${quote.author}`;
        
        if (quote.source) {
            textToCopy += `\n${quote.source}`;
        }
        
        copyToClipboard(textToCopy);
    }
}

function removeFromFavorites(index) {
    const favorites = JSON.parse(localStorage.getItem('quoteFavorites')) || [];
        favorites.splice(index, 1);
        localStorage.setItem('quoteFavorites', JSON.stringify(favorites));
        loadFavorites(); 
        showNotification('Цитата удалена из избранного');
}
