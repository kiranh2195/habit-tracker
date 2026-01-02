// API Base URL
const API_BASE_URL = '/api';

// Current selected date
let currentDate = new Date();

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    loadQuote();
    setDateInput();
    loadDailyHabits();

    // Add event listener for date change
    document.getElementById('selectedDate').addEventListener('change', function() {
        currentDate = new Date(this.value + 'T00:00:00');
        loadDailyHabits();
    });
});

// Set date input to current date
function setDateInput() {
    const dateInput = document.getElementById('selectedDate');
    dateInput.valueAsDate = currentDate;
}

// Load daily habits
async function loadDailyHabits() {
    try {
        const dateStr = formatDate(currentDate);
        const response = await fetch(`${API_BASE_URL}/tracking/daily?date=${dateStr}`);

        if (response.ok) {
            const habits = await response.json();
            displayDailyHabits(habits);
            updateProgress(habits);
        }
    } catch (error) {
        console.error('Error loading daily habits:', error);
        showError('Failed to load daily habits');
    }
}

// Display daily habits
function displayDailyHabits(habits) {
    const habitsList = document.getElementById('dailyHabitsList');

    if (habits.length === 0) {
        habitsList.innerHTML = `
            <div class="alert alert-info">
                No active habits found. Create habits from the Home page!
            </div>
        `;
        return;
    }

    habitsList.innerHTML = habits.map(habit => `
        <div class="habit-item ${habit.completed ? 'completed' : ''}" id="habit-${habit.habitId}">
            <input type="checkbox"
                   class="form-check-input habit-checkbox"
                   ${habit.completed ? 'checked' : ''}
                   onchange="toggleCompletion(${habit.habitId})">
            <div class="habit-info">
                <div class="habit-name">${escapeHtml(habit.habitName)}</div>
                <div class="habit-description">${escapeHtml(habit.description || '')}</div>
            </div>
            ${habit.completed ? '<i class="bi bi-check-circle-fill text-success fs-3"></i>' : ''}
        </div>
    `).join('');
}

// Toggle habit completion
async function toggleCompletion(habitId) {
    try {
        const dateStr = formatDate(currentDate);
        const response = await fetch(
            `${API_BASE_URL}/tracking/toggle?habitId=${habitId}&date=${dateStr}`,
            { method: 'POST' }
        );

        if (response.ok) {
            loadDailyHabits();
        } else {
            throw new Error('Failed to toggle completion');
        }
    } catch (error) {
        console.error('Error toggling completion:', error);
        showError('Failed to update habit');
        loadDailyHabits(); // Reload to reset checkbox state
    }
}

// Update progress bar
function updateProgress(habits) {
    const total = habits.length;
    const completed = habits.filter(h => h.completed).length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

    const progressBar = document.getElementById('dailyProgress');
    progressBar.style.width = percentage + '%';
    progressBar.setAttribute('aria-valuenow', percentage);
    progressBar.textContent = percentage + '%';

    // Update progress text
    document.getElementById('progressText').textContent =
        `${completed} of ${total} completed`;

    // Change color based on completion
    progressBar.className = 'progress-bar';
    if (percentage >= 75) {
        progressBar.classList.add('bg-success');
    } else if (percentage >= 50) {
        progressBar.classList.add('bg-info');
    } else if (percentage >= 25) {
        progressBar.classList.add('bg-warning');
    } else {
        progressBar.classList.add('bg-danger');
    }
}

// Change date by offset
function changeDate(offset) {
    currentDate.setDate(currentDate.getDate() + offset);
    setDateInput();
    loadDailyHabits();
}

// Set to today
function setToday() {
    currentDate = new Date();
    setDateInput();
    loadDailyHabits();
}

// Format date to YYYY-MM-DD
function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

// Utility Functions
function escapeHtml(text) {
    if (!text) return '';
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

function showError(message) {
    alert('Error: ' + message);
}

