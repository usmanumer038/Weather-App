# WeatherNow 🌤️

A beautiful, modern weather forecast web application with 10-day forecasts and detailed hourly data.

## Features

- 🌡️ **Current Weather** — Real-time temperature, humidity, precipitation, and wind speed
- 📊 **Interactive Charts** — Hourly graphs for temperature, precipitation, and wind
- 📅 **10-Day Forecast** — Browse daily forecasts with clickable details
- 🕐 **Hourly Breakdown** — Click any day to see all 24 hours with detailed metrics
- 🎨 **Modern UI** — Beautiful glassmorphic design with dark theme

## Prerequisites

- Python 3.8+
- pip (Python package manager)
- WeatherAPI.com API key (free tier available at [weatherapi.com](https://weatherapi.com))

## Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd Weather-App
   ```

2. **Create and activate virtual environment** (optional but recommended)
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirement.txt
   ```

4. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env and add your WeatherAPI key
   ```
   
   Get your free API key from [weatherapi.com](https://www.weatherapi.com/)

5. **Run the app**
   ```bash
   python main.py
   ```

6. **Open in browser**
   ```
   http://localhost:5000
   ```

## Usage

1. Enter any city name or ZIP code in the search bar
2. View current weather conditions and stats
3. Switch between Temperature, Precipitation, and Wind tabs to see hourly charts
4. Click any day in the 10-day forecast to see detailed hourly breakdown with chart
5. Close the modal by clicking the X or anywhere outside

## File Structure

```
├── main.py              # Flask app & API routes
├── requirement.txt      # Python dependencies
├── .env.example         # Environment variables template
├── templates/
│   └── index.html       # Main HTML template
└── static/
    ├── css/
    │   └── style.css    # Styling
    └── js/
        └── app.js       # Frontend logic
```

## Technologies

- **Backend:** Flask, Python
- **Frontend:** HTML, CSS, JavaScript
- **Charts:** Chart.js
- **Weather Data:** WeatherAPI.com
- **Icons:** Font Awesome

## License

MIT License - feel free to use and modify!

## Support

Powered by [WeatherAPI.com](https://www.weatherapi.com/)
