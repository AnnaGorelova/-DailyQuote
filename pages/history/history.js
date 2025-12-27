document.addEventListener('DOMContentLoaded', function() {

    resetHistorySettings();
    loadSavedSettings();
    
    loadHistory();
});

function resetHistorySettings() {
    const defaultSettings = {
        'category': 'Любая',
        'source': 'Любой'
    };
    
    Object.keys(defaultSettings).forEach(settingName => {
        const storageKey = `history_${settingName}`;
        const savedValue = localStorage.getItem(storageKey);
        
        if (!savedValue) {
            localStorage.setItem(storageKey, defaultSettings[settingName]);
        }
    });
}

function loadHistory() {
    
    const quotesContainer = document.getElementById('quotes-container');
    if (!quotesContainer) {
        console.error('Контейнер цитат не найден');
        return;
    }
    
    const history = JSON.parse(localStorage.getItem('quoteHistory')) || [];
    
    if (history.length === 0) {
        quotesContainer.innerHTML = `
            <div class="no-quotes-message">
                <h3>История пуста</h3>
                <p>Здесь появятся просмотренные вами цитаты</p>
            </div>
        `;
        return;
    }
    
    const category = localStorage.getItem('history_category') || 'Любая';
    const source = localStorage.getItem('history_source') || 'Любой';
    
    const categoryMap = {
        'Любая': 'any',
        'Любовь': 'love',
        'Мудрость': 'wisdom',
        'Дружба': 'friendship',
        'Книги': 'books',
        'Фильмы': 'movies'
    };
    
    const filteredHistory = history.filter(quote => {
 
        let categoryMatch = true;
        if (category !== 'Любая') {
            const englishCategory = categoryMap[category] || category.toLowerCase();
           
            categoryMatch = quote.category && 
                           (quote.category.toLowerCase() === englishCategory.toLowerCase() ||
                            (englishCategory === 'any' && !quote.category) ||
                            (englishCategory === 'books' && quote.category === 'books') ||
                            (englishCategory === 'movies' && quote.category === 'movies'));
        }
        
        let sourceMatch = true;
        if (source !== 'Любой') {
            if (source === 'Книги') {
                sourceMatch = (quote.source && quote.source.includes('Книга:')) || 
                             quote.category === 'books' ||
                             quote.book_title;
            } else if (source === 'Фильмы') {
                sourceMatch = (quote.source && quote.source.includes('Фильм:')) || 
                             quote.category === 'movies' ||
                             quote.movie_title;
            }
        }
        
        return categoryMatch && sourceMatch;
    });
    
    if (filteredHistory.length === 0) {
        quotesContainer.innerHTML = `
            <div class="no-quotes-message">
                <h3>Нет цитат по выбранным фильтрам</h3>
                <p>Измените настройки фильтрации или просмотрите больше цитат на главной странице</p>
                <p>Текущие настройки: Категория - "${category}", Источник - "${source}"</p>
                <p>Всего цитат в истории: ${history.length}</p>
                <button onclick="showAllHistory()" style="margin-top: 10px; padding: 8px 16px; background: #007bff; color: white; border: none; border-radius: 5px; cursor: pointer;">
                    Показать все цитаты
                </button>
            </div>
        `;
        return;
    }
    
    quotesContainer.innerHTML = '';
    filteredHistory.forEach((quote, index) => {
        const originalIndex = history.findIndex(h => 
            h.quote === quote.quote && 
            h.author === quote.author
        );
        
        const categoryNames = {
            'love': 'Любовь',
            'wisdom': 'Мудрость',
            'friendship': 'Дружба',
            'books': 'Книги',
            'movies': 'Фильмы',
            'all': 'Разное'
        };
        
        const russianCategory = categoryNames[quote.category] || quote.category || 'Не указана';
        
        let sourceText = quote.source || '';
        if (!sourceText && quote.book_title) {
            sourceText = `Книга: ${quote.book_title}`;
        } else if (!sourceText && quote.movie_title) {
            sourceText = quote.movie_year 
                ? `Фильм: ${quote.movie_title} (${quote.movie_year})`
                : `Фильм: ${quote.movie_title}`;
        }
        
        const card = document.createElement('div');
        card.className = 'quote-card';
        card.innerHTML = `
            <div class="quote-text">"${quote.quote}"</div>
            <div class="quote-author">— ${quote.author || 'Неизвестный автор'}</div>
            <div class="quote-meta">
                <span class="quote-category">${russianCategory}</span>
                ${sourceText ? `<span class="quote-source">${sourceText}</span>` : ''}
                <span class="quote-date">${quote.viewedAt || 'Дата не указана'}</span>
            </div>
            <div class="quote-actions">
                <button class="quote-action-btn favorite-btn" title="Добавить в избранное" onclick="addHistoryToFavorites(${originalIndex})">
                    <img src="../../images/like.png" alt="В избранное">
                </button>
                <button class="quote-action-btn share-btn" title="Копировать" onclick="shareHistoryQuote(${originalIndex})">
                    <img src="../../images/download.png" alt="Копировать">
                </button>
            </div>
        `;
        quotesContainer.appendChild(card);
    });
}

function showAllHistory() {
    localStorage.setItem('history_category', 'Любая');
    localStorage.setItem('history_source', 'Любой');
    loadHistory();
}

function addHistoryToFavorites(index) {
    const history = JSON.parse(localStorage.getItem('quoteHistory')) || [];
    const favorites = JSON.parse(localStorage.getItem('quoteFavorites')) || [];
    
    if (history[index]) {
        const quote = history[index];
        
        const exists = favorites.some(fav => 
            fav.quote === quote.quote && 
            fav.author === quote.author
        );
        
        if (!exists) {
            const favoriteItem = {
                quote: quote.quote,
                author: quote.author,
                category: quote.category,
                source: quote.source || '',
                addedAt: new Date().toISOString(),
                timestamp: new Date().toLocaleString('ru-RU')
            };
            
            favorites.push(favoriteItem);
            localStorage.setItem('quoteFavorites', JSON.stringify(favorites));
            showNotification('Цитата добавлена в избранное!');
        } else {
            showNotification('Эта цитата уже в избранном!');
        }
    }
}

function shareHistoryQuote(index) {
    const history = JSON.parse(localStorage.getItem('quoteHistory')) || [];
    if (history[index]) {
        const quote = history[index];
        let textToCopy = `"${quote.quote}"\n${quote.author}`;
        
        if (quote.source) {
            textToCopy += `\n${quote.source}`;
        }
        
        copyToClipboard(textToCopy);
    }
}