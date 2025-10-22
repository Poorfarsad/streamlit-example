# Solar Farm SCADA Monitoring Dashboard

**Developer:** Bahman Farsadinezhad

A comprehensive, full-featured SCADA (Supervisory Control and Data Acquisition) monitoring dashboard for solar farm management with real-time data visualization, financial calculations, and responsive design.

## Features

### Core Functionality
- ✅ **Real-time Power Monitoring** - Live power generation tracking with interactive charts
- ✅ **Financial Dashboard** - Revenue calculations and ROI tracking
- ✅ **Panel Status Monitoring** - Visual grid showing status of 120+ solar panels
- ✅ **Weather Integration** - Real-time weather conditions affecting solar production
- ✅ **Inverter Management** - Monitor multiple inverter units
- ✅ **System Alerts** - Intelligent alert system for anomalies
- ✅ **3 Theme Support** - Light, Dark, and Blue themes with instant switching
- ✅ **Fully Responsive** - Optimized for desktop, tablet, and mobile devices
- ✅ **Backend Ready** - Easy integration with any backend database

### Dashboard Components

1. **Overview Cards**
   - Total Power Generation
   - System Efficiency
   - Today's Energy Production
   - Today's Revenue

2. **Real-time Charts**
   - Power generation over time
   - Customizable time ranges (24h, 7d, 30d)

3. **System Parameters**
   - Voltage monitoring
   - Current measurement
   - Frequency tracking
   - Power factor display

4. **Financial Overview**
   - Daily, monthly, and yearly revenue
   - Total cumulative revenue
   - Energy rate configuration
   - CO₂ offset calculation

5. **Panel Monitoring**
   - 120 panel grid visualization
   - Status indicators (Active, Warning, Offline)
   - Quick status summary

6. **Weather Conditions**
   - Temperature
   - Humidity
   - Wind speed
   - Solar irradiance
   - Cloud cover

7. **System Alerts**
   - Real-time notifications
   - Color-coded severity levels
   - Timestamp tracking

8. **Inverter Status**
   - 6 inverter units
   - Power output per unit
   - Status monitoring

## Files Structure

```
solar-scada-dashboard/
├── solar_scada_dashboard.html    # Main HTML structure
├── solar_scada_styles.css        # Styling with 3 themes
├── solar_scada_script.js         # JavaScript functionality
└── SOLAR_SCADA_README.md         # This file
```

## Installation

### Basic Setup (Static)

1. Download all three files to your web server directory
2. Ensure all files are in the same directory
3. Open `solar_scada_dashboard.html` in a web browser

### CDN Dependencies

The dashboard uses the following CDN libraries (already included):
- **Chart.js** - For data visualization
- **Font Awesome 6.0** - For icons

## Backend Integration

### Configuration

Edit the `CONFIG` object in `solar_scada_script.js`:

```javascript
const CONFIG = {
    UPDATE_INTERVAL: 5000,        // Update frequency (ms)
    CHART_UPDATE_INTERVAL: 10000, // Chart update frequency (ms)
    TOTAL_PANELS: 120,            // Number of solar panels
    TOTAL_INVERTERS: 6,           // Number of inverters
    ENERGY_RATE: 0.12,            // Price per kWh ($)
    CO2_PER_KWH: 0.92,            // CO2 offset per kWh (kg)
    MAX_POWER: 500,               // Maximum power capacity (kW)
    CHART_MAX_POINTS: 20          // Chart data points to display
};
```

### Connecting to Your Backend

#### Method 1: REST API Integration

Replace the `fetchDataFromBackend()` function in `solar_scada_script.js`:

```javascript
async function fetchDataFromBackend() {
    try {
        const response = await fetch('YOUR_API_ENDPOINT/solar-data');
        const data = await response.json();

        // Update system data with your backend response
        systemData.totalPower = data.totalPower;
        systemData.efficiency = data.efficiency;
        systemData.todayEnergy = data.todayEnergy;
        systemData.voltage = data.voltage;
        systemData.current = data.current;
        systemData.frequency = data.frequency;
        systemData.powerFactor = data.powerFactor;

        // Weather data
        systemData.temperature = data.weather.temperature;
        systemData.humidity = data.weather.humidity;
        systemData.windSpeed = data.weather.windSpeed;
        systemData.irradiance = data.weather.irradiance;
        systemData.cloudCover = data.weather.cloudCover;

        updateUI();
        calculateFinancials();

    } catch (error) {
        console.error('Error fetching data:', error);
        addAlert('error', 'Data Fetch Error', 'Unable to retrieve data from backend');
    }
}
```

#### Expected API Response Format

```json
{
    "totalPower": 450.5,
    "efficiency": 92.3,
    "todayEnergy": 1250.75,
    "voltage": 405.2,
    "current": 650.3,
    "frequency": 50.02,
    "powerFactor": 0.95,
    "weather": {
        "temperature": 28.5,
        "humidity": 55,
        "windSpeed": 3.2,
        "irradiance": 850,
        "cloudCover": 20
    },
    "panels": [
        {"id": 1, "status": "active", "power": 3.5},
        {"id": 2, "status": "warning", "power": 2.1}
        // ... more panels
    ],
    "inverters": [
        {"id": 1, "status": "online", "power": 45.2},
        {"id": 2, "status": "online", "power": 48.7}
        // ... more inverters
    ]
}
```

#### Method 2: WebSocket Integration

For real-time updates, you can use WebSocket:

```javascript
const socket = new WebSocket('ws://YOUR_SERVER/solar-data');

socket.onmessage = function(event) {
    const data = JSON.parse(event.data);

    systemData.totalPower = data.totalPower;
    systemData.efficiency = data.efficiency;
    // ... update other fields

    updateUI();
    calculateFinancials();
};

socket.onerror = function(error) {
    console.error('WebSocket Error:', error);
    addAlert('error', 'Connection Error', 'Lost connection to server');
};
```

#### Method 3: Database Integration (Backend Examples)

**Python/Flask Example:**

```python
from flask import Flask, jsonify
from flask_cors import CORS
import psycopg2

app = Flask(__name__)
CORS(app)

@app.route('/api/solar-data')
def get_solar_data():
    conn = psycopg2.connect("your_database_connection_string")
    cur = conn.cursor()

    # Query your database
    cur.execute("SELECT * FROM solar_data ORDER BY timestamp DESC LIMIT 1")
    data = cur.fetchone()

    return jsonify({
        'totalPower': data[1],
        'efficiency': data[2],
        'todayEnergy': data[3],
        # ... more fields
    })
```

**Node.js/Express Example:**

```javascript
const express = require('express');
const mysql = require('mysql2');
const app = express();

const db = mysql.createConnection({
    host: 'localhost',
    user: 'your_user',
    password: 'your_password',
    database: 'solar_farm'
});

app.get('/api/solar-data', (req, res) => {
    db.query('SELECT * FROM solar_data ORDER BY timestamp DESC LIMIT 1',
        (err, results) => {
            if (err) throw err;
            res.json({
                totalPower: results[0].total_power,
                efficiency: results[0].efficiency,
                // ... more fields
            });
        }
    );
});

app.listen(3000);
```

### Sending Commands to Backend

Use the `sendCommandToBackend()` function:

```javascript
// Example: Turn on/off specific panel
window.SolarSCADA.sendCommand('setPanelStatus', {
    panelId: 42,
    status: 'active'
});

// Example: Adjust inverter settings
window.SolarSCADA.sendCommand('setInverterMode', {
    inverterId: 3,
    mode: 'maximum_power_point'
});
```

## Theme Customization

The dashboard includes 3 pre-built themes that can be switched instantly:

### 1. Light Theme (Default)
- Clean, bright interface
- Best for well-lit environments
- Professional appearance

### 2. Dark Theme
- Reduces eye strain
- Ideal for 24/7 monitoring
- Modern aesthetic

### 3. Blue Theme
- Balanced color scheme
- Ocean-inspired design
- Enhanced contrast

### Adding Custom Themes

Add new theme in `solar_scada_styles.css`:

```css
body[data-theme="custom"] {
    --primary-color: #your-color;
    --secondary-color: #your-color;
    --accent-color: #your-color;
    --background-color: #your-color;
    --surface-color: #your-color;
    --text-primary: #your-color;
    --text-secondary: #your-color;
    --border-color: #your-color;
}
```

Add button in HTML:

```html
<button class="theme-btn" data-theme="custom" title="Custom Theme">
    <i class="fas fa-palette"></i>
</button>
```

## Financial Calculations

The dashboard automatically calculates:

1. **Daily Revenue** = Today's Energy (kWh) × Energy Rate ($/kWh)
2. **Monthly Revenue** = Daily Average × 30
3. **Yearly Revenue** = Monthly Average × 12
4. **CO₂ Offset** = Total Energy × CO₂ per kWh

### Customizing Calculations

Edit in `solar_scada_script.js`:

```javascript
function calculateFinancials() {
    // Add your custom calculations
    financialData.todayRevenue = systemData.todayEnergy * CONFIG.ENERGY_RATE;

    // Add incentives, tax credits, etc.
    const governmentIncentive = financialData.todayRevenue * 0.1;
    financialData.todayRevenue += governmentIncentive;

    // Update UI
    updateFinancialUI();
}
```

## Responsive Design

The dashboard is fully responsive and optimized for:

- **Desktop** (1920px and above) - Full dashboard view
- **Laptop** (1400px - 1920px) - Optimized grid layout
- **Tablet** (768px - 1400px) - Stacked columns
- **Mobile** (below 768px) - Single column, touch-optimized

## Browser Compatibility

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+
- ✅ Opera 76+

## Performance Optimization

### Recommended Settings

```javascript
const CONFIG = {
    UPDATE_INTERVAL: 5000,        // 5 seconds (adjust based on needs)
    CHART_UPDATE_INTERVAL: 10000, // 10 seconds
    CHART_MAX_POINTS: 20          // Limit chart data points
};
```

### For High-Frequency Updates

If you need faster updates:

```javascript
const CONFIG = {
    UPDATE_INTERVAL: 1000,        // 1 second
    CHART_UPDATE_INTERVAL: 2000,  // 2 seconds
};
```

## Security Considerations

1. **API Authentication**
   - Implement token-based authentication
   - Use HTTPS for all API calls
   - Validate and sanitize all backend data

2. **CORS Configuration**
   - Configure proper CORS headers on your backend
   - Whitelist allowed origins

3. **Data Validation**
   - Validate all data from backend before display
   - Implement error boundaries

Example with authentication:

```javascript
async function fetchDataFromBackend() {
    const token = localStorage.getItem('authToken');

    const response = await fetch('/api/solar-data', {
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    });

    // ... rest of code
}
```

## Troubleshooting

### Charts Not Displaying
- Ensure Chart.js CDN is loaded
- Check browser console for errors
- Verify canvas element exists

### Data Not Updating
- Check API endpoint URL
- Verify CORS settings
- Inspect network tab for failed requests
- Check UPDATE_INTERVAL value

### Theme Not Switching
- Clear browser cache
- Check localStorage permissions
- Verify theme CSS variables are defined

## API Documentation

### Available Global Functions

```javascript
// Fetch latest data
window.SolarSCADA.fetchData();

// Send command to backend
window.SolarSCADA.sendCommand(command, parameters);

// Add custom alert
window.SolarSCADA.addAlert(type, title, message);
// Types: 'info', 'success', 'warning', 'error'

// Change theme programmatically
window.SolarSCADA.updateTheme('dark');

// Access current system data
console.log(window.SolarSCADA.systemData);

// Access financial data
console.log(window.SolarSCADA.financialData);
```

## Customization Examples

### Adding Custom Widgets

```javascript
// Add new data card
function addCustomCard() {
    const container = document.querySelector('.overview-section');
    const newCard = document.createElement('div');
    newCard.className = 'stat-card';
    newCard.innerHTML = `
        <div class="stat-icon" style="background: linear-gradient(135deg, #FA8BFF 0%, #2BD2FF 100%);">
            <i class="fas fa-bolt"></i>
        </div>
        <div class="stat-info">
            <h3>Custom Metric</h3>
            <p class="stat-value" id="customMetric">0</p>
        </div>
    `;
    container.appendChild(newCard);
}
```

### Modifying Alert Behavior

```javascript
function checkSystemAlerts() {
    // Add custom alert conditions
    if (systemData.totalPower > 450) {
        addAlert('warning', 'High Load', 'System approaching maximum capacity');
        // Send notification
        sendNotification('High Load Warning');
    }
}
```

## Support and Contact

**Developer:** Bahman Farsadinezhad

For questions, customizations, or support, please contact the developer.

## License

This dashboard is developed by Bahman Farsadinezhad. All rights reserved.

## Version History

- **v1.0.0** (2024) - Initial release
  - Full SCADA monitoring dashboard
  - 3 theme support
  - Financial calculations
  - Responsive design
  - Backend integration ready

---

**Developed with ❤️ by Bahman Farsadinezhad**
