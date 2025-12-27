class ThemeManager {
    constructor() {
        this.currentTheme = 'theme1';
        this.themeStylesheet = document.getElementById('theme-stylesheet');
        this.activeThemeManager = null;
        this.init();
    }

    init() {
        this.loadSavedTheme();
        
        if (window.location.pathname.includes('profile.html')) {
            this.initThemeSelector();
        }
    }

    loadSavedTheme() {
        const savedTheme = localStorage.getItem('selectedTheme') || 'theme1';
        
        this.currentTheme = savedTheme;
        
        if (this.isMainPage()) {
            this.applyTheme(savedTheme);
        } else {
            this.loadThemeCSSOnly(savedTheme);
        }
       
        this.updateProfileSetting(savedTheme);
    }

    isMainPage() {
        const path = window.location.pathname;
        const isMainPage = path === '/' || 
                           path.endsWith('index.html') || 
                           path.endsWith('/');
        return isMainPage;
    }

    loadThemeCSSOnly(themeId) {
        const themePath = `/themes/${themeId}/${themeId}.css`;
        
        if (this.themeStylesheet) {
            this.themeStylesheet.href = themePath;
        }
    }

    initThemeSelector() {
        const themeSetting = document.querySelector('[data-setting="theme"]');
        if (!themeSetting) {
            return;
        }

        this.markSelectedTheme();
    }

    markSelectedTheme() {
        const themeSetting = document.querySelector('[data-setting="theme"]');
        if (!themeSetting) return;

        const dropdownOptions = themeSetting.querySelectorAll('.dropdown-option');
        const settingValue = themeSetting.querySelector('.setting-value');
        const savedTheme = localStorage.getItem('selectedTheme') || 'theme1';
        
        dropdownOptions.forEach(option => {
            option.classList.remove('selected');
            if (option.getAttribute('data-value') === savedTheme) {
                option.classList.add('selected');
                
                if (settingValue) {
                    settingValue.textContent = this.getThemeName(savedTheme);
                }
            }
        });
    }

    applyTheme(themeId) {
        return new Promise((resolve) => {
            try {
                this.saveCurrentQuote();
                
                if (!this.isMainPage()) {
                    this.loadThemeCSSOnly(themeId);
                    this.currentTheme = themeId;
                    resolve(themeId);
                    return;
                }
                
                this.cleanupActiveTheme();
                
                this.applyThemeCSS(themeId).then(() => {
                    this.loadAndInitializeThemeJS(themeId).then(() => {
                        this.currentTheme = themeId;
                        
                        setTimeout(() => {
                            this.restoreCurrentQuote();
                        }, 100);
                        
                        resolve(themeId);
                    }).catch(error => {
                        if (themeId !== 'theme1') {
                            this.applyTheme('theme1').then(resolve);
                        } else {
                            this.currentTheme = themeId;
                            
                            setTimeout(() => {
                                this.restoreCurrentQuote();
                            }, 100);
                            
                            resolve(themeId);
                        }
                    });
                });
                
            } catch (error) {
                console.error('ThemeManager: Ошибка применения темы:', error);
                this.applyTheme('theme1').then(resolve);
            }
        });
    }

    saveCurrentQuote() {
        try {
            const quoteText = document.getElementById('quote-text');
            const quoteAuthor = document.getElementById('quote-author');
            const quoteCategory = document.getElementById('quote-category');
            const quoteSource = document.getElementById('quote-source');
            
            if (quoteText && quoteText.textContent && quoteText.textContent !== 'Загрузка...') {
                const quoteData = {
                    quote: quoteText.textContent.replace(/^"|"$/g, ''), 
                    author: quoteAuthor ? quoteAuthor.textContent.replace(/^— /, '') : '',
                    category: quoteCategory ? quoteCategory.textContent : '',
                    source: quoteSource ? quoteSource.textContent : '',
                    savedAt: new Date().toISOString()
                };
                
                sessionStorage.setItem('tempQuoteBeforeThemeChange', JSON.stringify(quoteData));
            }
        } catch (error) {
            console.error('Ошибка сохранения цитаты перед сменой темы:', error);
        }
    }

    restoreCurrentQuote() {
        try {
            const savedQuote = sessionStorage.getItem('tempQuoteBeforeThemeChange');
            if (!savedQuote) return;
            
            const quoteData = JSON.parse(savedQuote);
            const quoteText = document.getElementById('quote-text');
            const quoteAuthor = document.getElementById('quote-author');
            const quoteCategory = document.getElementById('quote-category');
            const quoteSource = document.getElementById('quote-source');
            
            if (quoteText) {
                quoteText.textContent = `"${quoteData.quote}"`;
            }
            
            if (quoteAuthor && quoteData.author) {
                quoteAuthor.textContent = `— ${quoteData.author}`;
            }
            
            if (quoteCategory && quoteData.category) {
                quoteCategory.textContent = quoteData.category;
            }
            
            if (quoteSource && quoteData.source) {
                quoteSource.textContent = quoteData.source;
            }
            
            sessionStorage.removeItem('tempQuoteBeforeThemeChange');
            
        } catch (error) {
            console.error('Ошибка восстановления цитаты после смены темы:', error);
        }
    }

    applyThemeCSS(themeId) {
        return new Promise((resolve) => {
            const themePath = `/themes/${themeId}/${themeId}.css`;
            
            if (this.themeStylesheet) {
                this.themeStylesheet.href = themePath;
            }
            
            setTimeout(() => {
                resolve();
            }, 100);
        });
    }

    loadAndInitializeThemeJS(themeId) {
        return new Promise((resolve, reject) => {
            const themeJSPath = `/themes/${themeId}/${themeId}.js`;
            
            const existingScript = document.querySelector(`script[src="${themeJSPath}"]`);
            if (existingScript) {
                existingScript.remove();
            }
            
            const script = document.createElement('script');
            script.src = themeJSPath;
            script.type = 'text/javascript';
            
            script.onload = () => {

                setTimeout(() => {
                    this.initializeThemeManager(themeId);
                    resolve();
                }, 200);
            };
            
            script.onerror = (error) => {
                console.error(`Ошибка загрузки JS темы ${themeId}:`, error);
                reject(error);
            };
            
            document.head.appendChild(script);
        });
    }

    initializeThemeManager(themeId) {
        
        switch(themeId) {
            case 'theme1':
                if (window.Theme1Manager) {
                    this.activeThemeManager = new window.Theme1Manager();
                }
                break;
                
            case 'theme2':
                if (window.Theme2Manager) {
                    this.activeThemeManager = new window.Theme2Manager();
                }
                break;
                    
            case 'theme3':
                if (window.Theme3Manager) {
                    this.activeThemeManager = new window.Theme3Manager();
                }
                break;
            case 'theme4':
                if (window.Theme4Manager) {
                    this.activeThemeManager = new window.Theme4Manager();
                }
                break;
            case 'theme5':
                if (window.Theme5Manager) {
                    this.activeThemeManager = new window.Theme5Manager();
                }
                break; 
            default:
                console.log('Для этой темы нет специального менеджера');
        }
    }

    cleanupActiveTheme() {

        if (this.activeThemeManager && typeof this.activeThemeManager.cleanup === 'function') {
            this.activeThemeManager.cleanup();
            this.activeThemeManager = null;
        }
        
        const dynamicStyles = document.querySelectorAll('style[data-dynamic-theme]');
        dynamicStyles.forEach(style => {
            style.remove();
        });
        
        const themeElements = document.querySelectorAll('[data-theme-element="true"]');
        themeElements.forEach(el => {
            el.remove();
        });
        
        this.restoreHiddenElements();
    }

    restoreHiddenElements() {
        const elementsToRestore = [
            '.quote-actions',
            '.action-btn',
            '#progress-text',
            '#scrollTopBtn'
        ];
        
        elementsToRestore.forEach(selector => {
            const elements = document.querySelectorAll(selector);
            elements.forEach(el => {
                el.style.display = '';
                el.style.opacity = '';
                el.style.visibility = '';
            });
        });
        
        const quoteSelectors = ['.quote-container', '#quote-card', '.quote-card'];
        quoteSelectors.forEach(selector => {
            const quoteBlock = document.querySelector(selector);
            if (quoteBlock) {
                quoteBlock.style.cssText = '';
            }
        });
    }

    switchTheme(themeId) {
        if (!themeId || themeId === this.currentTheme) {
            return;
        }

        localStorage.setItem('selectedTheme', themeId);
        
        this.applyTheme(themeId).then(() => {
            this.updateProfileSetting(themeId);
            
            window.dispatchEvent(new CustomEvent('themeChanged', {
                detail: { theme: themeId }
            }));
        });
    }

    updateProfileSetting(themeId) {
        if (!window.location.pathname.includes('profile.html')) return;
        
        const themeSetting = document.querySelector('[data-setting="theme"]');
        if (!themeSetting) return;

        const settingValue = themeSetting.querySelector('.setting-value');
        const dropdownOptions = themeSetting.querySelectorAll('.dropdown-option');
        
        if (settingValue) {
            settingValue.textContent = this.getThemeName(themeId);
        }
        
        dropdownOptions.forEach(option => {
            option.classList.remove('selected');
            if (option.getAttribute('data-value') === themeId) {
                option.classList.add('selected');
            }
        });
    }

    getThemeName(themeId) {
        const themeNames = {
            'theme1': 'Минимализм',
            'theme2': 'Мудрость', 
            'theme3': 'Трендовое',
            'theme4': 'Время',
            'theme5': 'Расслабление'
        };
        return themeNames[themeId] || themeId;
    }

    getCurrentTheme() {
        return this.currentTheme;
    }
}

window.themeManager = new ThemeManager();

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        console.log('ThemeManager: Страница загружена, менеджер готов');
    });
}