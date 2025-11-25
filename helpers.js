// Utility Helper Functions

export const generateId = () => Math.random().toString(36).substr(2, 9);
export const timestamp = () => Date.now();

export const getUserId = () => {
    let id = localStorage.getItem('miro_user_id');
    if(!id) { 
        id = 'user_' + generateId(); 
        localStorage.setItem('miro_user_id', id); 
    }
    return id;
};

// XSS Protection - Escape HTML
export const escapeHtml = (text) => {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
};

// Sanitize HTML input
export const sanitizeHtml = (html) => {
    const temp = document.createElement('div');
    temp.textContent = html;
    return temp.innerHTML;
};

// Debounce function for performance
export const debounce = (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
};

// Throttle function
export const throttle = (func, limit) => {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
};
