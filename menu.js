const M = (n, drink, desc, tags, price, mood, color, kind, top = "") => ({
  id: n.toLowerCase().replace(/[^a-z]+/g, "-"), n, drink, desc, tags, price, mood, color, kind, top, photo: "",
});

export const MENU = [
  M("Exam Survivor", "Strong Double Espresso", "Two shots of dark roast. Cocoa, toasted nut, long finish.", "Strong • Bold • No Nonsense", 149, "Stressed", "#3a2014", "espresso"),
  M("Breakup Recovery", "Sweet Caramel Latte", "Espresso, steamed milk and house caramel. Buttery and gentle.", "Sweet • Soft • Healing", 219, "Heartbroken", "#c08a55", "glass", "caramel"),
  M("First Date Butterflies", "Strawberry Vanilla Latte", "Espresso, strawberry purée, vanilla and milk. Berry bright.", "Creamy • Dreamy • Romantic", 249, "In love", "#d9928c", "glass", "berry"),
  M("Rishta Pakka", "Coffee Affogato", "Vanilla ice cream drowned in hot espresso.", "Rich • Festive • Meetha", 229, "Celebrating", "#6b4128", "ice", "scoop"),
  M("Salary Credited", "Chocolate Mocha", "Espresso, dark chocolate, milk and cream.", "Indulgent • Rich • Treat Yourself", 259, "Celebrating", "#6e3f28", "mug", "cream"),
  M("Overthinker's Special", "Rose White Chocolate Latte", "Espresso, white chocolate, a little rose and milk.", "Floral • Soft • Calming", 269, "Overthinking", "#d8aa98", "mug", "petal"),
  M("Monday Motivation", "Iced Americano", "Double shot over cold water and ice. Crisp and clean.", "Strong • Crisp • Wake Up", 169, "Stressed", "#5a2f18", "iced"),
  M("Bestie Therapy", "Chocolate Cold Coffee", "Blended coffee, chocolate, milk and ice.", "Chill • Refreshing • Happy", 239, "Happy", "#8a5636", "iced", "cream"),
  M("Salary Pending", "Hazelnut Cappuccino", "Espresso, hazelnut and milk foam. Comfort on a budget.", "Nutty • Warm • Hopeful", 179, "Stressed", "#a96f42", "mug", "art"),
  M("Main Character", "Vanilla Iced Latte", "Espresso, vanilla bean syrup, cold milk and ice.", "Smooth • Cool • Confident", 219, "Happy", "#d3a875", "iced"),
  M("Ghar Ki Yaad", "Cinnamon Cappuccino", "Espresso, cinnamon and thick milk foam.", "Spiced • Homely • Warm", 189, "Peaceful", "#9c603a", "mug", "art"),
  M("Peace Please", "Iced Matcha Latte", "Stone-ground matcha and milk over ice. Lightly sweet.", "Calm • Fresh • Grounded", 259, "Peaceful", "#9aab6a", "iced"),
  M("Friendship", "Irish Cream Latte (no alcohol)", "Espresso, Irish cream syrup and milk. Made for sharing gossip.", "Cosy • Sweet • Chatty", 229, "Happy", "#b98558", "glass", "art"),
  M("New Beginnings", "Orange Cold Brew", "Slow-steeped coffee, fresh orange and ice.", "Bright • Zesty • Fresh Start", 239, "Peaceful", "#b5651d", "iced"),
  M("Missing Someone", "Honey Flat White", "Espresso, milk and a spoon of honey.", "Mellow • Honeyed • Tender", 209, "Heartbroken", "#bd8b58", "mug", "art"),
  M("Self Love", "Mocha Raspberry Latte", "Espresso, chocolate, raspberry and milk.", "Lush • Fruity • Deserved", 259, "In love", "#8d4a45", "glass", "berry"),
  M("Birthday", "Cookie Dough Frappé", "Coffee, cookie crumble, milk, ice and cream.", "Fun • Sweet • Party", 279, "Celebrating", "#c49364", "iced", "cream"),
  M("New Crush", "Lavender Latte", "Espresso, lavender and milk.", "Dreamy • Floral • Fluttery", 249, "In love", "#bfa0a8", "glass", "petal"),
  M("Midnight Hustle", "Salted Dark Cold Brew", "Strong cold brew, dark cocoa and a pinch of salt.", "Deep • Bold • Night Shift", 219, "Overthinking", "#2f1a10", "iced"),
];

export const SIZES = { Small: 0, Regular: 30, Large: 60 };
export const MILKS = { Dairy: 0, Soy: 40, Oat: 40, Almond: 50 };
export const SWEET = ["No sugar", "Less sweet", "Regular", "Extra sweet"];
export const ADDONS = { "Extra shot": 40, "Ice cream": 60, "Whipped cream": 30, "Caramel drizzle": 25 };
export const DESSERTS = { "Walnut brownie": 129, "Tiramisu jar": 159, "Choco-chip cookies": 99, "Berry cheesecake": 189 };
