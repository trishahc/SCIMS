import math
import random
from datetime import datetime, timezone, timedelta

COFFEE_VARIETIES = [
    {
        "id": "arabica", "name": "Arabica (Coffea arabica)",
        "origin": "Ethiopia", "altitude": "600-2200 m", "flavor": "Sweet, soft, fruity, floral",
        "caffeine": "1.2%", "global_share": 60,
        "image": "https://images.unsplash.com/photo-1746623691146-cf22b3ef7f55?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NTYxNzV8MHwxfHNlYXJjaHwzfHxjb2ZmZWUlMjBwbGFudGF0aW9uJTIwZmFybWVyJTIwbW9ybmluZ3xlbnwwfHx8fDE3NzcxOTU1OTl8MA&ixlib=rb-4.1.0&q=85",
        "description": "The most popular and highest-quality coffee species, prized for its smooth, complex flavor and aromatic profile.",
    },
    {
        "id": "robusta", "name": "Robusta (Coffea canephora)",
        "origin": "Central & West Africa", "altitude": "0-800 m", "flavor": "Strong, harsh, earthy, woody",
        "caffeine": "2.2%", "global_share": 35,
        "image": "https://images.pexels.com/photos/8469500/pexels-photo-8469500.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
        "description": "Hardy and disease-resistant, Robusta beans contain almost twice the caffeine of Arabica and a stronger, more bitter flavor.",
    },
    {
        "id": "liberica", "name": "Liberica (Coffea liberica)",
        "origin": "Liberia / Philippines", "altitude": "0-700 m", "flavor": "Smoky, woody, dark chocolate",
        "caffeine": "1.3%", "global_share": 2,
        "image": "https://images.unsplash.com/photo-1773966071301-168b46e3410a?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjY2NzV8MHwxfHNlYXJjaHwyfHxiYXJpc3RhJTIwcHJlcGFyaW5nJTIwY2FmZXxlbnwwfHx8fDE3NzcxOTU1OTl8MA&ixlib=rb-4.1.0&q=85",
        "description": "A rare and unique species with large irregular beans, mostly grown in the Philippines and Malaysia.",
    },
]

PLANTATION_STEPS = [
    {"step": 1, "title": "Soil Preparation", "description": "Test pH (ideal 5.5-6.5). Clear weeds, ensure good drainage, mix compost & organic matter.", "duration": "1-2 weeks"},
    {"step": 2, "title": "Seedling Selection", "description": "Choose disease-resistant varieties suitable for your altitude and climate.", "duration": "1 week"},
    {"step": 3, "title": "Planting", "description": "Plant 2-3 m apart in shaded conditions. Best done at start of rainy season.", "duration": "1 day per plot"},
    {"step": 4, "title": "Irrigation", "description": "Maintain consistent moisture; drip irrigation recommended in dry zones (1500-2000 mm/year).", "duration": "Ongoing"},
    {"step": 5, "title": "Fertilizer Management", "description": "Apply NPK 17-17-17 every 3-4 months. Use organic mulch to retain nutrients.", "duration": "Quarterly"},
    {"step": 6, "title": "Pest Control", "description": "Monitor for coffee berry borer & leaf rust. Use IPM with neem oil & pheromone traps.", "duration": "Ongoing"},
    {"step": 7, "title": "Pruning", "description": "Annual stumping & selective pruning to maintain plant health and yields.", "duration": "Once a year"},
    {"step": 8, "title": "Harvesting", "description": "Pick only red, ripe cherries (selective picking). 4-6 month flowering-to-harvest cycle.", "duration": "3-4 months"},
]

PROCESSING_STEPS = [
    {"step": 1, "title": "Pulping", "description": "Remove outer skin within 24 hours of harvesting using a pulping machine.", "icon": "GearSix"},
    {"step": 2, "title": "Fermentation", "description": "Ferment in tanks for 12-48 hours to break down mucilage layer.", "icon": "FlaskConical"},
    {"step": 3, "title": "Washing", "description": "Wash beans with clean water to remove residual mucilage.", "icon": "Drop"},
    {"step": 4, "title": "Drying", "description": "Sun-dry on raised beds or mechanical dryers to 10-12% moisture.", "icon": "Sun"},
    {"step": 5, "title": "Hulling", "description": "Remove parchment layer to expose green coffee beans.", "icon": "Cube"},
    {"step": 6, "title": "Sorting & Grading", "description": "Sort by size, density, color and defect count.", "icon": "Funnel"},
    {"step": 7, "title": "Roasting", "description": "Roast at 180-240°C: light, medium, or dark profiles.", "icon": "Fire"},
    {"step": 8, "title": "Packaging", "description": "Vacuum-seal in valve bags within 24h of roasting to preserve aroma.", "icon": "Package"},
]


def generate_market_history(days: int = 90):
    """Generate realistic-looking historical coffee prices in USD/lb."""
    random.seed(42)
    base = 2.10
    out = []
    today = datetime.now(timezone.utc).date()
    for i in range(days, 0, -1):
        d = today - timedelta(days=i)
        trend = 0.20 * math.sin(i / 14.0)
        seasonal = 0.10 * math.cos(i / 30.0)
        noise = random.uniform(-0.06, 0.08)
        price = round(base + trend + seasonal + noise + (days - i) * 0.003, 3)
        out.append({"date": d.isoformat(), "price": price})
    return out
