// Weekly Habit Tracker JavaScript

const API_BASE_URL = '/api';

let currentWeekStart = null;
let habits = [];
let trackingData = {};

const colorSchemes = ['orange', 'blue', 'green', 'purple'];

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    console.log('Weekly tracker loaded');
    startQuoteRotation('weekly');
    goToCurrentWeek();
});

// Get start of week (Sunday)
function getWeekStart(date) {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day;
    return new Date(d.setDate(diff));
}

// Go to current week
function goToCurrentWeek() {
    currentWeekStart = getWeekStart(new Date());
    updateWeekDisplay();
    loadHabits();
}

// Previous week
function previousWeek() {
    currentWeekStart.setDate(currentWeekStart.getDate() - 7);
    updateWeekDisplay();
    loadTrackingData();
}

// Next week
function nextWeek() {
    currentWeekStart.setDate(currentWeekStart.getDate() + 7);
    updateWeekDisplay();
    loadTrackingData();
}

// Update week display
function updateWeekDisplay() {
    const weekEnd = new Date(currentWeekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);

    const startMonth = currentWeekStart.toLocaleString('default', { month: 'short' });
    const endMonth = weekEnd.toLocaleString('default', { month: 'short' });
    const startDay = currentWeekStart.getDate();
    const endDay = weekEnd.getDate();
    const year = currentWeekStart.getFullYear();

    let rangeText;
    if (startMonth === endMonth) {
        rangeText = `${startMonth} ${startDay} - ${endDay}, ${year}`;
    } else {
        rangeText = `${startMonth} ${startDay} - ${endMonth} ${endDay}, ${year}`;
    }

    document.getElementById('weekRange').textContent = rangeText;
}

// Load habits from API
function loadHabits() {
    fetch(`${API_BASE_URL}/habits`)
        .then(response => response.ok ? response.json() : [])
        .then(data => {
            habits = data.filter(h => h.active);
            loadTrackingData();
        })
        .catch(error => {
            console.error('Error loading habits:', error);
            habits = [];
            renderHabits();
        });
}

// Load tracking data for current week
function loadTrackingData() {
    const startDate = formatDate(currentWeekStart);
    const endDate = new Date(currentWeekStart);
    endDate.setDate(endDate.getDate() + 6);
    const endDateStr = formatDate(endDate);

    fetch(`${API_BASE_URL}/tracking/range?startDate=${startDate}&endDate=${endDateStr}`)
        .then(response => response.ok ? response.json() : [])
        .then(data => {
            trackingData = {};
            data.forEach(track => {
                const key = `${track.habitId}-${track.date}`;
                trackingData[key] = track;
            });
            renderHabits();
        })
        .catch(error => {
            console.error('Error loading tracking data:', error);
            renderHabits();
        });
}

// Render habits table
function renderHabits() {
    const tbody = document.getElementById('habitTableBody');
    tbody.innerHTML = '';

    if (habits.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="9" style="text-align: center; padding: 50px 20px; color: #999; font-size: 15px;">
                    No habits yet. Click "Add New Habit" to get started!
                </td>
            </tr>
        `;
        return;
    }

    habits.forEach((habit, index) => {
        const row = document.createElement('tr');
        row.className = 'habit-row';

        // Parse metadata
        let metadata = { time: '', reward: '' };
        let displayName = habit.name;

        try {
            if (habit.description && habit.description.startsWith('{')) {
                const parsed = JSON.parse(habit.description);
                if (parsed.metadata) {
                    metadata = parsed.metadata;
                }
            }
        } catch (e) {}

        if (metadata.time) {
            displayName = `${habit.name} (${metadata.time})`;
        }

        // Calculate completion
        let completedDays = 0;
        for (let i = 0; i < 7; i++) {
            const date = new Date(currentWeekStart);
            date.setDate(date.getDate() + i);
            const dateStr = formatDate(date);
            const trackingKey = `${habit.id}-${dateStr}`;
            if (trackingData[trackingKey] && trackingData[trackingKey].completed) {
                completedDays++;
            }
        }

        const percentage = Math.round((completedDays / 7) * 100);
        const colorScheme = percentage === 100 ? 'green' :
                           percentage >= 75 ? 'blue' :
                           percentage >= 50 ? 'orange' :
                           percentage >= 25 ? 'purple' : 'gray';

        // Habit cell - with proper structure for alignment
        const habitCell = document.createElement('td');
        habitCell.className = 'habit-cell';

        const habitBar = document.createElement('div');
        habitBar.className = `habit-bar ${colorScheme}`;

        const percentageSpan = document.createElement('span');
        percentageSpan.className = 'habit-percentage';
        percentageSpan.textContent = `${percentage}%`;

        const nameSpan = document.createElement('span');
        nameSpan.className = 'habit-name-text';
        nameSpan.textContent = displayName;

        habitBar.appendChild(percentageSpan);
        habitBar.appendChild(nameSpan);

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.innerHTML = '<i class="bi bi-trash"></i>';
        deleteBtn.onclick = () => deleteHabit(habit.id);
        deleteBtn.title = 'Delete';

        habitCell.appendChild(habitBar);
        habitCell.appendChild(deleteBtn);
        row.appendChild(habitCell);

        // Day cells - perfectly centered
        for (let i = 0; i < 7; i++) {
            const date = new Date(currentWeekStart);
            date.setDate(date.getDate() + i);
            const dateStr = formatDate(date);
            const trackingKey = `${habit.id}-${dateStr}`;

            const dayCell = document.createElement('td');
            dayCell.style.textAlign = 'center';
            dayCell.style.padding = '12px';

            const circle = document.createElement('div');
            circle.className = 'day-circle';

            if (trackingData[trackingKey] && trackingData[trackingKey].completed) {
                circle.classList.add('completed');
            } else {
                circle.classList.add('empty');
                circle.textContent = date.getDate();
            }

            circle.onclick = () => toggleDay(habit.id, dateStr, circle, date.getDate());
            dayCell.appendChild(circle);
            row.appendChild(dayCell);
        }

        // Reward cell - aligned
        const rewardCell = document.createElement('td');
        rewardCell.className = 'reward-cell';

        const rewardInput = document.createElement('input');
        rewardInput.type = 'text';
        rewardInput.className = 'reward-input';
        rewardInput.placeholder = 'Add reward...';
        rewardInput.value = metadata.reward || '';
        rewardInput.onblur = () => saveReward(habit.id, rewardInput.value);
        rewardInput.onkeypress = (e) => {
            if (e.key === 'Enter') rewardInput.blur();
        };

        rewardCell.appendChild(rewardInput);
        row.appendChild(rewardCell);

        tbody.appendChild(row);
    });
}

// Toggle day completion
function toggleDay(habitId, date, circle, dateNumber) {
    const trackingKey = `${habitId}-${date}`;
    const isCompleted = circle.classList.contains('completed');

    if (isCompleted) {
        // Remove completion
        circle.classList.remove('completed');
        circle.classList.add('empty');
        circle.textContent = dateNumber;

        if (trackingData[trackingKey]) {
            fetch(`${API_BASE_URL}/tracking/${trackingData[trackingKey].id}`, {
                method: 'DELETE'
            })
            .then(response => {
                if (response.ok) {
                    delete trackingData[trackingKey];
                    renderHabits();
                }
            })
            .catch(error => {
                console.error('Error removing tracking:', error);
                // Revert on error
                circle.classList.add('completed');
                circle.classList.remove('empty');
                circle.textContent = '';
            });
        }
    } else {
        // Add completion
        circle.classList.remove('empty');
        circle.classList.add('completed');
        circle.textContent = '';

        fetch(`${API_BASE_URL}/tracking`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                habitId: habitId,
                date: date,
                completed: true
            })
        })
        .then(response => response.ok ? response.json() : Promise.reject('Failed to save'))
        .then(data => {
            trackingData[trackingKey] = data;
            renderHabits();
            checkAndCelebrate(habitId);
        })
        .catch(error => {
            console.error('Error saving tracking:', error);
            // Revert on error
            circle.classList.add('empty');
            circle.classList.remove('completed');
            circle.textContent = dateNumber;
        });
    }
}

// Check if habit reached 100% and celebrate
function checkAndCelebrate(habitId) {
    let completedDays = 0;
    for (let i = 0; i < 7; i++) {
        const date = new Date(currentWeekStart);
        date.setDate(date.getDate() + i);
        const dateStr = formatDate(date);
        const trackingKey = `${habitId}-${dateStr}`;
        if (trackingData[trackingKey] && trackingData[trackingKey].completed) {
            completedDays++;
        }
    }

    if (completedDays === 7) {
        const habit = habits.find(h => h.id === habitId);
        triggerCelebration(habit ? habit.name : 'Habit');
    }
}

// Trigger celebration animation
function triggerCelebration(habitName) {
    const overlay = document.createElement('div');
    overlay.className = 'celebration-overlay';
    document.body.appendChild(overlay);

    const colors = ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe', '#00f2fe'];
    for (let i = 0; i < 100; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.top = '-10px';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.animationDelay = Math.random() * 0.5 + 's';
        confetti.style.animationDuration = (Math.random() * 2 + 2) + 's';
        overlay.appendChild(confetti);
    }

    const message = document.createElement('div');
    message.className = 'celebration-message';
    message.innerHTML = `You did it! Another promise kept to yourself 💪 <br><span style="font-size: 18px;">${habitName}</span>`;
    document.body.appendChild(message);

    setTimeout(() => {
        overlay.remove();
        message.remove();
    }, 3000);
}

// Save reward
function saveReward(habitId, rewardText) {
    const habit = habits.find(h => h.id === habitId);
    if (!habit) return;

    let metadata = { time: '', reward: '' };
    let description = '';

    try {
        if (habit.description && habit.description.startsWith('{')) {
            const parsed = JSON.parse(habit.description);
            metadata = parsed.metadata || metadata;
            description = parsed.description || '';
        } else {
            description = habit.description || '';
        }
    } catch (e) {}

    metadata.reward = rewardText.trim();

    const fullDescription = JSON.stringify({
        description: description,
        metadata: metadata
    });

    fetch(`${API_BASE_URL}/habits/${habitId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            name: habit.name,
            description: fullDescription,
            startDate: habit.startDate,
            frequency: habit.frequency || 'DAILY',
            active: habit.active
        })
    })
    .then(response => response.ok ? response.json() : Promise.reject())
    .then(result => {
        habit.description = fullDescription;
    });
}

// Show add habit modal
function showAddHabitModal() {
    const modal = new bootstrap.Modal(document.getElementById('addHabitModal'));
    document.getElementById('addHabitForm').reset();
    modal.show();
}

// Add new habit
function addHabit() {
    const name = document.getElementById('habitName').value.trim();
    const time = document.getElementById('habitTime').value;
    const reward = document.getElementById('habitReward').value.trim();

    if (!name) {
        alert('Please enter a habit name');
        return;
    }

    const metadata = {};
    if (time) metadata.time = time;
    if (reward) metadata.reward = reward;

    const description = Object.keys(metadata).length > 0 ?
        JSON.stringify({ description: '', metadata: metadata }) : '';

    fetch(`${API_BASE_URL}/habits/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            name: name,
            description: description,
            startDate: formatDate(new Date()),
            frequency: 'DAILY',
            active: true
        })
    })
    .then(response => response.ok ? response.json() : Promise.reject())
    .then(() => {
        const modal = bootstrap.Modal.getInstance(document.getElementById('addHabitModal'));
        modal.hide();
        loadHabits();
    })
    .catch(() => alert('Failed to add habit'));
}

// Delete habit
function deleteHabit(habitId) {
    if (!confirm('Are you sure you want to delete this habit?')) return;

    fetch(`${API_BASE_URL}/habits/${habitId}`, { method: 'DELETE' })
        .then(response => {
            if (response.ok) loadHabits();
        });
}

// Utility functions
function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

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

