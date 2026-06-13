// Cooking times database for Timer Run - "To Cook" feature

export interface CookingItem {
  id: string;
  name: string;
  nameIt: string;
  category: 'pasta' | 'dish' | 'meat' | 'vegetables' | 'rice' | 'eggs' | 'baking';
  time: number; // in seconds
  icon: string;
  tips?: string;
  tipsIt?: string;
}

// 50 famous world dishes
export const worldDishes: CookingItem[] = [
  // Pasta
  { id: 'spaghetti', name: 'Spaghetti', nameIt: 'Spaghetti', category: 'pasta', time: 540, icon: 'restaurant', tips: 'Al dente cooking', tipsIt: 'Cottura al dente' },
  { id: 'penne', name: 'Penne', nameIt: 'Penne', category: 'pasta', time: 660, icon: 'restaurant', tips: 'Rigate takes 1 min more', tipsIt: 'Le rigate 1 min in più' },
  { id: 'fusilli', name: 'Fusilli', nameIt: 'Fusilli', category: 'pasta', time: 660, icon: 'restaurant' },
  { id: 'rigatoni', name: 'Rigatoni', nameIt: 'Rigatoni', category: 'pasta', time: 780, icon: 'restaurant' },
  { id: 'farfalle', name: 'Farfalle', nameIt: 'Farfalle', category: 'pasta', time: 660, icon: 'restaurant' },
  { id: 'linguine', name: 'Linguine', nameIt: 'Linguine', category: 'pasta', time: 540, icon: 'restaurant' },
  { id: 'tagliatelle', name: 'Tagliatelle', nameIt: 'Tagliatelle', category: 'pasta', time: 480, icon: 'restaurant', tips: 'Fresh pasta cooks faster', tipsIt: 'La pasta fresca cuoce più veloce' },
  { id: 'lasagne', name: 'Lasagne', nameIt: 'Lasagne', category: 'pasta', time: 2700, icon: 'restaurant', tips: 'Oven at 180°C', tipsIt: 'Forno a 180°C' },
  { id: 'ravioli', name: 'Ravioli', nameIt: 'Ravioli', category: 'pasta', time: 300, icon: 'restaurant', tips: 'Fresh filled pasta', tipsIt: 'Pasta fresca ripiena' },
  { id: 'tortellini', name: 'Tortellini', nameIt: 'Tortellini', category: 'pasta', time: 240, icon: 'restaurant' },
  { id: 'gnocchi', name: 'Gnocchi', nameIt: 'Gnocchi', category: 'pasta', time: 180, icon: 'restaurant', tips: 'Ready when they float', tipsIt: 'Pronti quando vengono a galla' },
  { id: 'bucatini', name: 'Bucatini', nameIt: 'Bucatini', category: 'pasta', time: 600, icon: 'restaurant' },
  { id: 'orecchiette', name: 'Orecchiette', nameIt: 'Orecchiette', category: 'pasta', time: 720, icon: 'restaurant' },
  { id: 'cannelloni', name: 'Cannelloni', nameIt: 'Cannelloni', category: 'pasta', time: 2400, icon: 'restaurant', tips: 'Oven at 180°C', tipsIt: 'Forno a 180°C' },
  { id: 'maccheroni', name: 'Macaroni', nameIt: 'Maccheroni', category: 'pasta', time: 600, icon: 'restaurant' },
  
  // World Famous Dishes
  { id: 'pizza', name: 'Pizza', nameIt: 'Pizza', category: 'baking', time: 900, icon: 'pizza', tips: 'Oven at 250°C', tipsIt: 'Forno a 250°C' },
  { id: 'risotto', name: 'Risotto', nameIt: 'Risotto', category: 'rice', time: 1200, icon: 'restaurant', tips: 'Stir constantly', tipsIt: 'Mescolare continuamente' },
  { id: 'ramen', name: 'Ramen', nameIt: 'Ramen', category: 'dish', time: 180, icon: 'restaurant', tips: 'Fresh noodles', tipsIt: 'Noodles freschi' },
  { id: 'paella', name: 'Paella', nameIt: 'Paella', category: 'rice', time: 1800, icon: 'restaurant' },
  { id: 'sushi', name: 'Sushi Rice', nameIt: 'Riso per Sushi', category: 'rice', time: 1200, icon: 'restaurant' },
  { id: 'pad-thai', name: 'Pad Thai', nameIt: 'Pad Thai', category: 'dish', time: 600, icon: 'restaurant' },
  { id: 'curry', name: 'Curry', nameIt: 'Curry', category: 'dish', time: 1800, icon: 'restaurant' },
  { id: 'tacos', name: 'Tacos', nameIt: 'Tacos', category: 'dish', time: 900, icon: 'restaurant' },
  { id: 'burger', name: 'Hamburger', nameIt: 'Hamburger', category: 'meat', time: 480, icon: 'fast-food', tips: 'Medium rare', tipsIt: 'Al sangue' },
  { id: 'steak', name: 'Steak', nameIt: 'Bistecca', category: 'meat', time: 360, icon: 'restaurant', tips: 'Medium rare 3min per side', tipsIt: '3 min per lato al sangue' },
  { id: 'fish-fillet', name: 'Fish Fillet', nameIt: 'Filetto di Pesce', category: 'meat', time: 480, icon: 'fish' },
  { id: 'chicken-breast', name: 'Chicken Breast', nameIt: 'Petto di Pollo', category: 'meat', time: 900, icon: 'restaurant' },
  { id: 'roast-chicken', name: 'Roast Chicken', nameIt: 'Pollo Arrosto', category: 'meat', time: 5400, icon: 'restaurant', tips: 'Oven at 180°C', tipsIt: 'Forno a 180°C' },
  { id: 'pork-chop', name: 'Pork Chop', nameIt: 'Costoletta di Maiale', category: 'meat', time: 600, icon: 'restaurant' },
  
  // Eggs
  { id: 'soft-boiled-egg', name: 'Soft Boiled Egg', nameIt: 'Uovo alla Coque', category: 'eggs', time: 240, icon: 'egg' },
  { id: 'medium-boiled-egg', name: 'Medium Boiled Egg', nameIt: 'Uovo Bazzotto', category: 'eggs', time: 360, icon: 'egg' },
  { id: 'hard-boiled-egg', name: 'Hard Boiled Egg', nameIt: 'Uovo Sodo', category: 'eggs', time: 600, icon: 'egg' },
  { id: 'scrambled-eggs', name: 'Scrambled Eggs', nameIt: 'Uova Strapazzate', category: 'eggs', time: 180, icon: 'egg' },
  { id: 'omelette', name: 'Omelette', nameIt: 'Frittata', category: 'eggs', time: 300, icon: 'egg' },
  { id: 'poached-egg', name: 'Poached Egg', nameIt: 'Uovo in Camicia', category: 'eggs', time: 240, icon: 'egg' },
  
  // Vegetables
  { id: 'broccoli', name: 'Broccoli', nameIt: 'Broccoli', category: 'vegetables', time: 300, icon: 'leaf' },
  { id: 'carrots', name: 'Carrots', nameIt: 'Carote', category: 'vegetables', time: 480, icon: 'leaf' },
  { id: 'potatoes-boiled', name: 'Boiled Potatoes', nameIt: 'Patate Lesse', category: 'vegetables', time: 1200, icon: 'leaf' },
  { id: 'asparagus', name: 'Asparagus', nameIt: 'Asparagi', category: 'vegetables', time: 300, icon: 'leaf' },
  { id: 'green-beans', name: 'Green Beans', nameIt: 'Fagiolini', category: 'vegetables', time: 420, icon: 'leaf' },
  { id: 'corn', name: 'Corn on the Cob', nameIt: 'Pannocchia', category: 'vegetables', time: 600, icon: 'leaf' },
  { id: 'spinach', name: 'Spinach', nameIt: 'Spinaci', category: 'vegetables', time: 180, icon: 'leaf' },
  { id: 'zucchini', name: 'Zucchini', nameIt: 'Zucchine', category: 'vegetables', time: 360, icon: 'leaf' },
  
  // Rice & Grains
  { id: 'white-rice', name: 'White Rice', nameIt: 'Riso Bianco', category: 'rice', time: 1200, icon: 'restaurant' },
  { id: 'brown-rice', name: 'Brown Rice', nameIt: 'Riso Integrale', category: 'rice', time: 2700, icon: 'restaurant' },
  { id: 'basmati', name: 'Basmati Rice', nameIt: 'Riso Basmati', category: 'rice', time: 900, icon: 'restaurant' },
  { id: 'quinoa', name: 'Quinoa', nameIt: 'Quinoa', category: 'rice', time: 900, icon: 'restaurant' },
  { id: 'couscous', name: 'Couscous', nameIt: 'Cous Cous', category: 'rice', time: 300, icon: 'restaurant' },
  
  // Baking
  { id: 'cake', name: 'Cake', nameIt: 'Torta', category: 'baking', time: 2100, icon: 'cafe', tips: 'Oven at 180°C', tipsIt: 'Forno a 180°C' },
  { id: 'cookies', name: 'Cookies', nameIt: 'Biscotti', category: 'baking', time: 720, icon: 'cafe', tips: 'Oven at 175°C', tipsIt: 'Forno a 175°C' },
  { id: 'bread', name: 'Bread', nameIt: 'Pane', category: 'baking', time: 2400, icon: 'cafe', tips: 'Oven at 200°C', tipsIt: 'Forno a 200°C' },
  { id: 'croissant', name: 'Croissant', nameIt: 'Cornetto', category: 'baking', time: 900, icon: 'cafe', tips: 'Oven at 190°C', tipsIt: 'Forno a 190°C' },
];

// Categories with colors and icons
export const cookingCategories = [
  { id: 'all', name: 'All', nameIt: 'Tutti', icon: 'restaurant', color: '#8B5CF6' },
  { id: 'pasta', name: 'Pasta', nameIt: 'Pasta', icon: 'restaurant', color: '#F97316' },
  { id: 'dish', name: 'Dishes', nameIt: 'Piatti', icon: 'fast-food', color: '#EF4444' },
  { id: 'meat', name: 'Meat & Fish', nameIt: 'Carne e Pesce', icon: 'fish', color: '#10B981' },
  { id: 'vegetables', name: 'Vegetables', nameIt: 'Verdure', icon: 'leaf', color: '#22C55E' },
  { id: 'rice', name: 'Rice & Grains', nameIt: 'Riso e Cereali', icon: 'restaurant', color: '#F59E0B' },
  { id: 'eggs', name: 'Eggs', nameIt: 'Uova', icon: 'egg', color: '#FCD34D' },
  { id: 'baking', name: 'Baking', nameIt: 'Forno', icon: 'cafe', color: '#EC4899' },
];
