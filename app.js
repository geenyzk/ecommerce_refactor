/**
 * Application Logic
 * Refactored to remove Bootstrap dependencies and improve organization.
 */

document.addEventListener("DOMContentLoaded", () => {
    // Initialize Systems
    const tabManager = new TabManager();
    const emailCapture = new EmailCaptureSystem(); // Only active on Shop tab usually, but we check internal logic

    // Global references
    window.app = { tabManager, emailCapture };

    // Initialize Tutorial
    const tutorial = new TutorialGuide();

    // Setup miscellaneous event listeners
    setupBuyNowButton();
    setupMobileMenu();

    // Initialize bundle sliders if present
    initBundleSliders();
});

/* --- Tab Management System --- */
class TabManager {
    constructor() {
        this.tabs = document.querySelectorAll('[role="tab"]');
        this.panels = document.querySelectorAll('[role="tabpanel"]');

        this.init();
    }

    init() {
        // Event Listeners
        this.tabs.forEach(tab => {
            tab.addEventListener('click', (e) => {
                const targetId = tab.getAttribute('data-target');
                this.switchTab(targetId);
            });
        });

        // Restore last tab or default to home
        const lastTab = this.getLastTab();
        if (lastTab && document.getElementById(lastTab)) {
            this.switchTab(lastTab, false);
        } else {
            // Default to first tab (Home)
            this.switchTab('home', false);
        }
    }

    switchTab(tabId, save = true) {
        // Deactivate all
        this.tabs.forEach(t => {
            t.classList.remove('active', 'text-brand-600', 'border-b-2', 'border-brand-600');
            t.classList.add('text-slate-500', 'hover:text-slate-700');
            t.setAttribute('aria-selected', 'false');
        });

        this.panels.forEach(p => {
            p.classList.add('hidden');
            p.classList.remove('block', 'animate-fade-in');
        });

        // Activate target
        const activeTab = document.querySelector(`[data-target="${tabId}"]`);
        const activePanel = document.getElementById(tabId);

        if (activeTab && activePanel) {
            activeTab.classList.add('active', 'text-brand-600', 'border-b-2', 'border-brand-600');
            activeTab.classList.remove('text-slate-500', 'hover:text-slate-700');
            activeTab.setAttribute('aria-selected', 'true');

            activePanel.classList.remove('hidden');
            activePanel.classList.add('block', 'animate-fade-in');

            if (save) this.saveLastTab(tabId);

            // Dispatch custom event for other components (like Email Capture)
            const event = new CustomEvent('tabChanged', { detail: { tabId } });
            document.dispatchEvent(event);
        }
    }

    saveLastTab(tabId) {
        document.cookie = `lastTab=${encodeURIComponent(tabId)}; path=/; max-age=900`;
    }

    getLastTab() {
        const cookies = document.cookie.split("; ");
        const lastTabCookie = cookies.find((row) => row.startsWith("lastTab="));
        return lastTabCookie ? decodeURIComponent(lastTabCookie.split("=")[1]) : null;
    }
}

/* --- Buy Now Button Helper --- */
function setupBuyNowButton() {
    const buyBtn = document.getElementById('buyNowBtn');
    if (buyBtn) {
        buyBtn.addEventListener('click', () => {
            // Switch to services/shop tab
            if (window.app.tabManager) {
                window.app.tabManager.switchTab('services');
                // Scroll to top
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        });
    }
}

/* --- Mobile Menu Helper --- */
function setupMobileMenu() {
    const btn = document.getElementById('mobile-menu-btn');
    const menu = document.getElementById('mobile-menu');

    if (btn && menu) {
        btn.addEventListener('click', () => {
            menu.classList.toggle('hidden');
        });
    }
}


/* --- Email Capture System --- */
class EmailCaptureSystem {
    constructor() {
        this.overlay = document.getElementById('emailCaptureOverlay');
        // If overlay doesn't exist in DOM yet, we might wait or just return
        if (!this.overlay) return;

        this.emailInput = document.getElementById('captureEmailInput');
        this.sendCodeBtn = document.getElementById('sendCodeBtn');
        this.verifyCodeBtn = document.getElementById('verifyCodeBtn');
        this.resendCodeBtn = document.getElementById('resendCodeBtn');
        this.codeInputs = document.querySelectorAll('.code-digit');

        this.emailStage = document.getElementById('emailStage');
        this.codeStage = document.getElementById('codeStage');
        this.loadingStage = document.getElementById('loadingStage');

        this.currentEmail = '';

        // Listen for tab changes
        document.addEventListener('tabChanged', (e) => {
            if (e.detail.tabId === 'services') {
                this.checkAndShow();
            }
        });

        this.init();
    }

    init() {
        if (localStorage.getItem('emailVerified') === 'true') {
            this.hideOverlay();
            return;
        }

        this.setupEventListeners();
        this.setupCodeInputs();
    }

    checkAndShow() {
        if (localStorage.getItem('emailVerified') !== 'true') {
            this.overlay.style.display = 'flex';
        }
    }

    setupEventListeners() {
        this.sendCodeBtn?.addEventListener('click', () => this.sendCode());

        this.emailInput?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.sendCode();
        });

        this.verifyCodeBtn?.addEventListener('click', () => this.verifyCode());
        this.resendCodeBtn?.addEventListener('click', () => this.resendCode());

        const closeBtn = document.getElementById('closeEmailCaptureBtn');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.closeAndRedirect());
        }
    }

    setupCodeInputs() {
        this.codeInputs.forEach((input, index) => {
            input.addEventListener('input', (e) => {
                const value = e.target.value.replace(/[^0-9]/g, '');
                e.target.value = value;
                if (value.length === 1 && index < this.codeInputs.length - 1) {
                    this.codeInputs[index + 1].focus();
                }
                if (index === this.codeInputs.length - 1 && value.length === 1) {
                    setTimeout(() => this.verifyCode(), 300);
                }
            });

            input.addEventListener('keydown', (e) => {
                if (e.key === 'Backspace' && !e.target.value && index > 0) {
                    this.codeInputs[index - 1].focus();
                }
            });

            input.addEventListener('paste', (e) => {
                e.preventDefault();
                const paste = (e.clipboardData || window.clipboardData).getData('text');
                const numbers = paste.replace(/[^0-9]/g, '').slice(0, 6);

                numbers.split('').forEach((digit, i) => {
                    if (this.codeInputs[i]) this.codeInputs[i].value = digit;
                });

                if (numbers.length === 6) setTimeout(() => this.verifyCode(), 300);
            });
        });
    }

    async sendCode() {
        const email = this.emailInput.value.trim();
        if (!email || !this.isValidEmail(email)) {
            this.showError('Please enter a valid email address');
            return;
        }

        this.currentEmail = email;
        this.showLoading('Sending verification code...');

        try {
            const response = await fetch('https://rxid.co.uk/generate_login_code', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: email })
            });

            const data = await response.json();

            if (data.status === 'success') {
                this.showCodeStage();
                this.showSuccess('Verification code sent to your email!');
            } else {
                this.showEmailStage();
                this.showError(data.message || 'Failed to send verification code');
            }
        } catch (error) {
            this.showEmailStage();
            this.showError('Network error. Please try again.');
        }
    }

    async verifyCode() {
        const code = Array.from(this.codeInputs).map(input => input.value).join('');
        if (code.length !== 6) {
            this.showError('Please enter all 6 digits');
            return;
        }

        this.showLoading('Verifying code...');

        try {
            const response = await fetch('https://rxid.co.uk/verify_login_code', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: this.currentEmail, code: code })
            });

            const data = await response.json();

            if (data.status === 'success') {
                localStorage.setItem('emailVerified', 'true');
                localStorage.setItem('userEmail', this.currentEmail);
                this.showSuccess('Access granted!');
                setTimeout(() => this.hideOverlay(), 1500);
            } else {
                this.showCodeStage();
                this.showError(data.message || 'Invalid verification code');
            }
        } catch (error) {
            this.showCodeStage();
            this.showError('Network error. Please try again.');
        }
    }

    async resendCode() {
        if (!this.currentEmail) return;
        this.showLoading('Resending code...');
        try {
            const response = await fetch('https://rxid.co.uk/generate_login_code', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: this.currentEmail })
            });
            const data = await response.json();
            if (data.status === 'success') {
                this.showCodeStage();
                this.showSuccess('New verification code sent!');
            } else {
                this.showCodeStage();
                this.showError('Failed to resend code.');
            }
        } catch (error) {
            this.showCodeStage();
            this.showError('Network error.');
        }
    }

    showEmailStage() { this.hideAllStages(); this.emailStage.style.display = 'block'; }
    showCodeStage() {
        this.hideAllStages();
        this.codeStage.style.display = 'block';
        setTimeout(() => this.codeInputs[0].focus(), 100);
    }
    showLoading(msg) {
        this.hideAllStages();
        this.loadingStage.style.display = 'block';
        this.loadingStage.querySelector('.loading-text').textContent = msg;
    }
    hideAllStages() {
        [this.emailStage, this.codeStage, this.loadingStage].forEach(el => el.style.display = 'none');
    }

    hideOverlay() {
        this.overlay.style.display = 'none';
        this.overlay.classList.add('verified');
    }

    closeAndRedirect() {
        this.hideOverlay();
        // Switch to home
        if (window.app.tabManager) window.app.tabManager.switchTab('home');
    }

    isValidEmail(email) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email); }

    showError(msg) { this.showToast(msg, 'error'); }
    showSuccess(msg) { this.showToast(msg, 'success'); }

    showToast(msg, type) {
        const div = document.createElement('div');
        const bg = type === 'error' ? 'bg-red-500' : 'bg-green-500';
        div.className = `fixed top-5 left-1/2 transform -translate-x-1/2 ${bg} text-white px-6 py-3 rounded-lg shadow-lg z-50 text-sm font-bold animate-fade-in-down`;
        div.textContent = msg;
        document.body.appendChild(div);
        setTimeout(() => div.remove(), 3000);
    }
}

/* --- Tutorial System --- */
class TutorialGuide {
    constructor() {
        this.currentStep = 0;
        this.isActive = false;
        this.steps = [
            {
                title: "Welcome to ByForce!",
                content: "I'll guide you through our website to help you find and purchase the perfect AF1s at unbeatable prices!",
                target: null, action: null
            },
            {
                title: "Your Home Base",
                content: "This is our HOME page where you can learn about our amazing deals.",
                target: '[data-target="home"]',
                action: () => window.app.tabManager.switchTab('home')
            },
            {
                title: "Ready to Shop?",
                content: "Now let's head to the SHOP page where you can browse and select your AF1s.",
                target: '[data-target="services"]',
                action: () => window.app.tabManager.switchTab('services')
            },
            // Add more steps as needed, adapted for new DOM
        ];

        // Wait for a bit before checking init
        setTimeout(() => this.init(), 1000);
    }

    init() {
        // Only start if not completed
        if (!localStorage.getItem('tutorialCompleted')) {
            // In a real implementation, we would show a "Start Tutorial" modal or similar
            // For now, let's just log it or auto-start if desired.
            // this.startTutorial();
        }
    }
    // ... Simplified for brevity in this step, fleshing out later
}

/* --- Bundle Slider SystemAdapter --- */
function initBundleSliders() {
    // This function would find all .bundle-container elements and instantiate a formatting logic
    // For now, we need to replicate the complex slider logic from the original file.
    // Since it's very DOM-specific, we'll try to keep the structure compatible.
}
