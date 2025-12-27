let dropdownOverlay = null;
let settingItems = [];

document.addEventListener('DOMContentLoaded', function() {
    initScrollToTop();
    initSettingsDropdowns();
    loadSavedSettings();
    initNavigation();
    initShareButtons(); 
});

function initShareButtons() {
    const shareBtn = document.getElementById('share-btn');
    if (shareBtn) {
        shareBtn.addEventListener('click', function() {
            createShareModal(); 
        });
    }
}

function initSettingsDropdowns() {

    settingItems = document.querySelectorAll('.setting-item');
    
    if (!dropdownOverlay) {
        dropdownOverlay = document.createElement('div');
        dropdownOverlay.className = 'dropdown-overlay';
        document.body.appendChild(dropdownOverlay);
        
        dropdownOverlay.addEventListener('click', closeAllDropdowns);
    }

    settingItems.forEach(item => {
        const newItem = item.cloneNode(true);
        item.parentNode.replaceChild(newItem, item);
    });

    settingItems = document.querySelectorAll('.setting-item');
    
    settingItems.forEach(item => {
        const settingName = item.getAttribute('data-setting');
        const settingValue = item.querySelector('.setting-value');
        const dropdownOptions = item.querySelectorAll('.dropdown-option');
        
        item.addEventListener('click', function(e) {
            e.stopPropagation();
            
            const isActive = this.classList.contains('active');
            
            closeAllDropdowns();
            
            if (!isActive) {
                this.classList.add('active');
                dropdownOverlay.classList.add('active');
                document.body.classList.add('dropdown-open');
            }
        });
        
        dropdownOptions.forEach(option => {
            option.addEventListener('click', function(e) {
                e.stopPropagation();
                handleOptionClick(item, settingName, this, settingValue);
            });
        });
    });

    document.addEventListener('click', function(e) {
        if (!e.target.closest('.setting-item') && !e.target.closest('.custom-period-modal')) {
            closeAllDropdowns();
        }
    });

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeAllDropdowns();
        }
    });
}

function closeAllDropdowns() {
    settingItems.forEach(item => {
        item.classList.remove('active');
    });
    
    if (dropdownOverlay) {
        dropdownOverlay.classList.remove('active');
    }
    
    document.body.classList.remove('dropdown-open');
}

function handleOptionClick(item, settingName, option, settingValue) {
    const value = option.getAttribute('data-value');
    const currentPage = getCurrentPage();
    const dropdownOptions = item.querySelectorAll('.dropdown-option');
    
   if (settingName === 'theme') {
    if (window.themeManager) {
        window.themeManager.switchTheme(value);
    } else {
        localStorage.setItem('selectedTheme', value);
        localStorage.setItem('profile_theme', value);
        console.warn('ThemeManager не найден, использован fallback');
    }
    
    const storageKey = `profile_${settingName}`;
    localStorage.setItem(storageKey, value);
    
    updateSelectedOption(option, dropdownOptions, settingValue, value);
    closeAllDropdowns();
    return;
}
    
    if (value === 'custom') {
        closeAllDropdowns();
        setTimeout(() => {
            createCustomPeriodModal(item, settingValue);
        }, 100);
        return;
    }
    
    if (settingValue) {
        settingValue.textContent = value;
    }
    
    updateSelectedOption(option, dropdownOptions);
    
    const storageKey = `${currentPage}_${settingName}`;
    localStorage.setItem(storageKey, value);
    
    if (currentPage === 'profile') {
        localStorage.setItem(`profile_${settingName}`, value);
        
        if (window.location.pathname === '/' || window.location.pathname.includes('index.html')) {
            if (window.loadRandomQuote && typeof window.loadRandomQuote === 'function') {
                setTimeout(() => {
                    window.loadRandomQuote();
                }, 100);
            }
        }
    }
    
    if (window.onSettingChange) {
        window.onSettingChange(settingName, value);
    }
    
    closeAllDropdowns();
}

function updateSelectedOption(selectedOption, allOptions, settingValue = null, displayText = null) {
   
    allOptions.forEach(opt => {
        opt.classList.remove('selected');
    });
    
    selectedOption.classList.add('selected');
    
    if (settingValue && displayText) {
        settingValue.textContent = displayText;
    }
}

function loadSavedSettings() {
    
    const settingItems = document.querySelectorAll('.setting-item');
    const currentPage = getCurrentPage();

    settingItems.forEach(item => {
        const settingName = item.getAttribute('data-setting');
        
        if (settingName === 'theme') {
            let savedValue = localStorage.getItem(`profile_${settingName}`) || 
                            localStorage.getItem('selectedTheme') || 
                            'theme1';
            
            if (savedValue) {
                const themeNames = {
                    'theme1': 'Минимализм',
                    'theme2': 'Мудрость', 
                    'theme3': 'Трендовое',
                    'theme4': 'Время',
                    'theme5': 'Расслабление'
                };
                
                const settingValue = item.querySelector('.setting-value');
                const dropdownOptions = item.querySelectorAll('.dropdown-option');
                
                if (settingValue) {
                    settingValue.textContent = themeNames[savedValue] || savedValue;
                }
                
                dropdownOptions.forEach(option => {
                    if (option.getAttribute('data-value') === savedValue) {
                        option.classList.add('selected');
                    }
                });
            }
            return; 
        }
        
        const storageKey = `${currentPage}_${settingName}`;
        const savedValue = localStorage.getItem(storageKey);
        
        if (savedValue) {
            const settingValue = item.querySelector('.setting-value');
            const dropdownOptions = item.querySelectorAll('.dropdown-option');
            
            if (settingValue) {
                settingValue.textContent = savedValue;
            }
            
            dropdownOptions.forEach(option => {
                if (option.getAttribute('data-value') === savedValue) {
                    option.classList.add('selected');
                }
            });
        }
    });
    
}
function getCurrentPage() {
    const path = window.location.pathname;
    if (path.includes('profile.html')) return 'profile';
    if (path.includes('history.html')) return 'history';
    if (path.includes('favorites.html')) return 'favorites';
    return 'index';
}

function initNavigation() {
    const profileBtn = document.getElementById('profile-btn');
    if (profileBtn) {
        profileBtn.addEventListener('click', function() {
            window.location.href = '../profile/profile.html';
        });
    }
    
    const favoritesBtn = document.getElementById('favorites-btn');
    if (favoritesBtn) {
        favoritesBtn.addEventListener('click', function() {
            window.location.href = '../favorites/favorites.html';
        });
    }
    
    const historyBtn = document.getElementById('history-btn');
    if (historyBtn) {
        historyBtn.addEventListener('click', function() {
            window.location.href = '../history/history.html';
        });
    }

    const logo = document.querySelector('.logo');
    if (logo) {
        logo.addEventListener('click', function(e) {
            e.preventDefault();
            window.location.href = '/';
        });
    }
}

function createQuoteCard(quoteData) {
    const card = document.createElement('div');
    card.className = 'quote-card';
    card.innerHTML = `
        <div class="quote-text">"${quoteData.text}"</div>
        <div class="quote-author">— ${quoteData.author}</div>
        <div class="quote-category">${quoteData.category}</div>
        <div class="quote-actions">
            <button class="quote-action-btn like-btn" title="Добавить в избранное">
                <img src="../../images/like.png" alt="Like">
            </button>
            <button class="quote-action-btn share-btn" title="Поделиться">
                <img src="../../images/share.png" alt="Share">
            </button>
        </div>
    `;
    
    return card;
}

function showNoQuotesMessage(message = 'Цитаты не найдены') {
    return `
        <div class="no-quotes-message">
            <h3>${message}</h3>
            <p>Попробуйте изменить настройки фильтрации</p>
        </div>
    `;
}

function filterQuotes(quotes, category, source) {
    return quotes.filter(quote => {
        const categoryMatch = category === 'Любая' || quote.category === category;
        const sourceMatch = source === 'Любая' || quote.source === source;
        return categoryMatch && sourceMatch;
    });
}

function createCustomPeriodModal(settingItem, settingValueElement) {
    
    if (document.querySelector('.modal-overlay')) {
        return;
    }
    
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background-color: rgba(0, 0, 0, 0.5);
        z-index: 2000;
        display: flex;
        justify-content: center;
        align-items: center;
    `;
    
    const modal = document.createElement('div');
    modal.className = 'custom-period-modal';
    modal.style.cssText = `
        background-color: white;
        border-radius: 10px;
        padding: 25px;
        width: 90%;
        max-width: 400px;
        z-index: 2001;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
    `;
    
    modal.innerHTML = `
        <div class="custom-period-content">
            <div style="margin-bottom: 20px;">
                <h3 style="margin: 0 0 20px 0; font-size: 1.3rem; color: #333;">Укажите период</h3>
                <div style="margin-bottom: 20px;">
                    <label style="display: block; margin-bottom: 8px; font-weight: 500; color: #555;">Дни:</label>
                    <input type="number" id="period-days-input" min="0" max="365" value="0" style="width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 6px; font-size: 16px; box-sizing: border-box;">
                </div>
                <div style="margin-bottom: 20px;">
                    <label style="display: block; margin-bottom: 8px; font-weight: 500; color: #555;">Недели:</label>
                    <input type="number" id="period-weeks-input" min="0" max="52" value="0" style="width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 6px; font-size: 16px; box-sizing: border-box;">
                </div>
                <div style="margin-bottom: 25px;">
                    <label style="display: block; margin-bottom: 8px; font-weight: 500; color: #555;">Месяцы:</label>
                    <input type="number" id="period-months-input" min="0" max="12" value="0" style="width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 6px; font-size: 16px; box-sizing: border-box;">
                </div>
            </div>
            <div style="display: flex; justify-content: flex-end; gap: 12px;">
                <button id="period-cancel-btn" style="padding: 12px 24px; border: 1px solid #ddd; background: white; border-radius: 6px; cursor: pointer; font-size: 15px; color: #666; font-weight: 500;">Отмена</button>
                <button id="period-save-btn" style="padding: 12px 24px; border: none; background: #007bff; color: white; border-radius: 6px; cursor: pointer; font-size: 15px; font-weight: 500; opacity: 0.5; cursor: not-allowed;" disabled>Сохранить</button>
            </div>
        </div>
    `;
    
    overlay.appendChild(modal);
    document.body.appendChild(overlay);
    
    document.body.style.overflow = 'hidden';
    
    const daysInput = modal.querySelector('#period-days-input');
    const weeksInput = modal.querySelector('#period-weeks-input');
    const monthsInput = modal.querySelector('#period-months-input');
    const cancelBtn = modal.querySelector('#period-cancel-btn');
    const saveBtn = modal.querySelector('#period-save-btn');
    
    function hasValidInput() {
        const days = parseInt(daysInput.value) || 0;
        const weeks = parseInt(weeksInput.value) || 0;
        const months = parseInt(monthsInput.value) || 0;
        const isValid = (days > 0 || weeks > 0 || months > 0);
        return isValid;
    }
    
    function updateSaveButton() {
        const isValid = hasValidInput();
        saveBtn.disabled = !isValid;
        if (saveBtn.disabled) {
            saveBtn.style.opacity = '0.5';
            saveBtn.style.cursor = 'not-allowed';
            saveBtn.style.backgroundColor = '#ccc';
        } else {
            saveBtn.style.opacity = '1';
            saveBtn.style.cursor = 'pointer';
            saveBtn.style.backgroundColor = '#007bff';
        }
    }
    
    daysInput.addEventListener('input', updateSaveButton);
    weeksInput.addEventListener('input', updateSaveButton);
    monthsInput.addEventListener('input', updateSaveButton);
    
    function closeModal() {
        if (document.body.contains(overlay)) {
            document.body.removeChild(overlay);
        }
        document.body.style.overflow = '';
        document.removeEventListener('keydown', handleEscape);
    }
    
    overlay.addEventListener('click', function(e) {
        if (e.target === overlay) {
            closeModal();
        }
    });
    
    cancelBtn.addEventListener('click', closeModal);
    
    function handleEscape(e) {
        if (e.key === 'Escape') {
            closeModal();
        }
    }
    document.addEventListener('keydown', handleEscape);
    
    function savePeriod() {
        if (saveBtn.disabled) {
            return;
        }
        
        const days = parseInt(daysInput.value) || 0;
        const weeks = parseInt(weeksInput.value) || 0;
        const months = parseInt(monthsInput.value) || 0;
        
        let periodText = '';
        const parts = [];
        
        if (months > 0) parts.push(`${months} ${getMonthText(months)}`);
        if (weeks > 0) parts.push(`${weeks} ${getWeekText(weeks)}`);
        if (days > 0) parts.push(`${days} ${getDayText(days)}`);
        
        periodText = parts.join(', ');

        settingValueElement.textContent = periodText;
        
        const settingName = settingItem.getAttribute('data-setting');
        const currentPage = getCurrentPage();
        localStorage.setItem(`${currentPage}_${settingName}`, periodText);
        localStorage.setItem('profile_period', periodText);
        
        if (currentPage === 'profile') {
            setResetDate(periodText);
        }
        
        closeModal();
    }
    
    function getDayText(count) {
        if (count === 1) return 'день';
        if (count >= 2 && count <= 4) return 'дня';
        return 'дней';
    }
    
    function getWeekText(count) {
        if (count === 1) return 'неделя';
        if (count >= 2 && count <= 4) return 'недели';
        return 'недель';
    }
    
    function getMonthText(count) {
        if (count === 1) return 'месяц';
        if (count >= 2 && count <= 4) return 'месяца';
        return 'месяцев';
    }
    
    function setResetDate(periodValue) {
        const now = new Date();
        let resetDate = new Date(now);
        
        const daysMatch = periodValue.match(/\d+/);
        if (daysMatch) {
            const days = parseInt(daysMatch[0]);
            resetDate.setDate(now.getDate() + days);
            localStorage.setItem('settings_reset_date', resetDate.toISOString());
            console.log('Дата сброса установлена:', resetDate.toLocaleString());
        }
    }
    
    daysInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && hasValidInput()) {
            savePeriod();
        }
    });
    
    weeksInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && hasValidInput()) {
            savePeriod();
        }
    });
    
    monthsInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && hasValidInput()) {
            savePeriod();
        }
    });
    
    saveBtn.addEventListener('click', savePeriod);
    
    updateSaveButton();
    
    setTimeout(() => {
        daysInput.focus();
        daysInput.select();
    }, 100);
}
