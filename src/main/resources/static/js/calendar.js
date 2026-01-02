// API Base URL
const API_BASE_URL = '/api';

// Current year and month for calendar
let currentYear = new Date().getFullYear();
let currentMonth = new Date().getMonth() + 1; // JavaScript months are 0-indexed

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    loadQuote();
    loadMonthlyCalendar();
});

// Load monthly calendar
async function loadMonthlyCalendar() {
    try {
        const response = await fetch(
            `${API_BASE_URL}/analytics/monthly?year=${currentYear}&month=${currentMonth}`
        );

        if (response.ok) {
            const summary = await response.json();
            displayMonthlySummary(summary);
            generateCalendar(summary);
        }
    } catch (error) {
        console.error('Error loading monthly calendar:', error);
        showError('Failed to load monthly data');
    }
}

// Display monthly summary
function displayMonthlySummary(summary) {
    document.getElementById('totalHabits').textContent = summary.totalHabits;
    document.getElementById('completedCount').textContent = summary.completedCount;
    document.getElementById('completionRate').textContent = summary.completionPercentage + '%';

    // Find best day
    let bestDay = '-';
    let maxPercentage = 0;
    for (const [date, percentage] of Object.entries(summary.dailyCompletionMap)) {
        if (percentage > maxPercentage) {
            maxPercentage = percentage;
            bestDay = new Date(date).getDate();
        }
    }
    document.getElementById('bestDay').textContent = bestDay;

    // Update current month display
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                       'July', 'August', 'September', 'October', 'November', 'December'];
    document.getElementById('currentMonth').textContent =
        `${monthNames[currentMonth - 1]} ${currentYear}`;
}

// Generate calendar
function generateCalendar(summary) {
    const calendar = document.getElementById('calendar');
    const firstDay = new Date(currentYear, currentMonth - 1, 1);
    const lastDay = new Date(currentYear, currentMonth, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    let html = '';

    // Add day headers
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    dayNames.forEach(day => {
        html += `<div class="calendar-day calendar-day-header">${day}</div>`;
    });

    // Add empty cells for days before month starts
    for (let i = 0; i < startingDayOfWeek; i++) {
        html += '<div class="calendar-day empty"></div>';
    }

    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = `${currentYear}-${String(currentMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const percentage = summary.dailyCompletionMap[dateStr] || 0;
        const colorClass = getCompletionColorClass(percentage);

        html += `
            <div class="calendar-day ${colorClass}" onclick="goToDaily('${dateStr}')">
                <div class="calendar-day-number">${day}</div>
                <div class="calendar-day-percentage">${percentage}%</div>
            </div>
        `;
    }

    calendar.innerHTML = html;
}

// Get color class based on completion percentage
function getCompletionColorClass(percentage) {
    if (percentage === 0) return '';
    if (percentage <= 25) return 'completion-poor';
    if (percentage <= 50) return 'completion-fair';
    if (percentage <= 75) return 'completion-good';
    return 'completion-excellent';
}

// Navigate to daily view
function goToDaily(date) {
    window.location.href = `/daily.html?date=${date}`;
}

// Change month
function changeMonth(offset) {
    currentMonth += offset;

    if (currentMonth > 12) {
        currentMonth = 1;
        currentYear++;
    } else if (currentMonth < 1) {
        currentMonth = 12;
        currentYear--;
    }

    loadMonthlyCalendar();
}

function showError(message) {
    alert('Error: ' + message);
}

