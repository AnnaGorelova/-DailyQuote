document.addEventListener('DOMContentLoaded', function() {
  
    loadSavedSettings();
    
    initThemeHandlers();
    
    checkForPeriodReset();
    
    initShareButton('share-btn');
});

function initThemeHandlers() {
    const themeSetting = document.querySelector('[data-setting="theme"]');
    if (!themeSetting) {
        return;
    }

    const savedTheme = localStorage.getItem('profile_theme') || 
                       localStorage.getItem('selectedTheme') || 
                       'theme1';
    
    updateThemeDisplay(savedTheme);

    const dropdownOptions = themeSetting.querySelectorAll('.dropdown-option');

    dropdownOptions.forEach(option => {
        const newOption = option.cloneNode(true);
        option.parentNode.replaceChild(newOption, option);
    });

    const updatedOptions = themeSetting.querySelectorAll('.dropdown-option');
    
    updatedOptions.forEach(option => {
        option.addEventListener('click', function(e) {
            e.stopPropagation();
            const value = this.getAttribute('data-value');
            
            localStorage.setItem('profile_theme', value);
            
            if (window.themeManager) {
                window.themeManager.switchTheme(value);
            } else {
                console.error('ThemeManager not found');
                localStorage.setItem('selectedTheme', value);
                updateThemeDisplay(value);
            }
            
            updateThemeDisplay(value);
            
            closeAllDropdowns();
        });
    });
}

function updateThemeDisplay(themeId) {
    const themeSetting = document.querySelector('[data-setting="theme"]');
    if (!themeSetting) return;

    const settingValue = themeSetting.querySelector('.setting-value');
    const dropdownOptions = themeSetting.querySelectorAll('.dropdown-option');
    
    if (settingValue) {
        settingValue.textContent = getThemeName(themeId);
    }
    
    dropdownOptions.forEach(option => {
        option.classList.remove('selected');
        if (option.getAttribute('data-value') === themeId) {
            option.classList.add('selected');
        }
    });
}

function getThemeName(themeId) {
    const themeNames = {
        'theme1': 'Минимализм',
        'theme2': 'Мудрость', 
        'theme3': 'Трендовое',
        'theme4': 'Время',
        'theme5': 'Расслабление'
    };
    return themeNames[themeId] || themeId;
}

function closeAllDropdowns() {
    const settingItems = document.querySelectorAll('.setting-item');
    const dropdownOverlay = document.querySelector('.dropdown-overlay');
    
    settingItems.forEach(item => {
        item.classList.remove('active');
    });
    
    if (dropdownOverlay) {
        dropdownOverlay.classList.remove('active');
    }
    
    document.body.classList.remove('dropdown-open');
}

function checkForPeriodReset() {
    const resetDateStr = localStorage.getItem('settings_reset_date');
    const periodValue = localStorage.getItem('profile_period') || 'Постоянно';

    if (periodValue === 'Постоянно' || !resetDateStr) {
        return;
    }

    const resetDate = new Date(resetDateStr);
    const now = new Date();

    if (now > resetDate) {
        resetToDefaultSettings();
    } else {
        const timeLeft = resetDate - now;
        const daysLeft = Math.ceil(timeLeft / (1000 * 60 * 60 * 24));
        console.log(`До сброса настроек осталось: ${daysLeft} дней`);
    }
}

function resetToDefaultSettings() {
    
    const defaultSettings = {
        'category': 'Любая',
        'theme': 'theme1',
        'source': 'Любой',
        'period': 'Постоянно'
    };

    Object.keys(defaultSettings).forEach(setting => {
        const key = `profile_${setting}`;
        const value = defaultSettings[setting];
        localStorage.setItem(key, value);
    });

    if (window.themeManager) {
        window.themeManager.switchTheme('theme1');
    } else {
        localStorage.setItem('selectedTheme', 'theme1');
        localStorage.setItem('profile_theme', 'theme1');
    }

    localStorage.removeItem('settings_reset_date');

    updateAllSettingsDisplay(defaultSettings);
}

function updateAllSettingsDisplay(settings) {
    Object.keys(settings).forEach(setting => {
        const settingElement = document.querySelector(`[data-setting="${setting}"]`);
        if (settingElement) {
            const valueElement = settingElement.querySelector('.setting-value');
            if (valueElement) {
                let displayValue = settings[setting];
                
                if (setting === 'theme') {
                    displayValue = getThemeName(settings[setting]);
                }
                
                valueElement.textContent = displayValue;
                
                const dropdownOptions = settingElement.querySelectorAll('.dropdown-option');
                dropdownOptions.forEach(option => {
                    option.classList.remove('selected');
                    const optionValue = option.getAttribute('data-value');
                    if (optionValue === settings[setting]) {
                        option.classList.add('selected');
                    }
                });
            }
        }
    });
}

function loadSavedSettings() {
    
    const settingElements = document.querySelectorAll('.setting-item');
    settingElements.forEach(element => {
        const settingName = element.getAttribute('data-setting');
        const storageKey = `profile_${settingName}`;
        let savedValue = localStorage.getItem(storageKey);
        
        if (settingName === 'theme' && !savedValue) {
            savedValue = localStorage.getItem('selectedTheme') || 'theme1';
        }
        
        if (savedValue) {
            const valueElement = element.querySelector('.setting-value');
            if (valueElement) {
                let displayValue = savedValue;
                
                if (settingName === 'theme') {
                    displayValue = getThemeName(savedValue);
                }
                
                valueElement.textContent = displayValue;
                
                const dropdownOptions = element.querySelectorAll('.dropdown-option');
                dropdownOptions.forEach(option => {
                    option.classList.remove('selected');
                    const optionValue = option.getAttribute('data-value');
                    if (optionValue === savedValue) {
                        option.classList.add('selected');
                    }
                });
            }
        }
    });
    
    const resetDateStr = localStorage.getItem('settings_reset_date');
    if (resetDateStr) {
        const resetDate = new Date(resetDateStr);
        const now = new Date();
        const timeLeft = resetDate - now;
        
        if (timeLeft > 0) {
            const daysLeft = Math.ceil(timeLeft / (1000 * 60 * 60 * 24));
            console.log(`До сброса настроек осталось: ${daysLeft} дней`);
        }
    }
}

window.addEventListener('themeChanged', function(e) {
    localStorage.setItem('profile_theme', e.detail.theme);
    updateThemeDisplay(e.detail.theme);
});

function initShareButton(buttonId) {
    const shareBtn = document.getElementById(buttonId);
    if (shareBtn) {
        shareBtn.addEventListener('click', function() {
            if (typeof createShareModal === 'function') {
                createShareModal();
            } 
        });
    }
}