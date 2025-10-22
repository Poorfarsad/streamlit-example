/**
 * Solar Farm SCADA Dashboard JavaScript
 * Developer: Bahman Farsadinezhad
 * Description: Real-time monitoring and control system for solar farm
 */

// ========================================
// Configuration and Constants
// ========================================
const CONFIG = {
    UPDATE_INTERVAL: 5000, // 5 seconds
    CHART_UPDATE_INTERVAL: 10000, // 10 seconds
    TOTAL_PANELS: 120,
    TOTAL_INVERTERS: 6,
    ENERGY_RATE: 0.12, // $/kWh
    CO2_PER_KWH: 0.92, // kg CO2 per kWh
    MAX_POWER: 500, // kW
    CHART_MAX_POINTS: 20
};

// ========================================
// Global Variables
// ========================================
let powerChart = null;
let chartData = {
    labels: [],
    datasets: [{
        label: 'Power Generation (kW)',
        data: [],
        borderColor: '#4a90e2',
        backgroundColor: 'rgba(74, 144, 226, 0.1)',
        tension: 0.4,
        fill: true
    }]
};

let systemData = {
    totalPower: 0,
    efficiency: 0,
    todayEnergy: 0,
    voltage: 0,
    current: 0,
    frequency: 50,
    powerFactor: 0.95,
    temperature: 0,
    humidity: 0,
    windSpeed: 0,
    irradiance: 0,
    cloudCover: 0,
    activePanels: 0,
    warningPanels: 0,
    offlinePanels: 0
};

let financialData = {
    todayRevenue: 0,
    monthRevenue: 0,
    yearRevenue: 0,
    totalRevenue: 0,
    co2Offset: 0
};

// ========================================
// Theme Management
// ========================================
function initTheme() {
    const savedTheme = localStorage.getItem('solarScadaTheme') || 'light';
    setTheme(savedTheme);

    // Add event listeners to theme buttons
    document.querySelectorAll('.theme-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const theme = btn.getAttribute('data-theme');
            setTheme(theme);
        });
    });
}

function setTheme(theme) {
    document.body.setAttribute('data-theme', theme);
    localStorage.setItem('solarScadaTheme', theme);

    // Update active button
    document.querySelectorAll('.theme-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.getAttribute('data-theme') === theme) {
            btn.classList.add('active');
        }
    });

    // Update chart colors if exists
    if (powerChart) {
        updateChartTheme();
    }
}

function updateChartTheme() {
    const isDark = document.body.getAttribute('data-theme') === 'dark';
    const textColor = isDark ? '#eaecee' : '#2c3e50';
    const gridColor = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';

    powerChart.options.scales.x.ticks.color = textColor;
    powerChart.options.scales.y.ticks.color = textColor;
    powerChart.options.scales.x.grid.color = gridColor;
    powerChart.options.scales.y.grid.color = gridColor;
    powerChart.options.plugins.legend.labels.color = textColor;
    powerChart.update();
}

// ========================================
// Clock and Time Updates
// ========================================
function updateClock() {
    const now = new Date();
    const timeString = now.toLocaleString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });

    document.getElementById('currentTime').textContent = timeString;
    document.getElementById('lastUpdate').textContent = now.toLocaleTimeString();
}

// ========================================
// Chart Initialization
// ========================================
function initChart() {
    const ctx = document.getElementById('powerChart').getContext('2d');

    powerChart = new Chart(ctx, {
        type: 'line',
        data: chartData,
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: {
                        color: '#2c3e50',
                        font: {
                            size: 12
                        }
                    }
                },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                }
            },
            scales: {
                x: {
                    display: true,
                    title: {
                        display: true,
                        text: 'Time'
                    },
                    ticks: {
                        color: '#2c3e50'
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.1)'
                    }
                },
                y: {
                    display: true,
                    title: {
                        display: true,
                        text: 'Power (kW)'
                    },
                    ticks: {
                        color: '#2c3e50'
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.1)'
                    },
                    beginAtZero: true
                }
            },
            interaction: {
                mode: 'nearest',
                axis: 'x',
                intersect: false
            }
        }
    });

    // Initialize chart with some data
    updateChart();
}

function updateChart() {
    const now = new Date();
    const timeLabel = now.toLocaleTimeString();

    // Add new data point
    chartData.labels.push(timeLabel);
    chartData.datasets[0].data.push(systemData.totalPower);

    // Keep only last N points
    if (chartData.labels.length > CONFIG.CHART_MAX_POINTS) {
        chartData.labels.shift();
        chartData.datasets[0].data.shift();
    }

    powerChart.update('none'); // Update without animation for smoother real-time updates
}

// ========================================
// Panel Grid Generation
// ========================================
function initPanelGrid() {
    const panelGrid = document.getElementById('panelGrid');
    panelGrid.innerHTML = '';

    for (let i = 1; i <= CONFIG.TOTAL_PANELS; i++) {
        const panel = document.createElement('div');
        panel.className = 'panel-item';
        panel.setAttribute('data-panel-id', i);
        panel.title = `Panel ${i}`;
        panelGrid.appendChild(panel);
    }

    updatePanelStatus();
}

function updatePanelStatus() {
    const panels = document.querySelectorAll('.panel-item');
    let active = 0, warning = 0, offline = 0;

    panels.forEach((panel, index) => {
        // Simulate panel status (replace with actual data from backend)
        const random = Math.random();
        panel.className = 'panel-item';

        if (random < 0.85) {
            panel.classList.add('active');
            active++;
        } else if (random < 0.95) {
            panel.classList.add('warning');
            warning++;
        } else {
            panel.classList.add('offline');
            offline++;
        }
    });

    systemData.activePanels = active;
    systemData.warningPanels = warning;
    systemData.offlinePanels = offline;

    document.getElementById('totalPanels').textContent = CONFIG.TOTAL_PANELS;
    document.getElementById('activePanels').textContent = active;
    document.getElementById('warningPanels').textContent = warning;
    document.getElementById('offlinePanels').textContent = offline;
}

// ========================================
// Inverter Status
// ========================================
function initInverters() {
    const inverterGrid = document.getElementById('inverterGrid');
    inverterGrid.innerHTML = '';

    for (let i = 1; i <= CONFIG.TOTAL_INVERTERS; i++) {
        const inverter = createInverterElement(i);
        inverterGrid.appendChild(inverter);
    }

    updateInverterStatus();
}

function createInverterElement(id) {
    const div = document.createElement('div');
    div.className = 'inverter-item';
    div.setAttribute('data-inverter-id', id);
    div.innerHTML = `
        <div class="inverter-info">
            <h4>Inverter ${id}</h4>
            <p class="inverter-model">Model: SMA-50K</p>
        </div>
        <div class="inverter-status">
            <span class="status-badge">Online</span>
            <div class="inverter-power">0 kW</div>
        </div>
    `;
    return div;
}

function updateInverterStatus() {
    const inverters = document.querySelectorAll('.inverter-item');

    inverters.forEach((inverter, index) => {
        const random = Math.random();
        const badge = inverter.querySelector('.status-badge');
        const power = inverter.querySelector('.inverter-power');

        inverter.className = 'inverter-item';

        if (random < 0.9) {
            badge.textContent = 'Online';
            badge.className = 'status-badge online';
            const powerValue = (Math.random() * 50 + 30).toFixed(1);
            power.textContent = `${powerValue} kW`;
        } else if (random < 0.97) {
            badge.textContent = 'Warning';
            badge.className = 'status-badge warning';
            inverter.classList.add('warning');
            const powerValue = (Math.random() * 30 + 10).toFixed(1);
            power.textContent = `${powerValue} kW`;
        } else {
            badge.textContent = 'Offline';
            badge.className = 'status-badge offline';
            inverter.classList.add('offline');
            power.textContent = '0 kW';
        }
    });
}

// ========================================
// System Data Simulation
// ========================================
function generateSystemData() {
    // Simulate time-based solar production (peak at noon)
    const hour = new Date().getHours();
    const sunFactor = Math.max(0, Math.sin((hour - 6) / 12 * Math.PI));

    // Total Power (influenced by time of day)
    const basePower = CONFIG.MAX_POWER * sunFactor;
    systemData.totalPower = parseFloat((basePower * (0.8 + Math.random() * 0.2)).toFixed(2));

    // Efficiency (85-95%)
    systemData.efficiency = parseFloat((85 + Math.random() * 10).toFixed(1));

    // Today's Energy (cumulative)
    systemData.todayEnergy += systemData.totalPower / 12; // Approximate kWh

    // Voltage (380-420V)
    systemData.voltage = parseFloat((400 + Math.random() * 20 - 10).toFixed(1));

    // Current (calculated from power and voltage)
    systemData.current = parseFloat((systemData.totalPower * 1000 / systemData.voltage / Math.sqrt(3)).toFixed(1));

    // Frequency (49.5-50.5 Hz)
    systemData.frequency = parseFloat((50 + Math.random() * 1 - 0.5).toFixed(2));

    // Power Factor (0.92-0.98)
    systemData.powerFactor = parseFloat((0.92 + Math.random() * 0.06).toFixed(3));

    // Weather simulation
    systemData.temperature = parseFloat((20 + Math.random() * 15).toFixed(1));
    systemData.humidity = parseFloat((40 + Math.random() * 30).toFixed(0));
    systemData.windSpeed = parseFloat((Math.random() * 8).toFixed(1));
    systemData.irradiance = parseFloat((sunFactor * 1000 * (0.8 + Math.random() * 0.2)).toFixed(0));
    systemData.cloudCover = parseFloat((Math.random() * 50).toFixed(0));

    updateUI();
}

// ========================================
// Financial Calculations
// ========================================
function calculateFinancials() {
    // Today's revenue (based on today's energy)
    financialData.todayRevenue = systemData.todayEnergy * CONFIG.ENERGY_RATE;

    // Monthly revenue (simulated - replace with actual data)
    financialData.monthRevenue = financialData.todayRevenue * 30;

    // Yearly revenue (simulated - replace with actual data)
    financialData.yearRevenue = financialData.monthRevenue * 12;

    // Total revenue (simulated - replace with actual cumulative data)
    financialData.totalRevenue = financialData.yearRevenue * 2.5;

    // CO2 offset
    financialData.co2Offset = systemData.todayEnergy * CONFIG.CO2_PER_KWH;

    updateFinancialUI();
}

function updateFinancialUI() {
    document.getElementById('finTodayRevenue').textContent = `$${financialData.todayRevenue.toFixed(2)}`;
    document.getElementById('finMonthRevenue').textContent = `$${financialData.monthRevenue.toFixed(2)}`;
    document.getElementById('finYearRevenue').textContent = `$${financialData.yearRevenue.toFixed(2)}`;
    document.getElementById('finTotalRevenue').textContent = `$${financialData.totalRevenue.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
    document.getElementById('energyRate').textContent = `$${CONFIG.ENERGY_RATE.toFixed(2)}`;
    document.getElementById('co2Offset').textContent = `${financialData.co2Offset.toFixed(2)} kg`;
}

// ========================================
// UI Updates
// ========================================
function updateUI() {
    // Overview cards
    document.getElementById('totalPower').textContent = `${systemData.totalPower.toFixed(1)} kW`;
    document.getElementById('efficiency').textContent = `${systemData.efficiency.toFixed(1)}%`;
    document.getElementById('todayEnergy').textContent = `${systemData.todayEnergy.toFixed(2)} kWh`;
    document.getElementById('todayRevenue').textContent = `$${(systemData.todayEnergy * CONFIG.ENERGY_RATE).toFixed(2)}`;

    // System parameters
    document.getElementById('voltage').textContent = `${systemData.voltage.toFixed(1)} V`;
    document.getElementById('current').textContent = `${systemData.current.toFixed(1)} A`;
    document.getElementById('frequency').textContent = `${systemData.frequency.toFixed(2)} Hz`;
    document.getElementById('powerFactor').textContent = systemData.powerFactor.toFixed(3);

    // Update parameter bars
    updateParameterBar('voltage', systemData.voltage, 380, 420);
    updateParameterBar('current', systemData.current, 0, 1000);
    updateParameterBar('frequency', systemData.frequency, 49, 51);
    updateParameterBar('powerFactor', systemData.powerFactor, 0.9, 1.0);

    // Weather
    document.getElementById('temperature').textContent = systemData.temperature.toFixed(1);
    document.getElementById('humidity').textContent = `${systemData.humidity}%`;
    document.getElementById('windSpeed').textContent = `${systemData.windSpeed} m/s`;
    document.getElementById('irradiance').textContent = `${systemData.irradiance} W/m²`;
    document.getElementById('cloudCover').textContent = `${systemData.cloudCover}%`;

    // Update weather icon based on conditions
    updateWeatherIcon();
}

function updateParameterBar(paramName, value, min, max) {
    const percentage = ((value - min) / (max - min)) * 100;
    const bar = document.querySelector(`#${paramName}`).parentElement.querySelector('.param-fill');
    if (bar) {
        bar.style.width = `${Math.min(100, Math.max(0, percentage))}%`;
    }
}

function updateWeatherIcon() {
    const icon = document.getElementById('weatherIcon');
    const cloudCover = systemData.cloudCover;

    icon.className = 'fas';
    if (cloudCover < 20) {
        icon.classList.add('fa-sun');
    } else if (cloudCover < 50) {
        icon.classList.add('fa-cloud-sun');
    } else {
        icon.classList.add('fa-cloud');
    }
}

// ========================================
// Alerts System
// ========================================
function addAlert(type, title, message) {
    const container = document.getElementById('alertsContainer');
    const alert = document.createElement('div');
    alert.className = `alert-item ${type}`;

    let iconClass = 'fa-info-circle';
    if (type === 'warning') iconClass = 'fa-exclamation-triangle';
    if (type === 'error') iconClass = 'fa-times-circle';
    if (type === 'success') iconClass = 'fa-check-circle';

    alert.innerHTML = `
        <i class="fas ${iconClass}"></i>
        <div class="alert-content">
            <div class="alert-title">${title}</div>
            <div class="alert-time">${new Date().toLocaleTimeString()}</div>
        </div>
    `;

    container.insertBefore(alert, container.firstChild);

    // Keep only last 5 alerts
    while (container.children.length > 5) {
        container.removeChild(container.lastChild);
    }
}

function checkSystemAlerts() {
    // Check for various conditions and add alerts
    if (systemData.voltage < 390 || systemData.voltage > 410) {
        addAlert('warning', 'Voltage Fluctuation', 'System voltage outside normal range');
    }

    if (systemData.efficiency < 87) {
        addAlert('warning', 'Low Efficiency', 'System efficiency below optimal level');
    }

    if (systemData.offlinePanels > 5) {
        addAlert('error', 'Multiple Panel Failures', `${systemData.offlinePanels} panels offline`);
    }

    if (systemData.totalPower > CONFIG.MAX_POWER * 0.95) {
        addAlert('info', 'Peak Production', 'System approaching maximum capacity');
    }
}

// ========================================
// Data Integration Functions
// ========================================
/**
 * Function to fetch data from your backend
 * Replace the simulation with actual API calls
 */
async function fetchDataFromBackend() {
    try {
        // Example API call - replace with your actual endpoint
        /*
        const response = await fetch('/api/solar-data');
        const data = await response.json();

        systemData.totalPower = data.totalPower;
        systemData.efficiency = data.efficiency;
        systemData.todayEnergy = data.todayEnergy;
        systemData.voltage = data.voltage;
        systemData.current = data.current;
        // ... update other fields

        updateUI();
        calculateFinancials();
        */

        // For now, use simulation
        generateSystemData();
        calculateFinancials();

    } catch (error) {
        console.error('Error fetching data:', error);
        addAlert('error', 'Data Fetch Error', 'Unable to retrieve data from backend');
    }
}

/**
 * Function to send commands to backend
 * Use this to control the solar farm
 */
async function sendCommandToBackend(command, parameters) {
    try {
        /*
        const response = await fetch('/api/solar-control', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ command, parameters })
        });

        const result = await response.json();
        return result;
        */

        console.log('Command sent:', command, parameters);
        addAlert('success', 'Command Sent', `${command} executed successfully`);

    } catch (error) {
        console.error('Error sending command:', error);
        addAlert('error', 'Command Failed', 'Unable to send command to system');
    }
}

// ========================================
// Initialization
// ========================================
function init() {
    console.log('Solar Farm SCADA Dashboard initialized');
    console.log('Developer: Bahman Farsadinezhad');

    // Initialize theme
    initTheme();

    // Initialize clock
    updateClock();
    setInterval(updateClock, 1000);

    // Initialize chart
    initChart();

    // Initialize panel grid
    initPanelGrid();

    // Initialize inverters
    initInverters();

    // Initial data load
    fetchDataFromBackend();
    calculateFinancials();

    // Set up periodic updates
    setInterval(() => {
        fetchDataFromBackend();
        updatePanelStatus();
        updateInverterStatus();
        checkSystemAlerts();
    }, CONFIG.UPDATE_INTERVAL);

    // Update chart periodically
    setInterval(() => {
        updateChart();
    }, CONFIG.CHART_UPDATE_INTERVAL);

    // Add initial success alert
    addAlert('success', 'System Online', 'SCADA monitoring system initialized successfully');
}

// Start the application when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// ========================================
// Export functions for external use
// ========================================
window.SolarSCADA = {
    fetchData: fetchDataFromBackend,
    sendCommand: sendCommandToBackend,
    addAlert: addAlert,
    updateTheme: setTheme,
    systemData: systemData,
    financialData: financialData
};
