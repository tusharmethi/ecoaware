from flask import Flask, render_template, request, jsonify
from datetime import datetime

app = Flask(__name__)

EMISSION_FACTORS = {
    "transport": {
        "car_petrol": 0.21,       # kg CO2 per km
        "car_diesel": 0.17,
        "car_electric": 0.05,
        "bike": 0.0,
        "bus": 0.089,
        "train": 0.041,
        "flight": 0.255,
        "motorcycle": 0.113,
        "walking": 0.0,
    },
    "food": {
        "beef": 27.0,             # kg CO2 per kg of food
        "pork": 12.1,
        "chicken": 6.9,
        "fish": 6.1,
        "eggs": 4.8,
        "dairy": 3.2,
        "vegetables": 2.0,
        "fruits": 1.1,
        "grains": 1.4,
        "legumes": 0.9,
    },
    "energy": {
        "electricity": 0.82,      # kg CO2 per kWh (India grid avg)
        "lpg": 2.98,              # kg CO2 per kg of LPG
        "natural_gas": 2.04,      # kg CO2 per cubic meter
        "coal": 2.42,             # kg CO2 per kg
    },
    "shopping": {
        "clothing": 25.0,         # kg CO2 per item
        "electronics": 70.0,
        "furniture": 80.0,
        "books": 2.5,
        "plastic_products": 6.0,
    }
}

RECOMMENDATIONS = {
    "transport": [
        "Switch to public transport — buses and trains emit up to 80% less CO₂ than solo car rides.",
        "Consider carpooling to halve your transport emissions immediately.",
        "For short trips under 5 km, walk or cycle — zero emissions and great for health.",
        "If buying a new vehicle, consider an EV. India's grid is getting greener every year.",
        "Work from home when possible to eliminate commute emissions entirely.",
    ],
    "food": [
        "Reduce beef consumption — it produces 4x more emissions than chicken.",
        "Try Meatless Mondays. Going vegetarian one day a week saves ~360 kg CO₂/year.",
        "Buy local and seasonal produce to cut food transport emissions.",
        "Reduce food waste — wasted food is responsible for 8% of global emissions.",
        "Choose plant-based proteins like lentils and chickpeas more often.",
    ],
    "energy": [
        "Switch to LED bulbs — they use 75% less energy than incandescent lights.",
        "Set AC to 24°C instead of 20°C — each degree saves ~6% energy.",
        "Use solar water heaters — they can cut water heating energy by 70%.",
        "Unplug devices when not in use to eliminate phantom/standby power usage.",
        "Consider rooftop solar panels — India has great sun and good subsidies.",
    ],
    "shopping": [
        "Buy second-hand clothing — the fashion industry is one of the biggest polluters.",
        "Repair electronics instead of replacing them to avoid manufacturing emissions.",
        "Choose products with minimal packaging.",
        "Opt for durable, long-lasting goods over cheap, disposable items.",
        "Rent or borrow items you use infrequently.",
    ]
}

def get_recommendations(category, value, total_emissions):
    recs = []
    if category in RECOMMENDATIONS:
        import random
        pool = RECOMMENDATIONS[category]
        recs = random.sample(pool, min(3, len(pool)))
    
    if total_emissions > 10:
        recs.append("Your daily footprint is HIGH. Consider tracking weekly to spot patterns.")
    elif total_emissions > 5:
        recs.append("Your footprint is MODERATE. Small daily changes add up significantly over a year.")
    else:
        recs.append("Great job! Your footprint is relatively LOW. Keep up these habits.")
    
    return recs

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/calculate", methods=["POST"])
def calculate():
    data = request.json
    results = {}
    total = 0.0
    all_recommendations = []

    # Transport
    transport_mode = data.get("transport_mode", "car_petrol")
    transport_km = float(data.get("transport_km", 0))
    transport_emission = EMISSION_FACTORS["transport"].get(transport_mode, 0) * transport_km
    results["transport"] = round(transport_emission, 3)
    total += transport_emission
    if transport_emission > 0:
        all_recommendations += get_recommendations("transport", transport_emission, 0)[:2]

    # Food
    food_items = data.get("food_items", {})
    food_emission = 0
    for item, kg in food_items.items():
        food_emission += EMISSION_FACTORS["food"].get(item, 0) * float(kg)
    results["food"] = round(food_emission, 3)
    total += food_emission
    if food_emission > 0:
        all_recommendations += get_recommendations("food", food_emission, 0)[:2]

    # Energy
    electricity_kwh = float(data.get("electricity_kwh", 0))
    lpg_kg = float(data.get("lpg_kg", 0))
    energy_emission = (
        EMISSION_FACTORS["energy"]["electricity"] * electricity_kwh +
        EMISSION_FACTORS["energy"]["lpg"] * lpg_kg
    )
    results["energy"] = round(energy_emission, 3)
    total += energy_emission
    if energy_emission > 0:
        all_recommendations += get_recommendations("energy", energy_emission, 0)[:2]

    # Shopping
    shopping_items = data.get("shopping_items", {})
    shopping_emission = 0
    for item, count in shopping_items.items():
        shopping_emission += EMISSION_FACTORS["shopping"].get(item, 0) * float(count)
    results["shopping"] = round(shopping_emission, 3)
    total += shopping_emission
    if shopping_emission > 0:
        all_recommendations += get_recommendations("shopping", shopping_emission, 0)[:2]

    results["total"] = round(total, 3)
    results["annual_projection"] = round(total * 365, 1)
    results["recommendations"] = list(dict.fromkeys(all_recommendations))[:5]

    # Grade
    if total < 3:
        results["grade"] = "A"
        results["grade_label"] = "Eco Champion"
    elif total < 6:
        results["grade"] = "B"
        results["grade_label"] = "Doing Well"
    elif total < 10:
        results["grade"] = "C"
        results["grade_label"] = "Room to Improve"
    elif total < 15:
        results["grade"] = "D"
        results["grade_label"] = "High Impact"
    else:
        results["grade"] = "F"
        results["grade_label"] = "Critical"

    results["timestamp"] = datetime.now().strftime("%Y-%m-%d %H:%M")
    return jsonify(results)

@app.route("/emission-factors", methods=["GET"])
def emission_factors():
    return jsonify(EMISSION_FACTORS)

if __name__ == "__main__":
    app.run(debug=True)
