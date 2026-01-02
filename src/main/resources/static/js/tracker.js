// Tracker JavaScript - Handle monthly habit tracking

const API_BASE_URL = '/api';

let currentDate = new Date();
let currentYear = currentDate.getFullYear();
let currentMonth = currentDate.getMonth(); // 0-11
let habits = [];
let trackingData = {};

const monthNames = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
                   'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    console.log('Tracker page loaded');
    updateMonthDisplay();
    loadHabits();
    loadTrackingData();
});

// Update month display
function updateMonthDisplay() {
    document.getElementById('currentMonth').textContent = `${monthNames[currentMonth]} ${currentYear}`;
    updateDayHeaders();
}

// Update day headers based on days in month
function updateDayHeaders() {
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const headers = document.querySelectorAll('.day-header');

    headers.forEach(function(header, index) {
        const day = index + 1;
        if (day <= daysInMonth) {
            header.style.display = '';
            header.classList.remove('inactive');
        } else {
            header.style.display = 'none';
        }
    });
}

// Previous month
function previousMonth() {
    currentMonth--;
    if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
    }
    updateMonthDisplay();
    renderHabits();
}

// Next month
function nextMonth() {
    currentMonth++;
    if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
    }
    updateMonthDisplay();
    renderHabits();
}

// Load habits from API
function loadHabits() {
    console.log('Loading habits...');

    fetch(`${API_BASE_URL}/habits`)
        .then(function(response) {
            if (response.ok) {
                return response.json();
            }
            throw new Error('Failed to load habits');
        })
        .then(function(data) {
            console.log('Habits loaded:', data);
            habits = data;
            renderHabits();
        })
        .catch(function(error) {
            console.error('Error loading habits:', error);
            // Show some default habits for demo
            habits = [];
            renderHabits();
        });
}

// Load tracking data for current month
function loadTrackingData() {
    const yearMonth = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}`;

    fetch(`${API_BASE_URL}/tracking/month/${yearMonth}`)
        .then(function(response) {
            if (response.ok) {
                return response.json();
            }
            return [];
        })
        .then(function(data) {
            console.log('Tracking data loaded:', data);
            trackingData = {};
            data.forEach(function(track) {
                const key = `${track.habitId}-${track.date}`;
                trackingData[key] = track;
            });
            renderHabits();
        })
        .catch(function(error) {
            console.error('Error loading tracking data:', error);
        });
}

// Render habits in the grid
function renderHabits() {
    const tbody = document.getElementById('habitRows');
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

    tbody.innerHTML = '';

    if (habits.length === 0) {
        const emptyRow = document.createElement('tr');
        emptyRow.innerHTML = `
            <td colspan="32" style="text-align: center; padding: 40px;">
                <p style="color: #999; margin: 0;">No habits yet. Click "Add New Habit" to get started!</p>
            </td>
        `;
        tbody.appendChild(emptyRow);
        return;
    }

    habits.forEach(function(habit) {
        const row = document.createElement('tr');
        row.className = 'habit-row';
        row.dataset.habitId = habit.id;

        // Calculate completion percentage for this month
        let completedDays = 0;
        for (let day = 1; day <= daysInMonth; day++) {
            const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const trackingKey = `${habit.id}-${dateStr}`;
            if (trackingData[trackingKey] && trackingData[trackingKey].completed) {
                completedDays++;
            }
        }
        const percentage = Math.round((completedDays / daysInMonth) * 100);

        // Habit name cell with percentage
        const nameCell = document.createElement('td');
        nameCell.className = 'habit-name-cell';
        nameCell.innerHTML = `
            <span class="habit-name">${escapeHtml(habit.name)}</span>
            <span class="habit-percentage">${percentage}%</span>
            <div class="habit-actions">
                <button class="btn btn-sm btn-outline-danger" onclick="deleteHabitConfirm(${habit.id})" title="Delete">
                    <i class="bi bi-trash" style="font-size: 10px;"></i>
                </button>
            </div>
        `;
        row.appendChild(nameCell);

        // Day cells
        for (let day = 1; day <= 31; day++) {
            const dayCell = document.createElement('td');
            dayCell.className = 'day-cell';
            dayCell.dataset.day = day;
            dayCell.dataset.habitId = habit.id;

            if (day <= daysInMonth) {
                const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                const trackingKey = `${habit.id}-${dateStr}`;

                if (trackingData[trackingKey] && trackingData[trackingKey].completed) {
                    dayCell.classList.add('completed');
                }

                dayCell.onclick = function() {
                    toggleDay(habit.id, dateStr, dayCell);
                };
            } else {
                dayCell.classList.add('inactive');
            }

            row.appendChild(dayCell);
        }

        tbody.appendChild(row);
    });

    // Add empty rows for adding more habits
    for (let i = 0; i < 5; i++) {
        const emptyRow = document.createElement('tr');
        emptyRow.className = 'empty-row';
        emptyRow.innerHTML = '<td class="habit-name-cell"></td>' + '<td></td>'.repeat(31);
        tbody.appendChild(emptyRow);
    }
}

// Toggle day completion
function toggleDay(habitId, date, cell) {
    const trackingKey = `${habitId}-${date}`;
    const isCompleted = cell.classList.contains('completed');

    console.log('Toggling day:', habitId, date, !isCompleted);

    if (isCompleted) {
        // Mark as incomplete
        cell.classList.remove('completed');

        if (trackingData[trackingKey]) {
            // Delete tracking record
            fetch(`${API_BASE_URL}/tracking/${trackingData[trackingKey].id}`, {
                method: 'DELETE'
            })
            .then(function(response) {
                if (response.ok) {
                    delete trackingData[trackingKey];
                    console.log('Tracking removed');
                }
            })
            .catch(function(error) {
                console.error('Error removing tracking:', error);
                cell.classList.add('completed'); // Revert on error
            });
        }
    } else {
        // Mark as complete
        cell.classList.add('completed');

        const trackingRecord = {
            habitId: habitId,
            date: date,
            completed: true
        };

        fetch(`${API_BASE_URL}/tracking`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(trackingRecord)
        })
        .then(function(response) {
            if (response.ok) {
                return response.json();
            }
            throw new Error('Failed to save tracking');
        })
        .then(function(data) {
            trackingData[trackingKey] = data;
            console.log('Tracking saved:', data);
        })
        .catch(function(error) {
            console.error('Error saving tracking:', error);
            cell.classList.remove('completed'); // Revert on error
        });
    }
}

// Show add habit modal
function showAddHabitModal() {
    console.log('showAddHabitModal called');
    try {
        const modalElement = document.getElementById('addHabitModal');
        console.log('Modal element:', modalElement);

        if (!modalElement) {
            console.error('Modal element not found!');
            alert('Error: Modal not found. Please refresh the page.');
            return;
        }

        const modal = new bootstrap.Modal(modalElement);
        console.log('Modal instance created:', modal);

        const form = document.getElementById('addHabitForm');
        if (form) {
            form.reset();
            console.log('Form reset');
        } else {
            console.error('Form not found!');
        }

        modal.show();
        console.log('Modal show() called');
    } catch (error) {
        console.error('Error showing modal:', error);
        alert('Error opening modal: ' + error.message);
    }
}

// Add new habit
function addHabit(event) {
    console.log('addHabit called with event:', event);

    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }

    const habitNameElement = document.getElementById('habitName');
    const habitDescElement = document.getElementById('habitDescription');

    console.log('habitName element:', habitNameElement);
    console.log('habitDescription element:', habitDescElement);

    if (!habitNameElement) {
        console.error('habitName input not found!');
        alert('Error: Form fields not found');
        return false;
    }

    const habitName = habitNameElement.value.trim();
    const habitDescription = habitDescElement ? habitDescElement.value.trim() : '';

    console.log('Habit name:', habitName);
    console.log('Habit description:', habitDescription);

    if (!habitName) {
        alert('Please enter a habit name');
        return false;
    }

    const habitData = {
        name: habitName,
        description: habitDescription,
        startDate: `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-01`,
        frequency: 'DAILY',
        active: true
    };

    console.log('Sending habit data to API:', habitData);
    console.log('API URL:', `${API_BASE_URL}/habits/add`);

    fetch(`${API_BASE_URL}/habits/add`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(habitData)
    })
    .then(function(response) {
        console.log('Response received:', response.status, response.ok);
        if (response.ok) {
            return response.json();
        }
        return response.text().then(function(text) {
            console.error('Error response text:', text);
            throw new Error('Failed to create habit: ' + response.status + ' - ' + text);
        });
    })
    .then(function(result) {
        console.log('Habit created successfully:', result);

        const modalElement = document.getElementById('addHabitModal');
        const modal = bootstrap.Modal.getInstance(modalElement);
        if (modal) {
            modal.hide();
            console.log('Modal hidden');
        }

        loadHabits();
        alert('Habit added successfully!');
    })
    .catch(function(error) {
        console.error('Error adding habit:', error);
        alert('Failed to add habit: ' + error.message);
    });

    return false;
}

// Delete habit with confirmation
function deleteHabitConfirm(habitId) {
    if (!confirm('Are you sure you want to delete this habit? All tracking data will be lost.')) {
        return;
    }

    fetch(`${API_BASE_URL}/habits/${habitId}`, {
        method: 'DELETE'
    })
    .then(function(response) {
        if (response.ok) {
            console.log('Habit deleted');
            loadHabits();
        } else {
            throw new Error('Failed to delete habit');
        }
    })
    .catch(function(error) {
        console.error('Error deleting habit:', error);
        alert('Failed to delete habit');
    });
}

// Utility function to escape HTML
function escapeHtml(text) {
    if (!text) return '';
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, function(m) { return map[m]; });
}

