# 🌿 EcoAware – Carbon Footprint Tracker

A full-stack web application that estimates your **daily carbon footprint** based on your activities — transport, food, energy usage, and shopping — and gives personalized **eco-recommendations** to help reduce your environmental impact.

![EcoAware Screenshot](screenshot.png)

## ✨ Features

- **4-category tracking** — Transport, Food, Energy, Shopping
- **Real emission factors** — Based on IPCC, EPA, and India-specific grid data
- **Interactive visualizations** — Donut chart + Bar chart (Chart.js)
- **Eco-recommendation engine** — 5 personalized tips based on your inputs
- **Carbon grade** — A to F grading with annual projection
- **Responsive design** — Works on desktop and mobile
- **Print/Save report** — Built-in print support

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | HTML, CSS, JavaScript |
| Backend | Python, Flask |
| Charts | Chart.js |
| Fonts | Google Fonts (Syne + DM Mono) |

## 🚀 Getting Started

### Prerequisites
- Python 3.8+
- pip

### Installation

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/ecoaware.git
cd ecoaware

# Install dependencies
pip install -r requirements.txt

# Run the app
python app.py
```

Then open your browser and visit: **http://localhost:5000**

## 📁 Project Structure

```
ecoaware/
├── app.py                  # Flask backend + emission calculation engine
├── requirements.txt        # Python dependencies
├── templates/
│   └── index.html          # Main HTML template
└── static/
    ├── css/
    │   └── style.css       # Styling (dark theme, responsive)
    └── js/
        └── main.js         # Frontend logic + Chart.js visualizations
```

## 🌍 Emission Factors Used

| Category | Source |
|----------|--------|
| Transport | UK DEFRA / EPA |
| Food | OurWorldInData / Poore & Nemecek (2018) |
| Electricity | India grid average (CEA 2023) ≈ 0.82 kg CO₂/kWh |
| LPG | IPCC AR6 |

## 📊 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | Main app page |
| `/calculate` | POST | Calculate carbon footprint |
| `/emission-factors` | GET | Get all emission factor data |

## 👨‍💻 Author

**Tushar Methi** — B.Tech CSE, Batch 2027  
Poornima University, Jaipur

## 📄 License

MIT License — feel free to use and modify.
