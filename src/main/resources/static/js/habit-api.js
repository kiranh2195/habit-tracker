// API Base URL
const API_BASE_URL = '/api';

// Load all habits
function loadHabits() {
    fetch(`${API_BASE_URL}/habits`)
        .then(function(response) {
            if (response.ok) {
                return response.json();
            }
            throw new Error('Failed to load habits');
        })
        .then(function(habits) {
            displayHabits(habits);
        })
        .catch(function(error) {
            console.error('Error loading habits:', error);
            showError('Failed to load habits');
        });
}

// Display habits
function displayHabits(habits) {
    const habitsList = document.getElementById('habitsList');

    if (habits.length === 0) {
        habitsList.innerHTML = `
            <div class="col-12">
                <div class="alert alert-info">
                    No habits yet. Click "Add New Habit" to create your first habit!
                </div>
            </div>
        `;
        return;
    }

    habitsList.innerHTML = habits.map(habit => `
        <div class="col-md-6">
            <div class="card habit-card">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start">
                        <div>
                            <h5 class="card-title">${escapeHtml(habit.name)}</h5>
                            <p class="card-text">${escapeHtml(habit.description || 'No description')}</p>
                        </div>
                        <span class="badge ${habit.active ? 'bg-success' : 'bg-secondary'}">
                            ${habit.active ? 'Active' : 'Inactive'}
                        </span>
                    </div>
                    <div class="mt-2">
                        <span class="badge habit-badge bg-primary">${habit.frequency}</span>
                        <span class="badge habit-badge bg-info">Started: ${habit.startDate}</span>
                    </div>
                    <div class="mt-3">
                        <button class="btn btn-sm btn-outline-primary" onclick="editHabit(${habit.id})">
                            <i class="bi bi-pencil"></i> Edit
                        </button>
                        <button class="btn btn-sm btn-outline-danger" onclick="deleteHabit(${habit.id})">
                            <i class="bi bi-trash"></i> Delete
                        </button>
                        <button class="btn btn-sm btn-outline-secondary" onclick="toggleHabitStatus(${habit.id})">
                            <i class="bi bi-toggle-on"></i> Toggle
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

// Save new habit
function saveHabit(event) {
    // Prevent any form submission or default behavior
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }

    // Get form values
    const habitName = document.getElementById('habitName').value.trim();
    const habitDescription = document.getElementById('habitDescription').value.trim();
    const habitStartDate = document.getElementById('habitStartDate').value;
    const habitFrequency = document.getElementById('habitFrequency').value;

    // Validate required fields
    if (!habitName) {
        showError('Please enter a habit name');
        return false;
    }

    if (!habitStartDate) {
        showError('Please select a start date');
        return false;
    }

    if (!habitFrequency) {
        showError('Please select a frequency');
        return false;
    }

    const habitData = {
        name: habitName,
        description: habitDescription,
        startDate: habitStartDate,
        frequency: habitFrequency,
        active: true
    };

    console.log('Attempting to save habit:', habitData);
    console.log('API URL:', `${API_BASE_URL}/habits/add`);

    fetch(`${API_BASE_URL}/habits/add`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(habitData)
    })
    .then(function(response) {
        console.log('Response status:', response.status);
        console.log('Response ok:', response.ok);

        if (response.ok) {
            return response.json();
        } else {
            return response.text().then(function(errorText) {
                console.error('Error response:', errorText);
                throw new Error('Failed to create habit: ' + response.status + ' - ' + errorText);
            });
        }
    })
    .then(function(result) {
        console.log('Habit created successfully:', result);
        var modal = bootstrap.Modal.getInstance(document.getElementById('addHabitModal'));
        if (modal) {
            modal.hide();
        }
        document.getElementById('addHabitForm').reset();
        loadHabits();
        showSuccess('Habit created successfully!');
    })
    .catch(function(error) {
        console.error('Error saving habit:', error);
        showError('Failed to save habit: ' + error.message);
    });

    return false; // Ensure no form submission
}

// Edit habit
function editHabit(id) {
    fetch(`${API_BASE_URL}/habits/${id}`)
        .then(function(response) {
            if (response.ok) {
                return response.json();
            }
            throw new Error('Failed to load habit');
        })
        .then(function(habit) {
            document.getElementById('editHabitId').value = habit.id;
            document.getElementById('editHabitName').value = habit.name;
            document.getElementById('editHabitDescription').value = habit.description || '';
            document.getElementById('editHabitStartDate').value = habit.startDate;
            document.getElementById('editHabitFrequency').value = habit.frequency;

            new bootstrap.Modal(document.getElementById('editHabitModal')).show();
        })
        .catch(function(error) {
            console.error('Error loading habit:', error);
            showError('Failed to load habit details');
        });
}

// Update habit
function updateHabit() {
    const id = document.getElementById('editHabitId').value;
    const habitData = {
        name: document.getElementById('editHabitName').value,
        description: document.getElementById('editHabitDescription').value,
        startDate: document.getElementById('editHabitStartDate').value,
        frequency: document.getElementById('editHabitFrequency').value
    };

    fetch(`${API_BASE_URL}/habits/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(habitData)
    })
    .then(function(response) {
        if (response.ok) {
            return response.json();
        }
        throw new Error('Failed to update habit');
    })
    .then(function(result) {
        var modal = bootstrap.Modal.getInstance(document.getElementById('editHabitModal'));
        if (modal) {
            modal.hide();
        }
        loadHabits();
        showSuccess('Habit updated successfully!');
    })
    .catch(function(error) {
        console.error('Error updating habit:', error);
        showError('Failed to update habit');
    });
}

// Delete habit
function deleteHabit(id) {
    if (!confirm('Are you sure you want to delete this habit?')) {
        return;
    }

    fetch(`${API_BASE_URL}/habits/${id}`, {
        method: 'DELETE'
    })
    .then(function(response) {
        if (response.ok) {
            loadHabits();
            showSuccess('Habit deleted successfully!');
        } else {
            throw new Error('Failed to delete habit');
        }
    })
    .catch(function(error) {
        console.error('Error deleting habit:', error);
        showError('Failed to delete habit');
    });
}

// Toggle habit status
function toggleHabitStatus(id) {
    fetch(`${API_BASE_URL}/habits/${id}/toggle`, {
        method: 'PATCH'
    })
    .then(function(response) {
        if (response.ok) {
            loadHabits();
            showSuccess('Habit status toggled!');
        } else {
            throw new Error('Failed to toggle habit');
        }
    })
    .catch(function(error) {
        console.error('Error toggling habit:', error);
        showError('Failed to toggle habit status');
    });
}

// Load streaks
function loadStreaks() {
    fetch(`${API_BASE_URL}/analytics/streaks`)
        .then(function(response) {
            if (response.ok) {
                return response.json();
            }
            throw new Error('Failed to load streaks');
        })
        .then(function(streaks) {
            displayStreaks(streaks);
        })
        .catch(function(error) {
            console.error('Error loading streaks:', error);
        });
}

// Display streaks
function displayStreaks(streaks) {
    const streaksList = document.getElementById('streaksList');

    if (streaks.length === 0) {
        streaksList.innerHTML = '<p class="text-muted">No streak data available</p>';
        return;
    }

    streaksList.innerHTML = streaks.map(streak => `
        <div class="streak-item">
            <div class="streak-name">${escapeHtml(streak.habitName)}</div>
            <div class="streak-info">
                Current: <strong>${streak.currentStreak}</strong> days |
                Best: <strong>${streak.longestStreak}</strong> days
            </div>
        </div>
    `).join('');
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

function showSuccess(message) {
    // Simple alert for now, can be enhanced with toast notifications
    alert(message);
}

function showError(message) {
    alert('Error: ' + message);
}

