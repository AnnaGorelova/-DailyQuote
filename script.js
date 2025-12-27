let currentQuoteData = null;
let dailyQuoteCheckInterval = null;

document.addEventListener('DOMContentLoaded', function() {
    
    showLoadingQuote();
    
    initNavigation();
    
    initScrollToTop();
    
    initLocalTimeCounter();
    
    initQuoteButtons();
    
    setTimeout(() => {
        loadDailyQuote();
    }, 500);
    
    startDailyCheckTimer();
    
});

function showLoadingQuote() {
    const quoteText = document.getElementById('quote-text');
    const quoteAuthor = document.getElementById('quote-author');
    const quoteCategory = document.getElementById('quote-category');
    const quoteSource = document.getElementById('quote-source');
    
    if (quoteText) quoteText.textContent = '"Ищу мудрую мысль..."';
    if (quoteAuthor) quoteAuthor.textContent = '— Загрузка...';
    if (quoteCategory) quoteCategory.textContent = 'Мысли';
    if (quoteSource) quoteSource.textContent = '';
}

async function loadDailyQuote() {
    
    try {
      
        const savedQuote = getSavedQuote();
        if (savedQuote) {
            displayQuote(savedQuote);
            currentQuoteData = savedQuote;
            return;
        }
        
        await loadNewQuote();
        
    } catch (error) {
        console.error('Критическая ошибка загрузки:', error);
        showFallbackQuote();
    }
}

function getSavedQuote() {
    try {
        const savedDailyQuote = localStorage.getItem('dailyQuote');
        const lastUpdateDate = localStorage.getItem('lastQuoteUpdateDate');
        const today = new Date().toDateString();
        
        if (lastUpdateDate === today && savedDailyQuote) {
            const quoteData = JSON.parse(savedDailyQuote);
            return quoteData;
        }
        
        if (savedDailyQuote) {
            const quoteData = JSON.parse(savedDailyQuote);
            return quoteData;
        }
        
        return null;
    } catch (error) {
        console.error('Ошибка получения сохраненной цитаты:', error);
        return null;
    }
}

async function loadNewQuote() {
    
    showLoadingQuote();
    
    try {
        const quoteData = await fetchWithTimeout('/api/quotes/random?category=all', 5000);
        
        if (!quoteData || !quoteData.quote) {
            throw new Error('Неверный ответ от API');
        }
        
        const filteredData = applySimpleFilters(quoteData);
        
        saveQuote(filteredData);
        displayQuote(filteredData);
        currentQuoteData = filteredData;
        
    } catch (error) {
        console.error('Ошибка загрузки новой цитаты:', error);
        
        const historyQuote = getQuoteFromHistory();
        if (historyQuote) {
            displayQuote(historyQuote);
            currentQuoteData = historyQuote;
        } else {
            showFallbackQuote();
        }
    }
}

async function fetchWithTimeout(url, timeout = 5000) {
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);
    
    try {
        const response = await fetch(url, { signal: controller.signal });
        clearTimeout(timeoutId);
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        
        const data = await response.json();
        return data;
    } catch (error) {
        clearTimeout(timeoutId);
        throw error;
    }
}

function applySimpleFilters(quoteData) {

    const category = localStorage.getItem('profile_category') || 'Любая';
    const source = localStorage.getItem('profile_source') || 'Любой';
    
    if (category === 'Любая' && source === 'Любой') {
        return quoteData;
    }
    
    const isBook = source === 'Книги' && quoteData.book_title;
    const isMovie = source === 'Фильмы' && quoteData.movie_title;
    
    if (source !== 'Любой' && !isBook && !isMovie) {
        return null;
    }
    
    if (category !== 'Любая') {
        const categoryMap = {
            'Любовь': 'love',
            'Мудрость': 'wisdom', 
            'Дружба': 'friendship'
        };
        
        const targetCategory = categoryMap[category];
        if (targetCategory && quoteData.category?.toLowerCase() !== targetCategory) {
            return null;
        }
    }
    
    return quoteData;
}

function getQuoteFromHistory() {
    try {
        const history = JSON.parse(localStorage.getItem('quoteHistory')) || [];
        if (history.length > 0) {
            return history[0];
        }
    } catch (error) {
        console.error('Ошибка получения цитаты из истории:', error);
    }
    return null;
}

function saveQuote(quoteData) {
    try {
        localStorage.setItem('dailyQuote', JSON.stringify(quoteData));
        localStorage.setItem('lastQuoteUpdateDate', new Date().toDateString());
        
        if (quoteData && quoteData.quote) {
            addQuoteToHistory(quoteData);
        }
    
    } catch (error) {
        console.error('Ошибка сохранения цитаты:', error);
    }
}

function displayQuote(data) {
    
    const quoteText = document.getElementById('quote-text');
    const quoteAuthor = document.getElementById('quote-author');
    const quoteCategory = document.getElementById('quote-category');
    const quoteSource = document.getElementById('quote-source');
    
    if (!quoteText) {
        console.error('Элемент quote-text не найден!');
        return;
    }
    
    try {
        quoteText.textContent = data.quote ? `"${data.quote}"` : '"Цитата не найдена"';
        
        if (quoteAuthor) {
            quoteAuthor.textContent = data.author ? `— ${data.author}` : "— Автор неизвестен";
        }
        
        if (quoteCategory) {
            const categoryNames = {
                'love': 'Любовь',
                'wisdom': 'Мудрость',
                'friendship': 'Дружба',
                'books': 'Книги',
                'movies': 'Фильмы',
                'all': 'Разное'
            };
            quoteCategory.textContent = categoryNames[data.category] || data.category || 'Не указано';
        }
        
        if (quoteSource) {
            if (data.book_title) {
                quoteSource.textContent = `Книга: ${data.book_title}`;
            } else if (data.movie_title) {
                quoteSource.textContent = data.movie_year 
                    ? `Фильм: ${data.movie_title} (${data.movie_year})`
                    : `Фильм: ${data.movie_title}`;
            } else {
                quoteSource.textContent = '';
            }
        }
        
         if (data && data.quote) {
        addQuoteToHistory(data);
    }
        
        quoteText.style.opacity = '0';
        setTimeout(() => {
            quoteText.style.transition = 'opacity 0.5s';
            quoteText.style.opacity = '1';
        }, 10);
        
    } catch (error) {
        console.error('Ошибка отображения цитаты:', error);
        quoteText.textContent = '"Ошибка отображения цитаты"';
    }
}

function showFallbackQuote() {
    
    const fallbackQuotes = [
        { 
            quote: "Самое важное — сохранять спокойствие и продолжать двигаться вперед.", 
            author: "Уинстон Черчилль", 
            category: "wisdom" 
        },
        { 
            quote: "Единственный способ делать великую работу — любить то, что ты делаешь.", 
            author: "Стив Джобс", 
            category: "wisdom" 
        },
        { 
            quote: "Не откладывай на завтра то, что можно сделать сегодня.", 
            author: "Бенджамин Франклин", 
            category: "wisdom" 
        },
        { 
            quote: "Лучший способ предсказать будущее — создать его.", 
            author: "Авраам Линкольн", 
            category: "wisdom" 
        }
    ];
    
    const randomIndex = Math.floor(Math.random() * fallbackQuotes.length);
    const fallbackQuote = fallbackQuotes[randomIndex];
    
    currentQuoteData = fallbackQuote;
    
    displayQuote(fallbackQuote);
    
    saveQuote(fallbackQuote);
}

function startDailyCheckTimer() {
    if (dailyQuoteCheckInterval) {
        clearInterval(dailyQuoteCheckInterval);
    }
    
    dailyQuoteCheckInterval = setInterval(() => {
        checkForMidnight();
    }, 1000);
    
}

function checkForMidnight() {
    const now = new Date();
    if (now.getHours() === 0 && now.getMinutes() === 0 && now.getSeconds() === 0) {

        localStorage.removeItem('lastQuoteUpdateDate');
        
        setTimeout(() => {
            loadNewQuote();
        }, 1000);
        
        if (typeof showNotification === 'function') {
            showNotification('Новая цитата дня готовится...');
        }
    }
}

function initQuoteButtons() {
    
    const copyBtn = document.getElementById('copy-btn');
    const favoriteBtn = document.getElementById('favorite-btn');
    
    if (copyBtn) {
        copyBtn.addEventListener('click', function() {
            copyQuoteToClipboard();
        });
    } else {
        console.error('Кнопка копирования не найдена! Проверьте HTML.');
    }
    
    if (favoriteBtn) {
        favoriteBtn.addEventListener('click', function() {
            addToFavorites();
        });
    } else {
        console.error('Кнопка избранного не найдена! Проверьте HTML.');
    }
}

function copyQuoteToClipboard() {

    if (!currentQuoteData) {
        console.error('Нет текущей цитаты для копирования!');
        showNotification('Сначала загрузите цитату!', true);
        return;
    }
    
    try {
        let textToCopy = `"${currentQuoteData.quote}"\n— ${currentQuoteData.author}`;
        
        if (currentQuoteData.book_title) {
            textToCopy += `\nКнига: ${currentQuoteData.book_title}`;
        } else if (currentQuoteData.movie_title) {
            textToCopy += `\nФильм: ${currentQuoteData.movie_title}`;
            if (currentQuoteData.movie_year) {
                textToCopy += ` (${currentQuoteData.movie_year})`;
            }
        }
        
        if (currentQuoteData.category) {
            const categoryNames = {
                'love': 'Любовь',
                'wisdom': 'Мудрость',
                'friendship': 'Дружба',
                'books': 'Книги',
                'movies': 'Фильмы',
                'all': 'Разное'
            };
            const categoryName = categoryNames[currentQuoteData.category] || currentQuoteData.category;
            textToCopy += `\n ${categoryName}`;
        }
        
        
        navigator.clipboard.writeText(textToCopy)
            .then(() => {
                showNotification('Цитата скопирована в буфер обмена!');
            })
            .catch(err => {
                console.error('Ошибка копирования:', err);
                
                const textArea = document.createElement('textarea');
                textArea.value = textToCopy;
                document.body.appendChild(textArea);
                textArea.select();
                
                try {
                    document.execCommand('copy');
                    showNotification('Цитата скопирована!');
                } catch (e) {
                    console.error('Fallback тоже не сработал:', e);
                    showNotification('Не удалось скопировать цитату', true);
                } finally {
                    document.body.removeChild(textArea);
                }
            });
            
    } catch (error) {
        console.error('Общая ошибка при копировании:', error);
        showNotification('Ошибка при копировании', true);
    }
}

function addToFavorites() {

    if (!currentQuoteData) {
        showNotification('Нет цитаты для добавления!', true);
        return;
    }
    
    try {
        const favorites = JSON.parse(localStorage.getItem('quoteFavorites')) || [];
        const exists = favorites.some(fav => 
            fav.quote === currentQuoteData.quote && 
            fav.author === currentQuoteData.author
        );
        
        if (!exists) {
            const favoriteItem = {
                quote: currentQuoteData.quote,
                author: currentQuoteData.author,
                category: currentQuoteData.category,
                source: currentQuoteData.book_title || currentQuoteData.movie_title || '',
                addedAt: new Date().toISOString(),
                timestamp: new Date().toLocaleString('ru-RU')
            };
            
            favorites.push(favoriteItem);
            localStorage.setItem('quoteFavorites', JSON.stringify(favorites));
            
            showNotification('Цитата добавлена в избранное!');
        } else {
            showNotification('Эта цитата уже в избранном!');
        }
    } catch (error) {
        console.error('Ошибка добавления в избранное:', error);
        showNotification('Ошибка добавления в избранное', true);
    }
}

function initNavigation() {
    
    const favoritesNavBtn = document.getElementById('favorites-nav-btn');
    const historyNavBtn = document.getElementById('history-nav-btn');
    const shareNavBtn = document.getElementById('share-nav-btn');
    const profileNavBtn = document.getElementById('profile-nav-btn');
    const favoriteBtn = document.getElementById('favorite-btn');
    const shareBtn = document.getElementById('share-btn');
    
    if (favoritesNavBtn) {
        favoritesNavBtn.addEventListener('click', function() {
            window.location.href = 'pages/favorites/favorites.html';
        });
    }
    
    if (historyNavBtn) {
        historyNavBtn.addEventListener('click', function() {
            window.location.href = 'pages/history/history.html';
        });
    }
    
    if (shareNavBtn) {
        shareNavBtn.addEventListener('click', function() {
            createShareModal();
        });
    }
    
    if (profileNavBtn) {
        profileNavBtn.addEventListener('click', function() {
            window.location.href = 'pages/profile/profile.html';
        });
    }
    
    if (favoriteBtn) {
        favoriteBtn.addEventListener('click', function() {
            addToFavorites();
        });
    }
    
    if (shareBtn) {
        shareBtn.addEventListener('click', function() {
            createShareModal();
        });
    }
}

function initLocalTimeCounter() {
    const timeElement = document.getElementById('progress-text');
    if (!timeElement) return;
    
    const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    
    function updateLocalTime() {
        const now = new Date();
        const localTime = now.toLocaleTimeString('ru-RU', {
            timeZone: userTimeZone,
            hour12: false,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
        
        timeElement.textContent = localTime;
        timeElement.title = `Ваше местное время\nЧасовой пояс: ${userTimeZone}`;
    }
    
    updateLocalTime();
    setInterval(updateLocalTime, 1000);
    
    timeElement.addEventListener('click', function() {
        const now = new Date();
        const userTime = now.toLocaleTimeString('ru-RU', { timeZone: userTimeZone });
        const userDate = now.toLocaleDateString('ru-RU', { timeZone: userTimeZone });
        
    });
    
    timeElement.style.cursor = 'pointer';
}

function initScrollToTop() {
    const scrollTopBtn = document.getElementById('scrollTopBtn');
    if (!scrollTopBtn) return;
    
    function toggleScrollTopButton() {
        if (window.scrollY > 300) {
            scrollTopBtn.classList.add('visible');
        } else {
            scrollTopBtn.classList.remove('visible');
        }
    }
    
    scrollTopBtn.addEventListener('click', function() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
    
    window.addEventListener('scroll', toggleScrollTopButton);
    toggleScrollTopButton();
}

function addQuoteToHistory(quoteData) {
    
    try {
        if (!quoteData || !quoteData.quote) {
            console.error('Нет данных цитаты для сохранения');
            return false;
        }
        
        const history = JSON.parse(localStorage.getItem('quoteHistory')) || [];
        
        let category = quoteData.category || 'all';
        let source = '';
        
        if (quoteData.book_title) {
            category = 'books';
            source = `Книга: ${quoteData.book_title}`;
        } else if (quoteData.movie_title) {
            category = 'movies';
            source = quoteData.movie_year 
                ? `Фильм: ${quoteData.movie_title} (${quoteData.movie_year})`
                : `Фильм: ${quoteData.movie_title}`;
        } else if (quoteData.category === 'books' || quoteData.category === 'movies') {
            category = quoteData.category;
        }
        
        const historyItem = {
            quote: quoteData.quote,
            author: quoteData.author || "Неизвестный автор",
            category: category,
            source: source,
            book_title: quoteData.book_title || null,
            movie_title: quoteData.movie_title || null,
            movie_year: quoteData.movie_year || null,
            viewedAt: new Date().toLocaleString('ru-RU'),
            timestamp: Date.now()
        };
        
        const exists = history.some(item => 
            item.quote === historyItem.quote && 
            item.author === historyItem.author
        );
        
        if (!exists) {
            history.unshift(historyItem);
            
            if (history.length > 100) {
                history.pop();
            }
            
            localStorage.setItem('quoteHistory', JSON.stringify(history));
            
            const allCategories = [...new Set(history.map(item => item.category))];
        } else {
            console.log('Цитата уже есть в истории');
        }
        
        return true;
    } catch (error) {
        console.error('Ошибка сохранения в историю:', error);
        return false;
    }
}

function showSimpleNotification(message, isError = false) {
    const notification = document.createElement('div');
    notification.innerHTML = `
        <div style="
            position: fixed;
            top: 20px;
            right: 20px;
            color: white;
            padding: 15px 20px;
            border-radius: 5px;
            z-index: 10000;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            animation: slideIn 0.3s ease;
            font-family: Arial, sans-serif;
        ">
            ${message}
        </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}