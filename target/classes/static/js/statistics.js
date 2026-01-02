// Statistics JavaScript

const API_BASE_URL = '/api';

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    console.log('Statistics page loaded');
    loadQuote();
    loadStatistics();
    loadStreaks();
    loadCompletionRates();
    loadWeeklySummary();
    loadHabitPerformance();
});

// Load statistics
function loadStatistics() {
    console.log('Loading statistics...');

    // Load total habits
    fetch(`${API_BASE_URL}/habits`)
        .then(function(response) {
            if (response.ok) {
                return response.json();
            }
            throw new Error('Failed to load habits');
        })
        .then(function(habits) {
            document.getElementById('totalHabits').textContent = habits.length;

            const activeCount = habits.filter(function(h) { return h.active; }).length;
            document.getElementById('activeHabits').textContent = activeCount;
        })
        .catch(function(error) {
            console.error('Error loading habits:', error);
        });

    // Load today's completions
    const today = new Date().toISOString().split('T')[0];
    fetch(`${API_BASE_URL}/tracking/daily?date=${today}`)
        .then(function(response) {
            if (response.ok) {
                return response.json();
            }
            return [];
        })
        .then(function(dailyHabits) {
            const completedCount = dailyHabits.filter(function(h) { return h.completed; }).length;
            document.getElementById('completedToday').textContent = completedCount;
        })
        .catch(function(error) {
            console.error('Error loading today completions:', error);
        });
}

// Load streaks
function loadStreaks() {
    fetch(`${API_BASE_URL}/analytics/streaks`)
        .then(function(response) {
            if (response.ok) {
                return response.json();
            }
            return [];
        })
        .then(function(streaks) {
            displayStreaks(streaks);

            // Update longest streak
            if (streaks.length > 0) {
                const longest = Math.max.apply(null, streaks.map(function(s) { return s.longestStreak; }));
                document.getElementById('longestStreak').textContent = longest;
            }
        })
        .catch(function(error) {
            console.error('Error loading streaks:', error);
        });
}

// Display streaks
function displayStreaks(streaks) {
    const container = document.getElementById('streaksList');

    if (streaks.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="bi bi-fire"></i>
                <p>No streaks yet. Start tracking to build streaks!</p>
            </div>
        `;
        return;
    }

    container.innerHTML = streaks.map(function(streak) {
        return `
            <div class="streak-item">
                <div>
                    <div class="streak-name">${escapeHtml(streak.habitName)}</div>
                </div>
                <div class="streak-info">
                    <div>
                        <strong>${streak.currentStreak}</strong> days current
                    </div>
                    <div>
                        <strong>${streak.longestStreak}</strong> days best
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// Load completion rates
function loadCompletionRates() {
    fetch(`${API_BASE_URL}/habits`)
        .then(function(response) {
            if (response.ok) {
                return response.json();
            }
            return [];
        })
        .then(function(habits) {
            if (habits.length === 0) {
                document.getElementById('completionRates').innerHTML = `
                    <div class="empty-state">
                        <i class="bi bi-percent"></i>
                        <p>No habits to track yet.</p>
                    </div>
                `;
                return;
            }

            // Calculate completion rates for each habit
            const promises = habits.map(function(habit) {
                return calculateCompletionRate(habit);
            });

            Promise.all(promises).then(function(rates) {
                displayCompletionRates(rates);
            });
        })
        .catch(function(error) {
            console.error('Error loading completion rates:', error);
        });
}

// Calculate completion rate for a habit
function calculateCompletionRate(habit) {
    return fetch(`${API_BASE_URL}/tracking/habit/${habit.id}`)
        .then(function(response) {
            if (response.ok) {
                return response.json();
            }
            return [];
        })
        .then(function(trackings) {
            const completed = trackings.filter(function(t) { return t.completed; }).length;
            const total = trackings.length;
            const rate = total > 0 ? Math.round((completed / total) * 100) : 0;

            return {
                name: habit.name,
                rate: rate,
                completed: completed,
                total: total
            };
        });
}

// Display completion rates
function displayCompletionRates(rates) {
    const container = document.getElementById('completionRates');

    // Sort by rate descending
    rates.sort(function(a, b) { return b.rate - a.rate; });

    container.innerHTML = rates.map(function(item) {
        return `
            <div class="completion-item">
                <div class="completion-header">
                    <span class="completion-name">${escapeHtml(item.name)}</span>
                    <span class="completion-percentage">${item.rate}%</span>
                </div>
                <div class="progress">
                    <div class="progress-bar" role="progressbar"
                         style="width: ${item.rate}%"
                         aria-valuenow="${item.rate}"
                         aria-valuemin="0"
                         aria-valuemax="100"></div>
                </div>
            </div>
        `;
    }).join('');
}

// Load weekly summary
function loadWeeklySummary() {
    const today = new Date();
    const dayOfWeek = today.getDay(); // 0 = Sunday
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - dayOfWeek);

    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const summaryPromises = [];

    for (let i = 0; i < 7; i++) {
        const date = new Date(startOfWeek);
        date.setDate(startOfWeek.getDate() + i);
        const dateStr = date.toISOString().split('T')[0];

        summaryPromises.push(
            fetch(`${API_BASE_URL}/tracking/daily?date=${dateStr}`)
                .then(function(response) {
                    if (response.ok) {
                        return response.json();
                    }
                    return [];
                })
                .then(function(dailyHabits) {
                    const completed = dailyHabits.filter(function(h) { return h.completed; }).length;
                    const total = dailyHabits.length;
                    const isToday = dateStr === today.toISOString().split('T')[0];

                    return {
                        day: days[i],
                        completed: completed,
                        total: total,
                        isToday: isToday
                    };
                })
        );
    }

    Promise.all(summaryPromises).then(function(weekData) {
        displayWeeklySummary(weekData);
    });
}

// Display weekly summary
function displayWeeklySummary(weekData) {
    const container = document.getElementById('weeklySummary');

    container.innerHTML = weekData.map(function(day) {
        const todayClass = day.isToday ? ' today' : '';
        return `
            <div class="day-summary${todayClass}">
                <div class="day-name">${day.day}</div>
                <div class="day-count">${day.completed}</div>
                <div class="day-total">of ${day.total}</div>
            </div>
        `;
    }).join('');
}

// Load habit performance
function loadHabitPerformance() {
    fetch(`${API_BASE_URL}/habits`)
        .then(function(response) {
            if (response.ok) {
                return response.json();
            }
            return [];
        })
        .then(function(habits) {
            if (habits.length === 0) {
                document.getElementById('habitPerformance').innerHTML = `
                    <div class="empty-state">
                        <i class="bi bi-graph-up"></i>
                        <p>No habits to analyze yet.</p>
                    </div>
                `;
                return;
            }

            const promises = habits.map(function(habit) {
                return calculatePerformance(habit);
            });

            Promise.all(promises).then(function(performance) {
                displayPerformance(performance);
            });
        })
        .catch(function(error) {
            console.error('Error loading habit performance:', error);
        });
}

// Calculate performance for a habit
function calculatePerformance(habit) {
    return fetch(`${API_BASE_URL}/tracking/habit/${habit.id}`)
        .then(function(response) {
            if (response.ok) {
                return response.json();
            }
            return [];
        })
        .then(function(trackings) {
            const completed = trackings.filter(function(t) { return t.completed; }).length;
            const total = trackings.length;
            const rate = total > 0 ? Math.round((completed / total) * 100) : 0;

            return {
                name: habit.name,
                rate: rate,
                completed: completed,
                total: total
            };
        });
}

// Display performance
function displayPerformance(performance) {
    const container = document.getElementById('habitPerformance');

    // Sort by rate descending
    performance.sort(function(a, b) { return b.rate - a.rate; });

    container.innerHTML = performance.map(function(item) {
        return `
            <div class="performance-item">
                <div class="performance-name">${escapeHtml(item.name)}</div>
                <div class="performance-bar">
                    <div class="performance-fill" style="width: ${item.rate}%">
                        ${item.rate > 15 ? item.rate + '%' : ''}
                    </div>
                </div>
                <div class="performance-rate">${item.rate}%</div>
                <div class="performance-days">${item.completed}/${item.total} days</div>
            </div>
        `;
    }).join('');
}

// Utility function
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

