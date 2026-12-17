/**
 * ===================================================
 * WALLET - CLIENT APPLICATION LOGIC
 * Minimalist Dark & Light Theme UI
 * ===================================================
 */

// DOM Elements: Header & User
const userDisplay = document.getElementById('user-display');
const userAvatarInitial = document.getElementById('user-avatar-initial');
const userMenuBtn = document.getElementById('user-menu-btn');
const userDropdown = document.getElementById('user-dropdown');
const headerSearchInput = document.getElementById('header-search-input');
const openAccountBtn = document.getElementById('open-account-btn');
const openChangePasswordBtn = document.getElementById('open-change-password-btn');
const openBinFromMenu = document.getElementById('open-bin-from-menu');

// Account Modal Elements
const accountModal = document.getElementById('account-modal');
const closeAccountBtn = document.getElementById('close-account-btn');
const modalAvatarInitial = document.getElementById('modal-avatar-initial');
const modalUsername = document.getElementById('modal-username');
const modalEmail = document.getElementById('modal-email');
const dropdownUsername = document.getElementById('dropdown-username');
const dropdownEmail = document.getElementById('dropdown-email');
const changePasswordForm = document.getElementById('change-password-form');
const currentPasswordInput = document.getElementById('current-password');
const newPasswordInput = document.getElementById('new-password');
const confirmNewPasswordInput = document.getElementById('confirm-new-password');
const passwordAlertBox = document.getElementById('password-alert-box');
const passwordAlertText = document.getElementById('password-alert-text');
const submitChangePasswordBtn = document.getElementById('submit-change-password-btn');
const changePwdBtnContent = document.getElementById('change-pwd-btn-content');

// Session / Devices Elements
const sessionsList = document.getElementById('sessions-list');
const deviceCountBadge = document.getElementById('device-count-badge');
const sessionAlertBox = document.getElementById('session-alert-box');
const sessionAlertText = document.getElementById('session-alert-text');
const logoutAllOtherBtn = document.getElementById('logout-all-other-btn');

// DOM Elements: Summary Cards
const balanceEl = document.getElementById('total-balance');
const incomeEl = document.getElementById('total-income');
const expenseEl = document.getElementById('total-expense');

// DOM Elements: Month & Period Selector Bar
const monthBarCurrentLabel = document.getElementById('month-bar-current-label');
const btnQuickThisMonth = document.getElementById('btn-quick-this-month');
const btnQuickEntireYear = document.getElementById('btn-quick-entire-year');
const btnQuickLifetime = document.getElementById('btn-quick-lifetime');
const monthRibbonPrev = document.getElementById('month-ribbon-prev');
const monthRibbonNext = document.getElementById('month-ribbon-next');
const monthRibbon = document.getElementById('month-ribbon');
const dashboardYearSelect = document.getElementById('dashboard-year-select');

// DOM Elements: Card Subtitles
const cardBalanceSubtitle = document.getElementById('card-balance-subtitle');
const cardIncomeSubtitle = document.getElementById('card-income-subtitle');
const cardExpenseSubtitle = document.getElementById('card-expense-subtitle');

// DOM Elements: Form
const form = document.getElementById('transaction-form');
const textInput = document.getElementById('text');
const amountInput = document.getElementById('amount');
const categoryInput = document.getElementById('category');
const dateInput = document.getElementById('date');
const btnTypeIncome = document.getElementById('btn-type-income');
const btnTypeExpense = document.getElementById('btn-type-expense');

// DOM Elements: History & Controls
const historyList = document.getElementById('list');
const historySearch = document.getElementById('history-search');
const historySort = document.getElementById('history-sort');
const filterPillAll = document.getElementById('filter-pill-all');
const filterPillIncome = document.getElementById('filter-pill-income');
const filterPillExpense = document.getElementById('filter-pill-expense');
const historyEmptyState = document.getElementById('history-empty-state');
const deleteAllBtn = document.getElementById('delete-all-btn');

// DOM Elements: Sidebar & Recycle Bin
const toggleSidebarBtn = document.getElementById('toggle-sidebar');
const closeSidebarBtn = document.getElementById('close-sidebar');
const sidebar = document.getElementById('sidebar');
const overlay = document.getElementById('overlay');
const yearSelect = document.getElementById('year-select');
const monthList = document.getElementById('month-list');
const periodLifetime = document.getElementById('period-lifetime');
const periodEntireYear = document.getElementById('period-entire-year');
const sideTypeAll = document.getElementById('side-type-all');
const sideTypeInc = document.getElementById('side-type-inc');
const sideTypeExp = document.getElementById('side-type-exp');
const sidebarCategorySelect = document.getElementById('sidebar-category-select');

const openBinBtn = document.getElementById('open-bin-btn');
const closeBinBtn = document.getElementById('close-bin-btn');
const binModal = document.getElementById('bin-modal');
const binList = document.getElementById('bin-list');
const binEmptyMsg = document.getElementById('bin-empty-msg');

// DOM Elements: Widgets & Charts
const chartEmptyState = document.getElementById('chart-empty-state');
const breakdownEmptyState = document.getElementById('breakdown-empty-state');
const donutCenterStat = document.getElementById('donut-center-stat');
const donutTotalSpent = document.getElementById('donut-total-spent');
const categoryLegend = document.getElementById('category-legend');

const budgetTargetDisplay = document.getElementById('budget-target-display');
const budgetPercentEl = document.getElementById('budget-percent');
const budgetProgressEl = document.getElementById('budget-progress');
const budgetRemainingText = document.getElementById('budget-remaining-text');
const budgetStatusPill = document.getElementById('budget-status-pill');
const budgetStatusMessage = document.getElementById('budget-status-message');

const recentList = document.getElementById('recent-list');
const miniCalendar = document.getElementById('mini-calendar');
const calMonthTitle = document.getElementById('cal-month-title');
const calPrevMonth = document.getElementById('cal-prev-month');
const calNextMonth = document.getElementById('cal-next-month');
const dayBreakdownTitle = document.getElementById('day-breakdown-title');
const dayTransactionsList = document.getElementById('day-transactions-list');
const dayTransTotal = document.getElementById('day-trans-total');

// Global Application State
let transactions = [];
let deletedTransactions = [];

let currentDate = new Date();
let selectedYear = currentDate.getFullYear();
let selectedMonth = currentDate.getMonth(); // 0-11, 'all', or 'lifetime'
let selectedDashboardDate = null; // 'YYYY-MM-DD' or null

// Calendar view month & year
let calViewYear = currentDate.getFullYear();
let calViewMonth = currentDate.getMonth();

let historyTypeFilter = 'all'; // 'all', 'income', 'expense'
let historySearchTerm = '';
let historySortOption = 'newest';
let sidebarCategoryFilter = '';

let chartTimeRange = '1Y'; // '7D', '1M', '3M', '6M', '1Y', 'ALL'

let incomeExpenseChart = null;
let expenseChart = null;

const API_URL = (typeof window !== 'undefined' && typeof window.apiUrl === 'function')
    ? window.apiUrl('/api/transactions')
    : '/api/transactions';

// Category Definitions with Icons and Clean Minimalist Colors
const CATEGORY_MAP = {
    'Food': { icon: 'fa-utensils', color: '#EA580C', label: 'Food & Dining' },
    'Transport': { icon: 'fa-car', color: '#2563EB', label: 'Transportation' },
    'Shopping': { icon: 'fa-bag-shopping', color: '#DC2626', label: 'Shopping' },
    'Bills': { icon: 'fa-receipt', color: '#CA8A04', label: 'Bills & Utilities' },
    'Entertainment': { icon: 'fa-film', color: '#0284C7', label: 'Entertainment' },
    'Health': { icon: 'fa-heart-pulse', color: '#16A34A', label: 'Health & Fitness' },
    'Investment': { icon: 'fa-arrow-trend-up', color: '#0D9488', label: 'Investment' },
    'Salary': { icon: 'fa-briefcase', color: '#15803D', label: 'Salary/Income' },
    'General': { icon: 'fa-wallet', color: '#64748B', label: 'General' }
};

function getCategoryInfo(cat) {
    return CATEGORY_MAP[cat] || { icon: 'fa-tag', color: '#71717A', label: cat || 'General' };
}

// Currency Formatter
function formatCurrency(amount) {
    const num = Math.abs(Number(amount) || 0);
    return '₹' + num.toLocaleString('en-IN', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    });
}

// Date Formatter: "Sep 5, 2026"
function formatDateMedium(dateVal) {
    if (!dateVal) return '';
    const d = new Date(dateVal);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// ===================================================
// DATA FETCHING (PRESERVED BACKEND ENDPOINTS)
// ===================================================
async function getTransactions() {
    try {
        const token = localStorage.getItem('token');
        const res = await fetch(API_URL, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (res.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = 'login.html';
            return;
        }

        const data = await res.json();
        transactions = data.data || [];

        await getDeletedTransactions();
        init();
    } catch (err) {
        console.error('Error fetching transactions:', err);
    }
}

async function getDeletedTransactions() {
    try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/bin`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        const data = await res.json();
        deletedTransactions = data.data || [];
    } catch (err) {
        console.error('Error fetching recycle bin:', err);
    }
}

// ===================================================
// USER PROFILE & ACCOUNT MODAL
// ===================================================
function initUserProfile() {
    let user = null;
    try {
        user = JSON.parse(localStorage.getItem('user'));
    } catch (e) {
        user = null;
    }

    if (!user || !user.username) {
        if (userDisplay) userDisplay.innerText = 'Welcome, Guest';
        if (userAvatarInitial) userAvatarInitial.innerText = 'G';
        if (modalAvatarInitial) modalAvatarInitial.innerText = 'G';
        if (modalUsername) modalUsername.innerText = 'Guest';
        if (modalEmail) modalEmail.innerText = '';
        if (dropdownUsername) dropdownUsername.innerText = 'Guest';
        if (dropdownEmail) dropdownEmail.innerText = '';
        return;
    }

    const initial = (user.username.charAt(0) || 'U').toUpperCase();
    if (userDisplay) userDisplay.innerText = `Welcome, ${user.username}`;
    if (userAvatarInitial) userAvatarInitial.innerText = initial;
    if (modalAvatarInitial) modalAvatarInitial.innerText = initial;
    if (modalUsername) modalUsername.innerText = user.username;
    if (modalEmail) modalEmail.innerText = user.email || '';
    if (dropdownUsername) dropdownUsername.innerText = user.username;
    if (dropdownEmail) dropdownEmail.innerText = user.email || '';
}

if (userMenuBtn) {
    userMenuBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const notifDd = document.getElementById('notification-dropdown');
        if (notifDd) {
            notifDd.classList.remove('show');
            notifDd.classList.remove('active');
        }
        userDropdown.classList.toggle('show');
    });

    window.addEventListener('click', (e) => {
        if (!userMenuBtn.contains(e.target) && !userDropdown.contains(e.target)) {
            userDropdown.classList.remove('show');
        }
    });
}

// Open / Close Manage Account Modal
if (openAccountBtn) {
    openAccountBtn.addEventListener('click', (e) => {
        e.preventDefault();
        userDropdown.classList.remove('show');
        accountModal.classList.add('active');
        loadActiveSessions();
    });
}
if (openChangePasswordBtn) {
    openChangePasswordBtn.addEventListener('click', (e) => {
        e.preventDefault();
        userDropdown.classList.remove('show');
        accountModal.classList.add('active');
        loadActiveSessions();
        if (currentPasswordInput) {
            setTimeout(() => currentPasswordInput.focus(), 100);
        }
    });
}
if (closeAccountBtn) {
    closeAccountBtn.addEventListener('click', () => {
        accountModal.classList.remove('active');
    });
}

// Password toggle buttons in account modal
document.querySelectorAll('#account-modal .password-toggle-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-target');
        const input = document.getElementById(targetId);
        if (input) {
            const isPassword = input.type === 'password';
            input.type = isPassword ? 'text' : 'password';
            const icon = btn.querySelector('i');
            if (icon) {
                icon.className = isPassword ? 'fa-regular fa-eye-slash' : 'fa-regular fa-eye';
            }
        }
    });
});

// Change Password form submission
if (changePasswordForm) {
    changePasswordForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const currentPassword = currentPasswordInput ? currentPasswordInput.value : '';
        const newPassword = newPasswordInput ? newPasswordInput.value : '';
        const confirmNewPassword = confirmNewPasswordInput ? confirmNewPasswordInput.value : '';

        // Reset alert box
        if (passwordAlertBox) {
            passwordAlertBox.className = 'alert-clean-danger';
            passwordAlertBox.style.display = 'none';
        }

        if (!currentPassword || !newPassword || !confirmNewPassword) {
            if (passwordAlertText && passwordAlertBox) {
                passwordAlertText.textContent = 'Please fill in all password fields';
                passwordAlertBox.style.display = 'flex';
            }
            return;
        }

        if (newPassword.length < 6) {
            if (passwordAlertText && passwordAlertBox) {
                passwordAlertText.textContent = 'New password must be at least 6 characters long';
                passwordAlertBox.style.display = 'flex';
            }
            return;
        }

        if (newPassword !== confirmNewPassword) {
            if (passwordAlertText && passwordAlertBox) {
                passwordAlertText.textContent = 'New passwords do not match';
                passwordAlertBox.style.display = 'flex';
            }
            return;
        }

        if (currentPassword === newPassword) {
            if (passwordAlertText && passwordAlertBox) {
                passwordAlertText.textContent = 'New password cannot be the same as current password';
                passwordAlertBox.style.display = 'flex';
            }
            return;
        }

        const token = localStorage.getItem('token');
        if (!token) {
            window.location.href = 'login.html';
            return;
        }

        if (submitChangePasswordBtn && changePwdBtnContent) {
            submitChangePasswordBtn.disabled = true;
            changePwdBtnContent.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Updating...';
        }

        try {
            const res = await fetch((typeof window !== 'undefined' && typeof window.apiUrl === 'function') ? window.apiUrl('/api/auth/change-password') : '/api/auth/change-password', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ currentPassword, newPassword })
            });

            const data = await res.json();

            if (!res.ok || !data.success) {
                throw new Error(data.error || 'Failed to update password');
            }

            // Success feedback
            if (passwordAlertBox && passwordAlertText) {
                passwordAlertBox.className = 'alert-clean-success';
                const icon = passwordAlertBox.querySelector('i');
                if (icon) icon.className = 'fa-solid fa-circle-check';
                passwordAlertText.textContent = data.message || 'Password changed successfully. Other devices have been signed out.';
                passwordAlertBox.style.display = 'flex';
            }

            changePasswordForm.reset();
            // Refresh active sessions since other devices were signed out
            await loadActiveSessions();
        } catch (err) {
            if (passwordAlertBox && passwordAlertText) {
                passwordAlertBox.className = 'alert-clean-danger';
                const icon = passwordAlertBox.querySelector('i');
                if (icon) icon.className = 'fa-solid fa-circle-exclamation';
                passwordAlertText.textContent = err.message || 'Error updating password';
                passwordAlertBox.style.display = 'flex';
            }
        } finally {
            if (submitChangePasswordBtn && changePwdBtnContent) {
                submitChangePasswordBtn.disabled = false;
                changePwdBtnContent.innerHTML = '<i class="fa-solid fa-key"></i> Change Password';
            }
        }
    });
}

// Recovery PIN setup/update inside Account Security modal
const recoveryPinForm = document.getElementById('recovery-pin-form');
if (recoveryPinForm) {
    recoveryPinForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const alertEl = document.getElementById('recovery-pin-alert-box');
        const alertTextEl = document.getElementById('recovery-pin-alert-text');
        const btn = document.getElementById('submit-recovery-pin-btn');
        const btnContent = document.getElementById('recovery-pin-btn-content');
        const currentPassword = (document.getElementById('pin-current-password')?.value) || '';
        const recoveryPin = (document.getElementById('new-recovery-pin')?.value || '').trim();

        const showPinAlert = (msg, isSuccess = false) => {
            if (!alertEl || !alertTextEl) return;
            alertEl.className = isSuccess ? 'alert-clean-success' : 'alert-clean-danger';
            const icon = alertEl.querySelector('i');
            if (icon) icon.className = isSuccess ? 'fa-solid fa-circle-check' : 'fa-solid fa-circle-exclamation';
            alertTextEl.textContent = msg;
            alertEl.style.display = 'flex';
        };

        if (!currentPassword || !recoveryPin) {
            showPinAlert('Please provide both your current password and a 4–6 digit Recovery PIN');
            return;
        }
        if (!/^\d{4,6}$/.test(recoveryPin)) {
            showPinAlert('Recovery PIN must be 4 to 6 digits');
            return;
        }

        const token = localStorage.getItem('token');
        if (!token) {
            window.location.href = 'login.html';
            return;
        }

        if (btn && btnContent) {
            btn.disabled = true;
            btnContent.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Saving...';
        }
        if (alertEl) alertEl.style.display = 'none';

        try {
            const url = (typeof window !== 'undefined' && typeof window.apiUrl === 'function')
                ? window.apiUrl('/api/auth/recovery-pin')
                : '/api/auth/recovery-pin';
            const res = await fetch(url, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ currentPassword, recoveryPin })
            });
            const data = await res.json();
            if (!res.ok || !data.success) {
                throw new Error(data.error || 'Failed to save Recovery PIN');
            }
            showPinAlert(data.message || 'Recovery PIN saved successfully.', true);
            recoveryPinForm.reset();
        } catch (err) {
            showPinAlert(err.message || 'Error saving Recovery PIN');
        } finally {
            if (btn && btnContent) {
                btn.disabled = false;
                btnContent.innerHTML = '<i class="fa-solid fa-shield-halved"></i> Save Recovery PIN';
            }
        }
    });
}

// ===================================================
// ACTIVE SESSIONS & DEVICE MANAGEMENT
// ===================================================
async function loadActiveSessions() {
    if (!sessionsList) return;
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
        const res = await fetch((typeof window !== 'undefined' && typeof window.apiUrl === 'function') ? window.apiUrl('/api/auth/sessions') : '/api/auth/sessions', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (res.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = 'login.html';
            return;
        }

        const data = await res.json();
        if (!data.success) {
            sessionsList.innerHTML = `<div class="session-empty-state"><i class="fa-solid fa-triangle-exclamation"></i> ${escapeHTML(data.error || 'Failed to load devices')}</div>`;
            return;
        }

        if (deviceCountBadge) {
            deviceCountBadge.innerText = `${data.deviceCount} active device${data.deviceCount === 1 ? '' : 's'}`;
        }

        if (logoutAllOtherBtn) {
            logoutAllOtherBtn.style.display = data.deviceCount > 1 ? 'inline-flex' : 'none';
        }

        if (!data.sessions || data.sessions.length === 0) {
            sessionsList.innerHTML = '<div class="session-empty-state">No active devices found.</div>';
            return;
        }

        sessionsList.innerHTML = '';
        data.sessions.forEach(sess => {
            const card = document.createElement('div');
            card.className = `session-card-item ${sess.isCurrent ? 'current-session' : ''}`;

            let deviceIcon = 'fa-desktop';
            if (sess.deviceType === 'Mobile Device') deviceIcon = 'fa-mobile-screen';
            else if (sess.deviceType === 'Tablet') deviceIcon = 'fa-tablet-screen-button';
            else if (sess.deviceType === 'Laptop') deviceIcon = 'fa-laptop';

            card.innerHTML = `
                <div class="session-info-left">
                    <div class="session-device-icon">
                        <i class="fa-solid ${deviceIcon}"></i>
                    </div>
                    <div class="session-device-details">
                        <div class="session-device-name">
                            <strong>${escapeHTML(sess.isCurrent ? 'Current Device' : sess.deviceType)}</strong>
                            <span class="session-meta-sep">•</span>
                            <span class="session-os">${escapeHTML(sess.os)}</span>
                            <span class="session-meta-sep">•</span>
                            <span class="session-browser">${escapeHTML(sess.browser)}</span>
                        </div>
                        <div class="session-device-sub">
                            <span class="session-last-active"><i class="fa-regular fa-clock"></i> Last active: ${escapeHTML(sess.lastActiveText)}</span>
                            ${sess.ipAddress ? `<span class="session-ip-badge">${escapeHTML(sess.ipAddress)}</span>` : ''}
                        </div>
                    </div>
                </div>
                <div class="session-action-right">
                    ${sess.isCurrent ? 
                        '<span class="badge-current-device"><i class="fa-solid fa-circle-check"></i> Current Device</span>' : 
                        `<button type="button" class="btn-logout-device" onclick="logoutDevice('${sess.id}')" title="Sign out this device">
                            <i class="fa-solid fa-arrow-right-from-bracket"></i> Log out
                        </button>`
                    }
                </div>
            `;
            sessionsList.appendChild(card);
        });
    } catch (err) {
        console.error('Error loading sessions:', err);
        sessionsList.innerHTML = '<div class="session-empty-state"><i class="fa-solid fa-triangle-exclamation"></i> Could not load active devices.</div>';
    }
}

async function logoutDevice(sessionId) {
    const token = localStorage.getItem('token');
    if (!token || !sessionId) return;

    try {
        const res = await fetch((typeof window !== 'undefined' && typeof window.apiUrl === 'function') ? window.apiUrl(`/api/auth/sessions/${sessionId}`) : `/api/auth/sessions/${sessionId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        const data = await res.json();
        if (data.success) {
            showSessionAlert('Device logged out successfully.');
            await loadActiveSessions();
        } else {
            showSessionAlert(data.error || 'Failed to log out device', true);
        }
    } catch (err) {
        showSessionAlert('Failed to log out device', true);
    }
}

if (logoutAllOtherBtn) {
    logoutAllOtherBtn.addEventListener('click', async () => {
        const token = localStorage.getItem('token');
        if (!token) return;

        logoutAllOtherBtn.disabled = true;
        logoutAllOtherBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Logging out devices...';

        try {
            const res = await fetch((typeof window !== 'undefined' && typeof window.apiUrl === 'function') ? window.apiUrl('/api/auth/sessions/logout-all-other') : '/api/auth/sessions/logout-all-other', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const data = await res.json();
            if (data.success) {
                showSessionAlert('All other devices have been signed out.');
                await loadActiveSessions();
            } else {
                showSessionAlert(data.error || 'Failed to log out other devices', true);
            }
        } catch (err) {
            showSessionAlert('Failed to log out other devices', true);
        } finally {
            logoutAllOtherBtn.disabled = false;
            logoutAllOtherBtn.innerHTML = '<i class="fa-solid fa-arrow-right-from-bracket"></i> Log Out All Other Devices';
        }
    });
}

function showSessionAlert(msg, isError = false) {
    if (!sessionAlertBox || !sessionAlertText) return;
    sessionAlertBox.className = isError ? 'alert-clean-danger' : 'alert-clean-success';
    const icon = sessionAlertBox.querySelector('i');
    if (icon) {
        icon.className = isError ? 'fa-solid fa-circle-exclamation' : 'fa-solid fa-circle-check';
    }
    sessionAlertText.textContent = msg;
    sessionAlertBox.style.display = 'flex';
    setTimeout(() => {
        if (sessionAlertBox) sessionAlertBox.style.display = 'none';
    }, 4500);
}
if (openBinFromMenu) {
    openBinFromMenu.addEventListener('click', (e) => {
        e.preventDefault();
        userDropdown.classList.remove('show');
        renderBin();
        binModal.classList.add('active');
    });
}

// ===================================================
// SIDEBAR & RECYCLE BIN CONTROLS
// ===================================================
if (toggleSidebarBtn) {
    toggleSidebarBtn.addEventListener('click', () => {
        if (sidebar) sidebar.classList.add('active');
        if (overlay) overlay.classList.add('active');
    });
}

function closeSidebar() {
    if (sidebar) sidebar.classList.remove('active');
    if (overlay) overlay.classList.remove('active');
}

if (closeSidebarBtn) closeSidebarBtn.addEventListener('click', closeSidebar);
if (overlay) overlay.addEventListener('click', closeSidebar);

const MONTH_NAMES_FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MONTH_NAMES_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function selectMonthFilter(monthVal, yearVal) {
    if (yearVal !== undefined && yearVal !== null) {
        selectedYear = parseInt(yearVal);
        calViewYear = selectedYear;
    }

    selectedDashboardDate = null; // Clear any day drill-down so whole month metrics show

    if (monthVal === 'lifetime') {
        selectedMonth = 'lifetime';
    } else if (monthVal === 'all') {
        selectedMonth = 'all';
    } else {
        selectedMonth = parseInt(monthVal);
        calViewMonth = selectedMonth;
    }

    syncMonthUI();
    updateValues();
    renderHistoryDOM();
    renderCalendar();
}

function syncMonthUI() {
    const realNow = new Date();
    const realMonth = realNow.getMonth();
    const realYear = realNow.getFullYear();

    // 1. Month Ribbon Buttons
    const ribbonBtns = document.querySelectorAll('#month-ribbon .ribbon-month-btn');
    ribbonBtns.forEach(btn => {
        const m = btn.getAttribute('data-month');
        btn.classList.remove('active');
        btn.classList.remove('is-current');

        if (m !== 'all') {
            const mNum = parseInt(m);
            if (mNum === realMonth && selectedYear === realYear) {
                btn.classList.add('is-current');
            }
            if (selectedMonth === mNum) {
                btn.classList.add('active');
            }
        } else {
            if (selectedMonth === 'all') {
                btn.classList.add('active');
            }
        }
    });

    // Smoothly center active month pill inside horizontal slider without page scroll
    if (monthRibbon) {
        const activeBtn = monthRibbon.querySelector('.ribbon-month-btn.active');
        if (activeBtn) {
            const targetLeft = activeBtn.offsetLeft - (monthRibbon.clientWidth - activeBtn.offsetWidth) / 2;
            monthRibbon.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
        }
    }

    // 2. Quick Pills
    if (btnQuickThisMonth) {
        btnQuickThisMonth.classList.toggle('active', selectedMonth === realMonth && selectedYear === realYear);
    }
    if (btnQuickEntireYear) {
        btnQuickEntireYear.classList.toggle('active', selectedMonth === 'all');
    }
    if (btnQuickLifetime) {
        btnQuickLifetime.classList.toggle('active', selectedMonth === 'lifetime');
    }

    // 3. Current Selection Label Badge
    if (monthBarCurrentLabel) {
        if (selectedMonth === 'lifetime') {
            monthBarCurrentLabel.innerText = 'All Time (Lifetime)';
        } else if (selectedMonth === 'all') {
            monthBarCurrentLabel.innerText = `Entire Year ${selectedYear}`;
        } else {
            monthBarCurrentLabel.innerText = `${MONTH_NAMES_FULL[selectedMonth]} ${selectedYear}`;
        }
    }

    // 4. Year Dropdown Sync
    if (dashboardYearSelect && String(dashboardYearSelect.value) !== String(selectedYear)) {
        dashboardYearSelect.value = selectedYear;
    }
    if (yearSelect && String(yearSelect.value) !== String(selectedYear)) {
        yearSelect.value = selectedYear;
    }

    // 5. Sidebar Month List & Period Pills
    if (periodLifetime) {
        periodLifetime.classList.toggle('active', selectedMonth === 'lifetime');
    }
    if (periodEntireYear) {
        periodEntireYear.classList.toggle('active', selectedMonth === 'all');
    }
    if (monthList) {
        const sideItems = monthList.querySelectorAll('li');
        sideItems.forEach(li => {
            const m = li.getAttribute('data-month');
            li.classList.remove('active');
            if (m === 'all' && selectedMonth === 'all') {
                li.classList.add('active');
            } else if (m !== 'all' && parseInt(m) === selectedMonth) {
                li.classList.add('active');
            }
        });
    }
}

function renderYears() {
    const currentY = new Date().getFullYear();
    const years = transactions.map(t => new Date(t.date || t.createdAt).getFullYear());
    const minYear = years.length > 0 ? Math.min(...years, currentY) : currentY;

    const populateSelect = (selEl) => {
        if (!selEl) return;
        selEl.innerHTML = '';
        for (let y = currentY; y >= minYear; y--) {
            const opt = document.createElement('option');
            opt.value = y;
            opt.innerText = y;
            if (y === selectedYear) opt.selected = true;
            selEl.appendChild(opt);
        }
    };

    populateSelect(yearSelect);
    populateSelect(dashboardYearSelect);

    if (yearSelect && !yearSelect.dataset.listenerAttached) {
        yearSelect.dataset.listenerAttached = 'true';
        yearSelect.addEventListener('change', (e) => {
            selectMonthFilter(selectedMonth, parseInt(e.target.value));
        });
    }

    if (dashboardYearSelect && !dashboardYearSelect.dataset.listenerAttached) {
        dashboardYearSelect.dataset.listenerAttached = 'true';
        dashboardYearSelect.addEventListener('change', (e) => {
            selectMonthFilter(selectedMonth, parseInt(e.target.value));
        });
    }
}

function initPeriodAndMonthSelection() {
    // 1. Top Ribbon Month Buttons (Jan - Dec, All)
    const ribbonBtns = document.querySelectorAll('#month-ribbon .ribbon-month-btn');
    ribbonBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const val = btn.getAttribute('data-month');
            selectMonthFilter(val, selectedYear);
        });
    });

    // 2. Top Ribbon Prev / Next Month
    if (monthRibbonPrev) {
        monthRibbonPrev.addEventListener('click', () => {
            let curM = (selectedMonth === 'lifetime' || selectedMonth === 'all') ? (calViewMonth || 0) : selectedMonth;
            let targetY = selectedYear;
            curM--;
            if (curM < 0) {
                curM = 11;
                targetY--;
                renderYears();
            }
            selectMonthFilter(curM, targetY);
        });
    }
    if (monthRibbonNext) {
        monthRibbonNext.addEventListener('click', () => {
            let curM = (selectedMonth === 'lifetime' || selectedMonth === 'all') ? (calViewMonth || 0) : selectedMonth;
            let targetY = selectedYear;
            curM++;
            if (curM > 11) {
                curM = 0;
                targetY++;
                renderYears();
            }
            selectMonthFilter(curM, targetY);
        });
    }

    // 3. Quick Pills (This Month, Entire Year, All Time)
    if (btnQuickThisMonth) {
        btnQuickThisMonth.addEventListener('click', () => {
            const now = new Date();
            selectMonthFilter(now.getMonth(), now.getFullYear());
        });
    }
    if (btnQuickEntireYear) {
        btnQuickEntireYear.addEventListener('click', () => {
            selectMonthFilter('all', selectedYear);
        });
    }
    if (btnQuickLifetime) {
        btnQuickLifetime.addEventListener('click', () => {
            selectMonthFilter('lifetime');
        });
    }

    // 4. Sidebar Period & Month List
    if (periodLifetime) {
        periodLifetime.addEventListener('click', () => {
            selectMonthFilter('lifetime');
        });
    }

    if (periodEntireYear) {
        periodEntireYear.addEventListener('click', () => {
            selectMonthFilter('all', selectedYear);
        });
    }

    if (monthList) {
        const months = monthList.querySelectorAll('li');
        months.forEach(li => {
            li.addEventListener('click', () => {
                const val = li.getAttribute('data-month');
                selectMonthFilter(val, selectedYear);
            });
        });
    }

    // Initial sync of UI states
    syncMonthUI();
}

// Sidebar Transaction Type Filters
if (sideTypeAll && sideTypeInc && sideTypeExp) {
    sideTypeAll.addEventListener('click', () => {
        sideTypeAll.classList.add('active');
        sideTypeInc.classList.remove('active');
        sideTypeExp.classList.remove('active');
        setHistoryTypeFilter('all');
    });
    sideTypeInc.addEventListener('click', () => {
        sideTypeInc.classList.add('active');
        sideTypeAll.classList.remove('active');
        sideTypeExp.classList.remove('active');
        setHistoryTypeFilter('income');
    });
    sideTypeExp.addEventListener('click', () => {
        sideTypeExp.classList.add('active');
        sideTypeAll.classList.remove('active');
        sideTypeInc.classList.remove('active');
        setHistoryTypeFilter('expense');
    });
}

if (sidebarCategorySelect) {
    sidebarCategorySelect.addEventListener('change', (e) => {
        sidebarCategoryFilter = e.target.value.toLowerCase().trim();
        renderHistoryDOM();
    });
}

// Recycle Bin UI
if (openBinBtn) {
    openBinBtn.addEventListener('click', () => {
        closeSidebar();
        renderBin();
        binModal.classList.add('active');
    });
}

if (closeBinBtn) {
    closeBinBtn.addEventListener('click', () => {
        binModal.classList.remove('active');
    });
}

function renderBin() {
    binList.innerHTML = '';
    if (!deletedTransactions || deletedTransactions.length === 0) {
        binEmptyMsg.style.display = 'flex';
    } else {
        binEmptyMsg.style.display = 'none';
        deletedTransactions.forEach(item => {
            const isExp = item.amount < 0;
            const catInfo = getCategoryInfo(item.category);
            const row = document.createElement('div');
            row.className = 'history-table-row';
            row.style.gridTemplateColumns = '85px 1.5fr 1fr 100px 110px';
            row.innerHTML = `
                <div class="h-col-date">${formatDateMedium(item.date || item.createdAt)}</div>
                <div class="h-col-desc">
                    <div class="h-desc-icon ${isExp ? 'exp' : 'inc'}"><i class="fa-solid ${catInfo.icon}"></i></div>
                    <span class="h-desc-text">${escapeHTML(item.text)}</span>
                </div>
                <div class="h-col-cat">${catInfo.label}</div>
                <div class="h-col-amount ${isExp ? 'exp' : 'inc'}">${isExp ? '-' : '+'}${formatCurrency(item.amount)}</div>
                <div class="h-col-actions">
                    <button class="restore-btn" onclick="restoreTransaction('${item._id}')" title="Restore"><i class="fa-solid fa-rotate-left"></i> Restore</button>
                    <button class="perm-delete-btn" onclick="eliminateTransaction('${item._id}')" title="Delete permanently"><i class="fa-solid fa-trash"></i></button>
                </div>
            `;
            binList.appendChild(row);
        });
    }
}

// Sync Date Input default
function syncDateInput() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    dateInput.value = `${year}-${month}-${day}`;
}

// ===================================================
// ADD TRANSACTION LOGIC
// ===================================================
btnTypeIncome.addEventListener('click', () => {
    btnTypeIncome.classList.add('active');
    btnTypeExpense.classList.remove('active');
    btnTypeIncome.querySelector('input').checked = true;
});

btnTypeExpense.addEventListener('click', () => {
    btnTypeExpense.classList.add('active');
    btnTypeIncome.classList.remove('active');
    btnTypeExpense.querySelector('input').checked = true;
});

async function addTransaction(e) {
    e.preventDefault();

    if (textInput.value.trim() === '' || amountInput.value.trim() === '') {
        alert('Please provide a description and amount.');
        return;
    }

    if (!dateInput.value) {
        alert('Please select a date.');
        return;
    }

    const typeRadio = document.querySelector('input[name="type"]:checked');
    const type = typeRadio ? typeRadio.value : 'income';
    const amountValue = +amountInput.value;
    const finalAmount = type === 'expense' ? -Math.abs(amountValue) : Math.abs(amountValue);

    const [y, m, d] = dateInput.value.split('-').map(Number);
    const selectedDate = new Date(y, m - 1, d);

    const newTransaction = {
        text: textInput.value.trim(),
        amount: finalAmount,
        type: type,
        category: categoryInput.value,
        date: selectedDate.toISOString(),
        month: selectedDate.getMonth(),
        year: selectedDate.getFullYear()
    };

    try {
        const token = localStorage.getItem('token');
        const res = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(newTransaction)
        });

        const data = await res.json();
        if (data.success && data.data) {
            transactions.push(data.data);
            updateValues();
            renderHistoryDOM();
            renderYears();

            const addedText = textInput.value.trim();
            const addedAmtLabel = formatCurrency(finalAmount);
            textInput.value = '';
            amountInput.value = '';
            if (typeof syncQuickAmountSliderUI === 'function') {
                syncQuickAmountSliderUI(0);
            }
            if (typeof showAppNotificationToast === 'function') {
                showAppNotificationToast(
                    type === 'income' ? 'Income Added' : 'Expense Added',
                    `${addedText} (${type === 'expense' ? '-' : '+'}${addedAmtLabel})`,
                    'success',
                    'Synced to Wallet'
                );
            }
        } else {
            alert(data.error || 'Failed to add transaction');
        }
    } catch (err) {
        console.error('Error adding transaction:', err);
    }
}

// ===================================================
// TRANSACTION ACTIONS (Soft delete, Restore, Permanent Delete)
// ===================================================
async function removeTransaction(id) {
    if (confirm('Move this transaction to the Recycle Bin?')) {
        try {
            const token = localStorage.getItem('token');
            await fetch(`${API_URL}/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const transactionToDelete = transactions.find(t => t._id === id);
            if (transactionToDelete) {
                deletedTransactions.push(transactionToDelete);
                transactions = transactions.filter(t => t._id !== id);
                updateValues();
                renderHistoryDOM();
                renderYears();
            }
        } catch (err) {
            console.error('Error deleting transaction:', err);
        }
    }
}

async function restoreTransaction(id) {
    try {
        const token = localStorage.getItem('token');
        await fetch(`${API_URL}/restore/${id}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const transactionToRestore = deletedTransactions.find(t => t._id === id);
        if (transactionToRestore) {
            transactions.push(transactionToRestore);
            deletedTransactions = deletedTransactions.filter(t => t._id !== id);
            updateValues();
            renderHistoryDOM();
            renderBin();
            renderYears();
        }
    } catch (err) {
        console.error('Error restoring transaction:', err);
    }
}

async function eliminateTransaction(id) {
    if (confirm('Permanently delete this transaction? This cannot be undone.')) {
        try {
            const token = localStorage.getItem('token');
            await fetch(`${API_URL}/permanent/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            deletedTransactions = deletedTransactions.filter(t => t._id !== id);
            renderBin();
        } catch (err) {
            console.error('Error eliminating transaction:', err);
        }
    }
}

async function deleteAllTransactions() {
    if (confirm('Are you sure you want to move ALL active transactions to the Recycle Bin?')) {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_URL}/all`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const data = await res.json();

            if (data.success) {
                const active = transactions.filter(t => !t.isDeleted);
                deletedTransactions = [...deletedTransactions, ...active];
                transactions = [];
                updateValues();
                renderHistoryDOM();
                renderBin();
            }
        } catch (err) {
            console.error('Error deleting all transactions:', err);
        }
    }
}

if (deleteAllBtn) {
    deleteAllBtn.addEventListener('click', deleteAllTransactions);
}

// ===================================================
// FILTERING & SUMMARY CARD VALUE CALCULATIONS
// ===================================================
function getFilteredTransactions() {
    let filtered = [];

    if (selectedDashboardDate) {
        filtered = transactions.filter(t => {
            const tDate = new Date(t.date || t.createdAt);
            const tY = tDate.getFullYear();
            const tM = String(tDate.getMonth() + 1).padStart(2, '0');
            const tD = String(tDate.getDate()).padStart(2, '0');
            return `${tY}-${tM}-${tD}` === selectedDashboardDate;
        });
    } else if (selectedMonth === 'lifetime') {
        filtered = transactions;
    } else {
        filtered = transactions.filter(t => {
            const tDate = new Date(t.date || t.createdAt);
            const yearMatch = tDate.getFullYear() === selectedYear;
            if (selectedMonth === 'all') {
                return yearMatch;
            } else {
                return yearMatch && tDate.getMonth() === selectedMonth;
            }
        });
    }
    return filtered;
}

function triggerValuePop(el) {
    if (!el) return;
    el.classList.remove('value-pop');
    void el.offsetWidth;
    el.classList.add('value-pop');
}

function updateValues() {
    const filtered = getFilteredTransactions();

    const incomeItems = filtered.filter(t => t.amount > 0);
    const expenseItems = filtered.filter(t => t.amount < 0);

    const income = incomeItems.reduce((acc, t) => acc + t.amount, 0);
    const expense = Math.abs(expenseItems.reduce((acc, t) => acc + t.amount, 0));
    const netBalance = income - expense;

    // Update Top Summary Cards
    if (incomeEl) {
        incomeEl.innerText = '+' + formatCurrency(income);
        triggerValuePop(incomeEl);
    }
    if (expenseEl) {
        expenseEl.innerText = '-' + formatCurrency(expense);
        triggerValuePop(expenseEl);
    }
    if (balanceEl) {
        balanceEl.innerText = (netBalance < 0 ? '-' : '') + formatCurrency(netBalance);
        triggerValuePop(balanceEl);
    }

    // Entry count & status chips
    const incomeTxCountEl = document.getElementById('income-tx-count');
    const expenseTxCountEl = document.getElementById('expense-tx-count');
    const balanceStatusPillEl = document.getElementById('balance-status-pill');
    const splitIncBarEl = document.getElementById('balance-split-inc-bar');
    const splitRatioTextEl = document.getElementById('balance-split-ratio-text');

    if (incomeTxCountEl) {
        incomeTxCountEl.innerText = `${incomeItems.length} ${incomeItems.length === 1 ? 'entry' : 'entries'}`;
    }
    if (expenseTxCountEl) {
        expenseTxCountEl.innerText = `${expenseItems.length} ${expenseItems.length === 1 ? 'entry' : 'entries'}`;
    }
    if (balanceStatusPillEl) {
        if (netBalance > 0) {
            balanceStatusPillEl.className = 'summary-status-chip surplus';
            balanceStatusPillEl.innerText = 'Surplus';
        } else if (netBalance < 0) {
            balanceStatusPillEl.className = 'summary-status-chip deficit';
            balanceStatusPillEl.innerText = 'Deficit';
        } else {
            balanceStatusPillEl.className = 'summary-status-chip';
            balanceStatusPillEl.innerText = 'Balanced';
        }
    }

    const totalFlow = income + expense;
    if (splitIncBarEl && splitRatioTextEl) {
        if (totalFlow > 0) {
            const incRatio = Math.round((income / totalFlow) * 100);
            const expRatio = 100 - incRatio;
            splitIncBarEl.style.width = `${incRatio}%`;
            splitRatioTextEl.innerText = `${incRatio}% Inflow · ${expRatio}% Outflow`;
        } else {
            splitIncBarEl.style.width = '50%';
            splitRatioTextEl.innerText = 'No cashflow activity in period';
        }
    }

    // Dynamic Card Subtitles reflecting the active month/period
    let periodText = '';
    if (selectedDashboardDate) {
        const dObj = new Date(selectedDashboardDate + 'T00:00:00');
        periodText = dObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } else if (selectedMonth === 'lifetime') {
        periodText = 'All-Time';
    } else if (selectedMonth === 'all') {
        periodText = `Year ${selectedYear}`;
    } else {
        periodText = `${MONTH_NAMES_SHORT[selectedMonth]} ${selectedYear}`;
    }

    if (cardIncomeSubtitle) {
        cardIncomeSubtitle.innerHTML = `<i class="fa-solid fa-arrow-up"></i> Income in ${periodText}`;
    }
    if (cardExpenseSubtitle) {
        cardExpenseSubtitle.innerHTML = `<i class="fa-solid fa-arrow-down"></i> Expenses in ${periodText}`;
    }
    if (cardBalanceSubtitle) {
        cardBalanceSubtitle.innerHTML = `<i class="fa-solid fa-calendar-check"></i> Net for ${periodText}`;
    }

    // Render Sub-components
    renderCharts(filtered);
    renderBudgetHealth(filtered, income, expense);
    renderRecentActivity();
    renderCalendar();
    renderDailyBreakdown(selectedDashboardDate || new Date().toISOString().split('T')[0]);
}

// ===================================================
// THEME TOKENS & SLIDER HELPERS (TOP-LEVEL)
// ===================================================
function getThemeChartTokens() {
    const cs = getComputedStyle(document.documentElement);
    const getVar = (name, fallback) => (cs.getPropertyValue(name) || '').trim() || fallback;
    const themeName = document.documentElement.getAttribute('data-theme') || 'dark';
    const isLight = themeName === 'light';
    return {
        isLight,
        incomeColor: getVar('--positive', isLight ? '#15803D' : '#22C55E'),
        expenseColor: getVar('--negative', isLight ? '#DC2626' : '#EF4444'),
        primaryColor: getVar('--accent', isLight ? '#18181B' : '#F4F4F5'),
        textMain: getVar('--text-main', isLight ? '#111827' : '#FAFAFA'),
        textSecondary: getVar('--text-secondary', isLight ? '#4B5563' : '#A1A1AA'),
        textMuted: getVar('--text-muted', isLight ? '#6B7280' : '#71717A'),
        modalBg: getVar('--modal-bg', isLight ? '#FFFFFF' : '#141417'),
        borderColor: getVar('--border-color', isLight ? '#E4E4E7' : '#27272A'),
        bgBase: getVar('--bg-base', isLight ? '#F6F7F9' : '#0B0B0D'),
        gridColor: isLight ? 'rgba(17, 24, 39, 0.06)' : 'rgba(255, 255, 255, 0.06)'
    };
}

function colorWithAlpha(colorStr, alpha) {
    const c = (colorStr || '').trim();
    if (c.startsWith('#')) {
        let hex = c.slice(1);
        if (hex.length === 3) hex = hex.split('').map(ch => ch + ch).join('');
        if (hex.length === 6) {
            const r = parseInt(hex.slice(0, 2), 16);
            const g = parseInt(hex.slice(2, 4), 16);
            const b = parseInt(hex.slice(4, 6), 16);
            return `rgba(${r}, ${g}, ${b}, ${alpha})`;
        }
    }
    const rgbMatch = c.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
    if (rgbMatch) {
        return `rgba(${rgbMatch[1]}, ${rgbMatch[2]}, ${rgbMatch[3]}, ${alpha})`;
    }
    return c;
}

function setRangeSliderProgress(sliderEl) {
    if (!sliderEl) return;
    const min = parseFloat(sliderEl.min) || 0;
    const max = parseFloat(sliderEl.max) || 100;
    const val = parseFloat(sliderEl.value) || 0;
    const pct = max > min ? Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100)) : 0;
    sliderEl.style.setProperty('--slider-fill', `${pct}%`);
}

// ===================================================
// CHARTS: INCOME VS EXPENSE (SMOOTH CURVE) & DONUT
// ===================================================
function renderCharts(currentTransactions) {
    renderTrendChart();
    renderExpenseBreakdown(currentTransactions);
}

function renderTrendChart() {
    const canvas = document.getElementById('incomeExpenseChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    if (incomeExpenseChart) {
        incomeExpenseChart.destroy();
    }

    if (!transactions || transactions.length === 0) {
        canvas.style.display = 'none';
        chartEmptyState.style.display = 'flex';
        return;
    } else {
        canvas.style.display = 'block';
        chartEmptyState.style.display = 'none';
    }

    const now = new Date();
    let labels = [];
    let incomeData = [];
    let expenseData = [];
    let tooltipTitles = [];

    if (chartTimeRange === '7D') {
        // Last 7 days ending today
        for (let i = 6; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
            const y = d.getFullYear();
            const m = String(d.getMonth() + 1).padStart(2, '0');
            const dayNum = String(d.getDate()).padStart(2, '0');
            const dateStr = `${y}-${m}-${dayNum}`;

            const weekday = d.toLocaleDateString('en-US', { weekday: 'short' });
            labels.push(`${weekday} ${d.getDate()}`);
            tooltipTitles.push(d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' }));

            let inc = 0;
            let exp = 0;
            transactions.forEach(t => {
                const td = new Date(t.date || t.createdAt);
                const ty = td.getFullYear();
                const tm = String(td.getMonth() + 1).padStart(2, '0');
                const tday = String(td.getDate()).padStart(2, '0');
                if (`${ty}-${tm}-${tday}` === dateStr) {
                    if (t.amount > 0) inc += Math.abs(t.amount);
                    if (t.amount < 0) exp += Math.abs(t.amount);
                }
            });
            incomeData.push(inc);
            expenseData.push(exp);
        }
    } else if (chartTimeRange === '1M') {
        // Whole Month: 5 weekly buckets across the current/selected month
        const targetYear = (selectedMonth !== 'all' && selectedMonth !== 'lifetime') ? selectedYear : now.getFullYear();
        const targetMonth = (selectedMonth !== 'all' && selectedMonth !== 'lifetime') ? selectedMonth : now.getMonth();
        const totalDays = new Date(targetYear, targetMonth + 1, 0).getDate();
        const monthShort = new Date(targetYear, targetMonth, 1).toLocaleDateString('en-US', { month: 'short' });
        const monthLong = new Date(targetYear, targetMonth, 1).toLocaleDateString('en-US', { month: 'long' });

        const weekBuckets = [
            { start: 1, end: 7, label: `${monthShort} 1-7`, title: `${monthLong} 1st - 7th, ${targetYear}` },
            { start: 8, end: 14, label: `${monthShort} 8-14`, title: `${monthLong} 8th - 14th, ${targetYear}` },
            { start: 15, end: 21, label: `${monthShort} 15-21`, title: `${monthLong} 15th - 21st, ${targetYear}` },
            { start: 22, end: 28, label: `${monthShort} 22-28`, title: `${monthLong} 22nd - 28th, ${targetYear}` },
            { start: 29, end: totalDays, label: `${monthShort} 29-${totalDays}`, title: `${monthLong} 29th - ${totalDays}th, ${targetYear}` }
        ];

        weekBuckets.forEach(b => {
            labels.push(b.label);
            tooltipTitles.push(b.title);
            let inc = 0;
            let exp = 0;
            transactions.forEach(t => {
                const td = new Date(t.date || t.createdAt);
                if (td.getFullYear() === targetYear && td.getMonth() === targetMonth) {
                    const day = td.getDate();
                    if (day >= b.start && day <= b.end) {
                        if (t.amount > 0) inc += Math.abs(t.amount);
                        if (t.amount < 0) exp += Math.abs(t.amount);
                    }
                }
            });
            incomeData.push(inc);
            expenseData.push(exp);
        });
    } else if (chartTimeRange === '3M') {
        // 3 Months: 6 bi-weekly periods across the last 3 months
        for (let i = 2; i >= 0; i--) {
            const mDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const mYear = mDate.getFullYear();
            const mMonth = mDate.getMonth();
            const mShort = mDate.toLocaleDateString('en-US', { month: 'short' });
            const mDays = new Date(mYear, mMonth + 1, 0).getDate();

            // First half: 1st - 15th
            labels.push(`${mShort} 1-15`);
            tooltipTitles.push(`${mShort} 1st - 15th, ${mYear}`);
            let inc1 = 0, exp1 = 0;

            // Second half: 16th - End of month
            labels.push(`${mShort} 16-${mDays}`);
            tooltipTitles.push(`${mShort} 16th - ${mDays}th, ${mYear}`);
            let inc2 = 0, exp2 = 0;

            transactions.forEach(t => {
                const td = new Date(t.date || t.createdAt);
                if (td.getFullYear() === mYear && td.getMonth() === mMonth) {
                    const day = td.getDate();
                    if (day <= 15) {
                        if (t.amount > 0) inc1 += Math.abs(t.amount);
                        if (t.amount < 0) exp1 += Math.abs(t.amount);
                    } else {
                        if (t.amount > 0) inc2 += Math.abs(t.amount);
                        if (t.amount < 0) exp2 += Math.abs(t.amount);
                    }
                }
            });
            incomeData.push(inc1, inc2);
            expenseData.push(exp1, exp2);
        }
    } else if (chartTimeRange === '6M') {
        // 6 Months: past 6 calendar months
        for (let i = 5; i >= 0; i--) {
            const mDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const mYear = mDate.getFullYear();
            const mMonth = mDate.getMonth();
            const mShort = mDate.toLocaleDateString('en-US', { month: 'short' });
            labels.push(mShort);
            tooltipTitles.push(mDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }));

            let inc = 0, exp = 0;
            transactions.forEach(t => {
                const td = new Date(t.date || t.createdAt);
                if (td.getFullYear() === mYear && td.getMonth() === mMonth) {
                    if (t.amount > 0) inc += Math.abs(t.amount);
                    if (t.amount < 0) exp += Math.abs(t.amount);
                }
            });
            incomeData.push(inc);
            expenseData.push(exp);
        }
    } else if (chartTimeRange === 'ALL') {
        // ALL: Group by year if spanning multiple years, else all 12 calendar months
        const yearsSet = new Set(transactions.map(t => new Date(t.date || t.createdAt).getFullYear()));
        const sortedYears = Array.from(yearsSet).sort((a, b) => a - b);

        if (sortedYears.length > 1) {
            sortedYears.forEach(yr => {
                labels.push(String(yr));
                tooltipTitles.push(`Year ${yr}`);
                let inc = 0, exp = 0;
                transactions.forEach(t => {
                    const td = new Date(t.date || t.createdAt);
                    if (td.getFullYear() === yr) {
                        if (t.amount > 0) inc += Math.abs(t.amount);
                        if (t.amount < 0) exp += Math.abs(t.amount);
                    }
                });
                incomeData.push(inc);
                expenseData.push(exp);
            });
        } else {
            const yr = sortedYears[0] || selectedYear || now.getFullYear();
            const monthsMap = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
            monthsMap.forEach((mName, mIdx) => {
                labels.push(mName);
                tooltipTitles.push(`${mName} ${yr}`);
                let inc = 0, exp = 0;
                transactions.forEach(t => {
                    const td = new Date(t.date || t.createdAt);
                    if (td.getFullYear() === yr && td.getMonth() === mIdx) {
                        if (t.amount > 0) inc += Math.abs(t.amount);
                        if (t.amount < 0) exp += Math.abs(t.amount);
                    }
                });
                incomeData.push(inc);
                expenseData.push(exp);
            });
        }
    } else {
        // '1Y' (Default): 12 calendar months of selectedYear
        const yr = selectedYear || now.getFullYear();
        const monthsMap = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        monthsMap.forEach((mName, mIdx) => {
            labels.push(mName);
            tooltipTitles.push(`${mName} ${yr}`);
            let inc = 0, exp = 0;
            transactions.forEach(t => {
                const td = new Date(t.date || t.createdAt);
                if (td.getFullYear() === yr && td.getMonth() === mIdx) {
                    if (t.amount > 0) inc += Math.abs(t.amount);
                    if (t.amount < 0) exp += Math.abs(t.amount);
                }
            });
            incomeData.push(inc);
            expenseData.push(exp);
        });
    }

    if (typeof Chart === 'undefined') return;

    const tokens = getThemeChartTokens();

    // Create clean theme-adaptive subtle area fill
    const gradInc = ctx.createLinearGradient(0, 0, 0, 290);
    gradInc.addColorStop(0, colorWithAlpha(tokens.incomeColor, tokens.isLight ? 0.16 : 0.2));
    gradInc.addColorStop(0.75, colorWithAlpha(tokens.incomeColor, 0.03));
    gradInc.addColorStop(1, colorWithAlpha(tokens.incomeColor, 0.0));

    const gradExp = ctx.createLinearGradient(0, 0, 0, 290);
    gradExp.addColorStop(0, colorWithAlpha(tokens.expenseColor, tokens.isLight ? 0.14 : 0.18));
    gradExp.addColorStop(0.75, colorWithAlpha(tokens.expenseColor, 0.03));
    gradExp.addColorStop(1, colorWithAlpha(tokens.expenseColor, 0.0));

    incomeExpenseChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Income',
                    data: incomeData,
                    borderColor: tokens.incomeColor,
                    backgroundColor: gradInc,
                    borderWidth: 2.8,
                    fill: true,
                    tension: 0.42,
                    pointRadius: 3.5,
                    pointHoverRadius: 6.5,
                    pointBackgroundColor: tokens.incomeColor,
                    pointBorderColor: tokens.bgBase,
                    pointBorderWidth: 2
                },
                {
                    label: 'Expense',
                    data: expenseData,
                    borderColor: tokens.expenseColor,
                    backgroundColor: gradExp,
                    borderWidth: 2.8,
                    fill: true,
                    tension: 0.42,
                    pointRadius: 3.5,
                    pointHoverRadius: 6.5,
                    pointBackgroundColor: tokens.expenseColor,
                    pointBorderColor: tokens.bgBase,
                    pointBorderWidth: 2
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'index',
                intersect: false
            },
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: tokens.modalBg,
                    titleColor: tokens.textMain,
                    bodyColor: tokens.textSecondary,
                    borderColor: tokens.borderColor,
                    borderWidth: 1,
                    padding: 12,
                    boxPadding: 4,
                    usePointStyle: true,
                    callbacks: {
                        title: function(items) {
                            const idx = items[0].dataIndex;
                            return tooltipTitles[idx] || items[0].label;
                        },
                        label: function (ctx) {
                            return ` ${ctx.dataset.label}: ${formatCurrency(ctx.parsed.y)}`;
                        },
                        afterBody: function(items) {
                            const inc = items[0] ? items[0].parsed.y : 0;
                            const exp = items[1] ? items[1].parsed.y : 0;
                            const sav = inc - exp;
                            return ` Net Cashflow: ${sav < 0 ? '-' : ''}${formatCurrency(sav)}`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: tokens.gridColor,
                        drawBorder: false
                    },
                    ticks: {
                        color: tokens.textMuted,
                        font: { family: 'Inter', size: 11 },
                        callback: function (val) {
                            if (val >= 1000) return '₹' + (val / 1000).toFixed(0) + 'K';
                            return '₹' + val;
                        }
                    }
                },
                x: {
                    grid: { display: false },
                    ticks: {
                        color: tokens.textSecondary,
                        font: { family: 'Inter', size: 11 },
                        maxRotation: 0,
                        autoSkip: false
                    }
                }
            }
        }
    });
}

function getBreakdownSourceTransactions(fallbackFiltered) {
    const sel = document.getElementById('breakdown-period-select');
    const mode = sel ? sel.value : 'active';
    if (!sel || mode === 'active') return fallbackFiltered;

    const now = new Date();
    if (mode === 'month') {
        return transactions.filter(t => {
            const d = new Date(t.date || t.createdAt);
            return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
        });
    }
    if (mode === 'year') {
        return transactions.filter(t => {
            const d = new Date(t.date || t.createdAt);
            return d.getFullYear() === (selectedYear || now.getFullYear());
        });
    }
    return transactions;
}

function renderExpenseBreakdown(currentTransactions) {
    const canvas = document.getElementById('expenseChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const tokens = getThemeChartTokens();

    const sourceList = getBreakdownSourceTransactions(currentTransactions);
    const expenses = sourceList.filter(t => t.type === 'expense');
    const totalExpVal = expenses.reduce((acc, t) => acc + Math.abs(t.amount), 0);

    if (expenseChart) {
        expenseChart.destroy();
    }

    if (expenses.length === 0) {
        canvas.style.display = 'none';
        donutCenterStat.style.display = 'none';
        categoryLegend.innerHTML = '';
        breakdownEmptyState.style.display = 'flex';
        return;
    } else {
        canvas.style.display = 'block';
        donutCenterStat.style.display = 'block';
        breakdownEmptyState.style.display = 'none';
    }

    const catTotals = {};
    expenses.forEach(t => {
        const cat = t.category || 'General';
        catTotals[cat] = (catTotals[cat] || 0) + Math.abs(t.amount);
    });

    const sortedEntries = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);
    const labels = sortedEntries.map(e => e[0]);
    const data = sortedEntries.map(e => e[1]);
    const colors = labels.map(cat => getCategoryInfo(cat).color);

    donutTotalSpent.innerText = formatCurrency(totalExpVal);

    if (typeof Chart !== 'undefined') {
        expenseChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: colors,
                    borderWidth: 2,
                    borderColor: tokens.modalBg,
                    hoverOffset: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '73%',
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: tokens.modalBg,
                        titleColor: tokens.textMain,
                        bodyColor: tokens.textSecondary,
                        borderColor: tokens.borderColor,
                        borderWidth: 1,
                        padding: 11,
                        callbacks: {
                            label: function (ctx) {
                                const val = ctx.parsed;
                                const pct = totalExpVal > 0 ? ((val / totalExpVal) * 100).toFixed(1) : 0;
                                return ` ${ctx.label}: ${formatCurrency(val)} (${pct}%)`;
                            }
                        }
                    }
                }
            }
        });
    }

    // Populate Legend on Right with live proportional bar shapes
    categoryLegend.innerHTML = '';
    labels.forEach((cat, idx) => {
        const amount = data[idx];
        const pct = totalExpVal > 0 ? Math.round((amount / totalExpVal) * 100) : 0;
        const info = getCategoryInfo(cat);

        const li = document.createElement('li');
        li.className = 'category-legend-item';
        li.innerHTML = `
            <div class="cat-row-top">
                <div class="cat-left">
                    <span class="cat-dot" style="background-color: ${info.color};"></span>
                    <span>${info.label}</span>
                </div>
                <div class="cat-right">
                    <span class="cat-amt">${formatCurrency(amount)}</span>
                    <span class="cat-pct">${pct}%</span>
                </div>
            </div>
            <div class="cat-bar-track">
                <div class="cat-bar-fill" style="width: ${pct}%; background-color: ${info.color};"></div>
            </div>
        `;

        li.addEventListener('click', () => {
            if (typeof setHistoryCategoryFilter === 'function') {
                setHistoryCategoryFilter(cat.toLowerCase());
            } else {
                historySearch.value = cat;
                historySearchTerm = cat.toLowerCase();
                renderHistoryDOM();
            }
            if (typeof navigateToPage === 'function') {
                navigateToPage('history');
            }
        });

        categoryLegend.appendChild(li);
    });
}

// ===================================================
// WIDGETS: BUDGET HEALTH (WITH SLIDER & RING), RECENT ACTIVITY, CALENDAR
// ===================================================
function getBudgetPreferenceKey() {
    try {
        const user = JSON.parse(localStorage.getItem('user'));
        const uid = (user && (user.id || user._id || user.email || user.username)) || 'default';
        return `wallet_budget_pref_${uid}`;
    } catch (e) {
        return 'wallet_budget_pref_default';
    }
}

function getBudgetPreference() {
    try {
        const raw = localStorage.getItem(getBudgetPreferenceKey());
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && (parsed.mode === 'custom' || parsed.mode === 'auto')) {
                return parsed;
            }
        }
    } catch (e) {}
    return { mode: 'auto', customLimit: 30000 };
}

function saveBudgetPreference(pref) {
    try {
        localStorage.setItem(getBudgetPreferenceKey(), JSON.stringify(pref));
    } catch (e) {}
}

function renderBudgetHealth(currentTransactions, totalIncVal, totalExpVal) {
    const pref = getBudgetPreference();
    const autoTarget = totalIncVal > 0 ? totalIncVal : 30000;
    const targetBudget = (pref.mode === 'custom' && pref.customLimit > 0) ? pref.customLimit : autoTarget;
    const spentPct = targetBudget > 0 ? Math.round((totalExpVal / targetBudget) * 100) : 0;

    budgetTargetDisplay.innerHTML = `${formatCurrency(totalExpVal)} <span>/ ${formatCurrency(targetBudget)}</span>`;
    budgetPercentEl.innerText = `${spentPct}%`;
    budgetProgressEl.style.width = `${Math.min(100, spentPct)}%`;

    // Sync SVG circular radial gauge
    const ringCircle = document.getElementById('budget-ring-circle');
    if (ringCircle) {
        const circumference = 2 * Math.PI * 18; // r = 18 => 113.097
        const clampedPct = Math.min(100, Math.max(0, spentPct));
        ringCircle.style.strokeDasharray = `${circumference}`;
        ringCircle.style.strokeDashoffset = `${circumference - (clampedPct / 100) * circumference}`;
        if (spentPct <= 70) {
            ringCircle.style.stroke = 'var(--savings-green)';
        } else if (spentPct <= 95) {
            ringCircle.style.stroke = 'var(--warning-amber)';
        } else {
            ringCircle.style.stroke = 'var(--expense-coral)';
        }
    }

    // Sync Budget Slider UI without infinite loops
    const slider = document.getElementById('budget-limit-slider');
    const sliderValLabel = document.getElementById('budget-slider-val');
    if (slider) {
        const clampedVal = Math.min(parseInt(slider.max, 10) || 200000, Math.max(parseInt(slider.min, 10) || 5000, targetBudget));
        slider.value = clampedVal;
        setRangeSliderProgress(slider);
    }
    if (sliderValLabel) {
        sliderValLabel.innerText = pref.mode === 'auto'
            ? `Auto (${formatCurrency(targetBudget)})`
            : formatCurrency(targetBudget);
    }
    document.querySelectorAll('[data-budget-preset]').forEach(btn => {
        const presetVal = btn.getAttribute('data-budget-preset');
        if (presetVal === 'auto') {
            btn.classList.toggle('active', pref.mode === 'auto');
        } else {
            btn.classList.toggle('active', pref.mode === 'custom' && Number(presetVal) === Number(pref.customLimit));
        }
    });

    const remaining = targetBudget - totalExpVal;
    if (remaining >= 0) {
        budgetRemainingText.innerText = `${formatCurrency(remaining)} remaining`;
    } else {
        budgetRemainingText.innerText = `${formatCurrency(Math.abs(remaining))} over limit`;
    }

    if (spentPct <= 70) {
        budgetStatusPill.className = 'budget-status-pill status-under';
        budgetStatusPill.innerHTML = '<i class="fa-solid fa-circle" style="font-size: 6px;"></i> Under control';
        budgetStatusMessage.innerText = `You've used ${spentPct}% of your monthly budget.`;
    } else if (spentPct <= 95) {
        budgetStatusPill.className = 'budget-status-pill status-warning';
        budgetStatusPill.innerHTML = '<i class="fa-solid fa-circle" style="font-size: 6px;"></i> Warning';
        budgetStatusMessage.innerText = `You've used ${spentPct}% of your monthly budget. Watch expenses.`;
    } else {
        budgetStatusPill.className = 'budget-status-pill status-over';
        budgetStatusPill.innerHTML = '<i class="fa-solid fa-circle" style="font-size: 6px;"></i> Over budget';
        budgetStatusMessage.innerText = `You've exceeded your monthly budget benchmark by ${formatCurrency(Math.abs(remaining))}.`;
    }
}

function renderRecentActivity() {
    const sorted = [...transactions]
        .sort((a, b) => new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt))
        .slice(0, 5);

    recentList.innerHTML = '';
    if (sorted.length === 0) {
        recentList.innerHTML = `
            <li class="empty-state-card" style="padding: 16px 0;">
                <div class="empty-icon-wrap" style="width: 32px; height: 32px; font-size: 0.9rem;"><i class="fa-solid fa-sparkles"></i></div>
                <div class="empty-state-title" style="font-size: 0.8rem;">No recent activity</div>
                <div class="empty-state-desc">Logged transactions appear here.</div>
            </li>
        `;
        return;
    }

    sorted.forEach(t => {
        const isExp = t.amount < 0;
        const catInfo = getCategoryInfo(t.category);
        const li = document.createElement('li');
        li.className = 'recent-activity-item';
        li.innerHTML = `
            <div class="rec-left">
                <div class="rec-icon ${isExp ? 'exp' : 'inc'}">
                    <i class="fa-solid ${catInfo.icon}"></i>
                </div>
                <div class="rec-details">
                    <h4>${escapeHTML(t.text)}</h4>
                    <small>${catInfo.label} · ${formatDateMedium(t.date || t.createdAt)}</small>
                </div>
            </div>
            <span class="rec-amount ${isExp ? 'exp' : 'inc'}">
                ${isExp ? '-' : '+'}${formatCurrency(t.amount)}
            </span>
        `;
        recentList.appendChild(li);
    });
}

function renderCalendar() {
    miniCalendar.innerHTML = '';

    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    days.forEach(d => {
        const div = document.createElement('div');
        div.className = 'cal-head-cell';
        div.innerText = d;
        miniCalendar.appendChild(div);
    });

    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    if (calMonthTitle) calMonthTitle.innerText = `${monthNames[calViewMonth]} ${calViewYear}`;

    const now = new Date();
    const firstDay = new Date(calViewYear, calViewMonth, 1).getDay();
    const daysInMonth = new Date(calViewYear, calViewMonth + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
        const emptyDiv = document.createElement('div');
        emptyDiv.className = 'cal-cell';
        emptyDiv.style.visibility = 'hidden';
        miniCalendar.appendChild(emptyDiv);
    }

    // Map activity for this month
    const dayActivity = {};
    transactions.forEach(t => {
        const d = new Date(t.date || t.createdAt);
        if (d.getFullYear() === calViewYear && d.getMonth() === calViewMonth) {
            const dayNum = d.getDate();
            if (!dayActivity[dayNum]) dayActivity[dayNum] = { hasInc: false, hasExp: false };
            if (t.amount > 0) dayActivity[dayNum].hasInc = true;
            if (t.amount < 0) dayActivity[dayNum].hasExp = true;
        }
    });

    for (let i = 1; i <= daysInMonth; i++) {
        const cell = document.createElement('div');
        cell.className = 'cal-cell';
        cell.innerText = i;

        const mStr = String(calViewMonth + 1).padStart(2, '0');
        const dStr = String(i).padStart(2, '0');
        const dateStr = `${calViewYear}-${mStr}-${dStr}`;

        if (i === now.getDate() && calViewMonth === now.getMonth() && calViewYear === now.getFullYear()) {
            cell.classList.add('today');
        }

        if (selectedDashboardDate === dateStr) {
            cell.classList.add('active-selected');
        }

        if (dayActivity[i]) {
            const markerWrap = document.createElement('div');
            markerWrap.className = 'cal-marker';
            if (dayActivity[i].hasInc) {
                const dotInc = document.createElement('span');
                dotInc.className = 'cal-dot-inc';
                markerWrap.appendChild(dotInc);
            }
            if (dayActivity[i].hasExp) {
                const dotExp = document.createElement('span');
                dotExp.className = 'cal-dot-exp';
                markerWrap.appendChild(dotExp);
            }
            cell.appendChild(markerWrap);
        }

        cell.addEventListener('click', () => {
            if (selectedDashboardDate === dateStr) {
                selectedDashboardDate = null;
            } else {
                selectedDashboardDate = dateStr;
            }
            updateValues();
            renderHistoryDOM();
            renderCalendar();
            renderDailyBreakdown(dateStr);
        });

        miniCalendar.appendChild(cell);
    }

    const calClearDayBtn = document.getElementById('cal-clear-day-btn');
    if (calClearDayBtn) {
        calClearDayBtn.style.display = selectedDashboardDate ? 'inline-flex' : 'none';
    }
}

if (calPrevMonth) {
    calPrevMonth.addEventListener('click', () => {
        calViewMonth--;
        if (calViewMonth < 0) {
            calViewMonth = 11;
            calViewYear--;
            renderYears();
        }
        selectMonthFilter(calViewMonth, calViewYear);
    });
}
if (calNextMonth) {
    calNextMonth.addEventListener('click', () => {
        calViewMonth++;
        if (calViewMonth > 11) {
            calViewMonth = 0;
            calViewYear++;
            renderYears();
        }
        selectMonthFilter(calViewMonth, calViewYear);
    });
}

function renderDailyBreakdown(targetDateStr) {
    if (!dayBreakdownTitle || !dayTransactionsList) return;

    const dObj = new Date(targetDateStr + 'T00:00:00');
    dayBreakdownTitle.innerText = `Transactions on ${dObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;

    const dayTrans = transactions.filter(t => {
        const d = new Date(t.date || t.createdAt);
        const tY = d.getFullYear();
        const tM = String(d.getMonth() + 1).padStart(2, '0');
        const tD = String(d.getDate()).padStart(2, '0');
        return `${tY}-${tM}-${tD}` === targetDateStr;
    });

    dayTransactionsList.innerHTML = '';
    if (dayTrans.length === 0) {
        dayTransactionsList.innerHTML = '<li class="text-muted" style="font-size: 0.74rem; text-align: center; padding: 12px 0;">No transactions on this date</li>';
        if (dayTransTotal) dayTransTotal.innerText = '₹0.00';
        return;
    }

    let sum = 0;
    dayTrans.forEach(t => {
        sum += t.amount;
        const isExp = t.amount < 0;
        const li = document.createElement('li');
        li.className = 'day-trans-item';
        li.innerHTML = `
            <div class="day-trans-left">
                <i class="fa-solid ${isExp ? 'fa-arrow-down' : 'fa-arrow-up'}" style="color: ${isExp ? 'var(--expense-coral)' : 'var(--income-teal)'}; font-size: 0.7rem;"></i>
                <span class="day-trans-amt ${isExp ? 'exp' : 'inc'}">${isExp ? '-' : '+'}${formatCurrency(t.amount)}</span>
                <span>${escapeHTML(t.text)}</span>
            </div>
            <span class="day-trans-time">${new Date(t.date || t.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        `;
        dayTransactionsList.appendChild(li);
    });

    if (dayTransTotal) {
        dayTransTotal.innerText = (sum < 0 ? '-' : '+') + formatCurrency(sum);
        dayTransTotal.style.color = sum >= 0 ? 'var(--income-teal)' : 'var(--expense-coral)';
    }
}

// ===================================================
// HISTORY LIST: STRICTLY CONSTRAINED VERTICAL SCROLL, NO OVERLAPPING
// ===================================================
let historyMaxAmountFilter = null; // null = no limit

function setHistoryCategoryFilter(catVal) {
    sidebarCategoryFilter = (catVal || '').toLowerCase().trim();
    document.querySelectorAll('#history-category-slider .hist-cat-chip').forEach(chip => {
        const chipCat = (chip.getAttribute('data-hist-cat') || '').toLowerCase().trim();
        chip.classList.toggle('active', chipCat === sidebarCategoryFilter);
    });
    renderHistoryDOM();
}

function renderHistoryDOM() {
    let listData = getFilteredTransactions();

    // Sync max bound of history amount slider dynamically
    const maxSliderEl = document.getElementById('history-max-amount-slider');
    if (maxSliderEl && listData.length > 0) {
        const largest = Math.max(...listData.map(t => Math.abs(t.amount) || 0), 10000);
        const roundedMax = Math.ceil(largest / 1000) * 1000;
        if (parseInt(maxSliderEl.max, 10) !== roundedMax) {
            const wasAtMax = (historyMaxAmountFilter === null || parseInt(maxSliderEl.value, 10) >= parseInt(maxSliderEl.max, 10));
            maxSliderEl.max = roundedMax;
            if (wasAtMax) {
                maxSliderEl.value = roundedMax;
                historyMaxAmountFilter = null;
            }
            setRangeSliderProgress(maxSliderEl);
        }
    }

    // 1. Search Query Filter
    if (historySearchTerm) {
        listData = listData.filter(t =>
            (t.text && t.text.toLowerCase().includes(historySearchTerm)) ||
            (t.category && t.category.toLowerCase().includes(historySearchTerm))
        );
    }

    // 2. Category Filter (Sidebar / Horizontal Category Slider)
    if (sidebarCategoryFilter) {
        listData = listData.filter(t => (t.category || '').toLowerCase() === sidebarCategoryFilter);
    }

    // 3. Type Filter (All, Income, Expense)
    if (historyTypeFilter === 'income') {
        listData = listData.filter(t => t.amount > 0);
    } else if (historyTypeFilter === 'expense') {
        listData = listData.filter(t => t.amount < 0);
    }

    // 4. Max Amount Slider Filter
    if (historyMaxAmountFilter !== null && !isNaN(historyMaxAmountFilter)) {
        listData = listData.filter(t => Math.abs(Number(t.amount) || 0) <= historyMaxAmountFilter);
    }

    // 5. Sorting
    listData.sort((a, b) => {
        const dateA = new Date(a.date || a.createdAt);
        const dateB = new Date(b.date || b.createdAt);
        if (historySortOption === 'newest') return dateB - dateA;
        if (historySortOption === 'oldest') return dateA - dateB;
        if (historySortOption === 'highest') return Math.abs(b.amount) - Math.abs(a.amount);
        if (historySortOption === 'lowest') return Math.abs(a.amount) - Math.abs(b.amount);
        return 0;
    });

    // Update History Result Counter & Footer Total
    const histCountEl = document.getElementById('history-result-count');
    const histFooterHintEl = document.getElementById('history-filtered-total');
    if (histCountEl) {
        histCountEl.innerText = listData.length;
    }
    if (histFooterHintEl) {
        const netFiltered = listData.reduce((acc, t) => acc + (Number(t.amount) || 0), 0);
        histFooterHintEl.innerText = listData.length > 0
            ? `${listData.length} shown · Net ${netFiltered < 0 ? '-' : ''}${formatCurrency(netFiltered)}`
            : '0 entries match filters';
    }

    // 6. Render Rows - Guaranteed NO VERTICAL OVERLAP
    historyList.innerHTML = '';
    if (listData.length === 0) {
        historyEmptyState.style.display = 'flex';
    } else {
        historyEmptyState.style.display = 'none';
        listData.forEach(transaction => {
            const isExp = transaction.amount < 0;
            const catInfo = getCategoryInfo(transaction.category);
            const tDate = new Date(transaction.date || transaction.createdAt);

            const row = document.createElement('div');
            row.className = 'history-table-row';
            row.innerHTML = `
                <div class="h-col-date">${formatDateMedium(tDate)}</div>
                <div class="h-col-desc">
                    <div class="h-desc-icon ${isExp ? 'exp' : 'inc'}">
                        <i class="fa-solid ${catInfo.icon}"></i>
                    </div>
                    <span class="h-desc-text" title="${escapeHTML(transaction.text)}">${escapeHTML(transaction.text)}</span>
                </div>
                <div class="h-col-cat">${catInfo.label}</div>
                <div class="h-col-type">
                    <span class="h-badge-type ${isExp ? 'exp' : 'inc'}">${isExp ? 'Expense' : 'Income'}</span>
                </div>
                <div class="h-col-amount ${isExp ? 'exp' : 'inc'}">
                    ${isExp ? '-' : '+'}${formatCurrency(transaction.amount)}
                </div>
                <div class="h-col-actions">
                    ${transaction.paymentScreenshot ? `
                        <button type="button" class="h-receipt-btn" onclick="openReceiptModal('${transaction._id}')" title="View Payment Screenshot">
                            <i class="fa-solid fa-receipt"></i>
                        </button>
                    ` : ''}
                    <button type="button" class="h-action-btn" onclick="removeTransaction('${transaction._id}')" title="Move to Recycle Bin">
                        <i class="fa-regular fa-trash-can"></i>
                    </button>
                </div>
            `;
            historyList.appendChild(row);
        });
    }
}

// History Controls Event Listeners
historySort.addEventListener('change', (e) => {
    historySortOption = e.target.value;
    renderHistoryDOM();
});

function setHistoryTypeFilter(type) {
    historyTypeFilter = type;
    filterPillAll.classList.toggle('active', type === 'all');
    filterPillIncome.classList.toggle('active', type === 'income');
    filterPillExpense.classList.toggle('active', type === 'expense');
    renderHistoryDOM();
}

filterPillAll.addEventListener('click', () => setHistoryTypeFilter('all'));
filterPillIncome.addEventListener('click', () => setHistoryTypeFilter('income'));
filterPillExpense.addEventListener('click', () => setHistoryTypeFilter('expense'));

// Click Summary Cards to Filter & Slide to History / Budget Overview
function openHistoryTab(type) {
    setHistoryTypeFilter(type);
    if (typeof navigateToPage === 'function') {
        navigateToPage('history');
    }
    const historySec = document.getElementById('history-section');
    if (historySec) {
        const cardWrap = historySec.querySelector('.history-card-wrap') || historySec;
        if (cardWrap) {
            cardWrap.classList.remove('card-highlight-pulse');
            void cardWrap.offsetWidth;
            cardWrap.classList.add('card-highlight-pulse');
            setTimeout(() => cardWrap.classList.remove('card-highlight-pulse'), 1600);
        }
    }
}

function openSavingsTab() {
    if (typeof navigateToPage === 'function') {
        navigateToPage('overview');
    }
    const budgetSec = document.getElementById('budget-widget-card');
    if (budgetSec) {
        budgetSec.classList.remove('card-highlight-pulse');
        void budgetSec.offsetWidth;
        budgetSec.classList.add('card-highlight-pulse');
        setTimeout(() => budgetSec.classList.remove('card-highlight-pulse'), 1600);
    }
}

const cardBalance = document.getElementById('card-filter-balance');
const cardIncome = document.getElementById('card-filter-income');
const cardExpense = document.getElementById('card-filter-expense');
const cardSavings = document.getElementById('card-filter-savings');

if (cardBalance) cardBalance.addEventListener('click', () => openHistoryTab('all'));
if (cardIncome) cardIncome.addEventListener('click', () => openHistoryTab('income'));
if (cardExpense) cardExpense.addEventListener('click', () => openHistoryTab('expense'));
if (cardSavings) cardSavings.addEventListener('click', openSavingsTab);

// Helper to escape HTML and prevent injection
function escapeHTML(str) {
    return String(str || '').replace(/[&<>'"]/g, tag => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        "'": '&#39;',
        '"': '&quot;'
    }[tag] || tag));
}

// Form Submission
form.addEventListener('submit', addTransaction);

// Chart Time Range Selector Buttons (7D, 1M, 3M, 6M, 1Y, ALL)
function initChartTimeSelectors() {
    const timeBtns = document.querySelectorAll('#chart-time-selectors .time-pill-btn');
    timeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            timeBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            chartTimeRange = btn.getAttribute('data-range');
            renderTrendChart();
        });
    });
}

// ===================================================
// SUBSCRIPTIONS & RECURRING DEDUCTIONS ENGINE
// ===================================================
const SUBS_API_URL = (typeof window !== 'undefined' && typeof window.apiUrl === 'function')
    ? window.apiUrl('/api/subscriptions')
    : '/api/subscriptions';

// DOM Elements: Subscriptions Summary Card & Triggers
const cardOpenSubscriptions = document.getElementById('card-open-subscriptions');
const subActiveBadge = document.getElementById('sub-active-badge');
const subMonthlyTotal = document.getElementById('sub-monthly-total');
const subNextRenewalText = document.getElementById('sub-next-renewal-text');
const openSubscriptionsBtn = document.getElementById('open-subscriptions-btn');
const openSubsSidebarBtn = document.getElementById('open-subs-sidebar-btn');

// DOM Elements: Subscriptions Modal
const subscriptionsModal = document.getElementById('subscriptions-modal');
const closeSubscriptionsBtn = document.getElementById('close-subscriptions-btn');
const tabBtnSubActive = document.getElementById('tab-btn-sub-active');
const tabBtnSubAdd = document.getElementById('tab-btn-sub-add');
const subTabActiveView = document.getElementById('sub-tab-active-view');
const subTabAddView = document.getElementById('sub-tab-add-view');
const modalSubCount = document.getElementById('modal-sub-count');
const subModalMonthlyTotal = document.getElementById('sub-modal-monthly-total');
const subModalNextRenewal = document.getElementById('sub-modal-next-renewal');
const subscriptionsList = document.getElementById('subscriptions-list');
const subsEmptyState = document.getElementById('subs-empty-state');
const emptyStateAddSubBtn = document.getElementById('empty-state-add-sub-btn');
const subModalAlert = document.getElementById('sub-modal-alert');
const subModalAlertText = document.getElementById('sub-modal-alert-text');

// DOM Elements: Add Subscription Form
const addSubscriptionForm = document.getElementById('add-subscription-form');
const appsPresetGrid = document.getElementById('apps-preset-grid');
const subNameInput = document.getElementById('sub-name-input');
const subPlanInput = document.getElementById('sub-plan-input');
const subAmountInput = document.getElementById('sub-amount-input');
const subCategorySelect = document.getElementById('sub-category-select');
const durationPillsRow = document.getElementById('duration-pills-row');
const customMonthsWrap = document.getElementById('custom-months-wrap');
const subCustomMonthsInput = document.getElementById('sub-custom-months-input');
const subBillingDaySelect = document.getElementById('sub-billing-day');
const subAutoDeductCheckbox = document.getElementById('sub-auto-deduct-checkbox');
const subDeductNowCheckbox = document.getElementById('sub-deduct-now-checkbox');
const btnSubmitSubscription = document.getElementById('btn-submit-subscription');
const subSubmitBtnContent = document.getElementById('sub-submit-btn-content');

// Subscriptions State
let subscriptionsData = [];
let currentSelectedApp = {
    appId: 'netflix',
    name: 'Netflix',
    icon: 'fa-solid fa-film',
    color: '#E50914',
    category: 'Entertainment',
    plan: 'Standard'
};
let currentSelectedMonths = 6;

// Populate billing day options (1 - 31)
function initBillingDaySelect() {
    if (!subBillingDaySelect) return;
    subBillingDaySelect.innerHTML = '';
    const today = new Date().getDate();
    for (let day = 1; day <= 31; day++) {
        const opt = document.createElement('option');
        opt.value = day;
        opt.innerText = `${day}${getOrdinalSuffix(day)}`;
        if (day === today) opt.selected = true;
        subBillingDaySelect.appendChild(opt);
    }
}

function getOrdinalSuffix(n) {
    const s = ['th', 'st', 'nd', 'rd'];
    const v = n % 100;
    return s[(v - 20) % 10] || s[v] || s[0];
}

// Show alert inside subscription modal
function showSubAlert(msg, isError = false) {
    if (!subModalAlert || !subModalAlertText) return;
    subModalAlertText.innerText = msg;
    subModalAlert.className = isError ? 'alert-clean-error' : 'alert-clean-success';
    subModalAlert.style.display = 'flex';
    setTimeout(() => {
        if (subModalAlert) subModalAlert.style.display = 'none';
    }, 4500);
}

// Switch between modal tabs
function switchSubTab(tabName) {
    if (!tabBtnSubActive || !tabBtnSubAdd) return;
    if (tabName === 'active') {
        tabBtnSubActive.classList.add('active');
        tabBtnSubAdd.classList.remove('active');
        if (subTabActiveView) subTabActiveView.classList.add('active');
        if (subTabAddView) subTabAddView.classList.remove('active');
    } else {
        tabBtnSubActive.classList.remove('active');
        tabBtnSubAdd.classList.add('active');
        if (subTabActiveView) subTabActiveView.classList.remove('active');
        if (subTabAddView) subTabAddView.classList.add('active');
    }
}

// Open / Close Subscriptions Page (Full App Page)
function openSubscriptionsModal() {
    if (typeof navigateToPage === 'function') {
        navigateToPage('subscriptions');
    }
    loadSubscriptions(true);
}

function closeSubscriptionsModal() {
    if (subscriptionsModal) subscriptionsModal.classList.remove('active');
    if (typeof navigateToPage === 'function' && currentPageIndex === 4) {
        navigateToPage('overview');
    }
}

// App Preset Selection
function initAppPresetChips() {
    if (!appsPresetGrid) return;
    const chips = appsPresetGrid.querySelectorAll('.app-preset-chip');
    chips.forEach(chip => {
        chip.addEventListener('click', () => {
            chips.forEach(c => c.classList.remove('selected'));
            chip.classList.add('selected');

            const appId = chip.dataset.app;
            const appName = chip.dataset.name || '';
            const appIcon = chip.dataset.icon || 'fa-solid fa-credit-card';
            const appColor = chip.dataset.color || '#71717A';
            const appCat = chip.dataset.cat || 'Entertainment';
            const appPlan = chip.dataset.plan || 'Standard';

            currentSelectedApp = {
                appId,
                name: appName,
                icon: appIcon,
                color: appColor,
                category: appCat,
                plan: appPlan
            };

            if (subNameInput) subNameInput.value = appName;
            if (subPlanInput) subPlanInput.value = appPlan;
            if (subCategorySelect) subCategorySelect.value = appCat;
            if (appId === 'custom' && subNameInput) {
                subNameInput.focus();
            }
        });
    });
}

// Duration Selection Pills & Custom Date/Month/Year Engine
const subCustomDaySelect = document.getElementById('sub-custom-day-select');
const subCustomMonthSelect = document.getElementById('sub-custom-month-select');
const subCustomYearSelect = document.getElementById('sub-custom-year-select');
const customCalculatedMonthsBadge = document.getElementById('custom-calculated-months-badge');
const customDatePreview = document.getElementById('custom-date-preview');

function initCustomDateSelectors() {
    const today = new Date();
    const currentYear = today.getFullYear();

    // Populate Days (1-31)
    if (subCustomDaySelect && subCustomDaySelect.options.length === 0) {
        subCustomDaySelect.innerHTML = '';
        for (let d = 1; d <= 31; d++) {
            const opt = document.createElement('option');
            opt.value = d;
            opt.innerText = `${d}${getOrdinalSuffix(d)}`;
            subCustomDaySelect.appendChild(opt);
        }
    }

    // Populate Years (Current Year to Current Year + 10)
    if (subCustomYearSelect && subCustomYearSelect.options.length === 0) {
        subCustomYearSelect.innerHTML = '';
        for (let y = currentYear; y <= currentYear + 10; y++) {
            const opt = document.createElement('option');
            opt.value = y;
            opt.innerText = y;
            subCustomYearSelect.appendChild(opt);
        }
    }

    syncCustomDateFromMonths(currentSelectedMonths || 6);
}

// Sync Date/Month/Year dropdowns when a specific month count is given
function syncCustomDateFromMonths(monthsCount) {
    const today = new Date();
    const target = new Date(today);
    target.setMonth(target.getMonth() + parseInt(monthsCount || 1));

    const day = target.getDate();
    const month = target.getMonth();
    const year = target.getFullYear();

    if (subCustomDaySelect) subCustomDaySelect.value = day;
    if (subCustomMonthSelect) subCustomMonthSelect.value = month;
    if (subCustomYearSelect) subCustomYearSelect.value = year;

    updateCustomDateDisplay(day, month, year, monthsCount);
}

// Calculate months and update display when user changes Date, Month, or Year
function updateFromCustomDateSelectors() {
    if (!subCustomDaySelect || !subCustomMonthSelect || !subCustomYearSelect) return;

    let day = parseInt(subCustomDaySelect.value) || 1;
    const month = parseInt(subCustomMonthSelect.value) || 0;
    const year = parseInt(subCustomYearSelect.value) || new Date().getFullYear();

    // Clamp days according to max days in selected month/year (e.g. Feb 28/29)
    const maxDays = new Date(year, month + 1, 0).getDate();
    if (day > maxDays) {
        day = maxDays;
        subCustomDaySelect.value = day;
    }

    const today = new Date();
    let monthsDiff = (year - today.getFullYear()) * 12 + (month - today.getMonth());
    if (day >= today.getDate()) {
        // Includes full current billing cycle
    }
    if (monthsDiff < 1) monthsDiff = 1;

    currentSelectedMonths = monthsDiff;
    if (subCustomMonthsInput) subCustomMonthsInput.value = monthsDiff;

    // Sync renewal day with chosen custom date
    if (subBillingDaySelect) {
        subBillingDaySelect.value = day;
    }

    updateCustomDateDisplay(day, month, year, monthsDiff);
}

function updateCustomDateDisplay(day, month, year, months) {
    const formatted = `${String(day).padStart(2, '0')}/${String(month + 1).padStart(2, '0')}/${year}`;
    if (customDatePreview) {
        customDatePreview.innerText = formatted;
    }
    if (customCalculatedMonthsBadge) {
        customCalculatedMonthsBadge.innerText = `${months} Month${months > 1 ? 's' : ''}`;
    }
}

function initDurationPills() {
    initCustomDateSelectors();

    if (subCustomDaySelect) subCustomDaySelect.addEventListener('change', updateFromCustomDateSelectors);
    if (subCustomMonthSelect) subCustomMonthSelect.addEventListener('change', updateFromCustomDateSelectors);
    if (subCustomYearSelect) subCustomYearSelect.addEventListener('change', updateFromCustomDateSelectors);

    if (subCustomMonthsInput) {
        subCustomMonthsInput.addEventListener('input', (e) => {
            const val = parseInt(e.target.value);
            if (val && val > 0) {
                currentSelectedMonths = val;
                syncCustomDateFromMonths(val);
            }
        });
    }

    if (!durationPillsRow) return;
    const pills = durationPillsRow.querySelectorAll('.duration-pill');
    pills.forEach(pill => {
        pill.addEventListener('click', () => {
            pills.forEach(p => p.classList.remove('active'));
            pill.classList.add('active');

            const months = pill.dataset.months;
            if (months === 'custom') {
                if (customMonthsWrap) customMonthsWrap.style.display = 'block';
                initCustomDateSelectors();
                updateFromCustomDateSelectors();
            } else {
                if (customMonthsWrap) customMonthsWrap.style.display = 'none';
                currentSelectedMonths = parseInt(months) || 1;
            }
        });
    });
}

// ===================================================
// NOTIFICATIONS & TOAST ALERTS ENGINE
// ===================================================
const headerNotificationBtn = document.getElementById('header-notification-btn');
const headerNotifBadge = document.getElementById('header-notif-badge');
const notificationDropdown = document.getElementById('notification-dropdown');
const notifList = document.getElementById('notif-list');
const notifEmpty = document.getElementById('notif-empty');
const notifClearAllBtn = document.getElementById('notif-clear-all');
const toastContainer = document.getElementById('toast-container');

function getNotificationStorageKey() {
    try {
        const user = JSON.parse(localStorage.getItem('user'));
        return 'wallet_notifications_' + (user ? user.id || user._id || user.email : 'default');
    } catch (e) {
        return 'wallet_notifications_default';
    }
}

function getStoredNotifications() {
    try {
        const raw = localStorage.getItem(getNotificationStorageKey());
        return raw ? JSON.parse(raw) : [];
    } catch (e) {
        return [];
    }
}

function saveStoredNotifications(notifs) {
    try {
        localStorage.setItem(getNotificationStorageKey(), JSON.stringify(notifs));
    } catch (e) {}
}

function updateNotificationBadge() {
    const notifs = getStoredNotifications();
    const unreadCount = notifs.filter(n => !n.read).length;
    if (headerNotifBadge) {
        if (unreadCount > 0) {
            headerNotifBadge.innerText = unreadCount > 9 ? '9+' : unreadCount;
            headerNotifBadge.style.display = 'inline-block';
        } else {
            headerNotifBadge.style.display = 'none';
        }
    }
}

function renderNotificationsDropdown() {
    if (!notifList) return;
    const notifs = getStoredNotifications();

    if (notifs.length === 0) {
        notifList.innerHTML = '';
        if (notifEmpty) notifEmpty.style.display = 'flex';
        return;
    }

    if (notifEmpty) notifEmpty.style.display = 'none';
    notifList.innerHTML = '';

    notifs.slice(0, 20).forEach(notif => {
        const item = document.createElement('div');
        item.className = `notif-item ${notif.read ? 'read' : 'unread'}`;

        const timeStr = notif.timestamp ? new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now';

        item.innerHTML = `
            <div class="notif-item-icon" style="background: ${notif.color || '#71717A'}22; color: ${notif.color || '#71717A'}; border: 1px solid ${notif.color || '#71717A'}44;">
                <i class="${escapeHTML(notif.icon || 'fa-solid fa-credit-card')}"></i>
            </div>
            <div class="notif-item-body">
                <div class="notif-item-title">
                    <span>${escapeHTML(notif.title || 'Subscription Payment')}</span>
                    <span class="notif-item-amount">-₹${Math.abs(notif.amount || 0)}</span>
                </div>
                <div class="notif-item-msg">${escapeHTML(notif.message)}</div>
                <div class="notif-item-time"><i class="fa-regular fa-clock"></i> ${timeStr}</div>
            </div>
        `;
        notifList.appendChild(item);
    });
}

function addNotification(notif) {
    if (!notif) return;
    const notifs = getStoredNotifications();
    // Avoid exact duplicates
    if (notif.id && notifs.some(n => n.id === notif.id)) return;

    notifs.unshift({
        id: notif.id || 'notif_' + Date.now(),
        type: notif.type || 'deduction',
        title: notif.title || 'Subscription Payment Deducted',
        subName: notif.subName || '',
        amount: notif.amount || 0,
        message: notif.message || '',
        icon: notif.icon || 'fa-solid fa-credit-card',
        color: notif.color || '#71717A',
        timestamp: notif.timestamp || new Date().toISOString(),
        read: false
    });

    saveStoredNotifications(notifs.slice(0, 50));
    updateNotificationBadge();
    renderNotificationsDropdown();
}

function clearAllNotifications() {
    saveStoredNotifications([]);
    updateNotificationBadge();
    renderNotificationsDropdown();
}

// Show Floating Toast Notification + Native Desktop Push Notification
function showToastNotification(notif) {
    if (!toastContainer || !notif) return;

    const toast = document.createElement('div');
    toast.className = 'toast-card';

    toast.innerHTML = `
        <div class="toast-icon" style="background: ${notif.color || '#71717A'}25; color: ${notif.color || '#71717A'}; border: 1px solid ${notif.color || '#71717A'}44;">
            <i class="${escapeHTML(notif.icon || 'fa-solid fa-credit-card')}"></i>
        </div>
        <div class="toast-content">
            <div class="toast-header">
                <span class="toast-title">${escapeHTML(notif.title || 'Subscription Deducted')}</span>
                <span class="toast-amount">-₹${Math.abs(notif.amount || 0)}</span>
            </div>
            <div class="toast-body">${escapeHTML(notif.message)}</div>
            <div class="toast-footer">
                <span><i class="fa-solid fa-circle-check"></i> Balance updated automatically</span>
                <button type="button" class="toast-close-btn" aria-label="Close notification"><i class="fa-solid fa-xmark"></i></button>
            </div>
        </div>
        <div class="toast-progress-bar"></div>
    `;

    toastContainer.appendChild(toast);

    const closeBtn = toast.querySelector('.toast-close-btn');
    let isRemoved = false;
    const dismiss = () => {
        if (isRemoved) return;
        isRemoved = true;
        toast.classList.add('leaving');
        setTimeout(() => {
            if (toast.parentNode) toast.parentNode.removeChild(toast);
        }, 300);
    };

    if (closeBtn) closeBtn.addEventListener('click', dismiss);
    setTimeout(dismiss, 6000);

    // Trigger Browser Native Desktop Notification
    if ('Notification' in window) {
        const bodyText = notif.message || `₹${Math.abs(notif.amount || 0)} deducted for ${notif.subName}`;
        if (Notification.permission === 'granted') {
            try {
                new Notification(notif.title || 'Wallet: Subscription Deducted', {
                    body: bodyText,
                    icon: '/favicon.ico'
                });
            } catch (e) {}
        } else if (Notification.permission !== 'denied') {
            Notification.requestPermission().then(permission => {
                if (permission === 'granted') {
                    try {
                        new Notification(notif.title || 'Wallet: Subscription Deducted', {
                            body: bodyText,
                            icon: '/favicon.ico'
                        });
                    } catch (e) {}
                }
            });
        }
    }
}

function initNotificationsUI() {
    const notifBtn = document.getElementById('header-notification-btn');
    const notifDropdown = document.getElementById('notification-dropdown');
    const notifClearBtn = document.getElementById('notif-clear-all');

    if (notifBtn && notifDropdown) {
        notifBtn.onclick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (userDropdown) {
                userDropdown.classList.remove('show');
                userDropdown.classList.remove('active');
            }
            const isCurrentlyOpen = notifDropdown.classList.contains('show') || notifDropdown.classList.contains('active');
            if (isCurrentlyOpen) {
                notifDropdown.classList.remove('show');
                notifDropdown.classList.remove('active');
            } else {
                notifDropdown.classList.add('show');
                notifDropdown.classList.add('active');
                // Mark notifications as read
                const notifs = getStoredNotifications();
                notifs.forEach(n => n.read = true);
                saveStoredNotifications(notifs);
                updateNotificationBadge();
                renderNotificationsDropdown();
            }
        };
    }

    if (notifClearBtn) {
        notifClearBtn.onclick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            clearAllNotifications();
        };
    }

    window.addEventListener('click', (e) => {
        const btn = document.getElementById('header-notification-btn');
        const dropdown = document.getElementById('notification-dropdown');
        if (dropdown && btn && !btn.contains(e.target) && !dropdown.contains(e.target)) {
            dropdown.classList.remove('show');
            dropdown.classList.remove('active');
        }
    });

    // Request notification permission once user interacts
    if ('Notification' in window && Notification.permission === 'default') {
        const btn = document.getElementById('header-notification-btn');
        btn?.addEventListener('click', () => {
            Notification.requestPermission();
        }, { once: true });
    }

    updateNotificationBadge();
    renderNotificationsDropdown();
}

// Ensure notification UI is active immediately on load
initNotificationsUI();

// Load Subscriptions from Server
async function loadSubscriptions(skipTxRefresh = false) {
    try {
        const token = localStorage.getItem('token');
        if (!token) return;

        const res = await fetch(SUBS_API_URL, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (res.status === 401) return;

        const result = await res.json();
        if (!result.success) {
            console.error('Failed to load subscriptions:', result.error);
            return;
        }

        subscriptionsData = result.data || [];
        const activeCount = result.activeCount || 0;
        const monthlyTotal = result.monthlyTotal || 0;
        const nextRenewal = result.nextRenewal;

        // Process any deduction notifications returned by backend
        if (result.notifications && result.notifications.length > 0) {
            result.notifications.forEach(notif => {
                addNotification(notif);
                showToastNotification(notif);
            });
        }

        // Update Dashboard Summary Card
        if (subActiveBadge) {
            subActiveBadge.innerText = `${activeCount} Active`;
        }
        if (subMonthlyTotal) {
            subMonthlyTotal.innerText = formatCurrency(monthlyTotal);
        }
        if (subNextRenewalText) {
            if (nextRenewal) {
                const renewDate = new Date(nextRenewal.nextBillingDate);
                const isToday = renewDate.toDateString() === new Date().toDateString();
                subNextRenewalText.innerHTML = `<i class="fa-regular fa-clock" style="color: var(--income-teal);"></i> Next: <strong>${escapeHTML(nextRenewal.name)}</strong> (${isToday ? 'Today' : formatDateMedium(renewDate)})`;
            } else {
                subNextRenewalText.innerHTML = `<i class="fa-solid fa-check" style="color: var(--income-teal);"></i> No upcoming renewals`;
            }
        }

        // Update Modal Stats
        if (modalSubCount) modalSubCount.innerText = activeCount;
        if (subModalMonthlyTotal) subModalMonthlyTotal.innerText = `${formatCurrency(monthlyTotal)}/mo`;
        if (subModalNextRenewal) {
            if (nextRenewal) {
                const renewDate = new Date(nextRenewal.nextBillingDate);
                subModalNextRenewal.innerText = `${nextRenewal.name} · ${formatDateMedium(renewDate)}`;
            } else {
                subModalNextRenewal.innerText = 'None due';
            }
        }

        // Render Cards in Modal
        renderSubscriptionsList(subscriptionsData);

        // If backend auto-deducted any due subscriptions, refresh transactions to reflect immediate balance change!
        if (!skipTxRefresh && result.autoDeductedCount > 0) {
            await getTransactions();
        }
    } catch (err) {
        console.error('Error in loadSubscriptions:', err);
    }
}

// Render Subscriptions List in Modal
function renderSubscriptionsList(subs) {
    if (!subscriptionsList) return;

    if (!subs || subs.length === 0) {
        subscriptionsList.innerHTML = '';
        if (subsEmptyState) subsEmptyState.style.display = 'flex';
        return;
    }

    if (subsEmptyState) subsEmptyState.style.display = 'none';
    subscriptionsList.innerHTML = '';

    subs.forEach(sub => {
        const card = document.createElement('div');
        card.className = `sub-card-item ${sub.status}`;

        const isCompleted = sub.status === 'completed';
        const isPaused = sub.status === 'paused';
        const isActive = sub.status === 'active';

        // Duration progress
        const duration = sub.durationMonths || 1;
        const paid = sub.monthsPaid || 0;
        const remaining = Math.max(0, duration - paid);
        const percent = Math.min(100, Math.round((paid / duration) * 100));

        // Renewal date formatting
        let renewalDisplay = '';
        if (isCompleted) {
            renewalDisplay = '<span style="color: var(--savings-green);"><i class="fa-solid fa-circle-check"></i> All months completed</span>';
        } else if (isPaused) {
            renewalDisplay = '<span style="color: var(--warning);"><i class="fa-solid fa-circle-pause"></i> Auto-deduct paused</span>';
        } else {
            const nextDate = new Date(sub.nextBillingDate);
            renewalDisplay = `Next: <strong>${formatDateMedium(nextDate)}</strong> (Day ${sub.billingDay})`;
        }

        // Status badge
        const statusBadge = `<span class="sub-status-tag ${sub.status}">
            <i class="fa-solid ${isActive ? 'fa-circle-play' : isCompleted ? 'fa-circle-check' : isPaused ? 'fa-circle-pause' : 'fa-ban'}"></i>
            ${sub.status.charAt(0).toUpperCase() + sub.status.slice(1)}
        </span>`;

        card.innerHTML = `
            <div class="sub-card-header">
                <div class="sub-card-app">
                    <div class="sub-card-icon" style="background: ${sub.color || '#71717A'}22; color: ${sub.color || '#71717A'}; border: 1px solid ${sub.color || '#71717A'}44;">
                        <i class="${escapeHTML(sub.icon || 'fa-solid fa-credit-card')}"></i>
                    </div>
                    <div class="sub-card-info">
                        <h4>
                            ${escapeHTML(sub.name)}
                            <span class="sub-card-plan-badge">${escapeHTML(sub.plan || 'Plan')}</span>
                            ${statusBadge}
                        </h4>
                        <div class="sub-card-category"><i class="fa-solid fa-tag"></i> ${escapeHTML(sub.category || 'Entertainment')}</div>
                    </div>
                </div>
                <div class="sub-card-pricing">
                    <div class="sub-card-amount">${formatCurrency(sub.amount)}</div>
                    <div class="sub-card-cycle">/month</div>
                </div>
            </div>

            <!-- Duration & Progress Section -->
            <div class="sub-card-progress-wrap">
                <div class="sub-progress-header">
                    <span class="progress-label">
                        <i class="fa-solid fa-calendar-check"></i> Duration: ${duration} month${duration > 1 ? 's' : ''}
                    </span>
                    <span class="progress-val">
                        ${paid} of ${duration} paid ${remaining > 0 ? `(${remaining} left)` : '✓ Complete'}
                    </span>
                </div>
                <div class="sub-progress-bar-track">
                    <div class="sub-progress-bar-fill ${isCompleted ? 'completed' : ''}" style="width: ${percent}%;"></div>
                </div>
            </div>

            <div class="sub-card-footer">
                <div class="sub-card-next-renewal">
                    <i class="fa-regular fa-calendar-days"></i> ${renewalDisplay}
                </div>
                <div class="sub-card-actions">
                    ${isActive ? `
                        <button type="button" class="sub-action-btn" onclick="toggleSubPause('${sub._id}', 'paused')" title="Pause automatic monthly deduction">
                            <i class="fa-solid fa-pause"></i> Pause
                        </button>
                    ` : isPaused ? `
                        <button type="button" class="sub-action-btn" onclick="toggleSubPause('${sub._id}', 'active')" title="Resume automatic deduction">
                            <i class="fa-solid fa-play"></i> Resume
                        </button>
                    ` : ''}
                    <button type="button" class="sub-action-btn delete" onclick="deleteSubscription('${sub._id}')" title="Delete subscription">
                        <i class="fa-regular fa-trash-can"></i>
                    </button>
                </div>
            </div>
        `;

        subscriptionsList.appendChild(card);
    });
}

// Pause or Resume Subscription
async function toggleSubPause(subId, newStatus) {
    try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${SUBS_API_URL}/${subId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ status: newStatus })
        });

        const data = await res.json();
        if (data.success) {
            showSubAlert(`Subscription ${newStatus === 'active' ? 'resumed' : 'paused'} successfully!`);
            await loadSubscriptions(true);
        } else {
            showSubAlert(data.error || 'Failed to update subscription', true);
        }
    } catch (err) {
        console.error('Error toggling subscription status:', err);
        showSubAlert('Error updating subscription', true);
    }
}

// Delete Subscription
async function deleteSubscription(subId) {
    if (!confirm('Are you sure you want to remove this subscription? (Past generated transactions will not be deleted).')) {
        return;
    }

    try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${SUBS_API_URL}/${subId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await res.json();
        if (data.success) {
            showSubAlert('Subscription deleted successfully');
            await loadSubscriptions(true);
        } else {
            showSubAlert(data.error || 'Failed to delete subscription', true);
        }
    } catch (err) {
        console.error('Error deleting subscription:', err);
        showSubAlert('Error deleting subscription', true);
    }
}

// Handle Add Subscription Form Submission
async function handleAddSubscriptionSubmit(e) {
    e.preventDefault();

    const name = subNameInput ? subNameInput.value.trim() : '';
    const plan = subPlanInput ? subPlanInput.value.trim() : 'Standard';
    const amount = subAmountInput ? parseFloat(subAmountInput.value) : 0;
    const category = subCategorySelect ? subCategorySelect.value : 'Entertainment';
    const billingDay = subBillingDaySelect ? parseInt(subBillingDaySelect.value) : new Date().getDate();
    const autoDeduct = subAutoDeductCheckbox ? subAutoDeductCheckbox.checked : true;
    const deductImmediately = subDeductNowCheckbox ? subDeductNowCheckbox.checked : true;

    if (!name) {
        showSubAlert('Please specify the application or service name', true);
        if (subNameInput) subNameInput.focus();
        return;
    }

    if (!amount || amount <= 0) {
        showSubAlert('Please specify a valid monthly amount', true);
        if (subAmountInput) subAmountInput.focus();
        return;
    }

    let durationMonths = currentSelectedMonths;
    if (customMonthsWrap && customMonthsWrap.style.display !== 'none' && subCustomMonthsInput) {
        const parsedCustom = parseInt(subCustomMonthsInput.value);
        if (parsedCustom && parsedCustom > 0) {
            durationMonths = parsedCustom;
        } else {
            showSubAlert('Please enter a valid number of months for the custom duration', true);
            subCustomMonthsInput.focus();
            return;
        }
    }

    if (btnSubmitSubscription) btnSubmitSubscription.disabled = true;
    if (subSubmitBtnContent) {
        subSubmitBtnContent.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Setting up Subscription...';
    }

    try {
        const token = localStorage.getItem('token');
        const payload = {
            name,
            appId: currentSelectedApp.appId,
            icon: currentSelectedApp.icon,
            color: currentSelectedApp.color,
            plan,
            amount,
            category,
            durationMonths,
            billingDay,
            autoDeduct,
            deductImmediately
        };

        const res = await fetch(SUBS_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(payload)
        });

        const data = await res.json();

        if (res.status === 201 && data.success) {
            showSubAlert(`Subscription for ${name} added! ${deductImmediately ? 'First month deducted from balance.' : ''}`);

            // Trigger notification for immediate deduction
            if (data.notification) {
                addNotification(data.notification);
                showToastNotification(data.notification);
            }

            // Reset form
            if (addSubscriptionForm) addSubscriptionForm.reset();
            initBillingDaySelect();
            if (subCustomMonthsInput) subCustomMonthsInput.value = '';
            if (customMonthsWrap) customMonthsWrap.style.display = 'none';

            // Refresh subscriptions list
            await loadSubscriptions(true);

            // If immediate deduction occurred, refresh transactions & recalculate balance
            if (deductImmediately) {
                await getTransactions();
            }

            // Switch back to active list tab
            setTimeout(() => {
                switchSubTab('active');
            }, 600);
        } else {
            showSubAlert(data.error || 'Failed to create subscription', true);
        }
    } catch (err) {
        console.error('Error creating subscription:', err);
        showSubAlert('Server error creating subscription', true);
    } finally {
        if (btnSubmitSubscription) btnSubmitSubscription.disabled = false;
        if (subSubmitBtnContent) {
            subSubmitBtnContent.innerHTML = '<i class="fa-solid fa-plus"></i> Start Subscription & Auto-Deduct';
        }
    }
}

// Wire up Subscriptions Event Listeners
function initSubscriptionsUI() {
    initBillingDaySelect();
    initAppPresetChips();
    initDurationPills();

    // Summary Card Click -> Open Subscriptions Modal
    if (cardOpenSubscriptions) {
        cardOpenSubscriptions.addEventListener('click', openSubscriptionsModal);
        cardOpenSubscriptions.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openSubscriptionsModal();
            }
        });
    }

    // Header Dropdown -> Open Subscriptions Modal
    if (openSubscriptionsBtn) {
        openSubscriptionsBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (userDropdown) userDropdown.classList.remove('show');
            openSubscriptionsModal();
        });
    }

    // Sidebar button -> Open Subscriptions Modal
    if (openSubsSidebarBtn) {
        openSubsSidebarBtn.addEventListener('click', () => {
            if (sidebar) sidebar.classList.remove('active');
            if (overlay) overlay.classList.remove('active');
            openSubscriptionsModal();
        });
    }

    // Close Modal Button
    if (closeSubscriptionsBtn) {
        closeSubscriptionsBtn.addEventListener('click', closeSubscriptionsModal);
    }

    // Modal Background Click
    if (subscriptionsModal) {
        subscriptionsModal.addEventListener('click', (e) => {
            if (e.target === subscriptionsModal) {
                closeSubscriptionsModal();
            }
        });
    }

    // Modal Tab Switching
    if (tabBtnSubActive) {
        tabBtnSubActive.addEventListener('click', () => switchSubTab('active'));
    }
    if (tabBtnSubAdd) {
        tabBtnSubAdd.addEventListener('click', () => switchSubTab('add'));
    }
    if (emptyStateAddSubBtn) {
        emptyStateAddSubBtn.addEventListener('click', () => switchSubTab('add'));
    }

    // Add Subscription Form Submit
    if (addSubscriptionForm) {
        addSubscriptionForm.addEventListener('submit', handleAddSubscriptionSubmit);
    }
}

// ===================================================
// EXPORT TRANSACTIONS CONTROLLER
// ===================================================
let activeExportScope = 'filtered'; // 'filtered' or 'all'

const historyExportBtn = document.getElementById('history-export-btn');
const exportModal = document.getElementById('export-modal');
const closeExportBtn = document.getElementById('close-export-btn');
const exportAlertBox = document.getElementById('export-alert-box');
const exportAlertText = document.getElementById('export-alert-text');
const closeExportAlertBtn = document.getElementById('close-export-alert-btn');
const exportScopeFiltered = document.getElementById('export-scope-filtered');
const exportScopeAll = document.getElementById('export-scope-all');
const exportTargetCount = document.getElementById('export-target-count');
const exportContextDetails = document.getElementById('export-context-details');
const btnExportCSV = document.getElementById('btn-export-csv');
const btnExportExcel = document.getElementById('btn-export-excel');
const btnExportPDF = document.getElementById('btn-export-pdf');
const btnQuickExportAll = document.getElementById('btn-quick-export-all');
const exportLoadingOverlay = document.getElementById('export-loading-overlay');
const exportLoadingStatus = document.getElementById('export-loading-status');

function openExportModal() {
    if (!exportModal) return;
    hideExportAlert();
    setExportScope('filtered');
    updateExportContextUI();
    exportModal.classList.add('active');
}

function closeExportModal() {
    if (!exportModal) return;
    exportModal.classList.remove('active');
    hideExportLoading();
    hideExportAlert();
}

function showExportAlert(msg) {
    if (!exportAlertBox || !exportAlertText) return;
    exportAlertText.textContent = msg;
    exportAlertBox.style.display = 'flex';
}

function hideExportAlert() {
    if (exportAlertBox) {
        exportAlertBox.style.display = 'none';
    }
}

function showExportLoading(msg = 'Preparing export...') {
    if (!exportLoadingOverlay) return;
    if (exportLoadingStatus) exportLoadingStatus.textContent = msg;
    exportLoadingOverlay.style.display = 'flex';
}

function hideExportLoading() {
    if (exportLoadingOverlay) {
        exportLoadingOverlay.style.display = 'none';
    }
}

function setExportScope(scope) {
    activeExportScope = scope;
    if (exportScopeFiltered) exportScopeFiltered.classList.toggle('active', scope === 'filtered');
    if (exportScopeAll) exportScopeAll.classList.toggle('active', scope === 'all');
    updateExportContextUI();
}

function updateExportContextUI() {
    if (!exportContextDetails || !exportTargetCount) return;

    if (activeExportScope === 'all') {
        const activeAll = transactions.filter(t => !t.isDeleted);
        exportTargetCount.textContent = `${activeAll.length} transaction${activeAll.length === 1 ? '' : 's'}`;
        exportContextDetails.innerHTML = `
            <span class="export-filter-chip"><i class="fa-solid fa-infinity"></i> All Time (Lifetime)</span>
            <span class="export-filter-chip"><i class="fa-solid fa-layer-group"></i> All Categories & Types</span>
        `;
        return;
    }

    // Filtered Scope: calculate filtered count and chips matching history table
    let listData = getFilteredTransactions();

    if (historySearchTerm) {
        listData = listData.filter(t =>
            (t.text && t.text.toLowerCase().includes(historySearchTerm)) ||
            (t.category && t.category.toLowerCase().includes(historySearchTerm))
        );
    }
    if (sidebarCategoryFilter) {
        listData = listData.filter(t => (t.category || '').toLowerCase() === sidebarCategoryFilter);
    }
    if (historyTypeFilter === 'income') {
        listData = listData.filter(t => t.amount > 0);
    } else if (historyTypeFilter === 'expense') {
        listData = listData.filter(t => t.amount < 0);
    }

    exportTargetCount.textContent = `${listData.length} transaction${listData.length === 1 ? '' : 's'}`;

    // Generate chips
    let chipsHtml = '';

    // Period chip
    if (selectedDashboardDate) {
        chipsHtml += `<span class="export-filter-chip"><i class="fa-regular fa-calendar-day"></i> ${selectedDashboardDate}</span>`;
    } else if (selectedMonth === 'lifetime') {
        chipsHtml += `<span class="export-filter-chip"><i class="fa-solid fa-infinity"></i> All Time</span>`;
    } else if (selectedMonth === 'all') {
        chipsHtml += `<span class="export-filter-chip"><i class="fa-regular fa-calendar"></i> Year ${selectedYear}</span>`;
    } else {
        const mName = MONTH_NAMES_FULL[selectedMonth] || 'Month';
        chipsHtml += `<span class="export-filter-chip"><i class="fa-regular fa-calendar"></i> ${mName} ${selectedYear}</span>`;
    }

    // Type chip
    if (historyTypeFilter === 'income') {
        chipsHtml += `<span class="export-filter-chip"><i class="fa-solid fa-arrow-up" style="color: var(--income-teal);"></i> Income only</span>`;
    } else if (historyTypeFilter === 'expense') {
        chipsHtml += `<span class="export-filter-chip"><i class="fa-solid fa-arrow-down" style="color: var(--expense-coral);"></i> Expense only</span>`;
    } else {
        chipsHtml += `<span class="export-filter-chip"><i class="fa-solid fa-arrows-up-down"></i> Income & Expense</span>`;
    }

    // Category chip
    if (sidebarCategoryFilter) {
        const catInfo = getCategoryInfo(sidebarCategoryFilter);
        chipsHtml += `<span class="export-filter-chip"><i class="fa-solid ${catInfo.icon}"></i> ${catInfo.label}</span>`;
    }

    // Search chip
    if (historySearchTerm) {
        chipsHtml += `<span class="export-filter-chip"><i class="fa-solid fa-magnifying-glass"></i> "${escapeHTML(historySearchTerm)}"</span>`;
    }

    exportContextDetails.innerHTML = chipsHtml;
}

/**
 * Detect if running inside the Capacitor Android native application
 */
function isNativeCapacitorApp() {
    if (typeof window === 'undefined') return false;
    // 0. Direct Android Native bridge
    if (typeof window.AndroidNativeExport !== 'undefined') return true;
    // 1. Capacitor native platform bridge
    if (window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function') {
        if (window.Capacitor.isNativePlatform()) return true;
    }
    // 2. Capacitor getPlatform()
    if (window.Capacitor && typeof window.Capacitor.getPlatform === 'function') {
        const p = window.Capacitor.getPlatform();
        if (p === 'android' || p === 'ios') return true;
    }
    // 3. Android WebView native bridge object injected by Capacitor Android Bridge
    if (window.androidBridge) return true;
    // 4. Capacitor custom scheme
    if (window.location && window.location.protocol === 'capacitor:') return true;
    // 5. Capacitor localhost WebView origin (port empty or 80 inside Android WebView)
    if (window.location && window.location.hostname === 'localhost' && window.location.port !== '8000' && window.location.port !== '3000') {
        if (window.Capacitor || window.androidBridge) return true;
    }
    // 6. APP_CONFIG check
    if (window.APP_CONFIG && typeof window.APP_CONFIG.isNativePlatform === 'function') {
        if (window.APP_CONFIG.isNativePlatform()) return true;
    }
    return false;
}

/**
 * Access a Capacitor Plugin reliably via Plugins object, registerPlugin, or nativePromise bridge
 */
function getCapacitorPlugin(pluginName) {
    if (typeof window === 'undefined' || !window.Capacitor) return null;
    if (window.Capacitor.Plugins && window.Capacitor.Plugins[pluginName]) {
        return window.Capacitor.Plugins[pluginName];
    }
    if (typeof window.Capacitor.registerPlugin === 'function') {
        try {
            return window.Capacitor.registerPlugin(pluginName);
        } catch (e) {
            // Plugin may already be registered
        }
    }
    if (typeof window.Capacitor.nativePromise === 'function') {
        return new Proxy({}, {
            get(_, prop) {
                return (options) => window.Capacitor.nativePromise(pluginName, prop.toString(), options);
            }
        });
    }
    return null;
}

/**
 * Convert an ArrayBuffer directly and synchronously to Base64
 */
function arrayBufferToBase64(buffer) {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    const len = bytes.byteLength;
    const chunkSize = 8192;
    for (let i = 0; i < len; i += chunkSize) {
        const chunk = bytes.subarray(i, Math.min(i + chunkSize, len));
        binary += String.fromCharCode.apply(null, chunk);
    }
    return btoa(binary);
}

/**
 * Show a modern styled toast notification for export and system events
 */
function showAppNotificationToast(title, message, type = 'success', badgeTextOverride = null) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const isSuccess = type === 'success';
    const isError = type === 'error';
    const color = isSuccess
        ? (isLight ? '#15803D' : '#22C55E')
        : isError
            ? (isLight ? '#DC2626' : '#EF4444')
            : (isLight ? '#18181B' : '#E4E4E7');
    const icon = isSuccess ? 'fa-solid fa-circle-check' : (isError ? 'fa-solid fa-circle-exclamation' : 'fa-solid fa-circle-info');
    const badgeText = badgeTextOverride || (isSuccess ? 'Saved to device' : (isError ? 'Action failed' : 'Notice'));

    const toast = document.createElement('div');
    toast.className = 'toast-card';
    toast.innerHTML = `
        <div class="toast-icon" style="background: ${color}20; color: ${color}; border: 1px solid ${color}40;">
            <i class="${icon}"></i>
        </div>
        <div class="toast-content" style="flex: 1; min-width: 0;">
            <div class="toast-header" style="margin-bottom: 3px;">
                <span class="toast-title">${escapeHTML(title)}</span>
            </div>
            <div class="toast-body" style="line-height: 1.4; word-break: break-word;">${escapeHTML(message)}</div>
            <div class="toast-footer" style="margin-top: 6px; display: flex; justify-content: space-between; align-items: center;">
                <span style="font-size: 11px; color: ${color}; font-weight: 500;"><i class="${isSuccess ? 'fa-solid fa-check' : 'fa-solid fa-info'}"></i> ${badgeText}</span>
                <button type="button" class="toast-close-btn" aria-label="Close notification"><i class="fa-solid fa-xmark"></i></button>
            </div>
        </div>
        <div class="toast-progress-bar" style="background: ${color};"></div>
    `;

    container.appendChild(toast);

    const closeBtn = toast.querySelector('.toast-close-btn');
    let isRemoved = false;
    const dismiss = () => {
        if (isRemoved) return;
        isRemoved = true;
        toast.classList.add('leaving');
        setTimeout(() => {
            if (toast.parentNode) toast.parentNode.removeChild(toast);
        }, 300);
    };

    if (closeBtn) closeBtn.addEventListener('click', dismiss);
    setTimeout(dismiss, 5000);
}

/**
 * Trigger backend export for specified format
 */
async function exportTransactions(format, overrideScope = null) {
    hideExportAlert();
    let currentStage = 'INIT';

    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = 'login.html';
        return;
    }

    const scopeToUse = overrideScope || activeExportScope;
    const params = new URLSearchParams();

    if (scopeToUse === 'all') {
        params.append('scope', 'all');
    } else {
        params.append('scope', 'filtered');

        if (selectedDashboardDate) {
            params.append('date', selectedDashboardDate);
        } else if (selectedMonth === 'lifetime') {
            params.append('month', 'lifetime');
        } else if (selectedMonth === 'all') {
            params.append('month', 'all');
            params.append('year', selectedYear);
        } else {
            params.append('month', selectedMonth);
            params.append('year', selectedYear);
        }

        if (historyTypeFilter && historyTypeFilter !== 'all') {
            params.append('type', historyTypeFilter);
        }

        if (sidebarCategoryFilter) {
            params.append('category', sidebarCategoryFilter);
        }

        if (historySearchTerm) {
            params.append('search', historySearchTerm);
        }

        if (historySortOption) {
            params.append('sort', historySortOption);
        }
    }

    try {
        // ================= STAGE A: Export API Request Starts =================
        currentStage = 'A: Requesting export from server';
        showExportLoading('Starting export request...');

        const rawUrl = `/api/transactions/export/${format}?${params.toString()}`;
        const url = (typeof window !== 'undefined' && typeof window.apiUrl === 'function') ? window.apiUrl(rawUrl) : rawUrl;
        console.log(`[Export Stage A] Request URL: ${url} | Format: ${format} | Scope: ${scopeToUse}`);

        // ================= STAGE B: HTTP Response Status =================
        currentStage = 'B: Connecting to server';
        const res = await fetch(url, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        console.log(`[Export Stage B] HTTP Response: status=${res.status}, statusText="${res.statusText}"`);

        if (res.status === 401) {
            hideExportLoading();
            showExportAlert('[Stage B: Authentication] Session expired. Please log in again.');
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = 'login.html';
            return;
        }

        // ================= STAGE C: Response Content-Type & Diagnostics =================
        currentStage = 'C: Inspecting response type';
        const contentType = res.headers.get('content-type') || '';
        const contentLength = res.headers.get('content-length') || 'Unknown';
        const isJson = contentType.includes('application/json');
        const isHtml = contentType.includes('text/html');
        const isPdf = contentType.includes('application/pdf');
        const responseFormatKind = isJson ? 'JSON' : (isHtml ? 'HTML' : (isPdf ? 'PDF' : (contentType || 'Binary')));

        console.log(`[Export Stage C] Request URL: ${url}`);
        console.log(`[Export Stage C] HTTP Status: ${res.status} (${res.statusText})`);
        console.log(`[Export Stage C] Content-Type: "${contentType}"`);
        console.log(`[Export Stage C] Content-Length: ${contentLength}`);
        console.log(`[Export Stage C] Format Kind: ${responseFormatKind}`);

        // If response is JSON (empty transactions or server error)
        if (isJson) {
            const data = await res.json();
            console.log('[Export Stage C] JSON response received:', data);
            hideExportLoading();
            const errorMsg = data.error || (data.count === 0 ? 'No transactions found for the selected filters.' : 'Server returned an error.');
            const safeBody = JSON.stringify(data).substring(0, 160);
            showExportAlert(`[Stage C: Server Message] ${errorMsg}\n[Diagnostics] HTTP ${res.status} [${responseFormatKind}] | Type: ${contentType} | Length: ${contentLength} | URL: ${url} | Body: ${safeBody}`);
            return;
        }

        if (!res.ok) {
            const errorText = await res.text();
            console.error(`[Export Stage B/C] Server returned HTTP ${res.status}:`, errorText);
            hideExportLoading();
            const safeBody = (errorText || res.statusText || 'Export failed').substring(0, 160);
            showExportAlert(`[Stage C: Server Error] HTTP ${res.status} [${responseFormatKind}]: ${safeBody}\n[Diagnostics] Type: ${contentType} | Length: ${contentLength} | URL: ${url}`);
            return;
        }

        // ================= STAGE D: Response Blob & Buffer Size =================
        currentStage = 'D: Receiving file data';
        showExportLoading('Receiving file data...');
        const arrayBuffer = await res.arrayBuffer();
        const bufferSize = arrayBuffer ? arrayBuffer.byteLength : 0;
        console.log(`[Export Stage D] ArrayBuffer received: size=${bufferSize} bytes`);

        if (bufferSize === 0) {
            hideExportLoading();
            showExportAlert('[Stage D: Data Size] Export failed: Server returned 0 bytes of data.');
            return;
        }

        // ================= STAGE E: Blob MIME Type & Blob Object =================
        currentStage = 'E: Preparing file object';
        const defaultMime = format === 'pdf' ? 'application/pdf' : ((format === 'excel' || format === 'xlsx') ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' : 'text/csv');
        const resolvedMime = contentType.split(';')[0].trim() || defaultMime;
        const blob = new Blob([arrayBuffer], { type: resolvedMime });
        console.log(`[Export Stage E] Blob created: size=${blob.size}, type="${blob.type}"`);

        // ================= STAGE F: Blob -> Base64 & Magic Header Inspection =================
        currentStage = 'F: Validating file content';
        const uint8 = new Uint8Array(arrayBuffer);
        const headerAscii = String.fromCharCode(...uint8.slice(0, Math.min(8, uint8.length)));
        const headerHex = Array.from(uint8.slice(0, 8)).map(b => b.toString(16).padStart(2, '0')).join(' ');
        console.log(`[Export Stage F] File Header: ASCII="${headerAscii}", HEX=[${headerHex}]`);

        if (format === 'pdf') {
            if (!headerAscii.startsWith('%PDF')) {
                console.warn('[Export Stage F] Warning: File header does not start with %PDF! Actual:', headerAscii);
                if (headerAscii.startsWith('<') || headerAscii.startsWith('{')) {
                    const textSnippet = new TextDecoder().decode(uint8.slice(0, 300));
                    hideExportLoading();
                    showExportAlert(`[Stage F: Header Error] Server returned HTML/JSON instead of PDF: ${textSnippet}`);
                    return;
                }
            } else {
                console.log('[Export Stage F] Verified valid %PDF magic header');
            }
        } else if (format === 'excel' || format === 'xlsx') {
            if (!headerAscii.startsWith('PK')) {
                console.warn('[Export Stage F] Warning: Excel file header does not start with PK zip header! Actual:', headerAscii);
            } else {
                console.log('[Export Stage F] Verified valid PK Excel zip header');
            }
        }

        // Safe filename generation
        const ext = (format === 'excel' || format === 'xlsx') ? 'xlsx' : (format === 'pdf' ? 'pdf' : 'csv');
        let downloadFileName = '';
        const disposition = res.headers.get('content-disposition');
        if (disposition && disposition.indexOf('filename=') !== -1) {
            const matches = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/.exec(disposition);
            if (matches != null && matches[1]) {
                downloadFileName = matches[1].replace(/['"]/g, '').trim();
            }
        }

        if (!downloadFileName) {
            const today = new Date().toISOString().split('T')[0];
            downloadFileName = `wallet-transactions-${today}.${ext}`;
        }

        if (!downloadFileName.toLowerCase().endsWith('.' + ext)) {
            downloadFileName = `${downloadFileName.replace(/\.[^/.]+$/, '')}.${ext}`;
        }

        // Clean filename for safety across file systems and Android Intents
        downloadFileName = downloadFileName.replace(/[/\\?%*:|"<>]/g, '_').replace(/\s+/g, '_');
        console.log(`[Export Stage F] Output filename: "${downloadFileName}"`);

        // Convert ArrayBuffer to Base64
        const base64Data = arrayBufferToBase64(arrayBuffer);
        console.log(`[Export Stage F] Base64 encoded length: ${base64Data.length} characters`);

        // Check platform: Android Native vs Normal Web Browser
        const isNative = isNativeCapacitorApp();
        console.log(`[Export Stage F] Platform detection: isNativeCapacitorApp=${isNative}`);

        // ================= 1. ANDROID NATIVE FLOW (DIRECT BRIDGE & CAPACITOR) =================
        if (isNative) {
            // Path 1A: Direct Android Native Bridge (Guarantees FileProvider + Intent chooser + Granted Permissions)
            if (typeof window.AndroidNativeExport !== 'undefined' && typeof window.AndroidNativeExport.saveAndShareFile === 'function') {
                currentStage = 'G: Saving file to device';
                showExportLoading('Saving file to Android device...');
                console.log(`[Export Stage G] Using AndroidNativeExport for ${downloadFileName} (mime: ${resolvedMime})`);

                const rawResult = window.AndroidNativeExport.saveAndShareFile(
                    downloadFileName,
                    base64Data,
                    resolvedMime,
                    `Open or Share ${downloadFileName}`
                );
                console.log('[Export Stage G/H] AndroidNativeExport raw result:', rawResult);

                currentStage = 'H: Verifying saved file';
                let parsedResult;
                try {
                    parsedResult = typeof rawResult === 'string' ? JSON.parse(rawResult) : rawResult;
                } catch (e) {
                    throw new Error('Failed to parse Android native export response: ' + rawResult);
                }

                if (!parsedResult || !parsedResult.success) {
                    throw new Error(parsedResult && parsedResult.error ? parsedResult.error : 'Native file save failed');
                }

                currentStage = 'I: Opening share sheet';
                console.log(`[Export Stage I] File saved at ${parsedResult.path} (${parsedResult.size} bytes), Content URI: ${parsedResult.uri}`);

                hideExportLoading();
                closeExportModal();
                showAppNotificationToast('Export saved successfully', downloadFileName, 'success');
                return;
            }

            // Path 1B: Capacitor Filesystem.writeFile() & Share.share()
            currentStage = 'G: Saving file via Capacitor Filesystem';
            showExportLoading('Saving file to device cache...');

            const filesystem = getCapacitorPlugin('Filesystem');
            if (!filesystem || typeof filesystem.writeFile !== 'function') {
                throw new Error('Capacitor Filesystem plugin is not available on this device');
            }

            console.log(`[Export Stage G] Writing to CACHE directory: ${downloadFileName}`);
            const cacheResult = await filesystem.writeFile({
                path: downloadFileName,
                data: base64Data,
                directory: 'CACHE',
                recursive: true
            });
            const cacheUri = cacheResult && (cacheResult.uri || cacheResult.path);
            console.log(`[Export Stage G] CACHE write succeeded. URI: ${cacheUri}`);

            // Also attempt to save a copy to public DOCUMENTS for easy access in file manager
            try {
                const docResult = await filesystem.writeFile({
                    path: downloadFileName,
                    data: base64Data,
                    directory: 'DOCUMENTS',
                    recursive: true
                });
                console.log(`[Export Stage G] Public DOCUMENTS copy saved: ${docResult && (docResult.uri || docResult.path)}`);
            } catch (docErr) {
                console.log('[Export Stage G] Note: Public DOCUMENTS copy skipped/restricted (non-fatal):', docErr);
            }

            currentStage = 'H: Verifying file URI';
            let shareableUri = cacheUri;
            if (!shareableUri) {
                throw new Error('Filesystem.writeFile did not return a valid file URI');
            }
            if (!shareableUri.startsWith('file:') && !shareableUri.startsWith('content:')) {
                shareableUri = 'file://' + shareableUri;
            }
            console.log(`[Export Stage H] Verified shareable URI: "${shareableUri}"`);

            hideExportLoading();
            closeExportModal();
            showAppNotificationToast('Export saved successfully', downloadFileName, 'success');

            currentStage = 'I: Launching Capacitor Share';
            const sharePlugin = getCapacitorPlugin('Share');
            if (sharePlugin && typeof sharePlugin.share === 'function') {
                console.log(`[Export Stage I] Invoking Share.share with files: ["${shareableUri}"]`);
                try {
                    await sharePlugin.share({
                        title: downloadFileName,
                        files: [shareableUri],
                        dialogTitle: 'Export saved: Open or Share'
                    });
                    console.log('[Export Stage I] Share sheet opened successfully');
                } catch (shareErr) {
                    console.log('[Export Stage I] Share sheet dismissed or closed:', shareErr);
                }
            } else {
                console.warn('[Export Stage I] Share plugin not available, file saved in cache');
            }
            return;
        }

        // ================= 2. STANDARD WEB BROWSER FLOW =================
        currentStage = 'BROWSER_DOWNLOAD';
        console.log('[Export] Browser mode: Creating object URL and triggering download');
        const blobUrl = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = downloadFileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(blobUrl);

        hideExportLoading();
        closeExportModal();
    } catch (err) {
        // ================= STAGE J: Exception / Error Diagnostic =================
        console.error(`[Export Stage J] Export error at [${currentStage}]:`, err);
        hideExportLoading();
        const stagePrefix = currentStage ? `[${currentStage}] ` : '';
        const errorMessage = (err && err.message) ? err.message : String(err || 'Unknown error');
        showExportAlert(`${stagePrefix}PDF export failed: ${errorMessage}`);
    }
}

function initExportUI() {
    if (historyExportBtn) {
        historyExportBtn.addEventListener('click', openExportModal);
    }

    if (closeExportBtn) {
        closeExportBtn.addEventListener('click', closeExportModal);
    }

    if (closeExportAlertBtn) {
        closeExportAlertBtn.addEventListener('click', hideExportAlert);
    }

    if (exportScopeFiltered) {
        exportScopeFiltered.addEventListener('click', () => setExportScope('filtered'));
    }

    if (exportScopeAll) {
        exportScopeAll.addEventListener('click', () => setExportScope('all'));
    }

    if (btnExportCSV) {
        btnExportCSV.addEventListener('click', () => exportTransactions('csv'));
    }

    if (btnExportExcel) {
        btnExportExcel.addEventListener('click', () => exportTransactions('excel'));
    }

    if (btnExportPDF) {
        btnExportPDF.addEventListener('click', () => exportTransactions('pdf'));
    }

    if (btnQuickExportAll) {
        btnQuickExportAll.addEventListener('click', () => {
            setExportScope('all');
            exportTransactions('csv', 'all');
        });
    }

    if (exportModal) {
        exportModal.addEventListener('click', (e) => {
            if (e.target === exportModal) {
                closeExportModal();
            }
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && exportModal && exportModal.classList.contains('active')) {
            closeExportModal();
        }
        if (e.key === 'Escape' && importPaymentModal && importPaymentModal.classList.contains('active')) {
            closeImportModal();
        }
    });
}

// ===================================================
// IMPORT PAYMENT CONTROLLER (NATIVE OCR CONFIRMATION)
// ===================================================
let activeImportScreenshotBase64 = null;
let activeImportAttachmentFileName = null;
let activeImportType = 'expense';
let activeParsedPayment = null;

const importPaymentModal = document.getElementById('import-payment-modal');
const closeImportBtn = document.getElementById('close-import-btn');
const btnCancelImport = document.getElementById('btn-cancel-import');
const btnSaveImport = document.getElementById('btn-save-import');
const importForm = document.getElementById('import-payment-form');
const importBadgeSource = document.getElementById('import-badge-source');
const importConfidenceBadge = document.getElementById('import-confidence-badge');
const importDuplicateAlert = document.getElementById('import-duplicate-alert');
const importDuplicateDesc = document.getElementById('import-duplicate-desc');

// Card View Elements
const importCardView = document.getElementById('import-card-view');
const cardProviderPill = document.getElementById('card-provider-pill');
const cardMerchantVal = document.getElementById('card-merchant-val');
const cardAmountVal = document.getElementById('card-amount-val');
const cardAmountStatus = document.getElementById('card-amount-status');
const cardDateVal = document.getElementById('card-date-val');
const cardDateStatus = document.getElementById('card-date-status');
const cardTimeVal = document.getElementById('card-time-val');
const cardCategoryVal = document.getElementById('card-category-val');
const cardCategoryStatus = document.getElementById('card-category-status');
const cardCategoryQuickSelectWrap = document.getElementById('card-category-quick-select-wrap');
const cardCategoryQuickSelect = document.getElementById('card-category-quick-select');
const cardUtrWrap = document.getElementById('card-utr-wrap');
const cardUtrVal = document.getElementById('card-utr-val');
const btnCardConfirm = document.getElementById('btn-card-confirm');
const btnCardEdit = document.getElementById('btn-card-edit');
const btnBackToCard = document.getElementById('btn-back-to-card');

// Screenshot preview
const importScreenshotPreviewWrap = document.getElementById('import-screenshot-preview-wrap');
const importScreenshotImg = document.getElementById('import-screenshot-img');
const importAttachmentFilenameEl = document.getElementById('import-attachment-filename');
const btnToggleScreenshot = document.getElementById('btn-toggle-screenshot');
const screenshotImgContainer = document.getElementById('screenshot-img-container');

// Diagnostic Drawer
const btnOcrDiagnostic = document.getElementById('btn-ocr-diagnostic');
const importDiagnosticDrawer = document.getElementById('import-diagnostic-drawer');
const btnCloseDiagnostic = document.getElementById('btn-close-diagnostic');
const diagProvider = document.getElementById('diag-provider');
const diagPasses = document.getElementById('diag-passes');
const diagAmountScore = document.getElementById('diag-amount-score');
const diagDateScore = document.getElementById('diag-date-score');
const diagSelectedJson = document.getElementById('diag-selected-json');
const diagAmountCandidates = document.getElementById('diag-amount-candidates');
const diagDateCandidates = document.getElementById('diag-date-candidates');
const diagRawText = document.getElementById('diag-raw-text');

// Form Inputs
const importAmount = document.getElementById('import-amount');
const importMerchant = document.getElementById('import-merchant');
const importCategory = document.getElementById('import-category');
const importCategoryStatus = document.getElementById('import-category-status');
const importCategoryTip = document.getElementById('import-category-tip');
const importDate = document.getElementById('import-date');
const importTime = document.getElementById('import-time');
const importMethod = document.getElementById('import-method');
const importRef = document.getElementById('import-ref');
const importNote = document.getElementById('import-note');
const importTypeExpenseBtn = document.getElementById('import-type-expense-btn');
const importTypeIncomeBtn = document.getElementById('import-type-income-btn');
let userHasConfirmedImportAmount = false;

function openImportModal() {
    if (importPaymentModal) {
        importPaymentModal.classList.add('active');
    }
}

function closeImportModal() {
    if (importPaymentModal) {
        importPaymentModal.classList.remove('active');
    }
    activeImportScreenshotBase64 = null;
    activeImportAttachmentFileName = null;
    activeParsedPayment = null;
    userHasConfirmedImportAmount = false;
}

function showCardView() {
    if (importCardView) importCardView.style.display = 'block';
    if (importForm) importForm.style.display = 'none';
}

function showEditView() {
    if (importCardView) importCardView.style.display = 'none';
    if (importForm) importForm.style.display = 'block';
}

function setImportType(type) {
    activeImportType = type;
    if (importTypeExpenseBtn && importTypeIncomeBtn) {
        importTypeExpenseBtn.classList.toggle('active', type === 'expense');
        importTypeIncomeBtn.classList.toggle('active', type === 'income');
        const expRadio = importTypeExpenseBtn.querySelector('input');
        const incRadio = importTypeIncomeBtn.querySelector('input');
        if (expRadio) expRadio.checked = (type === 'expense');
        if (incRadio) incRadio.checked = (type === 'income');
    }
}

/**
 * Handle incoming Android Share Intent (Text or Image)
 */
async function handleWalletShareIntent(payload) {
    if (!payload) return;

    // Check authentication
    const token = localStorage.getItem('token');
    if (!token) {
        try {
            localStorage.setItem('pending_share_payload', JSON.stringify(payload));
        } catch (e) {}
        window.location.href = 'login.html';
        return;
    }

    const rawText = payload.text || '';
    const isImage = (payload.type === 'image' || !!payload.imageBase64);

    // Store screenshot & neutral privacy filename
    if (payload.imageBase64) {
        activeImportScreenshotBase64 = payload.imageBase64;
        if (importScreenshotImg) importScreenshotImg.src = payload.imageBase64;
        if (importScreenshotPreviewWrap) importScreenshotPreviewWrap.style.display = 'block';

        // PRIVACY ENFORCEMENT: Never derive filename from OCR content or sensitive source URI
        if (payload.attachmentFileName && window.PaymentParser && window.PaymentParser.isSafeStorageFileName(payload.attachmentFileName)) {
            activeImportAttachmentFileName = payload.attachmentFileName;
        } else if (window.PaymentParser && window.PaymentParser.generateNeutralAttachmentFileName) {
            activeImportAttachmentFileName = window.PaymentParser.generateNeutralAttachmentFileName(new Date(), 'png');
        } else {
            activeImportAttachmentFileName = `wallet_payment_${Date.now()}.png`;
        }

        if (importAttachmentFilenameEl) {
            importAttachmentFilenameEl.textContent = activeImportAttachmentFileName;
        }
    } else {
        activeImportScreenshotBase64 = null;
        activeImportAttachmentFileName = null;
        if (importScreenshotPreviewWrap) importScreenshotPreviewWrap.style.display = 'none';
    }

    // Parse payment text / structured OCR using paymentParser.js
    let parsed = {
        amount: null,
        merchant: '',
        date: null,
        time: '',
        referenceId: '',
        note: '',
        type: 'expense',
        paymentMethod: 'UPI',
        category: '',
        needsCategorySelection: true,
        provider: 'UPI',
        overallConfidence: 'NEEDS_CONFIRMATION',
        requiresConfirmation: true,
        requiresAmountConfirmation: true,
        requiresDateConfirmation: true
    };

    if (window.PaymentParser && window.PaymentParser.parsePaymentText) {
        parsed = window.PaymentParser.parsePaymentText(payload);
    }
    activeParsedPayment = parsed;


    // Update Header Source Badge
    if (importBadgeSource) {
        importBadgeSource.innerHTML = `<i class="fa-solid fa-bolt" style="color: var(--text-main);"></i> ${escapeHTML(parsed.paymentMethod)}`;
    }

    // Update Confidence Badge
    if (importConfidenceBadge) {
        if (parsed.overallConfidence === 'HIGH') {
            importConfidenceBadge.className = 'confidence-pill confidence-high';
            importConfidenceBadge.innerHTML = '<i class="fa-solid fa-shield-check"></i> High Confidence';
        } else if (parsed.overallConfidence === 'MEDIUM') {
            importConfidenceBadge.className = 'confidence-pill confidence-medium';
            importConfidenceBadge.innerHTML = '<i class="fa-solid fa-circle-check"></i> Verified';
        } else {
            importConfidenceBadge.className = 'confidence-pill confidence-warning';
            importConfidenceBadge.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Please Confirm';
        }
    }

    // Populate Card View
    if (cardProviderPill) cardProviderPill.textContent = parsed.provider || 'UPI';
    if (cardMerchantVal) cardMerchantVal.textContent = parsed.merchant || 'Payee not detected';

    // Amount in card
    const needsAmountConfirm = (parsed.requiresAmountConfirmation || parsed.amount == null || parsed.amountConfidence === 'NEEDS_CONFIRMATION');
    userHasConfirmedImportAmount = !needsAmountConfirm;

    if (cardAmountVal) {
        if (parsed.amount != null) {
            cardAmountVal.textContent = `₹${Math.abs(Number(parsed.amount)).toFixed(2)}`;
            cardAmountVal.style.color = needsAmountConfirm ? 'var(--warning)' : 'var(--positive)';
        } else {
            cardAmountVal.textContent = 'Amount needs confirmation';
            cardAmountVal.style.color = 'var(--negative)';
        }
    }
    if (cardAmountStatus) {
        cardAmountStatus.innerHTML = '<i class="fa-solid fa-circle-exclamation"></i> Amount needs confirmation';
        cardAmountStatus.style.display = needsAmountConfirm ? 'inline-block' : 'none';
    }

    // Date & Time in card
    if (cardDateVal) {
        if (parsed.date) {
            cardDateVal.textContent = formatDateMedium(parsed.date);
            cardDateVal.style.color = 'var(--text-main)';
        } else {
            cardDateVal.textContent = 'Not detected';
            cardDateVal.style.color = 'var(--negative)';
        }
    }
    if (cardDateStatus) {
        cardDateStatus.style.display = (!parsed.date || parsed.requiresDateConfirmation) ? 'inline-block' : 'none';
    }
    if (cardTimeVal) {
        cardTimeVal.textContent = parsed.time || '--';
    }

    // Category in card
    if (cardCategoryVal && cardCategoryStatus) {
        if (parsed.category) {
            const catInfo = getCategoryInfo(parsed.category);
            cardCategoryVal.textContent = catInfo.label;
            cardCategoryStatus.className = 'category-status-pill detected';
            cardCategoryStatus.innerHTML = `<i class="fa-solid fa-check"></i> Detected`;
            if (cardCategoryQuickSelectWrap) cardCategoryQuickSelectWrap.style.display = 'none';
        } else {
            cardCategoryVal.textContent = 'Select Category';
            cardCategoryStatus.className = 'category-status-pill needs-selection';
            cardCategoryStatus.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> Required`;
            if (cardCategoryQuickSelectWrap) {
                cardCategoryQuickSelectWrap.style.display = 'block';
                if (cardCategoryQuickSelect) cardCategoryQuickSelect.value = '';
            }
        }
    }

    // UTR in card
    if (cardUtrWrap && cardUtrVal) {
        if (parsed.referenceId) {
            cardUtrVal.textContent = parsed.referenceId;
            cardUtrWrap.style.display = 'block';
        } else {
            cardUtrWrap.style.display = 'none';
        }
    }

    // Populate Detailed Form Inputs
    if (importAmount) {
        importAmount.value = parsed.amount != null ? String(Math.abs(Number(parsed.amount))) : '';
        importAmount.style.borderColor = needsAmountConfirm ? 'var(--warning)' : '';
    }
    const importAmountHint = document.getElementById('import-amount-hint');
    if (importAmountHint) {
        importAmountHint.innerHTML = '<i class="fa-solid fa-circle-exclamation"></i> Amount needs confirmation';
        importAmountHint.style.display = needsAmountConfirm ? 'inline-block' : 'none';
    }

    if (importMerchant) importMerchant.value = parsed.merchant || '';
    if (importDate) {
        // NEVER default to today's date! If null, keep empty string
        importDate.value = parsed.date || '';
        importDate.style.borderColor = (!parsed.date || parsed.requiresDateConfirmation) ? 'var(--warning)' : '';
    }
    const importDateHint = document.getElementById('import-date-hint');
    if (importDateHint) {
        importDateHint.style.display = (!parsed.date || parsed.requiresDateConfirmation) ? 'inline-block' : 'none';
    }

    if (importTime) importTime.value = parsed.time || '';
    if (importMethod) importMethod.value = parsed.paymentMethod || 'UPI';
    if (importRef) importRef.value = parsed.referenceId || '';
    if (importNote) importNote.value = parsed.note || '';

    setImportType(parsed.type || 'expense');

    if (importCategory) {
        importCategory.value = parsed.category || '';
        if (importCategoryStatus) {
            if (parsed.category) {
                const catInfo = getCategoryInfo(parsed.category);
                importCategoryStatus.className = 'category-status-pill detected';
                importCategoryStatus.innerHTML = `<i class="fa-solid fa-check"></i> ${catInfo.label} detected`;
                if (importCategoryTip) importCategoryTip.style.display = 'none';
            } else {
                importCategoryStatus.className = 'category-status-pill needs-selection';
                importCategoryStatus.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> Select Category`;
                if (importCategoryTip) importCategoryTip.style.display = 'flex';
            }
        }
    }

    // Populate Developer Diagnostic Inspector
    if (parsed.diagnostic) {
        if (diagProvider) diagProvider.textContent = parsed.diagnostic.provider || '--';
        if (diagPasses) diagPasses.textContent = (parsed.diagnostic.passesRun || [1]).join(', ');
        if (diagAmountScore) diagAmountScore.textContent = `${parsed.amountScore || 0}/100 (${parsed.amountConfidence || '--'})`;
        if (diagDateScore) diagDateScore.textContent = `${parsed.dateScore || 0}/100 (${parsed.dateConfidence || '--'})`;
        if (diagSelectedJson) diagSelectedJson.textContent = JSON.stringify(parsed.diagnostic.selected || {}, null, 2);
        if (diagAmountCandidates) diagAmountCandidates.textContent = JSON.stringify(parsed.diagnostic.amountCandidates || [], null, 2);
        if (diagDateCandidates) diagDateCandidates.textContent = JSON.stringify(parsed.diagnostic.dateCandidates || [], null, 2);
        if (diagRawText) diagRawText.textContent = rawText;
    }

    // Default to Card View
    showCardView();
    if (importDiagnosticDrawer) importDiagnosticDrawer.style.display = 'none';

    // Duplicate Detection Check
    await checkForDuplicatePayment(parsed);

    // Open Modal
    openImportModal();
}

// Make handleWalletShareIntent accessible to Android native bridge
window.handleWalletShareIntent = handleWalletShareIntent;

/**
 * Check for duplicate transactions
 */
async function checkForDuplicatePayment(parsed) {
    if (!importDuplicateAlert) return;
    importDuplicateAlert.style.display = 'none';

    try {
        const token = localStorage.getItem('token');
        if (!token) return;

        // 1. First check local transactions in memory
        let localDup = null;
        if (parsed.referenceId) {
            localDup = transactions.find(t => !t.isDeleted && t.referenceId === parsed.referenceId);
        }
        if (!localDup && parsed.amount && parsed.date) {
            const numAmt = Math.abs(parsed.amount);
            localDup = transactions.find(t => {
                if (t.isDeleted) return false;
                const amtMatch = Math.abs(t.amount) === numAmt;
                const d = formatDateISO(t.date || t.createdAt);
                const dateMatch = d === parsed.date;
                return amtMatch && dateMatch;
            });
        }

        if (localDup) {
            showDuplicateWarning(localDup);
            return;
        }

        // 2. Query backend duplicate check API
        const params = new URLSearchParams();
        if (parsed.referenceId) params.append('referenceId', parsed.referenceId);
        if (parsed.amount) params.append('amount', parsed.amount);
        if (parsed.date) params.append('date', parsed.date);
        if (parsed.merchant) params.append('text', parsed.merchant);

        const dupUrl = (typeof window !== 'undefined' && typeof window.apiUrl === 'function')
            ? window.apiUrl(`/api/transactions/check-duplicate?${params.toString()}`)
            : `/api/transactions/check-duplicate?${params.toString()}`;
        const res = await fetch(dupUrl, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        if (data.success && data.isDuplicate && data.transaction) {
            showDuplicateWarning(data.transaction);
        }
    } catch (e) {
        console.error('Error checking duplicate:', e);
    }
}

function showDuplicateWarning(tx) {
    if (!importDuplicateAlert || !importDuplicateDesc) return;
    const dateFormatted = formatDateMedium(tx.date || tx.createdAt);
    importDuplicateDesc.textContent = `A matching transaction "${tx.text}" (${formatCurrency(tx.amount)}) was already recorded on ${dateFormatted}.`;
    importDuplicateAlert.style.display = 'flex';
}

/**
 * Submit imported payment with duplicate check, offline queueing, and attachment
 */
async function submitImportPayment() {
    // Sync category from quick select if applicable
    if (cardCategoryQuickSelectWrap && cardCategoryQuickSelectWrap.style.display !== 'none' && cardCategoryQuickSelect && cardCategoryQuickSelect.value) {
        if (importCategory) importCategory.value = cardCategoryQuickSelect.value;
    }

    // 1. Amount Validation & Confirmation Enforcement
    const amountVal = parseFloat(importAmount ? importAmount.value : '');
    const amountNeedsConfirmation = (activeParsedPayment && (activeParsedPayment.requiresAmountConfirmation || activeParsedPayment.amount == null) && !userHasConfirmedImportAmount);

    if (isNaN(amountVal) || amountVal <= 0 || amountNeedsConfirmation) {
        showEditView();
        if (importAmount) {
            importAmount.focus();
            importAmount.style.borderColor = 'var(--expense-coral)';
        }
        if (importAmountHint) {
            importAmountHint.innerHTML = '<i class="fa-solid fa-circle-exclamation"></i> Amount needs confirmation';
            importAmountHint.style.display = 'inline-block';
        }
        alert('Amount needs confirmation. Please enter or confirm the payment amount before saving.');
        return;
    }

    // 2. Date Validation (STRICT: Never allow silent missing date)
    const dateVal = importDate ? importDate.value : '';
    if (!dateVal) {
        showEditView();
        if (importDate) {
            importDate.focus();
            importDate.style.borderColor = 'var(--expense-coral)';
        }
        alert('Transaction date was not detected from screenshot. Please select the date of this payment.');
        return;
    }

    // 3. Category Validation
    if (!importCategory || !importCategory.value) {
        if (importCategory) {
            showEditView();
            importCategory.focus();
            importCategory.style.borderColor = 'var(--expense-coral)';
            if (importCategoryTip) importCategoryTip.style.display = 'flex';
        }
        alert('Please select a category for this payment.');
        return;
    }

    // 4. Merchant Validation
    const merchantVal = importMerchant ? importMerchant.value.trim() : 'Payment';
    if (!merchantVal) {
        showEditView();
        if (importMerchant) {
            importMerchant.focus();
            importMerchant.style.borderColor = 'var(--expense-coral)';
        }
        alert('Please enter a merchant or payment description.');
        return;
    }

    const finalAmount = activeImportType === 'expense' ? -Math.abs(amountVal) : Math.abs(amountVal);
    const [y, m, d] = dateVal.split('-').map(Number);
    const selectedDate = new Date(y, m - 1, d);

    // If time is provided, incorporate into date
    const timeVal = importTime ? importTime.value.trim() : '';
    if (timeVal) {
        const timeMatch = timeVal.match(/(\d{1,2})[:.](\d{2})\s*(am|pm)?/i);
        if (timeMatch) {
            let hr = parseInt(timeMatch[1], 10);
            const mn = parseInt(timeMatch[2], 10);
            const ampm = timeMatch[3] ? timeMatch[3].toLowerCase() : '';
            if (ampm === 'pm' && hr < 12) hr += 12;
            if (ampm === 'am' && hr === 12) hr = 0;
            selectedDate.setHours(hr, mn, 0, 0);
        }
    }

    const txPayload = {
        text: merchantVal,
        amount: finalAmount,
        type: activeImportType,
        category: importCategory.value,
        date: selectedDate.toISOString(),
        month: selectedDate.getMonth(),
        year: selectedDate.getFullYear(),
        referenceId: (importRef && importRef.value.trim()) ? importRef.value.trim() : null,
        paymentScreenshot: activeImportScreenshotBase64 || null,
        attachmentFileName: activeImportScreenshotBase64 ? (activeImportAttachmentFileName || (window.PaymentParser ? window.PaymentParser.generateNeutralAttachmentFileName(new Date(), 'png') : `wallet_payment_${Date.now()}.png`)) : null,
        paymentMethod: (importMethod && importMethod.value.trim()) ? importMethod.value.trim() : 'UPI'
    };

    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = 'login.html';
        return;
    }

    if (btnSaveImport) {
        btnSaveImport.disabled = true;
        btnSaveImport.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Saving...';
    }
    if (btnCardConfirm) {
        btnCardConfirm.disabled = true;
        btnCardConfirm.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Adding...';
    }

    try {
        const txPostUrl = (typeof window !== 'undefined' && typeof window.apiUrl === 'function')
            ? window.apiUrl('/api/transactions')
            : '/api/transactions';

    
        const res = await fetch(txPostUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(txPayload)
        });

        const contentType = res.headers.get('content-type') || '';
        let data = {};
        if (contentType.includes('application/json')) {
            data = await res.json();
        } else {
            const textResp = await res.text();
            throw new Error(`Server returned status ${res.status}: ${textResp.substring(0, 100)}`);
        }

        if (res.status === 409 || data.isDuplicate) {
            alert(data.error || 'Duplicate transaction: this payment has already been recorded.');
            return;
        }

        if (data.success && data.data) {
            transactions.push(data.data);
            updateValues();
            renderHistoryDOM();
            renderYears();
            closeImportModal();

            if (typeof showToastNotification === 'function') {
                const isLightTheme = document.documentElement.getAttribute('data-theme') === 'light';
                showToastNotification({
                    title: 'Payment Imported',
                    message: `Successfully recorded ${escapeHTML(txPayload.text)} (${formatCurrency(txPayload.amount)})`,
                    amount: txPayload.amount,
                    subName: txPayload.text,
                    color: activeImportType === 'expense'
                        ? (isLightTheme ? '#DC2626' : '#EF4444')
                        : (isLightTheme ? '#15803D' : '#22C55E'),
                    icon: 'fa-solid fa-bolt'
                });
            }
        } else {
            alert(data.error || 'Failed to save imported transaction');
        }
    } catch (err) {
        console.error('[Wallet Share] Error saving imported payment:', err);

        // Offline Draft Handling
        try {
            const draftsStr = localStorage.getItem('offline_transaction_drafts') || '[]';
            const drafts = JSON.parse(draftsStr);
            drafts.push({ ...txPayload, queuedAt: Date.now() });
            localStorage.setItem('offline_transaction_drafts', JSON.stringify(drafts));
            alert('Network unavailable. Payment saved as an offline draft and will be synced once online.');
            closeImportModal();
        } catch (offlineErr) {
            alert(`Error saving payment: ${err.message || 'Please check server connection'}`);
        }
    } finally {
        if (btnSaveImport) {
            btnSaveImport.disabled = false;
            btnSaveImport.innerHTML = '<i class="fa-solid fa-check"></i> Save Transaction';
        }
        if (btnCardConfirm) {
            btnCardConfirm.disabled = false;
            btnCardConfirm.innerHTML = '<i class="fa-solid fa-check"></i> Confirm & Add';
        }
    }
}

function initImportPaymentUI() {
    if (closeImportBtn) closeImportBtn.addEventListener('click', closeImportModal);
    if (btnCancelImport) btnCancelImport.addEventListener('click', closeImportModal);

    if (importPaymentModal) {
        importPaymentModal.addEventListener('click', (e) => {
            if (e.target === importPaymentModal) closeImportModal();
        });
    }

    // Card buttons
    if (btnCardEdit) {
        btnCardEdit.addEventListener('click', () => {
            showEditView();
        });
    }

    if (btnBackToCard) {
        btnBackToCard.addEventListener('click', () => {
            // Sync values from edit form to card
            const amt = parseFloat(importAmount ? importAmount.value : '');
            if (cardAmountVal) {
                if (!isNaN(amt) && amt > 0) {
                    cardAmountVal.textContent = `₹${amt.toFixed(2)}`;
                    cardAmountVal.style.color = 'var(--income-teal)';
                    if (cardAmountStatus) cardAmountStatus.style.display = 'none';
                    userHasConfirmedImportAmount = true;
                } else {
                    cardAmountVal.textContent = 'Amount needs confirmation';
                    cardAmountVal.style.color = 'var(--negative)';
                    if (cardAmountStatus) {
                        cardAmountStatus.innerHTML = '<i class="fa-solid fa-circle-exclamation"></i> Amount needs confirmation';
                        cardAmountStatus.style.display = 'inline-block';
                    }
                    userHasConfirmedImportAmount = false;
                }
            }
            if (cardMerchantVal && importMerchant) {
                cardMerchantVal.textContent = importMerchant.value.trim() || 'Payee not set';
            }
            if (cardDateVal && importDate) {
                cardDateVal.textContent = importDate.value ? formatDateMedium(importDate.value) : 'Not set';
            }
            if (cardTimeVal && importTime) {
                cardTimeVal.textContent = importTime.value || '--';
            }
            if (cardCategoryVal && importCategory && importCategory.value) {
                cardCategoryVal.textContent = getCategoryInfo(importCategory.value).label;
                if (cardCategoryQuickSelectWrap) cardCategoryQuickSelectWrap.style.display = 'none';
            }
            showCardView();
        });
    }

    if (importAmount) {
        importAmount.addEventListener('input', () => {
            const v = parseFloat(importAmount.value);
            if (!isNaN(v) && v > 0) {
                userHasConfirmedImportAmount = true;
                if (importAmountHint) importAmountHint.style.display = 'none';
                importAmount.style.borderColor = '';
            }
        });
    }

    if (btnCardConfirm) {
        btnCardConfirm.addEventListener('click', submitImportPayment);
    }

    if (cardCategoryQuickSelect) {
        cardCategoryQuickSelect.addEventListener('change', () => {
            if (cardCategoryQuickSelect.value) {
                if (importCategory) importCategory.value = cardCategoryQuickSelect.value;
                const catInfo = getCategoryInfo(cardCategoryQuickSelect.value);
                if (cardCategoryVal) cardCategoryVal.textContent = catInfo.label;
                if (cardCategoryStatus) {
                    cardCategoryStatus.className = 'category-status-pill detected';
                    cardCategoryStatus.innerHTML = '<i class="fa-solid fa-check"></i> Selected';
                }
            }
        });
    }

    // Developer OCR Diagnostic Drawer Toggle
    if (btnOcrDiagnostic && importDiagnosticDrawer) {
        btnOcrDiagnostic.addEventListener('click', () => {
            const isHidden = importDiagnosticDrawer.style.display === 'none';
            importDiagnosticDrawer.style.display = isHidden ? 'block' : 'none';
        });
    }

    if (btnCloseDiagnostic && importDiagnosticDrawer) {
        btnCloseDiagnostic.addEventListener('click', () => {
            importDiagnosticDrawer.style.display = 'none';
        });
    }

    if (importTypeExpenseBtn) {
        importTypeExpenseBtn.addEventListener('click', () => setImportType('expense'));
    }
    if (importTypeIncomeBtn) {
        importTypeIncomeBtn.addEventListener('click', () => setImportType('income'));
    }

    // Toggle Screenshot preview
    if (btnToggleScreenshot && screenshotImgContainer) {
        btnToggleScreenshot.addEventListener('click', () => {
            const isHidden = screenshotImgContainer.style.display === 'none';
            screenshotImgContainer.style.display = isHidden ? 'flex' : 'none';
            btnToggleScreenshot.textContent = isHidden ? 'Hide Preview' : 'Show Preview';
        });
    }

    // Category change listener: update pill and hide tip
    if (importCategory) {
        importCategory.addEventListener('change', () => {
            if (importCategory.value) {
                const info = getCategoryInfo(importCategory.value);
                if (importCategoryStatus) {
                    importCategoryStatus.className = 'category-status-pill detected';
                    importCategoryStatus.innerHTML = `<i class="fa-solid fa-check"></i> ${info.label}`;
                }
                if (importCategoryTip) importCategoryTip.style.display = 'none';
                importCategory.style.borderColor = '';
            } else {
                if (importCategoryStatus) {
                    importCategoryStatus.className = 'category-status-pill needs-selection';
                    importCategoryStatus.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> Select Category`;
                }
                if (importCategoryTip) importCategoryTip.style.display = 'flex';
            }
        });
    }

    // Form submission
    if (importForm) {
        importForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            await submitImportPayment();
        });
    }

    // Ensure Capacitor native backButton listener is registered
    registerNativeBackButton();

    // Wire Receipt Modal Close Buttons
    const btnCloseReceiptModal = document.getElementById('btn-close-receipt-modal');
    const btnCloseReceiptBottom = document.getElementById('btn-close-receipt-bottom');
    const receiptModalEl = document.getElementById('receipt-modal');
    if (btnCloseReceiptModal) btnCloseReceiptModal.addEventListener('click', closeReceiptModal);
    if (btnCloseReceiptBottom) btnCloseReceiptBottom.addEventListener('click', closeReceiptModal);
    if (receiptModalEl) {
        receiptModalEl.addEventListener('click', (e) => {
            if (e.target === receiptModalEl) closeReceiptModal();
        });
    }

    // Check for pending share intent on startup
    checkPendingShareIntent();
}

/**
 * View receipt screenshot modal with neutral attachment filename
 */
function openReceiptModal(id) {
    const tx = (typeof transactions !== 'undefined') ? transactions.find(t => t._id === id) : null;
    if (!tx || !tx.paymentScreenshot) return;

    const receiptModal = document.getElementById('receipt-modal');
    const receiptImg = document.getElementById('receipt-modal-img');
    const receiptFilename = document.getElementById('receipt-modal-filename');
    const downloadBtn = document.getElementById('btn-download-receipt');

    const fileName = tx.attachmentFileName || (window.PaymentParser ? window.PaymentParser.generateNeutralAttachmentFileName(new Date(tx.date || tx.createdAt), 'png') : `wallet_payment_${tx._id}.png`);

    if (receiptImg) receiptImg.src = tx.paymentScreenshot;
    if (receiptFilename) receiptFilename.textContent = fileName;
    if (downloadBtn) {
        const isNative = isNativeCapacitorApp();
        downloadBtn.href = tx.paymentScreenshot;
        downloadBtn.download = fileName;
        downloadBtn.onclick = function (e) {
            if (isNative && typeof window.AndroidNativeExport !== 'undefined' && typeof window.AndroidNativeExport.saveAndShareFile === 'function') {
                e.preventDefault();
                window.AndroidNativeExport.saveAndShareFile(fileName, tx.paymentScreenshot, 'image/png', 'Payment Screenshot');
            }
        };
    }

    if (receiptModal) receiptModal.style.display = 'flex';
}

function closeReceiptModal() {
    const receiptModal = document.getElementById('receipt-modal');
    if (receiptModal) receiptModal.style.display = 'none';
}

window.openReceiptModal = openReceiptModal;
window.closeReceiptModal = closeReceiptModal;

/**
 * Check if a share intent arrived before page load or during login
 */
function checkPendingShareIntent() {
    try {
        let payload = null;
        const stored = localStorage.getItem('pending_share_payload');
        if (stored) {
            localStorage.removeItem('pending_share_payload');
            payload = JSON.parse(stored);
        } else if (window.__pendingShareIntent) {
            payload = window.__pendingShareIntent;
            window.__pendingShareIntent = null;
        } else if (window.AndroidNativeExport && typeof window.AndroidNativeExport.getPendingShareIntent === 'function') {
            const nativePending = window.AndroidNativeExport.getPendingShareIntent();
            if (nativePending) {
                try {
                    payload = JSON.parse(nativePending);
                } catch (pe) {
                    console.warn('[Wallet] Error parsing native pending share intent:', pe);
                }
            }
        }

        if (payload) {
            let attempts = 0;
            const deliver = () => {
                const amtInput = document.getElementById('import-amount');
                if (amtInput) {
                    handleWalletShareIntent(payload);
                } else if (attempts < 20) {
                    attempts++;
                    setTimeout(deliver, 150);
                } else {
                    handleWalletShareIntent(payload);
                }
            };
            setTimeout(deliver, 200);
        }
    } catch (e) {
        console.error('Error checking pending share intent:', e);
    }
}

/**
 * Global testing helper (Requirement 18)
 * Can be triggered from console or testing workflows:
 * window.simulateShare('food')
 * window.simulateShare('bill')
 * window.simulateShare('unknown')
 */
window.simulateShare = function (type = 'food') {
    const samples = {
        food: 'Paid ₹ 450 to Swiggy via PhonePe. UPI Ref: 425612345678. 24 Sep 2026, 08:30 PM. Note: Dinner',
        bill: 'Payment of ₹1,200 to Bescom Electricity Successful on 24 Sep 2026. UTR: 123456789012.',
        transport: 'Paid ₹ 249 to Uber India using UPI. 24 Sep 2026. Ref: 890123456789',
        unknown: 'Paid ₹ 350 to Random Unknown Vendor X. Txn ID: T987654321. 24 Sep 2026',
        income: 'Received ₹ 15,000 from Client Corp on 24 Sep 2026 via PhonePe. Ref: 789123456012'
    };

    const text = samples[type] || type;
    handleWalletShareIntent({
        type: 'text',
        text: text,
        source: 'simulation_test'
    });
};

// ===================================================
// SPACIOUS UI, THEME PALETTES, SLIDERS & MOBILE DOCK
// ===================================================
let modernUIInitialized = false;

function syncQuickAmountSliderUI(val) {
    const slider = document.getElementById('quick-amount-slider');
    if (!slider) return;
    const numeric = Math.max(0, parseFloat(val) || 0);
    const maxVal = parseFloat(slider.max) || 20000;
    slider.value = Math.min(numeric, maxVal);
    setRangeSliderProgress(slider);
}

function focusAddTransactionCard(shouldFocusInput = true) {
    if (typeof navigateToPage === 'function') {
        navigateToPage('add', { focusInput: shouldFocusInput });
    }
    const addCard = document.getElementById('add-transaction-card');
    if (addCard) {
        addCard.classList.remove('card-highlight-pulse');
        void addCard.offsetWidth;
        addCard.classList.add('card-highlight-pulse');
        setTimeout(() => addCard.classList.remove('card-highlight-pulse'), 1400);
    }
}

function applyThemePalette(themeId) {
    const target = (themeId === 'light' || themeId === 'daylight') ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', target);
    try { localStorage.setItem('wallet_theme', target); } catch (e) {}

    const metaTheme = document.getElementById('meta-theme-color');
    if (metaTheme) {
        metaTheme.setAttribute('content', target === 'light' ? '#F6F7F9' : '#0B0B0D');
    }

    const toggleBtn = document.getElementById('theme-switcher-btn');
    const iconEl = document.getElementById('theme-toggle-icon');
    const labelEl = document.getElementById('theme-toggle-label');
    if (iconEl) {
        iconEl.className = target === 'light' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
    }
    if (labelEl) {
        labelEl.textContent = target === 'light' ? 'Light' : 'Dark';
    }
    if (toggleBtn) {
        toggleBtn.title = target === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode';
    }

    if (typeof transactions !== 'undefined' && document.getElementById('incomeExpenseChart')) {
        renderCharts(getFilteredTransactions());
    }
}

function initModernDesignInteractions() {
    if (modernUIInitialized) return;
    modernUIInitialized = true;

    // 1. Dark / Light Mode Toggle
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
    applyThemePalette(currentTheme);

    const themeBtn = document.getElementById('theme-switcher-btn');
    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            const cur = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
            applyThemePalette(cur === 'light' ? 'dark' : 'light');
        });
    }

    // 2. Search Sync, Clear Buttons & Keyboard '/' Shortcut
    const headerClear = document.getElementById('header-search-clear');
    const histClear = document.getElementById('history-search-clear');
    const mobileSearchToggle = document.getElementById('mobile-search-toggle-btn');
    const mobileSearchStrip = document.getElementById('mobile-search-strip');
    const mobileSearchInput = document.getElementById('mobile-search-input');
    const mobileSearchClose = document.getElementById('mobile-search-close');

    function syncAllSearchInputs(rawValue) {
        const strVal = rawValue || '';
        historySearchTerm = strVal.toLowerCase().trim();
        if (headerSearchInput && headerSearchInput.value !== strVal) headerSearchInput.value = strVal;
        if (historySearch && historySearch.value !== strVal) historySearch.value = strVal;
        if (mobileSearchInput && mobileSearchInput.value !== strVal) mobileSearchInput.value = strVal;
        if (headerClear) headerClear.style.display = strVal ? 'flex' : 'none';
        if (histClear) histClear.style.display = strVal ? 'flex' : 'none';
        renderHistoryDOM();
    }

    if (headerSearchInput) {
        headerSearchInput.addEventListener('input', (e) => syncAllSearchInputs(e.target.value));
        headerSearchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                navigateToPage('history');
            }
        });
    }
    if (historySearch) {
        historySearch.addEventListener('input', (e) => syncAllSearchInputs(e.target.value));
    }
    if (mobileSearchInput) {
        mobileSearchInput.addEventListener('input', (e) => syncAllSearchInputs(e.target.value));
        mobileSearchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                navigateToPage('history');
            }
        });
    }
    if (headerClear) {
        headerClear.addEventListener('click', () => syncAllSearchInputs(''));
    }
    if (histClear) {
        histClear.addEventListener('click', () => syncAllSearchInputs(''));
    }

    if (mobileSearchToggle && mobileSearchStrip) {
        mobileSearchToggle.addEventListener('click', () => {
            const isHidden = mobileSearchStrip.style.display === 'none';
            mobileSearchStrip.style.display = isHidden ? 'block' : 'none';
            if (isHidden && mobileSearchInput) {
                mobileSearchInput.focus();
            }
        });
    }
    if (mobileSearchClose && mobileSearchStrip) {
        mobileSearchClose.addEventListener('click', () => {
            syncAllSearchInputs('');
            mobileSearchStrip.style.display = 'none';
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
            e.preventDefault();
            if (window.innerWidth > 960 && headerSearchInput) {
                headerSearchInput.focus();
            } else if (mobileSearchStrip && mobileSearchInput) {
                mobileSearchStrip.style.display = 'block';
                mobileSearchInput.focus();
            }
        }
    });

    // 3. Header Quick Add Button
    const quickAddBtn = document.getElementById('header-quick-add-btn');
    if (quickAddBtn) {
        quickAddBtn.addEventListener('click', focusAddTransactionCard);
    }

    // 4. Expense Breakdown Period Selector
    const breakdownSel = document.getElementById('breakdown-period-select');
    if (breakdownSel) {
        breakdownSel.addEventListener('change', () => {
            renderExpenseBreakdown(getFilteredTransactions());
        });
    }

    // 5. Calendar Today & Clear Day Chips
    const calTodayBtn = document.getElementById('cal-today-btn');
    const calClearDayBtn = document.getElementById('cal-clear-day-btn');
    if (calTodayBtn) {
        calTodayBtn.addEventListener('click', () => {
            const now = new Date();
            selectMonthFilter(now.getMonth(), now.getFullYear());
        });
    }
    if (calClearDayBtn) {
        calClearDayBtn.addEventListener('click', () => {
            selectedDashboardDate = null;
            updateValues();
            renderHistoryDOM();
            renderCalendar();
        });
    }

    // 6. Interactive Budget Target Slider & Presets
    const budgetSlider = document.getElementById('budget-limit-slider');
    if (budgetSlider) {
        setRangeSliderProgress(budgetSlider);
        budgetSlider.addEventListener('input', (e) => {
            const val = parseInt(e.target.value, 10) || 30000;
            setRangeSliderProgress(budgetSlider);
            saveBudgetPreference({ mode: 'custom', customLimit: val });
            const filtered = getFilteredTransactions();
            const inc = filtered.filter(t => t.amount > 0).reduce((acc, t) => acc + t.amount, 0);
            const exp = Math.abs(filtered.filter(t => t.amount < 0).reduce((acc, t) => acc + t.amount, 0));
            renderBudgetHealth(filtered, inc, exp);
        });
    }

    document.querySelectorAll('[data-budget-preset]').forEach(btn => {
        btn.addEventListener('click', () => {
            const preset = btn.getAttribute('data-budget-preset');
            if (preset === 'auto') {
                saveBudgetPreference({ mode: 'auto', customLimit: 30000 });
            } else {
                saveBudgetPreference({ mode: 'custom', customLimit: parseInt(preset, 10) || 30000 });
            }
            const filtered = getFilteredTransactions();
            const inc = filtered.filter(t => t.amount > 0).reduce((acc, t) => acc + t.amount, 0);
            const exp = Math.abs(filtered.filter(t => t.amount < 0).reduce((acc, t) => acc + t.amount, 0));
            renderBudgetHealth(filtered, inc, exp);
        });
    });

    // 7. Quick Amount Slider, Additive Chips & Interactive Category Pills in Add Transaction
    const quickAmtSlider = document.getElementById('quick-amount-slider');
    const amtResetBtn = document.getElementById('btn-amount-reset');
    if (quickAmtSlider && amountInput) {
        setRangeSliderProgress(quickAmtSlider);
        quickAmtSlider.addEventListener('input', () => {
            setRangeSliderProgress(quickAmtSlider);
            amountInput.value = quickAmtSlider.value === '0' ? '' : quickAmtSlider.value;
        });
        amountInput.addEventListener('input', () => syncQuickAmountSliderUI(amountInput.value));
    }

    document.querySelectorAll('[data-add-amt]').forEach(chip => {
        chip.addEventListener('click', () => {
            if (!amountInput) return;
            const addVal = parseFloat(chip.getAttribute('data-add-amt')) || 0;
            const cur = parseFloat(amountInput.value) || 0;
            const nextVal = cur + addVal;
            amountInput.value = nextVal;
            syncQuickAmountSliderUI(nextVal);
        });
    });

    if (amtResetBtn && amountInput) {
        amtResetBtn.addEventListener('click', () => {
            amountInput.value = '';
            syncQuickAmountSliderUI(0);
            amountInput.focus();
        });
    }

    // Two-way sync: Category Pill Buttons <-> #category Select
    const catPillBtns = document.querySelectorAll('#quick-category-pills .cat-pill-btn');
    function syncCategoryPills(val) {
        catPillBtns.forEach(b => b.classList.toggle('active', b.getAttribute('data-cat-val') === val));
    }
    catPillBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const val = btn.getAttribute('data-cat-val');
            if (categoryInput) categoryInput.value = val;
            syncCategoryPills(val);
        });
    });
    if (categoryInput) {
        categoryInput.addEventListener('change', (e) => syncCategoryPills(e.target.value));
    }

    // Date Quick Chips: Today / Yesterday
    const btnDateToday = document.getElementById('btn-date-today');
    const btnDateYesterday = document.getElementById('btn-date-yesterday');
    const formatYMD = (d) => {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
    };
    if (btnDateToday && dateInput) {
        btnDateToday.addEventListener('click', () => { dateInput.value = formatYMD(new Date()); });
    }
    if (btnDateYesterday && dateInput) {
        btnDateYesterday.addEventListener('click', () => {
            const yd = new Date();
            yd.setDate(yd.getDate() - 1);
            dateInput.value = formatYMD(yd);
        });
    }

    // 8. History Category Filter Slider, Amount Filter Slider & Quick Bin Button
    document.querySelectorAll('#history-category-slider .hist-cat-chip').forEach(chip => {
        chip.addEventListener('click', () => {
            setHistoryCategoryFilter(chip.getAttribute('data-hist-cat') || '');
        });
    });

    const btnToggleAmtFilter = document.getElementById('btn-toggle-amount-filter');
    const amtFilterBar = document.getElementById('history-amount-filter-bar');
    const histMaxSlider = document.getElementById('history-max-amount-slider');
    const histMaxLabel = document.getElementById('history-amount-slider-val');
    const btnResetAmtFilter = document.getElementById('btn-reset-amount-filter');

    if (btnToggleAmtFilter && amtFilterBar) {
        btnToggleAmtFilter.addEventListener('click', () => {
            const isHidden = amtFilterBar.style.display === 'none';
            amtFilterBar.style.display = isHidden ? 'block' : 'none';
            btnToggleAmtFilter.classList.toggle('active', isHidden);
            if (histMaxSlider) setRangeSliderProgress(histMaxSlider);
        });
    }

    if (histMaxSlider) {
        setRangeSliderProgress(histMaxSlider);
        histMaxSlider.addEventListener('input', () => {
            const val = parseInt(histMaxSlider.value, 10);
            const max = parseInt(histMaxSlider.max, 10);
            setRangeSliderProgress(histMaxSlider);
            if (val >= max) {
                historyMaxAmountFilter = null;
                if (histMaxLabel) histMaxLabel.innerText = 'All Amounts';
            } else {
                historyMaxAmountFilter = val;
                if (histMaxLabel) histMaxLabel.innerText = `Up to ${formatCurrency(val)}`;
            }
            renderHistoryDOM();
        });
    }

    if (btnResetAmtFilter && histMaxSlider) {
        btnResetAmtFilter.addEventListener('click', () => {
            histMaxSlider.value = histMaxSlider.max;
            historyMaxAmountFilter = null;
            setRangeSliderProgress(histMaxSlider);
            if (histMaxLabel) histMaxLabel.innerText = 'All Amounts';
            renderHistoryDOM();
        });
    }

    const histBinBtn = document.getElementById('history-bin-btn');
    if (histBinBtn && binModal) {
        histBinBtn.addEventListener('click', () => {
            renderBin();
            binModal.classList.add('active');
        });
    }

    // 9. Multi-Page App Shell, Bottom Dock & Horizontal Swipe Slider
    initAppPageSlider();

    const recentViewAllBtn = document.getElementById('recent-view-all-btn');
    if (recentViewAllBtn) {
        recentViewAllBtn.addEventListener('click', () => navigateToPage('history'));
    }
}

// ===================================================
// NATIVE MULTI-PAGE SLIDER ENGINE (5 PAGES)
// 0: Overview -> 1: Insights -> 2: Add -> 3: History -> 4: Subscriptions
// ===================================================
const APP_PAGES = ['overview', 'insights', 'add', 'history', 'subscriptions'];
let currentPageIndex = 0;
let pageSliderInitialized = false;

function navigateToPage(pageOrIndex, options = {}) {
    let targetIndex = typeof pageOrIndex === 'number'
        ? pageOrIndex
        : APP_PAGES.indexOf(String(pageOrIndex || '').toLowerCase());

    if (targetIndex < 0 || isNaN(targetIndex)) targetIndex = 0;
    if (targetIndex >= APP_PAGES.length) targetIndex = APP_PAGES.length - 1;

    currentPageIndex = targetIndex;
    const activePageName = APP_PAGES[targetIndex];

    const track = document.getElementById('app-pages-track');
    if (track) {
        track.style.transition = options.instant ? 'none' : '';
        track.style.transform = `translate3d(-${targetIndex * 100}%, 0, 0)`;
    }

    // Update page panels
    const pageEls = document.querySelectorAll('#app-pages-track .app-page');
    pageEls.forEach((pageEl, idx) => {
        const isCurrent = idx === targetIndex;
        pageEl.classList.toggle('is-active', isCurrent);
        pageEl.setAttribute('aria-hidden', isCurrent ? 'false' : 'true');
        if (isCurrent && options.scrollTop) {
            pageEl.scrollTop = 0;
        }
    });

    // Update Top Page Slider Strip & Thumb
    const topThumb = document.getElementById('page-slider-thumb');
    if (topThumb) {
        topThumb.style.transform = `translateX(${targetIndex * 100}%)`;
    }
    document.querySelectorAll('#page-slider-track .page-slider-tab').forEach((tab) => {
        const idx = parseInt(tab.getAttribute('data-page-index'), 10);
        const isCurrent = idx === targetIndex;
        tab.classList.toggle('active', isCurrent);
        tab.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
    });

    const prevArrow = document.getElementById('page-slider-prev');
    const nextArrow = document.getElementById('page-slider-next');
    if (prevArrow) prevArrow.disabled = targetIndex === 0;
    if (nextArrow) nextArrow.disabled = targetIndex === APP_PAGES.length - 1;

    // Update Bottom Navigation Dock & Sliding Indicator
    const bottomIndicator = document.getElementById('bottom-nav-slider-indicator');
    if (bottomIndicator) {
        bottomIndicator.style.transform = `translateX(${targetIndex * 100}%)`;
    }
    document.querySelectorAll('#mobile-bottom-nav [data-page-index]').forEach((btn) => {
        const idx = parseInt(btn.getAttribute('data-page-index'), 10);
        btn.classList.toggle('active', idx === targetIndex);
    });

    // Show Month & Period Selector on data views (Overview, Insights, History)
    const monthBar = document.getElementById('dashboard-month-bar');
    if (monthBar) {
        const showMonthBar = (activePageName === 'overview' || activePageName === 'insights' || activePageName === 'history');
        monthBar.classList.toggle('is-hidden', !showMonthBar);
    }

    // Page-specific lifecycle hooks
    if (activePageName === 'insights') {
        requestAnimationFrame(() => {
            if (typeof incomeExpenseChart !== 'undefined' && incomeExpenseChart) incomeExpenseChart.resize();
            if (typeof expenseChart !== 'undefined' && expenseChart) expenseChart.resize();
        });
    } else if (activePageName === 'add' && options.focusInput && textInput) {
        setTimeout(() => textInput.focus({ preventScroll: true }), 260);
    } else if (activePageName === 'subscriptions' && typeof loadSubscriptions === 'function') {
        loadSubscriptions(true);
    }
}

window.navigateToPage = navigateToPage;

function initAppPageSlider() {
    if (pageSliderInitialized) return;
    pageSliderInitialized = true;

    // 1. Top Slider Tabs & Prev/Next Arrows
    document.querySelectorAll('#page-slider-track .page-slider-tab').forEach((tab) => {
        tab.addEventListener('click', () => {
            const idx = parseInt(tab.getAttribute('data-page-index'), 10);
            navigateToPage(idx);
        });
    });

    const prevArrow = document.getElementById('page-slider-prev');
    const nextArrow = document.getElementById('page-slider-next');
    if (prevArrow) prevArrow.addEventListener('click', () => navigateToPage(currentPageIndex - 1));
    if (nextArrow) nextArrow.addEventListener('click', () => navigateToPage(currentPageIndex + 1));

    // 2. Bottom Navigation Dock Buttons (Overview, Insights, + Add, History, Subs)
    document.querySelectorAll('#mobile-bottom-nav [data-page-index]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const idx = parseInt(btn.getAttribute('data-page-index'), 10);
            navigateToPage(idx, { focusInput: idx === 2 });
        });
    });

    // 3. Keyboard Left/Right Arrow Page Navigation
    document.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        const activeTag = document.activeElement ? document.activeElement.tagName : '';
        if (/INPUT|TEXTAREA|SELECT/.test(activeTag)) return;
        if (document.querySelector('.modal-overlay.active, .modal-backdrop[style*="display: flex"]')) return;

        if (e.key === 'ArrowRight') {
            navigateToPage(currentPageIndex + 1);
        } else if (e.key === 'ArrowLeft') {
            navigateToPage(currentPageIndex - 1);
        }
    });

    // 4. Touch Swipe Gesture Engine on #app-pages-viewport
    const viewport = document.getElementById('app-pages-viewport');
    const track = document.getElementById('app-pages-track');
    if (!viewport || !track) return;

    let touchActive = false;
    let swipeLocked = null; // null | 'horizontal' | 'vertical'
    let startX = 0;
    let startY = 0;
    let lastDx = 0;
    let startTime = 0;

    function isInteractiveScrollableOrSlider(target) {
        if (!target || typeof target.closest !== 'function') return false;
        if (target.closest('input, textarea, select, [data-no-swipe]')) return true;

        const scrollStrip = target.closest(
            '.month-ribbon-slider-wrap, .month-ribbon, .quick-category-slider, .history-category-slider, .chart-header-actions'
        );
        if (scrollStrip && scrollStrip.scrollWidth > scrollStrip.clientWidth + 4) {
            return true;
        }
        return false;
    }

    viewport.addEventListener('touchstart', (e) => {
        if (!e.touches || e.touches.length !== 1) return;
        if (document.querySelector('.modal-overlay.active, .modal-backdrop[style*="display: flex"]')) return;
        if (isInteractiveScrollableOrSlider(e.target)) return;

        touchActive = true;
        swipeLocked = null;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        lastDx = 0;
        startTime = Date.now();
    }, { passive: true });

    viewport.addEventListener('touchmove', (e) => {
        if (!touchActive || !e.touches || e.touches.length !== 1) return;

        const dx = e.touches[0].clientX - startX;
        const dy = e.touches[0].clientY - startY;

        if (swipeLocked === null) {
            if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
            if (Math.abs(dx) > Math.abs(dy) * 1.15) {
                swipeLocked = 'horizontal';
                track.style.transition = 'none';
            } else {
                swipeLocked = 'vertical';
                touchActive = false;
                return;
            }
        }

        if (swipeLocked === 'horizontal') {
            if (e.cancelable) e.preventDefault();
            let effectiveDx = dx;
            // Subtle elastic resistance at first and last pages
            if ((currentPageIndex === 0 && dx > 0) || (currentPageIndex === APP_PAGES.length - 1 && dx < 0)) {
                effectiveDx = dx * 0.28;
            }
            lastDx = effectiveDx;
            track.style.transform = `translate3d(calc(-${currentPageIndex * 100}% + ${effectiveDx}px), 0, 0)`;
        }
    }, { passive: false });

    function finishTouchSwipe() {
        if (!touchActive) return;
        const wasHorizontal = swipeLocked === 'horizontal';
        touchActive = false;
        swipeLocked = null;
        track.style.transition = '';

        if (!wasHorizontal) return;

        const elapsed = Math.max(1, Date.now() - startTime);
        const velocity = Math.abs(lastDx) / elapsed;
        const width = viewport.clientWidth || window.innerWidth || 360;
        const passedThreshold = Math.abs(lastDx) > width * 0.2 || (Math.abs(lastDx) > 36 && velocity > 0.32);

        if (passedThreshold) {
            if (lastDx < 0 && currentPageIndex < APP_PAGES.length - 1) {
                navigateToPage(currentPageIndex + 1);
                return;
            }
            if (lastDx > 0 && currentPageIndex > 0) {
                navigateToPage(currentPageIndex - 1);
                return;
            }
        }

        navigateToPage(currentPageIndex);
    }

    viewport.addEventListener('touchend', finishTouchSwipe, { passive: true });
    viewport.addEventListener('touchcancel', finishTouchSwipe, { passive: true });

    // 5. Trackpad / Horizontal Wheel Swipe Support (Desktop & Laptop)
    let lastWheelNavAt = 0;
    viewport.addEventListener('wheel', (e) => {
        if (document.querySelector('.modal-overlay.active, .modal-backdrop[style*="display: flex"]')) return;
        if (isInteractiveScrollableOrSlider(e.target)) return;
        const absX = Math.abs(e.deltaX);
        const absY = Math.abs(e.deltaY);
        if (absX > 42 && absX > absY * 1.6) {
            const now = Date.now();
            if (now - lastWheelNavAt < 550) return;
            lastWheelNavAt = now;
            if (e.deltaX > 0 && currentPageIndex < APP_PAGES.length - 1) {
                navigateToPage(currentPageIndex + 1);
            } else if (e.deltaX < 0 && currentPageIndex > 0) {
                navigateToPage(currentPageIndex - 1);
            }
        }
    }, { passive: true });

    // Initialize at Page 0 (Overview)
    navigateToPage(0, { instant: true });
}

// App Initialization
function init() {
    initModernDesignInteractions();
    initUserProfile();
    renderYears();
    initPeriodAndMonthSelection();
    initChartTimeSelectors();
    syncDateInput();
    updateValues();
    renderHistoryDOM();
    initSubscriptionsUI();
    initNotificationsUI();
    initExportUI();
    initImportPaymentUI();
    loadSubscriptions(true);
}

// Native Android Back Button Navigation (Capacitor App Plugin)
let nativeBackListenerRegistered = false;

function handleNativeBackButton() {
    if (typeof importDiagnosticDrawer !== 'undefined' && importDiagnosticDrawer && importDiagnosticDrawer.style.display !== 'none') {
        importDiagnosticDrawer.style.display = 'none';
        return;
    }
    const receiptModalEl = document.getElementById('receipt-modal');
    if (receiptModalEl && receiptModalEl.style.display !== 'none') {
        if (typeof closeReceiptModal === 'function') closeReceiptModal();
        else receiptModalEl.style.display = 'none';
        return;
    }
    if (typeof importForm !== 'undefined' && importForm && importForm.style.display !== 'none') {
        if (typeof showCardView === 'function') showCardView();
        else importForm.style.display = 'none';
        return;
    }
    if (typeof importPaymentModal !== 'undefined' && importPaymentModal && importPaymentModal.classList.contains('active')) {
        if (typeof closeImportModal === 'function') closeImportModal();
        else importPaymentModal.classList.remove('active');
        return;
    }
    if (typeof exportModal !== 'undefined' && exportModal && exportModal.classList.contains('active')) {
        if (typeof closeExportModal === 'function') closeExportModal();
        else exportModal.classList.remove('active');
        return;
    }
    if (accountModal && accountModal.classList.contains('active')) {
        accountModal.classList.remove('active');
        return;
    }
    if (binModal && binModal.classList.contains('active')) {
        binModal.classList.remove('active');
        return;
    }
    if (userDropdown && userDropdown.classList.contains('show')) {
        userDropdown.classList.remove('show');
        return;
    }
    const notifDd = document.getElementById('notification-dropdown');
    if (notifDd && (notifDd.classList.contains('show') || notifDd.classList.contains('active'))) {
        notifDd.classList.remove('show', 'active');
        return;
    }
    const mobileSearchStripEl = document.getElementById('mobile-search-strip');
    if (mobileSearchStripEl && mobileSearchStripEl.style.display !== 'none') {
        mobileSearchStripEl.style.display = 'none';
        return;
    }
    if (typeof currentPageIndex !== 'undefined' && currentPageIndex > 0 && typeof navigateToPage === 'function') {
        navigateToPage(0);
        return;
    }
    const capApp = (typeof window !== 'undefined' && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App)
        ? window.Capacitor.Plugins.App
        : null;
    if (capApp && typeof capApp.exitApp === 'function') {
        capApp.exitApp();
    }
}

function registerNativeBackButton() {
    if (nativeBackListenerRegistered) return true;
    const capApp = (typeof window !== 'undefined' && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App)
        ? window.Capacitor.Plugins.App
        : null;
    if (!capApp || typeof capApp.addListener !== 'function') return false;
    nativeBackListenerRegistered = true;
    capApp.addListener('backButton', handleNativeBackButton);
    return true;
}

if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', registerNativeBackButton);
}

// Initialize theme, sliders, and responsive controls immediately on load
registerNativeBackButton();
initModernDesignInteractions();

// Initial Kickoff
getTransactions();
