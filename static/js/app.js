let currentData = null;
let chart = null;
let dayDetailChart = null;

const q = document.getElementById('q');
const searchBtn = document.getElementById('searchBtn');
const welcomeSection = document.getElementById('welcomeSection');
const currentCard = document.getElementById('currentCard');
const tabsContainer = document.getElementById('tabsContainer');
const forecastSection = document.getElementById('forecastSection');
const chartCanvas = document.getElementById('weatherChart');
const weatherChart = chartCanvas.getContext('2d');
const dayModal = document.getElementById('dayModal');
const closeModal = document.getElementById('closeModal');
const dayDetailCanvas = document.getElementById('dayDetailCanvas');

// Tab buttons
const tabBtns = document.querySelectorAll('.tab-btn');

// Handle search
searchBtn.addEventListener('click', () => {
  const query = q.value.trim();
  if (query) searchWeather(query);
});

q.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    const query = q.value.trim();
    if (query) searchWeather(query);
  }
});

// Modal controls
closeModal.addEventListener('click', () => {
  dayModal.classList.add('hidden');
});

dayModal.addEventListener('click', (e) => {
  if (e.target === dayModal) {
    dayModal.classList.add('hidden');
  }
});

// Tab switching
tabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    tabBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    if (currentData) updateChart(btn.dataset.tab);
  });
});

async function searchWeather(city) {
  try {
    const res = await fetch(`/api/forecast?q=${encodeURIComponent(city)}`);
    const data = await res.json();
    if (!res.ok) throw data;
    currentData = data;
    render(data);
  } catch (e) {
    alert('Error: ' + (e?.error?.message || 'Failed to fetch weather'));
  }
}

function render(data) {
  if (!data || data.error) return;

  // Hide welcome
  welcomeSection.classList.add('hidden');

  const loc = data.location;
  const cur = data.current;
  const forecast = data.forecast?.forecastday || [];

  // Location & date
  document.getElementById('locationName').textContent = `${loc.name} - ${loc.region}`;
  const now = new Date();
  document.getElementById('dateTime').textContent = now.toLocaleDateString('en-US', {
    weekday: 'long',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });

  // Current weather
  const icon = fixIcon(cur.condition.icon);
  document.getElementById('weatherIcon').src = icon;
  document.getElementById('temperature').textContent = Math.round(cur.temp_c) + '°';
  document.getElementById('condition').textContent = cur.condition.text;
  document.getElementById('precipitation').textContent = (cur.precip_mm || 0).toFixed(1) + ' mm';
  document.getElementById('humidity').textContent = cur.humidity + '%';
  document.getElementById('wind').textContent = cur.wind_kph + ' km/h';

  currentCard.classList.remove('hidden');

  // Tabs & Chart
  if (forecast.length > 0) {
    tabsContainer.classList.remove('hidden');
    updateChart('temp');
  }

  // 10-Day Forecast
  if (forecast.length > 0) {
    document.getElementById('forecastCards').innerHTML = '';
    forecast.forEach((day, idx) => {
      const dayIcon = fixIcon(day.day.condition.icon);
      const date = new Date(day.date + 'T00:00:00');
      const dayName = date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

      const card = document.createElement('div');
      card.className = 'forecast-card';
      card.style.cursor = 'pointer';
      card.innerHTML = `
        <div class="forecast-day">${dayName}</div>
        <img src="${dayIcon}" alt="icon" class="forecast-icon" />
        <div class="forecast-condition">${day.day.condition.text}</div>
        <div class="forecast-temps">${Math.round(day.day.maxtemp_c)}° / ${Math.round(day.day.mintemp_c)}°</div>
        <div class="forecast-rain">💧 ${day.day.daily_chance_of_rain || day.day.daily_will_it_rain}%</div>
      `;
      card.addEventListener('click', () => showDayDetail(day, dayName, idx));
      document.getElementById('forecastCards').appendChild(card);
    });
    forecastSection.classList.remove('hidden');
  }
}

function showDayDetail(dayData, dayName, dayIndex) {
  document.getElementById('modalDayName').textContent = dayName;
  const hours = dayData.hour || [];

  // Show hourly data grid
  const hourlyContainer = document.getElementById('hourlyData');
  hourlyContainer.innerHTML = '';

  hours.forEach(hour => {
    const time = new Date(hour.time);
    const timeStr = time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    const icon = fixIcon(hour.condition.icon);

    const item = document.createElement('div');
    item.className = 'hourly-item';
    item.innerHTML = `
      <div class="hourly-time">${timeStr}</div>
      <img src="${icon}" alt="icon" class="hourly-icon" />
      <div class="hourly-temp">${Math.round(hour.temp_c)}°C</div>
      <div class="hourly-detail">
        <div>${hour.condition.text}</div>
        <div>💧 ${hour.chance_of_rain}%</div>
        <div>💨 ${Math.round(hour.wind_kph)} km/h</div>
      </div>
    `;
    hourlyContainer.appendChild(item);
  });

  // Show chart for the day
  showDayDetailChart(hours);

  // Show modal
  dayModal.classList.remove('hidden');
}

function showDayDetailChart(hours) {
  if (dayDetailChart) dayDetailChart.destroy();

  const labels = hours.map(h => {
    const dt = new Date(h.time);
    return dt.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  });
  const tempData = hours.map(h => Math.round(h.temp_c));
  const precipData = hours.map(h => h.precip_mm || 0);
  const windData = hours.map(h => Math.round(h.wind_kph));

  const ctx = dayDetailCanvas.getContext('2d');
  dayDetailChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [
        {
          label: 'Temperature (°C)',
          data: tempData,
          borderColor: '#ffa500',
          backgroundColor: 'rgba(255, 165, 0, 0.1)',
          borderWidth: 2,
          fill: true,
          yAxisID: 'y',
          tension: 0.4,
          pointRadius: 4,
          pointBackgroundColor: '#ffa500',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
        },
        {
          label: 'Precipitation (mm)',
          data: precipData,
          borderColor: '#3dd7ff',
          backgroundColor: 'rgba(61, 215, 255, 0.05)',
          borderWidth: 2,
          fill: true,
          yAxisID: 'y1',
          tension: 0.4,
          pointRadius: 3,
          pointBackgroundColor: '#3dd7ff',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index',
        intersect: false,
      },
      plugins: {
        legend: {
          labels: {
            color: 'rgba(255,255,255,0.7)',
            font: { size: 12 }
          }
        },
        tooltip: {
          backgroundColor: 'rgba(0,0,0,0.8)',
          titleColor: '#fff',
          bodyColor: '#fff',
          borderColor: '#ffa500',
          borderWidth: 1,
        }
      },
      scales: {
        x: {
          grid: {
            color: 'rgba(255,255,255,0.05)',
          },
          ticks: {
            color: 'rgba(255,255,255,0.6)',
            font: { size: 10 }
          }
        },
        y: {
          type: 'linear',
          display: true,
          position: 'left',
          grid: {
            color: 'rgba(255,255,255,0.05)',
          },
          ticks: {
            color: 'rgba(255,255,255,0.6)',
            font: { size: 10 }
          },
          title: {
            display: true,
            text: 'Temperature (°C)',
            color: '#ffa500'
          }
        },
        y1: {
          type: 'linear',
          display: true,
          position: 'right',
          grid: {
            drawOnChartArea: false,
          },
          ticks: {
            color: 'rgba(255,255,255,0.6)',
            font: { size: 10 }
          },
          title: {
            display: true,
            text: 'Precipitation (mm)',
            color: '#3dd7ff'
          }
        }
      }
    }
  });
}

function updateChart(tab) {
  if (!currentData || !currentData.forecast?.forecastday[0]) return;

  const today = currentData.forecast.forecastday[0];
  const hours = today.hour || [];

  if (chart) chart.destroy();

  let labels = [];
  let data = [];
  let borderColor = '#ffa500';
  let backgroundColor = 'rgba(255, 165, 0, 0.1)';
  let yLabel = 'Temperature (°C)';

  if (tab === 'temp') {
    labels = hours.map(h => {
      const dt = new Date(h.time);
      return dt.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    });
    data = hours.map(h => Math.round(h.temp_c));
    borderColor = '#ffa500';
    backgroundColor = 'rgba(255, 165, 0, 0.1)';
    yLabel = 'Temperature (°C)';
  } else if (tab === 'precip') {
    labels = hours.map(h => {
      const dt = new Date(h.time);
      return dt.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    });
    data = hours.map(h => h.precip_mm || 0);
    borderColor = '#3dd7ff';
    backgroundColor = 'rgba(61, 215, 255, 0.1)';
    yLabel = 'Precipitation (mm)';
  } else if (tab === 'wind') {
    labels = hours.map(h => {
      const dt = new Date(h.time);
      return dt.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    });
    data = hours.map(h => Math.round(h.wind_kph));
    borderColor = '#6ee7b7';
    backgroundColor = 'rgba(110, 231, 183, 0.1)';
    yLabel = 'Wind Speed (km/h)';
  }

  chart = new Chart(weatherChart, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [{
        label: yLabel,
        data: data,
        borderColor: borderColor,
        backgroundColor: backgroundColor,
        borderWidth: 2,
        fill: true,
        pointRadius: 4,
        pointBackgroundColor: borderColor,
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        tension: 0.4,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          backgroundColor: 'rgba(0,0,0,0.8)',
          titleColor: '#fff',
          bodyColor: '#fff',
          borderColor: borderColor,
          borderWidth: 1,
          callbackPadding: 10,
        }
      },
      scales: {
        x: {
          grid: {
            color: 'rgba(255,255,255,0.05)',
          },
          ticks: {
            color: 'rgba(255,255,255,0.6)',
            font: { size: 11 }
          }
        },
        y: {
          grid: {
            color: 'rgba(255,255,255,0.05)',
          },
          ticks: {
            color: 'rgba(255,255,255,0.6)',
            font: { size: 11 }
          }
        }
      }
    }
  });
}

function fixIcon(url) {
  if (!url) return '';
  return url.startsWith('//') ? 'https:' + url : url;
}
