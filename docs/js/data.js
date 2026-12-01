/* Verdantia data, taken from the repository.
   Network: CourseProj.cpp setStaticGraph() (shown 1-based, as the program's menu asks for stations).
   Positions: read off metro.jpg, in its original 1668 x 1928 pixel space, where the team circled each station.
   Lines: the timetable in CourseProj.cpp runs Line 1 (10 stations, 24 km) and Line 2 (17 stations, 45 km). */
window.VD = {
  stations: {
    1: [760, 1112],
    2: [860, 1060], 6: [955, 955], 10: [1045, 865], 14: [1140, 745], 18: [1284, 585], 21: [1506, 410], 24: [1594, 214],
    3: [810, 1255], 7: [888, 1366], 11: [1054, 1440], 15: [1215, 1465], 19: [1410, 1700], 22: [1624, 1718],
    4: [638, 1162], 8: [577, 1302], 12: [600, 1445], 16: [635, 1625], 20: [560, 1850], 23: [370, 1862], 25: [72, 1740], 26: [290, 1510], 27: [62, 1202],
    5: [630, 1040], 9: [490, 880], 13: [330, 700], 17: [52, 712]
  },
  edges: [
    [1, 2, 1], [1, 3, 1], [1, 4, 1], [1, 5, 1],
    [2, 6, 2], [3, 7, 1.5], [4, 8, 2], [5, 9, 1.5],
    [6, 10, 1.5], [7, 11, 2], [8, 12, 1.5], [9, 13, 2],
    [10, 14, 2], [11, 15, 3], [12, 16, 2], [13, 17, 3],
    [14, 18, 3], [15, 19, 5], [16, 20, 3], [18, 21, 5],
    [19, 22, 4], [20, 23, 2], [21, 24, 4], [23, 25, 4],
    [25, 26, 5], [26, 27, 6]
  ],
  lines: {
    1: { name: "Line 1", stations: [17, 13, 9, 5, 1, 3, 7, 11, 15, 19, 22], code: { stations: 10, km: 24 } },
    2: { name: "Line 2", stations: [24, 21, 18, 14, 10, 6, 2, 1, 4, 8, 12, 16, 20, 23, 25, 26, 27], code: { stations: 17, km: 45 } }
  },
  fare: 6,            // rupees per km, calculateFare()
  speed: 35,          // km/h, MetroLine default
  dwell: 1,           // minutes per station
  headway: { normal: 5, peak: 3 },
  turnaround: 5,
  buffer: 1.1,
  periods: [["Normal", 6, 7, "normal"], ["Morning peak", 7, 10, "peak"], ["Normal", 10, 16, "normal"], ["Evening peak", 16, 20, "peak"], ["Normal", 20, 23, "normal"]],

  // budget.html
  city: {
    location: "Near the Malaprabha river", tz: "GMT +5:30", std: "8312", pin: "590312 to 590324, 12 post offices",
    population: "20 lakh at the start, growing 2% to 2.5% a year",
    jobs: ["IT sector", "Government officials", "Renewable energy maintenance", "Farmers", "Corporate workers", "Shop owners", "Rail operators", "Police", "Judicial sector"],
    revenue: ["Taxes", "Public transport", "Central government grants", "Renewable energy", "Tourism"],
    green: ["Promote agriculture to strengthen the land", "Energy-efficient residential areas", "Rainwater harvesting in every home", "Subsidies on EVs to cut pollution"]
  },
  budget: [
    ["Residential", 25000, "Apartments and plots for citizens; tenders go to builders"],
    ["Education, sports, arts and culture", 21000, "Schools and colleges, sports arenas, museums"],
    ["Health and family welfare", 10000, "Hospitals and pharmacies"],
    ["Public transport", 7000, "Buses, the metro system and roads"],
    ["Power", 4000, "Solar grids, windmills and storage, with Tata Power"],
    ["Corporate", 4000, "Tech parks and small shops"],
    ["Water supply", 3800, "City and farm supply, and flood control"],
    ["Network and connections", 2000, "Fibre, broadband and towers, with Jio, Airtel and Vi"],
    ["Law and judiciary", 1500, "Police stations, district and high courts"]
  ],

  // course.html and Business.html
  causes: ["Inefficient supply chain management", "Weak security for passenger data", "Route planning that makes journeys longer", "Pollution", "Uncomfortable seat allocation", "Train scheduling that causes delays", "Unfair online booking"],
  ideas: ["AI-based predictive maintenance", "Blockchain ticketing", "Real-time passenger information", "IoT track monitoring", "Dynamic pricing", "A passenger mobile app", "One database for all railway operations"],
  criteria: ["Impact", "Feasibility", "Cost-effectiveness", "Innovation"],
  ahp: ["Define the criteria", "Compare the criteria in pairs", "Compare the ideas in pairs, for each criterion", "Work out the overall priorities", "Pick the top-ranked ideas"],
  cases: [
    ["Improved supply chain network", "Sparsh, Rishi", "Dijkstra's", "trip"],
    ["Fare calculation for passengers", "Simran, Amaan", "Dijkstra's", "trip"],
    ["Enhancement of security", "Sparsh, Rishi", "Hash tables", "pass"],
    ["Route planning", "Simran, Amaan", "Prim's", "net"],
    ["Scheduling of trains", "Amaan, Simran", "Sorting", "time"],
    ["Lost and found department", "Rishi, Sparsh", "Brute-force string search, files", "lost"],
    ["Improve passenger comfort", "", "", ""]
  ],

  // technical.html
  algos: [
    ["Dijkstra's algorithm", "O(V²) with a matrix, O((V+E) log V) with a min-heap", "O(V+E)", "Supply chain, fares", "trip"],
    ["Hash tables", "O(1) average, O(n) worst", "O(n)", "Passenger security", "pass"],
    ["Prim's algorithm", "O((V+E) log V)", "O(V+E)", "Route planning", "net"],
    ["Kruskal's algorithm", "O(E log V)", "O(E+V)", "Route planning (alternative)", "net"],
    ["Sorting", "O(n log n)", "O(n) merge sort, O(log n) quicksort", "Train scheduling", "time"],
    ["Brute-force string search", "O(nm)", "O(1)", "Lost and found", "lost"],
    ["File management", "O(n)", "O(n)", "Lost and found", "lost"]
  ],

  // index.html
  team: [
    { name: "Sparsh Sunil Naik", short: "Sparsh", photo: "img/sparsh.jpg", links: [["LinkedIn", "https://www.linkedin.com/in/sparsh-naik-032362267/"], ["GitHub", "https://github.com/SparshSunilNaik"]] },
    { name: "Rishi P Kulkarni", short: "Rishi", links: [["LinkedIn", "https://www.linkedin.com/in/rishipkulkarni/"], ["GitHub", "https://github.com/geeky-rish"], ["Verdantia site", "https://geeky-rish.github.io/proj-verdantia.github.io/"]] },
    { name: "Amaanali Doddamani", short: "Amaan", links: [["LinkedIn", "https://www.linkedin.com/in/amaanali-doddamani-42b598293/"], ["GitHub", "https://github.com/AMAANALI70"], ["Verdantia site", "https://amaanali70.github.io/verdantiacity/index.html"]] },
    { name: "Simran R Kalkeri", short: "Simran", links: [["LinkedIn", "https://www.linkedin.com/in/simran-kalkeri-3078b4343/"], ["GitHub", "https://github.com/01fe23bci087"]] }
  ]
};
