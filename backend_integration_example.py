"""
Solar Farm SCADA - Backend Integration Example
Developer: Bahman Farsadinezhad

This file provides example implementations for connecting
the SCADA dashboard to various backend databases and frameworks.
"""

# ========================================
# Example 1: Flask + PostgreSQL
# ========================================

from flask import Flask, jsonify, request
from flask_cors import CORS
import psycopg2
from datetime import datetime
import json

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend access

# Database configuration
DB_CONFIG = {
    'host': 'localhost',
    'database': 'solar_farm_db',
    'user': 'your_username',
    'password': 'your_password'
}

def get_db_connection():
    """Create database connection"""
    conn = psycopg2.connect(**DB_CONFIG)
    return conn

@app.route('/api/solar-data', methods=['GET'])
def get_solar_data():
    """
    Get current solar farm data
    Returns real-time metrics from database
    """
    try:
        conn = get_db_connection()
        cur = conn.cursor()

        # Get latest system data
        cur.execute("""
            SELECT
                total_power,
                efficiency,
                today_energy,
                voltage,
                current,
                frequency,
                power_factor,
                temperature,
                humidity,
                wind_speed,
                irradiance,
                cloud_cover,
                timestamp
            FROM solar_system_data
            ORDER BY timestamp DESC
            LIMIT 1
        """)

        row = cur.fetchone()

        if row:
            data = {
                'totalPower': float(row[0]),
                'efficiency': float(row[1]),
                'todayEnergy': float(row[2]),
                'voltage': float(row[3]),
                'current': float(row[4]),
                'frequency': float(row[5]),
                'powerFactor': float(row[6]),
                'weather': {
                    'temperature': float(row[7]),
                    'humidity': int(row[8]),
                    'windSpeed': float(row[9]),
                    'irradiance': int(row[10]),
                    'cloudCover': int(row[11])
                },
                'timestamp': row[12].isoformat()
            }

            cur.close()
            conn.close()

            return jsonify(data), 200
        else:
            return jsonify({'error': 'No data available'}), 404

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/panel-status', methods=['GET'])
def get_panel_status():
    """Get status of all solar panels"""
    try:
        conn = get_db_connection()
        cur = conn.cursor()

        cur.execute("""
            SELECT
                panel_id,
                status,
                power_output,
                last_update
            FROM solar_panels
            ORDER BY panel_id
        """)

        panels = []
        for row in cur.fetchall():
            panels.append({
                'id': row[0],
                'status': row[1],
                'power': float(row[2]),
                'lastUpdate': row[3].isoformat()
            })

        cur.close()
        conn.close()

        return jsonify(panels), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/inverter-status', methods=['GET'])
def get_inverter_status():
    """Get status of all inverters"""
    try:
        conn = get_db_connection()
        cur = conn.cursor()

        cur.execute("""
            SELECT
                inverter_id,
                status,
                power_output,
                model,
                last_update
            FROM inverters
            ORDER BY inverter_id
        """)

        inverters = []
        for row in cur.fetchall():
            inverters.append({
                'id': row[0],
                'status': row[1],
                'power': float(row[2]),
                'model': row[3],
                'lastUpdate': row[4].isoformat()
            })

        cur.close()
        conn.close()

        return jsonify(inverters), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/financial-data', methods=['GET'])
def get_financial_data():
    """Get financial metrics"""
    try:
        conn = get_db_connection()
        cur = conn.cursor()

        # Get today's revenue
        cur.execute("""
            SELECT SUM(energy_produced * energy_rate)
            FROM energy_production
            WHERE DATE(timestamp) = CURRENT_DATE
        """)
        today_revenue = cur.fetchone()[0] or 0

        # Get monthly revenue
        cur.execute("""
            SELECT SUM(energy_produced * energy_rate)
            FROM energy_production
            WHERE DATE_TRUNC('month', timestamp) = DATE_TRUNC('month', CURRENT_DATE)
        """)
        month_revenue = cur.fetchone()[0] or 0

        # Get yearly revenue
        cur.execute("""
            SELECT SUM(energy_produced * energy_rate)
            FROM energy_production
            WHERE DATE_TRUNC('year', timestamp) = DATE_TRUNC('year', CURRENT_DATE)
        """)
        year_revenue = cur.fetchone()[0] or 0

        # Get total revenue
        cur.execute("""
            SELECT SUM(energy_produced * energy_rate)
            FROM energy_production
        """)
        total_revenue = cur.fetchone()[0] or 0

        cur.close()
        conn.close()

        return jsonify({
            'todayRevenue': float(today_revenue),
            'monthRevenue': float(month_revenue),
            'yearRevenue': float(year_revenue),
            'totalRevenue': float(total_revenue)
        }), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/historical-data', methods=['GET'])
def get_historical_data():
    """Get historical power generation data for charts"""
    try:
        # Get time range from query params
        hours = request.args.get('hours', 24, type=int)

        conn = get_db_connection()
        cur = conn.cursor()

        cur.execute("""
            SELECT
                timestamp,
                total_power
            FROM solar_system_data
            WHERE timestamp >= NOW() - INTERVAL '%s hours'
            ORDER BY timestamp ASC
        """, (hours,))

        data_points = []
        for row in cur.fetchall():
            data_points.append({
                'timestamp': row[0].isoformat(),
                'power': float(row[1])
            })

        cur.close()
        conn.close()

        return jsonify(data_points), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/alerts', methods=['GET'])
def get_alerts():
    """Get system alerts"""
    try:
        conn = get_db_connection()
        cur = conn.cursor()

        cur.execute("""
            SELECT
                alert_type,
                title,
                message,
                timestamp
            FROM system_alerts
            WHERE timestamp >= NOW() - INTERVAL '24 hours'
            ORDER BY timestamp DESC
            LIMIT 10
        """)

        alerts = []
        for row in cur.fetchall():
            alerts.append({
                'type': row[0],
                'title': row[1],
                'message': row[2],
                'timestamp': row[3].isoformat()
            })

        cur.close()
        conn.close()

        return jsonify(alerts), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/control', methods=['POST'])
def send_control_command():
    """
    Send control command to solar farm system
    Expected JSON: { "command": "...", "parameters": {...} }
    """
    try:
        data = request.get_json()
        command = data.get('command')
        parameters = data.get('parameters', {})

        # Log the command
        conn = get_db_connection()
        cur = conn.cursor()

        cur.execute("""
            INSERT INTO command_log (command, parameters, timestamp)
            VALUES (%s, %s, NOW())
        """, (command, json.dumps(parameters)))

        conn.commit()
        cur.close()
        conn.close()

        # Here you would implement actual control logic
        # For example: send command to PLC, SCADA system, etc.

        return jsonify({
            'status': 'success',
            'command': command,
            'message': 'Command executed successfully'
        }), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)


# ========================================
# Example 2: FastAPI + MySQL
# ========================================

"""
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import mysql.connector
from datetime import datetime
from typing import List, Dict

app = FastAPI(title="Solar Farm SCADA API")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MySQL configuration
MYSQL_CONFIG = {
    'host': 'localhost',
    'user': 'your_username',
    'password': 'your_password',
    'database': 'solar_farm_db'
}

def get_mysql_connection():
    return mysql.connector.connect(**MYSQL_CONFIG)


@app.get("/api/solar-data")
async def get_solar_data():
    try:
        conn = get_mysql_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute('''
            SELECT * FROM solar_system_data
            ORDER BY timestamp DESC LIMIT 1
        ''')

        result = cursor.fetchone()
        cursor.close()
        conn.close()

        if result:
            return result
        else:
            raise HTTPException(status_code=404, detail="No data available")

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
"""


# ========================================
# Example 3: Database Schema (PostgreSQL)
# ========================================

"""
-- Solar System Data Table
CREATE TABLE solar_system_data (
    id SERIAL PRIMARY KEY,
    total_power DECIMAL(10, 2),
    efficiency DECIMAL(5, 2),
    today_energy DECIMAL(10, 2),
    voltage DECIMAL(8, 2),
    current DECIMAL(8, 2),
    frequency DECIMAL(5, 2),
    power_factor DECIMAL(4, 3),
    temperature DECIMAL(5, 2),
    humidity INTEGER,
    wind_speed DECIMAL(5, 2),
    irradiance INTEGER,
    cloud_cover INTEGER,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Solar Panels Table
CREATE TABLE solar_panels (
    panel_id INTEGER PRIMARY KEY,
    status VARCHAR(20),
    power_output DECIMAL(8, 2),
    location VARCHAR(100),
    last_update TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Inverters Table
CREATE TABLE inverters (
    inverter_id INTEGER PRIMARY KEY,
    status VARCHAR(20),
    power_output DECIMAL(10, 2),
    model VARCHAR(50),
    last_update TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Energy Production Table
CREATE TABLE energy_production (
    id SERIAL PRIMARY KEY,
    energy_produced DECIMAL(10, 2),
    energy_rate DECIMAL(6, 4),
    revenue DECIMAL(10, 2),
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- System Alerts Table
CREATE TABLE system_alerts (
    id SERIAL PRIMARY KEY,
    alert_type VARCHAR(20),
    title VARCHAR(100),
    message TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Command Log Table
CREATE TABLE command_log (
    id SERIAL PRIMARY KEY,
    command VARCHAR(100),
    parameters JSONB,
    executed_by VARCHAR(100),
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX idx_system_data_timestamp ON solar_system_data(timestamp DESC);
CREATE INDEX idx_energy_production_timestamp ON energy_production(timestamp DESC);
CREATE INDEX idx_alerts_timestamp ON system_alerts(timestamp DESC);
"""


# ========================================
# Example 4: WebSocket Implementation
# ========================================

"""
from flask import Flask
from flask_socketio import SocketIO, emit
import threading
import time

app = Flask(__name__)
socketio = SocketIO(app, cors_allowed_origins="*")

def background_data_update():
    '''Send real-time updates to connected clients'''
    while True:
        # Fetch latest data from database
        data = fetch_latest_solar_data()

        # Emit to all connected clients
        socketio.emit('solar_update', data)

        # Wait 5 seconds
        time.sleep(5)

@socketio.on('connect')
def handle_connect():
    print('Client connected')
    # Send initial data
    emit('solar_update', fetch_latest_solar_data())

@socketio.on('disconnect')
def handle_disconnect():
    print('Client disconnected')

if __name__ == '__main__':
    # Start background thread
    thread = threading.Thread(target=background_data_update)
    thread.daemon = True
    thread.start()

    socketio.run(app, debug=True, port=5000)
"""

# ========================================
# Example 5: Sample Data Generator
# ========================================

def generate_sample_data():
    """
    Generate sample data for testing
    Useful for development and demonstration
    """
    import random
    from datetime import datetime, timedelta

    # Generate 24 hours of sample data
    conn = get_db_connection()
    cur = conn.cursor()

    start_time = datetime.now() - timedelta(hours=24)

    for i in range(288):  # Every 5 minutes for 24 hours
        timestamp = start_time + timedelta(minutes=i*5)
        hour = timestamp.hour

        # Simulate solar production based on time of day
        if 6 <= hour <= 18:
            sun_factor = abs(((hour - 12) / 6) - 1)
        else:
            sun_factor = 0

        total_power = 500 * sun_factor * (0.8 + random.random() * 0.2)
        efficiency = 85 + random.random() * 10
        today_energy = total_power * (i + 1) / 12
        voltage = 400 + random.random() * 20 - 10
        current = total_power * 1000 / voltage / 1.732
        frequency = 50 + random.random() - 0.5
        power_factor = 0.92 + random.random() * 0.06

        temperature = 25 + random.random() * 10
        humidity = 40 + random.random() * 30
        wind_speed = random.random() * 8
        irradiance = 1000 * sun_factor * (0.8 + random.random() * 0.2)
        cloud_cover = random.random() * 50

        cur.execute("""
            INSERT INTO solar_system_data (
                total_power, efficiency, today_energy, voltage, current,
                frequency, power_factor, temperature, humidity, wind_speed,
                irradiance, cloud_cover, timestamp
            ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        """, (total_power, efficiency, today_energy, voltage, current,
              frequency, power_factor, temperature, humidity, wind_speed,
              irradiance, cloud_cover, timestamp))

    conn.commit()
    cur.close()
    conn.close()

    print(f"Generated 288 sample data points")


# ========================================
# Developer: Bahman Farsadinezhad
# ========================================
