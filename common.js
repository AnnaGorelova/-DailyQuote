function showNotification(message, type = 'info') {
    
    const existingNotification = document.querySelector('.copy-notification');
    if (existingNotification) {
        document.body.removeChild(existingNotification);
    }
    
    const notification = document.createElement('div');
    notification.className = 'copy-notification';
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (document.body.contains(notification)) {
            document.body.removeChild(notification);
        }
    }, 2000);
}

function copyToClipboard(text) {
    navigator.clipboard.writeText(text)
        .then(() => {
            showNotification('Ссылка скопирована в буфер обмена!'); 
        })
        .catch(err => {
            console.error('Ошибка при копировании: ', err);
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            try {
                document.execCommand('copy');
                showNotification('Ссылка скопирована в буфер обмена!'); 
            } catch (e) {
                prompt('Скопируйте ссылку:', text);
            }
            document.body.removeChild(textArea);
        });
}

function shareToVK(url, text = 'Откройте для себя мудрые мысли каждый день') {
    const vkUrl = `https://vk.com/share.php?url=${encodeURIComponent(url)}&title=${encodeURIComponent(text)}`;
    window.open(vkUrl, '_blank', 'width=600,height=400');
}

function shareToTelegram(url, text = 'Откройте для себя мудрые мысли каждый день') {
    const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
    window.open(telegramUrl, '_blank', 'width=600,height=400');
}

function createShareModal(shareUrl = window.location.origin, shareText = 'Откройте для себя мудрые мысли каждый день') {
    const dropdownOverlay = document.querySelector('.dropdown-overlay');
    if (dropdownOverlay) {
        const settingItems = document.querySelectorAll('.setting-item');
        settingItems.forEach(item => {
            item.classList.remove('active');
        });
        dropdownOverlay.classList.remove('active');
        document.body.classList.remove('dropdown-open');
    }
    
    const existingModal = document.querySelector('.share-modal');
    if (existingModal) {
        document.body.removeChild(existingModal);
    }
    
    const shareModal = document.createElement('div');
    shareModal.className = 'share-modal';
    shareModal.innerHTML = `
        <div class="share-modal-content">
            <div class="share-modal-header">
                <h3>Поделиться сайтом</h3>
                <button class="close-share-modal">&times;</button>
            </div>
            <div class="share-options">
                <button class="share-option" data-platform="vk">
                    <span>Поделиться в VK</span>
                </button>
                <button class="share-option" data-platform="telegram">
                    <span>Поделиться в Telegram</span>
                </button>
                <button class="share-option" data-platform="copy">
                    <span>Скопировать ссылку</span>
                </button>
            </div>
        </div>
        <div class="share-modal-overlay"></div>
    `;
    
    document.body.appendChild(shareModal);
    
    function closeShareModal() {
        if (document.body.contains(shareModal)) {
            document.removeEventListener('keydown', handleEscape);
            document.body.removeChild(shareModal);
        }
    }
    
    const closeBtn = shareModal.querySelector('.close-share-modal');
    const overlay = shareModal.querySelector('.share-modal-overlay');
    
    closeBtn.replaceWith(closeBtn.cloneNode(true));
    overlay.replaceWith(overlay.cloneNode(true));
    
    const newCloseBtn = shareModal.querySelector('.close-share-modal');
    const newOverlay = shareModal.querySelector('.share-modal-overlay');
    
    newCloseBtn.addEventListener('click', closeShareModal);
    newOverlay.addEventListener('click', closeShareModal);
    
    function handleEscape(e) {
        if (e.key === 'Escape') {
            closeShareModal();
        }
    }
    
    document.addEventListener('keydown', handleEscape);
    
    const shareOptions = shareModal.querySelectorAll('.share-option');
    
    shareOptions.forEach(option => {
        option.replaceWith(option.cloneNode(true));
    });
    
    const newShareOptions = shareModal.querySelectorAll('.share-option');
    
    newShareOptions.forEach(option => {
        option.addEventListener('click', function() {
            const platform = this.getAttribute('data-platform');
            
            switch(platform) {
                case 'vk':
                    shareToVK(shareUrl, shareText);
                    break;
                case 'telegram':
                    shareToTelegram(shareUrl, shareText);
                    break;
                case 'copy':
                    copyToClipboard(shareUrl);
                    break;
            }
            
            closeShareModal();
        });
    });
    
    return shareModal;
}

function initScrollToTop() {
    const scrollTopBtn = document.getElementById('scrollTopBtn');
    if (!scrollTopBtn) return;
    
    function toggleScrollTopButton() {
        const scrollPosition = window.scrollY;
        const documentHeight = document.documentElement.scrollHeight;
        const windowHeight = window.innerHeight;
        
        const needsScrollButton = documentHeight > windowHeight + 100;
        
        if (!needsScrollButton) {
            scrollTopBtn.style.display = 'none';
            return;
        } else {
            scrollTopBtn.style.display = 'flex';
        }
        
        if (scrollPosition > (documentHeight - windowHeight - 250)) {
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
    window.addEventListener('resize', toggleScrollTopButton);
    toggleScrollTopButton();
}

window.ProfileSettings = {
    getSettings: function() {
        return {
            category: localStorage.getItem('profile_category') || 'Любая',
            source: localStorage.getItem('profile_source') || 'Любой',
            period: localStorage.getItem('profile_period') || 'Постоянно',
            theme: localStorage.getItem('profile_theme') || 'theme1'
        };
    },
    
    updateSetting: function(settingName, value) {
        localStorage.setItem(`profile_${settingName}`, value);
        
        if (settingName === 'category' || settingName === 'source') {
            this.notifyQuoteUpdate();
        }
    },
    
    notifyQuoteUpdate: function() {
        const event = new CustomEvent('profileSettingsUpdated');
        window.dispatchEvent(event);
    }
};