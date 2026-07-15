🍽️ FoodRush – Delivery Time Estimator

FoodRush is a front-end web app that lets users compare simulated delivery time and cost estimates across popular food delivery platforms (Zomato, Swiggy, Zepto, Blinkit, Dunzo) based on the food item chosen, location, distance, and traffic conditions.

✨ Features


Step-based flow — Pick Food → Set Location → View Results → Order Summary, with an animated progress indicator
Food selection — searchable, category-filterable grid of 15 food items, each with its own prep time
Location & conditions input — free-text location, a distance slider (0.5–20 km), and a traffic level selector (Low / Medium / High)
Delivery estimation engine — computes ETA per app using:

Distance ÷ app's average rider speed × traffic multiplier (transit time)
Random variance per app to simulate real-world fluctuation
Food prep time + dispatch time + transit time = total ETA
Distance-based delivery fee calculation



Results panel — sortable (Fastest / Slowest / Rating / Lowest Fee) and searchable list of app cards, with the fastest option auto-highlighted
Order summary — full breakdown of the chosen app's delivery timeline (prep/dispatch/transit), cost breakdown, and app highlights (rating, rider speed, service type), with a CTA that opens the real app's website


🗂️ Project Structure

├── index.html   # Page structure & step panels
├── style.css    # Styling and layout
└── script.js    # App data, state management, estimation logic, DOM rendering

🚀 Getting Started

🧮 How Estimates Work

Each delivery app has a base speed (km/min), a variance range, a base delivery fee, and a per-km fee rate. For a given order:

transit_time = (distance / app.baseSpeedKmMin) × traffic_multiplier   (± random variance)
dispatch_time = ultra-fast apps: 1 min | others: 2–4 min (random)
total_ETA = food.prepTime + transit_time + dispatch_time
delivery_fee = app.deliveryFeeBase + (distance × app.feePerKm)

Traffic multipliers: Low = 1.0×, Medium = 1.42×, High = 1.92×


⚠️ Note: This is a simulation/demo tool. Estimates are illustrative and not pulled from live delivery app APIs.



🛠️ Tech Stack


Vanilla HTML, CSS, JavaScript (no frameworks or build step)
Google Fonts (Outfit)


📌 Possible Future Enhancements


Real API integration for live pricing/ETAs
Persisting past orders (localStorage or backend)
Map-based location picker with actual distance calculation
Dark mode toggle


📄 License

This project is open source — feel free to use and modify it. Add a license of your choice (MIT recommended) here.
