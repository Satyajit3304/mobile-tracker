class MobileTracker {
    constructor() {
        this.numbers = JSON.parse(localStorage.getItem('trackedNumbers')) || {};
        this.activity = JSON.parse(localStorage.getItem('trackerActivity')) || [];
        this.init();
    }

    init() {
        this.updateDashboard();
        this.bindEvents();
    }

    formatPhone(phone) {
        // Clean and format phone number
        return phone.replace(/[^\d+]/g, '').slice(-15);
    }

    trackNumber() {
        const phoneInput = document.getElementById('phoneNumber');
        const phone = this.formatPhone(phoneInput.value);

        if (!phone || phone.length < 10) {
            alert('Please enter a valid phone number');
            return;
        }

        if (!this.numbers[phone]) {
            this.numbers[phone] = {
                calls: 0,
                sms: 0,
                firstTracked: new Date().toISOString(),
                lastActivity: new Date().toISOString(),
                carrier: this.getCarrier(phone),
                location: this.getLocation(phone)
            };
        }

        // Simulate activity
        this.addActivity(phone, 'number_tracked');
        this.numbers[phone].lastActivity = new Date().toISOString();

        phoneInput.value = '';
        this.saveData();
        this.updateDashboard();
    }

    getCarrier(phone) {
        // Demo carriers - replace with real API
        const carriers = ['Verizon', 'AT&T', 'T-Mobile', 'Sprint'];
        return carriers[Math.floor(Math.random() * carriers.length)];
    }

    getLocation(phone) {
        // Demo locations - replace with real geolocation API
        const cities = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Miami'];
        return cities[Math.floor(Math.random() * cities.length)];
    }

    addActivity(phone, type, details = {}) {
        this.activity.unshift({
            phone,
            type,
            timestamp: new Date().toISOString(),
            details
        });

        // Keep last 50 activities
        if (this.activity.length > 50) {
            this.activity = this.activity.slice(0, 50);
        }
    }

    deleteNumber(phone) {
        delete this.numbers[phone];
        this.saveData();
        this.updateDashboard();
    }

    updateDashboard() {
        // Update stats
        document.getElementById('totalNumbers').textContent = Object.keys(this.numbers).length;
        document.getElementById('activeTracking').textContent = Object.values(this.numbers).filter(n => n.calls + n.sms > 0).length;
        document.getElementById('totalCalls').textContent = Object.values(this.numbers).reduce((sum, n) => sum + n.calls, 0);
        document.getElementById('totalSMS').textContent = Object.values(this.numbers).reduce((sum, n) => sum + n.sms, 0);

        // Update numbers list
        this.renderNumbers();
        this.renderActivity();
    }

    renderNumbers() {
        const container = document.getElementById('numbersContainer');
        container.innerHTML = Object.entries(this.numbers).map(([phone, data]) => `
            <div class="number-card">
                <div class="number-info">
                    <h4>${phone}</h4>
                    <div class="number-stats">
                        📍 ${data.location} • 📶 ${data.carrier}<br>
                        📞 ${data.calls} calls • 💬 ${data.sms} SMS
                    </div>
                </div>
                <button class="delete-btn" onclick="tracker.deleteNumber('${phone}')">Delete</button>
            </div>
        `).join('');
    }

    renderActivity() {
        const list = document.getElementById('activityList');
        list.innerHTML = this.activity.slice(0, 10).map(activity => {
            const time = new Date(activity.timestamp).toLocaleString();
            const icon = activity.type === 'call' ? '📞' : activity.type === 'sms' ? '💬' : '👤';
            return `
                <li class="activity-item">
                    ${icon} <strong>${activity.phone.slice(-10)}</strong><br>
                    <small>${activity.type.replace('_', ' ').toUpperCase()} • ${time}</small>
                </li>
            `;
        }).join('');
    }

    saveData() {
        localStorage.setItem('trackedNumbers', JSON.stringify(this.numbers));
        localStorage.setItem('trackerActivity', JSON.stringify(this.activity));
    }

    bindEvents() {
        // Enter key to track
        document.getElementById('phoneNumber').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.trackNumber();
        });

        // Simulate random activity every 30s
        setInterval(() => {
            const phones = Object.keys(this.numbers);
            if (phones.length > 0) {
                const randomPhone = phones[Math.floor(Math.random() * phones.length)];
                const isCall = Math.random() > 0.5;
                this.numbers[randomPhone][isCall ? 'calls' : 'sms']++;
                this.addActivity(randomPhone, isCall ? 'call' : 'sms');
                this.saveData();
                this.updateDashboard();
            }
        }, 30000);
    }
}

// Initialize
const tracker = new MobileTracker();

// Global function for HTML onclick
function trackNumber() { tracker.trackNumber(); }