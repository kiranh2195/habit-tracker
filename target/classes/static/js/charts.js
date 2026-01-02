// API Base URL
const API_BASE_URL = '/api';

// Chart instances
let weeklyChart = null;
let monthlyTrendsChart = null;
let habitPerformanceChart = null;

// Load weekly summary
async function loadWeeklySummary() {
    try {
        const response = await fetch(`${API_BASE_URL}/analytics/weekly`);

        if (response.ok) {
            const summary = await response.json();
            displayWeeklySummary(summary);
            createWeeklyChart(summary);
        }
    } catch (error) {
        console.error('Error loading weekly summary:', error);
        showError('Failed to load weekly data');
    }
}

// Display weekly summary
function displayWeeklySummary(summary) {
    document.getElementById('totalHabits').textContent = summary.totalHabits;
    document.getElementById('completedCount').textContent = summary.completedCount;
    document.getElementById('completionRate').textContent = summary.completionPercentage + '%';
    document.getElementById('weekPeriod').textContent =
        `${summary.weekStartDate} to ${summary.weekEndDate}`;
}

// Create weekly chart
function createWeeklyChart(summary) {
    const ctx = document.getElementById('weeklyChart');

    if (weeklyChart) {
        weeklyChart.destroy();
    }

    const labels = Object.keys(summary.habitCompletionMap);
    const data = Object.values(summary.habitCompletionMap);

    weeklyChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Completions This Week',
                data: data,
                backgroundColor: 'rgba(102, 126, 234, 0.8)',
                borderColor: 'rgba(102, 126, 234, 1)',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            },
            plugins: {
                legend: {
                    display: true,
                    position: 'top'
                }
            }
        }
    });
}

// Load yearly summary
async function loadYearlySummary() {
    const currentYear = document.getElementById('currentYear');
    const year = parseInt(currentYear.textContent) || new Date().getFullYear();

    try {
        const response = await fetch(`${API_BASE_URL}/analytics/yearly?year=${year}`);

        if (response.ok) {
            const summary = await response.json();
            displayYearlySummary(summary);
            createMonthlyTrendsChart(summary);
            createHabitPerformanceChart(summary);
        }
    } catch (error) {
        console.error('Error loading yearly summary:', error);
        showError('Failed to load yearly data');
    }
}

// Display yearly summary
function displayYearlySummary(summary) {
    document.getElementById('totalHabits').textContent = summary.totalHabits;
    document.getElementById('completedCount').textContent = summary.completedCount;
    document.getElementById('completionRate').textContent = summary.completionPercentage + '%';
    document.getElementById('currentYear').textContent = summary.year;
}

// Create monthly trends chart
function createMonthlyTrendsChart(summary) {
    const ctx = document.getElementById('monthlyTrendsChart');

    if (monthlyTrendsChart) {
        monthlyTrendsChart.destroy();
    }

    const labels = Object.keys(summary.monthlyCompletionMap);
    const data = Object.values(summary.monthlyCompletionMap);

    monthlyTrendsChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Monthly Completions',
                data: data,
                backgroundColor: 'rgba(102, 126, 234, 0.2)',
                borderColor: 'rgba(102, 126, 234, 1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            scales: {
                y: {
                    beginAtZero: true
                }
            },
            plugins: {
                legend: {
                    display: true,
                    position: 'top'
                }
            }
        }
    });
}

// Create habit performance chart
function createHabitPerformanceChart(summary) {
    const ctx = document.getElementById('habitPerformanceChart');

    if (habitPerformanceChart) {
        habitPerformanceChart.destroy();
    }

    const labels = Object.keys(summary.habitPerformanceMap);
    const data = Object.values(summary.habitPerformanceMap);

    // Generate colors
    const colors = generateColors(labels.length);

    habitPerformanceChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                label: 'Completion %',
                data: data,
                backgroundColor: colors,
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: true,
                    position: 'bottom'
                }
            }
        }
    });
}

// Change year
function changeYear(offset) {
    const currentYear = document.getElementById('currentYear');
    const year = parseInt(currentYear.textContent) + offset;
    currentYear.textContent = year;
    loadYearlySummary();
}

// Generate colors for charts
function generateColors(count) {
    const colors = [
        'rgba(102, 126, 234, 0.8)',
        'rgba(118, 75, 162, 0.8)',
        'rgba(237, 100, 166, 0.8)',
        'rgba(255, 154, 158, 0.8)',
        'rgba(255, 198, 153, 0.8)',
        'rgba(130, 202, 157, 0.8)',
        'rgba(122, 204, 200, 0.8)',
        'rgba(149, 175, 192, 0.8)'
    ];

    const result = [];
    for (let i = 0; i < count; i++) {
        result.push(colors[i % colors.length]);
    }
    return result;
}

function showError(message) {
    alert('Error: ' + message);
}

