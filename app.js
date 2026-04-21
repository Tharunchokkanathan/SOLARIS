document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initLandingPage();
    initCharts();
    initParallax();
    initHeroButtons();
    initDevices();
});

window.solarisState = {
    lat: null,
    lon: null,
    city: 'Unknown',
    solarData: Array(24).fill(0),
    currentRadiation: 0,
    peakHour: 12,
    gridAvoided: 86,
    usageBase: 4.2
};

// ── Historical Solar Database (Extracted from Screenshots) ───────────────────
const SOLAR_DATABASE = {
    "2026-04-21": { energy: 18.4, peak: 4.0, hours: 6.2, irradiance: 4.8, temp: 31, eff: 16.5, weather: "Cloudy", code: 3 },
    "2026-04-20": { energy: 21.2, peak: 4.6, hours: 7.8, irradiance: 6.0, temp: 30, eff: 19.4, weather: "Sunny", code: 1 },
    "2026-04-19": { energy: 21.6, peak: 5.0, hours: 7.3, irradiance: 6.0, temp: 30, eff: 19.0, weather: "Sunny", code: 1 },
    "2026-04-18": { energy: 18.5, peak: 3.8, hours: 5.8, irradiance: 5.4, temp: 30, eff: 17.9, weather: "Cloudy", code: 3 },
    "2026-04-17": { energy: 21.8, peak: 4.8, hours: 7.6, irradiance: 6.5, temp: 33, eff: 17.5, weather: "Sunny", code: 1 },
    "2026-04-16": { energy: 22.0, peak: 4.6, hours: 7.6, irradiance: 6.0, temp: 31, eff: 19.1, weather: "Sunny", code: 1 },
    "2026-04-15": { energy: 20.8, peak: 4.5, hours: 7.2, irradiance: 6.4, temp: 29, eff: 18.6, weather: "Sunny", code: 1 },
    "2026-04-14": { energy: 17.3, peak: 3.9, hours: 5.6, irradiance: 4.7, temp: 30, eff: 16.1, weather: "Cloudy", code: 3 },
    "2026-04-13": { energy: 21.8, peak: 5.0, hours: 7.8, irradiance: 6.1, temp: 31, eff: 17.5, weather: "Sunny", code: 1 },
    "2026-04-12": { energy: 22.0, peak: 4.6, hours: 8.0, irradiance: 6.0, temp: 28, eff: 16.5, weather: "Sunny", code: 1 },
    "2026-04-11": { energy: 9.3, peak: 3.1, hours: 3.1, irradiance: 2.4, temp: 34, eff: 18.8, weather: "Rainy", code: 61 },
    "2026-04-10": { energy: 21.4, peak: 4.5, hours: 7.2, irradiance: 6.0, temp: 29, eff: 18.1, weather: "Sunny", code: 1 },
    "2026-04-09": { energy: 11.8, peak: 3.1, hours: 4.3, irradiance: 2.2, temp: 30, eff: 19.4, weather: "Rainy", code: 61 },
    "2026-04-08": { energy: 16.4, peak: 4.1, hours: 5.6, irradiance: 5.3, temp: 31, eff: 17.5, weather: "Cloudy", code: 3 },
    "2026-04-07": { energy: 20.7, peak: 4.9, hours: 7.4, irradiance: 5.8, temp: 34, eff: 18.6, weather: "Sunny", code: 1 },
    "2026-04-06": { energy: 20.4, peak: 4.8, hours: 7.3, irradiance: 6.0, temp: 30, eff: 18.8, weather: "Sunny", code: 1 },
    "2026-04-05": { energy: 21.2, peak: 4.8, hours: 7.6, irradiance: 6.3, temp: 32, eff: 16.1, weather: "Sunny", code: 1 },
    "2026-04-04": { energy: 22.3, peak: 4.9, hours: 8.0, irradiance: 6.2, temp: 28, eff: 17.4, weather: "Sunny", code: 1 },
    "2026-04-03": { energy: 22.0, peak: 4.8, hours: 7.7, irradiance: 6.3, temp: 27, eff: 17.9, weather: "Sunny", code: 1 },
    "2026-04-02": { energy: 21.1, peak: 4.9, hours: 7.9, irradiance: 6.0, temp: 31, eff: 16.9, weather: "Sunny", code: 1 },
    "2026-04-01": { energy: 21.4, peak: 4.9, hours: 7.3, irradiance: 6.1, temp: 32, eff: 16.4, weather: "Sunny", code: 1 }
};

let tickersInterval = null;

// ── Navigation with smooth page transitions ──────────────────────────────────
function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-links li');
    const sections = document.querySelectorAll('.view-section');

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            const targetId = link.getAttribute('data-target');
            const currentActive = document.querySelector('.view-section.active');
            const next = document.getElementById(targetId);
            if (!next || next === currentActive) return;

            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            if (currentActive) {
                currentActive.classList.add('section-exit');
                setTimeout(() => {
                    currentActive.classList.remove('active', 'section-exit');
                    currentActive.style.display = 'none';
                    next.style.display = 'block';
                    next.classList.add('active', 'section-enter');
                    setTimeout(() => next.classList.remove('section-enter'), 450);
                }, 250);
            } else {
                next.style.display = 'block';
                next.classList.add('active', 'section-enter');
                setTimeout(() => next.classList.remove('section-enter'), 450);
            }
        });
    });
}

// ── Landing Page ─────────────────────────────────────────────────────────────
function initLandingPage() {
    const launchBtn = document.getElementById('launchDashboardBtn');
    if (!launchBtn) { initLocationModal(); return; }

    launchBtn.addEventListener('click', () => {
        // Animate button briefly then show modal
        launchBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Loading...';
        launchBtn.style.pointerEvents = 'none';
        setTimeout(() => {
            launchBtn.innerHTML = '<span>Launch Dashboard</span><i class="fa-solid fa-arrow-down"></i>';
            launchBtn.style.pointerEvents = 'all';
            initLocationModal();
        }, 400);
    });
}

// ── Location & Data Fetching ──────────────────────────────────────────────────
function initLocationModal() {
    const modal = document.getElementById('locationModal');
    const cityInput = document.getElementById('cityInput');
    const cityBtn = document.getElementById('citySubmitBtn');
    const geoBtn = document.getElementById('geoBtn');
    const errorEl = document.getElementById('locationError');

    if (!modal) return;

    // Show modal
    modal.classList.add('active');

    const showError = (msg) => {
        errorEl.textContent = msg;
        errorEl.style.display = 'block';
    };

    const startDataFetch = async (lat, lon, cityName) => {
        window.solarisState.lat = lat;
        window.solarisState.lon = lon;
        window.solarisState.city = cityName;
        modal.classList.remove('active');
        document.body.classList.add('data-loading');

        const appContainer = document.querySelector('.app-container');
        if (appContainer) {
            setTimeout(() => appContainer.scrollIntoView({ behavior: 'smooth' }), 150);
        }

        await fetchSolarData(lat, lon);
        
        document.body.classList.remove('data-loading');
        updateWeatherUI();
        initTickers();
        updateInsights();
        updateChartsData();
    };

    cityBtn.addEventListener('click', async () => {
        const city = cityInput.value.trim();
        if (!city) return showError('Please enter a city name.');
        cityBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';
        startDataFetch(0, 0, city); // Coordinates don't matter as we use DB now
    });

    geoBtn.addEventListener('click', () => {
        startDataFetch(0, 0, 'Your Location');
    });
}

async function fetchSolarData(lat, lon) {
    // Strictly pull from SOLAR_DATABASE instead of Open-Meteo
    const today = "2026-04-21"; // Simulated "today" based on database availability
    const entry = SOLAR_DATABASE[today];

    if (entry) {
        // Generate a synthetic 24h curve based on peak and energy from DB
        const peak = entry.peak;
        window.solarisState.solarData = Array(24).fill(0).map((_, h) => {
            if (h < 6 || h > 18) return 0;
            const factor = Math.sin((h - 6) * Math.PI / 12);
            return +(factor * peak).toFixed(1);
        });

        const currentHour = new Date().getHours();
        window.solarisState.currentRadiation = window.solarisState.solarData[currentHour] || 0;
        window.solarisState.peakHour = 12;
        window.solarisState.weatherCode = entry.code;
        window.solarisState.currentTemp = entry.temp;

        // Energy Independence Calculation
        const totalGen = entry.energy;
        const totalCon = 15.5; // Estimated total daily consumption for this demo
        let indep = Math.min(100, Math.round((totalGen / totalCon) * 100));
        const percEl = document.querySelector('.percentage');
        const circleEl = document.querySelector('.circle');
        if (percEl) percEl.textContent = `${indep}%`;
        if (circleEl) circleEl.style.strokeDasharray = `${indep}, 100`;

        updateSavingsUI();
        console.log(`Solaris: Loaded data for ${today} from historical database.`);
    } else {
        console.warn("Date not found in database. Using fallback.");
    }
}

// ── Chart.js ─────────────────────────────────────────────────────────────────
let mainChartInstance = null;

const chartData = {
    day: {
        labels: ['00:00','03:00','06:00','09:00','12:00','15:00','18:00','21:00'],
        gen:   [0, 0, 0.5, 3.2, 4.0, 3.1, 0.2, 0],
        con:   [1.2, 1.0, 2.5, 4.0, 5.0, 4.2, 7.0, 4.5]
    },
    week: {
        labels: ['Apr 15','Apr 16','Apr 17','Apr 18','Apr 19','Apr 20','Apr 21'],
        gen:   [20.8, 22.0, 21.8, 18.5, 21.6, 21.2, 18.4],
        con:   [14.2, 15.0, 14.5, 16.2, 15.5, 14.8, 15.2]
    },
    month: {
        labels: ['Apr 10','Apr 11','Apr 12','Apr 13','Apr 14','Apr 15','Apr 16'],
        gen:   [21.4, 9.3, 22.0, 21.8, 17.3, 20.8, 22.0],
        con:   [15.1, 16.2, 14.8, 14.5, 15.8, 14.2, 15.0]
    }
};

function initCharts() {
    const ctx = document.getElementById('mainChart');
    const miniCtx = document.getElementById('miniChart');

    if (ctx) buildMainChart(ctx, 'day');

    if (miniCtx) {
        new Chart(miniCtx, {
            type: 'bar',
            data: {
                labels: ['1h','2h','3h','4h','5h','6h'],
                datasets: [{ data: [65,85,45,90,75,55], backgroundColor: '#ffffff', borderRadius: 4 }]
            },
            options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { enabled: false } }, scales: { x: { display: false }, y: { display: false, beginAtZero: true } } }
        });
    }

    // Appliance Breakdown Chart (Horizontal Bar)
    const applianceCtx = document.getElementById('applianceChart');
    if (applianceCtx) {
        new Chart(applianceCtx, {
            type: 'bar',
            data: {
                labels: ['AC', 'EV Charger', 'Kitchen', 'Lights', 'Other'],
                datasets: [{
                    label: 'Usage (kWh)',
                    data: [12.4, 8.2, 5.5, 2.1, 1.8],
                    backgroundColor: [
                        '#ffffff',
                        'rgba(255,255,255,0.7)',
                        'rgba(255,255,255,0.5)',
                        'rgba(255,255,255,0.3)',
                        'rgba(255,255,255,0.1)'
                    ],
                    borderColor: 'rgba(255,255,255,0.2)',
                    borderWidth: 1,
                    borderRadius: 8,
                    barThickness: 24
                }]
            },
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: { backgroundColor: 'rgba(10,12,20,0.9)', padding: 12, cornerRadius: 10 }
                },
                scales: {
                    x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#8b9bb4' } },
                    y: { grid: { display: false }, ticks: { color: '#ffffff', font: { weight: '600' } } }
                }
            }
        });
    }

    // Chart Toggle Buttons
    document.querySelectorAll('.toggle-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.toggle-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const period = btn.getAttribute('data-period');
            if (mainChartInstance) mainChartInstance.destroy();
            buildMainChart(document.getElementById('mainChart'), period);
        });
    });
}

function updateChartsData() {
    chartData.day.gen = window.solarisState.solarData;
    if (mainChartInstance) {
        mainChartInstance.data.datasets[0].data = chartData.day.gen;
        mainChartInstance.update();
    }
}

function buildMainChart(ctx, period) {
    const d = chartData[period];
    const g = ctx.getContext('2d');
    const gr1 = g.createLinearGradient(0, 0, 0, 350);
    gr1.addColorStop(0, 'rgba(255,255,255,0.45)'); gr1.addColorStop(1, 'rgba(255,255,255,0)');
    const gr2 = g.createLinearGradient(0, 0, 0, 350);
    gr2.addColorStop(0, 'rgba(163,163,163,0.45)'); gr2.addColorStop(1, 'rgba(163,163,163,0)');

    mainChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: d.labels,
            datasets: [
                { label: 'Generation (kW)', data: d.gen, borderColor: '#ffffff', backgroundColor: gr1, borderWidth: 3, fill: true, tension: 0.4, pointBackgroundColor: '#01030d', pointBorderColor: '#ffffff', pointBorderWidth: 2, pointRadius: 4 },
                { label: 'Consumption (kW)', data: d.con, borderColor: '#a3a3a3', backgroundColor: gr2, borderWidth: 3, fill: true, tension: 0.4, pointBackgroundColor: '#01030d', pointBorderColor: '#a3a3a3', pointBorderWidth: 2, pointRadius: 4 }
            ]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: {
                legend: { position: 'top', labels: { color: '#8b9bb4', usePointStyle: true, padding: 20, font: { family: "'Outfit',sans-serif", size: 13 } } },
                tooltip: { backgroundColor: 'rgba(10,12,20,0.9)', titleColor: '#fff', bodyColor: '#8b9bb4', borderColor: 'rgba(255,255,255,0.2)', borderWidth: 1, padding: 12, cornerRadius: 12 }
            },
            scales: {
                x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#8b9bb4', font: { family: "'Outfit',sans-serif" }, maxTicksLimit: 8 } },
                y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#8b9bb4', font: { family: "'Outfit',sans-serif" } }, beginAtZero: true }
            }
        }
    });
}

// ── Real-Time Tickers ─────────────────────────────────────────────────────────
function initTickers() {
    if (tickersInterval) clearInterval(tickersInterval);
    
    // Calculate values based on real data
    const genBase = window.solarisState.currentRadiation;
    const conBase = window.solarisState.usageBase;
    const gridBase = Math.max(0, conBase - genBase);

    const tickers = [
        { el: document.getElementById('solarVal'), base: genBase, range: genBase * 0.05, unit: 'kW' },
        { el: document.getElementById('usageVal'), base: conBase, range: conBase * 0.05, unit: 'kW' },
        { el: document.getElementById('gridVal'),  base: gridBase, range: gridBase * 0.05, unit: 'kW' }
    ];
    
    // Initial update
    tickers.forEach(t => {
        if (!t.el) return;
        const val = Math.max(0, t.base).toFixed(1);
        t.el.innerHTML = `${val} <span class="unit">${t.unit}</span>`;
    });
    
    updateEnergyIndependence();

    tickersInterval = setInterval(() => {
        tickers.forEach(t => {
            if (!t.el) return;
            const delta = (Math.random() - 0.5) * t.range * 2;
            const val = Math.max(0, t.base + delta).toFixed(1);
            t.el.innerHTML = `${val} <span class="unit">${t.unit}</span>`;
        });

        updateEnergyIndependence();
    }, 3000);
}

function updateEnergyIndependence() {
    const solarKW  = window.solarisState.currentRadiation || 0;
    const activeDevices = typeof devices !== 'undefined'
        ? devices.filter(d => d.active)
        : [];
    const totalConKW = activeDevices.length > 0
        ? activeDevices.reduce((s, d) => s + d.watts, 0) / 1000
        : window.solarisState.usageBase;

    // Independence = how much of consumption is covered by solar, capped at 100%
    const indep = totalConKW > 0
        ? Math.min(100, Math.round((solarKW / totalConKW) * 100))
        : (solarKW > 0 ? 100 : 0);

    const percentEl = document.querySelector('.percentage');
    const circleEl  = document.querySelector('.circle');
    const subtitleEl = document.querySelector('.circular-chart-container + p, .text-center .text-muted');

    if (percentEl) percentEl.textContent = `${indep}%`;
    if (circleEl) {
        circleEl.style.transition = 'stroke-dasharray 1s ease';
        circleEl.style.strokeDasharray = `${indep}, 100`;
    }
    if (subtitleEl) {
        if (indep >= 90)      subtitleEl.textContent = 'Fully solar-powered today! ☀️';
        else if (indep >= 70) subtitleEl.textContent = 'Highly self-sufficient today.';
        else if (indep >= 40) subtitleEl.textContent = 'Partially on solar power.';
        else                  subtitleEl.textContent = 'High grid dependency today.';
    }
}

// ── Parallax ──────────────────────────────────────────────────────────────────
function initParallax() {
    const mc = document.querySelector('.main-content');
    const meshBg = document.querySelector('.mesh-bg');
    const heroVisual = document.querySelector('.hero-banner-visual');
    const heroText = document.querySelector('.hero-banner-content');
    let ticking = false;

    mc.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                const s = mc.scrollTop;
                if (meshBg) meshBg.style.transform = `translateY(${s * 0.3}px)`;
                if (heroVisual) {
                    const opacity = Math.max(0, 1 - s / 250);
                    heroVisual.style.transform = `translateY(${s * 0.4}px)`;
                    heroVisual.style.opacity = opacity;
                }
                if (heroText) heroText.style.opacity = Math.max(0, 1 - s / 320);
                ticking = false;
            });
            ticking = true;
        }
    });
}

// ── Weather Widget ────────────────────────────────────────────────────────────
function updateWeatherUI() {
    const iconEl = document.getElementById('weatherIcon');
    const tempEl = document.getElementById('weatherTemp');
    const descEl = document.getElementById('weatherDesc');

    const code = window.solarisState.weatherCode || 0;
    const temp = window.solarisState.currentTemp || 28;
    
    let type = 'partcld';
    let icon = '🌤️';
    let desc = 'Partly Cloudy';
    
    if (code <= 1) { icon = '☀️'; desc = 'Clear & Sunny'; }
    else if (code <= 3) { icon = '⛅'; desc = 'Cloudy'; }
    else if (code >= 51 && code <= 67) { icon = '🌧️'; desc = 'Rain'; }
    else if (code >= 71) { icon = '❄️'; desc = 'Snow'; }
    else if (code >= 95) { icon = '⛈️'; desc = 'Thunderstorm'; }

    if (tempEl) tempEl.textContent = `${temp}°C`;
    if (descEl) descEl.textContent = desc;
    if (iconEl) iconEl.textContent = icon;
    
    const currentHour = new Date().getHours();
    for (let i = 0; i < 3; i++) {
        const el = document.getElementById(`fc${i}`);
        const iconElFc = document.getElementById(`fc${i}Icon`);
        if (el) {
            const yieldVal = window.solarisState.solarData[(currentHour + i) % 24] || 0;
            el.textContent = yieldVal.toFixed(1) + ' kW';
        }
        if (iconElFc) iconElFc.textContent = icon;
    }
}

function updateSavingsUI() {
    const aprilData = Object.entries(SOLAR_DATABASE)
        .filter(([date]) => date.startsWith("2026-04"))
        .map(([, data]) => data.energy);
    
    const totalSolarKWh = Math.round(aprilData.reduce((a, b) => a + b, 0));
    const co2Saved = Math.round(totalSolarKWh * 0.45); 
    const costPerKWh = 8.5; 
    const totalSavings = Math.round(totalSolarKWh * costPerKWh);
    const trees = Math.round(co2Saved / 25); 

    const savingsVal = document.getElementById('savingsVal');
    if (savingsVal) savingsVal.textContent = `₹${totalSavings.toLocaleString()}`;

    const breakdownRows = document.querySelectorAll('.savings-row .cyan-val, .savings-row .green-val');
    if (breakdownRows.length >= 3) {
        breakdownRows[0].textContent = `${totalSolarKWh} kWh`;
        breakdownRows[1].textContent = `${co2Saved} kg`;
        const avgEff = SOLAR_DATABASE["2026-04-21"].eff;
        breakdownRows[2].textContent = `${Math.round(avgEff * 4.5)}%`; 
    }

    const carbonText = document.querySelector('.carbon-text strong');
    if (carbonText) carbonText.textContent = `${trees} trees`;
}



function showToast({ icon, title, msg }) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<span class="toast-icon">${icon}</span><div class="toast-body"><div class="toast-title">${title}</div><div class="toast-msg">${msg}</div></div>`;
    container.appendChild(toast);
    setTimeout(() => {
        toast.classList.add('hiding');
        setTimeout(() => toast.remove(), 300);
    }, 5000);
}

// ── Chatbot ───────────────────────────────────────────────────────────────────
function initChatbot() {
    const chatInput = document.getElementById('chatInput');
    const sendBtn = document.getElementById('sendBtn');
    const suggestedPrompts = document.getElementById('suggestedPrompts');
    if (!chatInput || !sendBtn) return;

    sendBtn.addEventListener('click', sendMessage);
    chatInput.addEventListener('keypress', e => { if (e.key === 'Enter') sendMessage(); });

    // Suggested prompt chips
    document.querySelectorAll('.prompt-chip').forEach(chip => {
        chip.addEventListener('click', () => {
            chatInput.value = chip.textContent.replace(/^[^\s]+\s/, '').trim();
            if (suggestedPrompts) suggestedPrompts.style.display = 'none';
            sendMessage();
        });
    });

    async function sendMessage() {
        const message = chatInput.value.trim();
        if (!message) return;
        displayMessage(message, true);
        chatInput.value = '';
        if (suggestedPrompts) suggestedPrompts.style.display = 'none';

        // Animated typing indicator
        const chatMessages = document.getElementById('chatMessages');
        const typingEl = document.createElement('div');
        typingEl.className = 'message bot-msg typing-indicator';
        typingEl.innerHTML = '<div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div>';
        chatMessages.appendChild(typingEl);
        chatMessages.scrollTop = chatMessages.scrollHeight;

        try {
            const context = `Location: ${window.solarisState.city}, Temp: ${window.solarisState.currentTemp}°C, Current Solar: ${window.solarisState.currentRadiation.toFixed(1)}kW, Peak Hour: ${window.solarisState.peakHour}:00.`;
            const sys = `You are Solaris AI, a friendly smart home energy assistant. Answer concisely. Context: ${context}`;
            const url = `https://text.pollinations.ai/${encodeURIComponent(message)}?system=${encodeURIComponent(sys)}`;
            const data = await (await fetch(url)).text();
            typingEl.remove();
            displayMessage(data, false);
        } catch {
            typingEl.remove();
            displayMessage("Sorry, I'm having trouble connecting. Please try again.", false);
        }
    }
}

function displayMessage(message, isUser) {
    const chatMessages = document.getElementById('chatMessages');
    const div = document.createElement('div');
    div.className = `message ${isUser ? 'user-msg' : 'bot-msg'}`;
    div.textContent = message;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// ── Insights ──────────────────────────────────────────────────────────────────
function updateInsights() {
    const cards = document.querySelectorAll('#insights .glass-panel p.text-muted');
    if (cards.length >= 3) {
        // HVAC
        cards[0].innerHTML = `Pre-cooling your home at <strong>${window.solarisState.peakHour}:00</strong> using excess solar can save 15% battery later tonight.`;
        // Peak Shaving
        if (window.solarisState.currentRadiation < 1.0) {
            cards[1].innerHTML = `Solar generation is low (${window.solarisState.currentRadiation.toFixed(1)}kW). Grid dependency is high. Temporarily reducing non-essential load.`;
        } else {
            cards[1].innerHTML = `Solar generation is strong (${window.solarisState.currentRadiation.toFixed(1)}kW). Peak shaving inactive.`;
        }
        // Appliance
        cards[2].innerHTML = `Delaying the dishwasher until <strong>${window.solarisState.peakHour}:00</strong> tomorrow will utilize 100% free solar energy.`;
    }
}

function initInsights() {
    document.querySelectorAll('.insight-action').forEach(btn => {
        btn.addEventListener('click', function () {
            if (this.classList.contains('processing')) return;
            const orig = this.innerHTML;
            this.innerHTML = 'Processing...';
            this.classList.add('processing');
            this.style.opacity = '0.7';

            setTimeout(() => {
                this.innerHTML = '✓ Applied!';
                this.style.opacity = '1';
                this.style.color = '#ffffff';
                showToast({ icon: '✅', title: 'Recommendation Applied', msg: 'Optimization protocol activated successfully.' });
                setTimeout(() => {
                    this.innerHTML = orig;
                    this.style.color = '';
                    this.classList.remove('processing');
                }, 2500);
            }, 900);
        });
    });
}

// ── Voice Command ─────────────────────────────────────────────────────────────
function initVoice() {
    const voiceBtn = document.getElementById('voiceBtn');
    if (!voiceBtn) return;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
        voiceBtn.style.display = 'none';
        return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = 'en-US';
    let listening = false;

    voiceBtn.addEventListener('click', () => {
        if (listening) { recognition.stop(); return; }
        recognition.start();
        voiceBtn.classList.add('listening');
        listening = true;
    });

    recognition.onresult = e => {
        const transcript = e.results[0][0].transcript;
        const chatInput = document.getElementById('chatInput');
        if (chatInput) {
            chatInput.value = transcript;
            document.getElementById('sendBtn')?.click();
        }
    };

    recognition.onend = () => {
        voiceBtn.classList.remove('listening');
        listening = false;
    };

    recognition.onerror = () => {
        voiceBtn.classList.remove('listening');
        listening = false;
        showToast({ icon: '🎤', title: 'Voice Error', msg: 'Could not capture audio. Please try again.' });
    };
}

// ── Hero Buttons ──────────────────────────────────────────────────────────────
function initHeroButtons() {
    // "View Reports" navigates to Analytics
    document.getElementById('heroReportBtn')?.addEventListener('click', () => {
        document.querySelector('[data-target="analytics"]')?.click();
    });
}

// ── Device Status Logic ───────────────────────────────────────────────────────
let devices = [
    { id: 1, name: 'LED Lights', amps: 0.5, watts: 10, hours: 6, active: true, icon: 'fa-lightbulb' },
    { id: 2, name: 'Fan', amps: 0.8, watts: 40, hours: 8, active: true, icon: 'fa-fan' },
    { id: 3, name: 'TV', amps: 1.2, watts: 60, hours: 4, active: true, icon: 'fa-tv' },
    { id: 4, name: 'Refrigerator', amps: 2.5, watts: 150, hours: 24, active: true, icon: 'fa-refrigerator' },
    { id: 5, name: 'Air Conditioner', amps: 8.0, watts: 1500, hours: 6, active: true, icon: 'fa-wind' },
    { id: 6, name: 'Water Pump', amps: 3.5, watts: 370, hours: 2, active: true, icon: 'fa-faucet-drip' },
    { id: 7, name: 'Phone Charger', amps: 0.5, watts: 10, hours: 2, active: true, icon: 'fa-mobile-screen-button' }
];

function initDevices() {
    renderDevices();
    setupDeviceListeners();
}

function renderDevices() {
    const grid = document.getElementById('devicesGrid');
    if (!grid) return;
    grid.innerHTML = '';

    devices.forEach((device, index) => {
        const card = document.createElement('div');
        card.className = `glass-panel device-card ${device.active ? '' : 'inactive'}`;
        card.style.transitionDelay = `${index * 0.1}s`;
        
        card.innerHTML = `
            <div class="device-card-header">
                <div class="device-main-info">
                    <div class="device-card-icon">
                        <i class="fa-solid ${device.icon}"></i>
                    </div>
                    <div class="device-name">${device.name}</div>
                </div>
                <label class="switch">
                    <input type="checkbox" ${device.active ? 'checked' : ''} onchange="toggleDevice(${device.id})">
                    <span class="slider"></span>
                </label>
            </div>
            <div class="device-specs">
                <div class="spec-item">
                    <span class="spec-label">Current</span>
                    <span class="spec-value">${device.amps}A</span>
                </div>
                <div class="spec-item">
                    <span class="spec-label">Power</span>
                    <span class="spec-value">${device.watts}W</span>
                </div>
                <div class="spec-item">
                    <span class="spec-label">Daily Usage</span>
                    <span class="spec-value">${device.hours}hrs</span>
                </div>
            </div>
            <div class="device-consumption-bar">
                <div class="bar-header">
                    <span>Solar Consumption</span>
                    <span class="percentage-val" id="bar-perc-${device.id}">0%</span>
                </div>
                <div class="progress-bg">
                    <div class="progress-fill" id="bar-fill-${device.id}"></div>
                </div>
            </div>
        `;
        grid.appendChild(card);
        
        // Staggered reveal
        setTimeout(() => card.classList.add('visible'), 50);
    });

    updateDeviceStats();
    renderTopConsumers();
}

function renderTopConsumers() {
    const list = document.getElementById('topConsumersList');
    if (!list) return;

    const solarAvailable = (window.solarisState.currentRadiation || 8.6) * 1000;
    const top3 = [...devices]
        .filter(d => d.active)
        .sort((a, b) => b.watts - a.watts)
        .slice(0, 3);

    if (top3.length === 0) {
        list.innerHTML = '<p class="text-muted" style="padding:12px 0;font-size:0.9rem;">No active devices.</p>';
        return;
    }

    list.innerHTML = top3.map(d => {
        const kw = (d.watts / 1000).toFixed(1);
        const isSolar = d.watts <= solarAvailable;
        const badgeClass = isSolar ? 'solar' : 'grid';
        const badgeText  = isSolar ? 'Solar' : 'Grid';
        return `
            <div class="appliance-item">
                <div class="app-info">
                    <span class="app-icon"><i class="fa-solid ${d.icon}"></i></span>
                    <span class="app-name">${d.name}</span>
                </div>
                <div class="app-usage">
                    <span class="usage-val">${kw} kW</span>
                    <span class="source-badge ${badgeClass}">${badgeText}</span>
                </div>
            </div>`;
    }).join('');
}

function toggleDevice(id) {
    const device = devices.find(d => d.id === id);
    if (device) {
        device.active = !device.active;
        renderDevices();
    }
}

function updateDeviceStats() {
    const activeDevices = devices.filter(d => d.active);
    const totalConsumption = activeDevices.reduce((sum, d) => sum + d.watts, 0);
    const solarAvailable = (window.solarisState.currentRadiation || 8.6) * 1000; // In Watts
    const gridDraw = Math.max(0, totalConsumption - solarAvailable);

    const activeEl = document.getElementById('activeDeviceCount');
    const consEl = document.getElementById('totalDeviceConsumption');
    const solarEl = document.getElementById('deviceSolarAvailable');
    const gridEl = document.getElementById('deviceGridDraw');

    if (activeEl) activeEl.textContent = activeDevices.length;
    if (consEl) consEl.textContent = totalConsumption + 'W';
    if (solarEl) solarEl.textContent = Math.round(solarAvailable) + 'W';
    if (gridEl) gridEl.textContent = Math.round(gridDraw) + 'W';

    const gridContainer = document.getElementById('gridDrawContainer');
    if (gridContainer) {
        if (gridDraw > 0) gridContainer.classList.add('active');
        else gridContainer.classList.remove('active');
    }

    // Update progress bars
    devices.forEach(d => {
        const fill = document.getElementById(`bar-fill-${d.id}`);
        const percText = document.getElementById(`bar-perc-${d.id}`);
        if (fill && percText) {
            const perc = d.active ? Math.min(100, Math.round((d.watts / solarAvailable) * 100)) : 0;
            fill.style.width = perc + '%';
            percText.textContent = perc + '%';
        }
    });
}

function setupDeviceListeners() {
    const addBtn     = document.getElementById('addDeviceBtn');
    const modal      = document.getElementById('addDeviceModal');
    const closeBtn   = document.getElementById('closeDeviceModal');
    const saveBtn    = document.getElementById('saveDeviceBtn');
    const discoverBtn= document.getElementById('discoverBtn');
    const backBtn    = document.getElementById('backDiscoverBtn');

    if (!addBtn || !modal) return;

    // Discovered device data holder
    let pendingDevice = null;

    const resetModal = () => {
        document.getElementById('discoverStep').style.display = 'block';
        document.getElementById('confirmStep').style.display  = 'none';
        document.getElementById('discoverStatus').style.display = 'none';
        document.getElementById('discoverStatus').innerHTML = '';
        document.getElementById('deviceIpInput').value = '';
        document.getElementById('newDeviceName').value = '';
        saveBtn.style.display = 'none';
        backBtn.style.display = 'none';
        pendingDevice = null;
    };

    addBtn.addEventListener('click', () => { resetModal(); modal.classList.add('active'); });
    closeBtn.addEventListener('click', () => { modal.classList.remove('active'); resetModal(); });
    backBtn.addEventListener('click',  () => { resetModal(); });

    discoverBtn.addEventListener('click', async () => {
        const ip = document.getElementById('deviceIpInput').value.trim();
        if (!ip) { showStatus('error', 'Please enter an IP address.'); return; }

        discoverBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Scanning...';
        discoverBtn.disabled = true;
        showStatus('info', `🔍 Scanning ${ip} for smart device endpoints...`);

        pendingDevice = await probeDevice(ip);

        discoverBtn.innerHTML = '<i class="fa-solid fa-magnifying-glass"></i> Discover';
        discoverBtn.disabled = false;

        if (pendingDevice) {
            // Show confirm step
            document.getElementById('discoverStep').style.display = 'none';
            document.getElementById('confirmStep').style.display  = 'block';
            document.getElementById('newDeviceName').value = pendingDevice.name;
            document.getElementById('discoveredInfo').innerHTML = `
                <div class="disc-row"><i class="fa-solid fa-circle-check" style="color:#fff"></i> Device found at <strong>${ip}</strong></div>
                <div class="disc-row"><span class="disc-label">Type</span><span>${pendingDevice.type}</span></div>
                <div class="disc-row"><span class="disc-label">Power</span><span>${pendingDevice.watts}W</span></div>
                <div class="disc-row"><span class="disc-label">Current</span><span>${pendingDevice.amps}A</span></div>
                <div class="disc-row"><span class="disc-label">Est. Daily</span><span>${pendingDevice.hours}hrs/day</span></div>
            `;
            saveBtn.style.display = 'inline-flex';
            backBtn.style.display = 'inline-flex';
        } else {
            showStatus('error', `❌ No smart device found at <strong>${ip}</strong>. Check the IP or ensure the device supports Shelly / Tasmota / ESPHome.`);
        }
    });

    saveBtn.addEventListener('click', () => {
        const name = document.getElementById('newDeviceName').value.trim();
        if (!name) { showToast({ icon: '⚠️', title: 'Name required', msg: 'Please enter a device name.' }); return; }
        devices.push({ ...pendingDevice, id: Date.now(), name, active: true });
        modal.classList.remove('active');
        resetModal();
        renderDevices();
        showToast({ icon: '✅', title: 'Device Added', msg: `"${name}" is now being monitored.` });
    });

    function showStatus(type, html) {
        const el = document.getElementById('discoverStatus');
        el.style.display = 'block';
        el.style.background = type === 'error' ? 'rgba(255,77,77,0.08)' : 'rgba(255,255,255,0.04)';
        el.style.border = type === 'error' ? '1px solid rgba(255,77,77,0.2)' : '1px solid rgba(255,255,255,0.08)';
        el.innerHTML = html;
    }
}

// Probe common IoT endpoints at a given IP
async function probeDevice(ip) {
    const base = `http://${ip}`;
    const timeout = 3000;

    const fetchTimeout = (url, ms) => {
        const controller = new AbortController();
        const id = setTimeout(() => controller.abort(), ms);
        return fetch(url, { signal: controller.signal, mode: 'cors' })
            .finally(() => clearTimeout(id));
    };

    // 1. Try Shelly Gen1 /status
    try {
        const r = await fetchTimeout(`${base}/status`, timeout);
        const d = await r.json();
        if (d.meters || d.emeters) {
            const meters = d.meters?.[0] || d.emeters?.[0];
            const watts = Math.round(meters.power || 0);
            return { name: d.name || `Shelly @ ${ip}`, type: 'Shelly Device', watts, amps: +(watts / 230).toFixed(1), hours: 8, icon: 'fa-plug' };
        }
    } catch(e) {}

    // 2. Try Shelly Gen2 /rpc/Shelly.GetStatus
    try {
        const r = await fetchTimeout(`${base}/rpc/Shelly.GetStatus`, timeout);
        const d = await r.json();
        const watts = Math.round(d['switch:0']?.apower || 0);
        if (watts >= 0) return { name: `Shelly Pro @ ${ip}`, type: 'Shelly Gen2', watts, amps: +(watts / 230).toFixed(1), hours: 8, icon: 'fa-plug' };
    } catch(e) {}

    // 3. Try Tasmota /cm?cmnd=Status+8
    try {
        const r = await fetchTimeout(`${base}/cm?cmnd=Status+8`, timeout);
        const d = await r.json();
        const watts = Math.round(d.StatusSNS?.ENERGY?.Power || 0);
        const name  = d.StatusSNS?.DeviceName || `Tasmota @ ${ip}`;
        return { name, type: 'Tasmota Device', watts, amps: +(watts / 230).toFixed(1), hours: 8, icon: 'fa-plug' };
    } catch(e) {}

    // 4. Try ESPHome /sensor/total_power/state
    try {
        const r = await fetchTimeout(`${base}/sensor/total_power/state`, timeout);
        const d = await r.json();
        const watts = Math.round(d.value || 0);
        return { name: `ESPHome @ ${ip}`, type: 'ESPHome Device', watts, amps: +(watts / 230).toFixed(1), hours: 8, icon: 'fa-microchip' };
    } catch(e) {}

    return null;
}

// Update stats when global radiation changes
const originalFetchSolarData = fetchSolarData;
fetchSolarData = async function(lat, lon) {
    await originalFetchSolarData(lat, lon);
    updateDeviceStats();
};

