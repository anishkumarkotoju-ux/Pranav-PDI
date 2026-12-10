export interface IndianVehicleCatalogItem {
  id: string;
  category: 'Car & SUV' | 'Two-Wheeler';
  manufacturer: string;
  model: string;
  variants: string[];
  fuelTypes: string[];
}

export const INDIAN_VEHICLES_CATALOG: IndianVehicleCatalogItem[] = [
  // Maruti Suzuki
  { id: 'ms-alto-k10', category: 'Car & SUV', manufacturer: 'Maruti Suzuki', model: 'Alto K10', variants: ['Std', 'LXi', 'VXi', 'VXi+'], fuelTypes: ['Petrol', 'CNG'] },
  { id: 'ms-spresso', category: 'Car & SUV', manufacturer: 'Maruti Suzuki', model: 'S-Presso', variants: ['Std', 'LXi', 'VXi', 'VXi+'], fuelTypes: ['Petrol', 'CNG'] },
  { id: 'ms-celerio', category: 'Car & SUV', manufacturer: 'Maruti Suzuki', model: 'Celerio', variants: ['LXi', 'VXi', 'ZXi', 'ZXi+'], fuelTypes: ['Petrol', 'CNG'] },
  { id: 'ms-wagonr', category: 'Car & SUV', manufacturer: 'Maruti Suzuki', model: 'Wagon R', variants: ['LXi', 'VXi', 'ZXi', 'ZXi+'], fuelTypes: ['Petrol', 'CNG'] },
  { id: 'ms-swift', category: 'Car & SUV', manufacturer: 'Maruti Suzuki', model: 'Swift', variants: ['LXi', 'VXi', 'VXi (O)', 'ZXi', 'ZXi+'], fuelTypes: ['Petrol', 'CNG'] },
  { id: 'ms-dzire', category: 'Car & SUV', manufacturer: 'Maruti Suzuki', model: 'Dzire', variants: ['LXi', 'VXi', 'ZXi', 'ZXi+'], fuelTypes: ['Petrol', 'CNG'] },
  { id: 'ms-baleno', category: 'Car & SUV', manufacturer: 'Maruti Suzuki', model: 'Baleno', variants: ['Sigma', 'Delta', 'Zeta', 'Alpha'], fuelTypes: ['Petrol', 'CNG'] },
  { id: 'ms-ignis', category: 'Car & SUV', manufacturer: 'Maruti Suzuki', model: 'Ignis', variants: ['Sigma', 'Delta', 'Zeta', 'Alpha'], fuelTypes: ['Petrol'] },
  { id: 'ms-fronx', category: 'Car & SUV', manufacturer: 'Maruti Suzuki', model: 'Fronx', variants: ['Sigma', 'Delta', 'Delta+', 'Zeta', 'Alpha'], fuelTypes: ['Petrol', 'CNG'] },
  { id: 'ms-brezza', category: 'Car & SUV', manufacturer: 'Maruti Suzuki', model: 'Brezza', variants: ['LXi', 'VXi', 'ZXi', 'ZXi+'], fuelTypes: ['Petrol', 'CNG'] },
  { id: 'ms-ertiga', category: 'Car & SUV', manufacturer: 'Maruti Suzuki', model: 'Ertiga', variants: ['LXi', 'VXi', 'ZXi', 'ZXi+'], fuelTypes: ['Petrol', 'CNG'] },
  { id: 'ms-xl6', category: 'Car & SUV', manufacturer: 'Maruti Suzuki', model: 'XL6', variants: ['Zeta', 'Alpha', 'Alpha+'], fuelTypes: ['Petrol', 'CNG'] },
  { id: 'ms-ciaz', category: 'Car & SUV', manufacturer: 'Maruti Suzuki', model: 'Ciaz', variants: ['Sigma', 'Delta', 'Zeta', 'Alpha'], fuelTypes: ['Petrol'] },
  { id: 'ms-grand-vitara', category: 'Car & SUV', manufacturer: 'Maruti Suzuki', model: 'Grand Vitara', variants: ['Sigma', 'Delta', 'Zeta', 'Alpha', 'Zeta+', 'Alpha+'], fuelTypes: ['Petrol', 'Hybrid', 'CNG'] },
  { id: 'ms-jimny', category: 'Car & SUV', manufacturer: 'Maruti Suzuki', model: 'Jimny', variants: ['Zeta', 'Alpha'], fuelTypes: ['Petrol'] },
  { id: 'ms-invicto', category: 'Car & SUV', manufacturer: 'Maruti Suzuki', model: 'Invicto', variants: ['Zeta+', 'Alpha+'], fuelTypes: ['Hybrid'] },
  { id: 'ms-evitara', category: 'Car & SUV', manufacturer: 'Maruti Suzuki', model: 'e Vitara', variants: ['Delta', 'Zeta', 'Alpha'], fuelTypes: ['Electric'] },

  // Hyundai
  { id: 'hy-i10-nios', category: 'Car & SUV', manufacturer: 'Hyundai', model: 'Grand i10 Nios', variants: ['Era', 'Magna', 'Sportz', 'Asta'], fuelTypes: ['Petrol', 'CNG'] },
  { id: 'hy-i20', category: 'Car & SUV', manufacturer: 'Hyundai', model: 'i20', variants: ['Era', 'Magna', 'Sportz', 'Asta', 'Asta (O)'], fuelTypes: ['Petrol'] },
  { id: 'hy-i20-nline', category: 'Car & SUV', manufacturer: 'Hyundai', model: 'i20 N Line', variants: ['N6', 'N8'], fuelTypes: ['Petrol'] },
  { id: 'hy-aura', category: 'Car & SUV', manufacturer: 'Hyundai', model: 'Aura', variants: ['E', 'S', 'SX', 'SX (O)'], fuelTypes: ['Petrol', 'CNG'] },
  { id: 'hy-exter', category: 'Car & SUV', manufacturer: 'Hyundai', model: 'Exter', variants: ['EX', 'S', 'SX', 'SX (O)', 'SX (O) Connect'], fuelTypes: ['Petrol', 'CNG'] },
  { id: 'hy-venue', category: 'Car & SUV', manufacturer: 'Hyundai', model: 'Venue', variants: ['E', 'S', 'S+', 'SX', 'SX (O)'], fuelTypes: ['Petrol', 'Diesel'] },
  { id: 'hy-creta', category: 'Car & SUV', manufacturer: 'Hyundai', model: 'Creta', variants: ['E', 'EX', 'S', 'S (O)', 'SX', 'SX Tech', 'SX (O)'], fuelTypes: ['Petrol', 'Diesel'] },
  { id: 'hy-creta-ev', category: 'Car & SUV', manufacturer: 'Hyundai', model: 'Creta Electric', variants: ['Executive', 'Smart', 'Premium', 'Excellence'], fuelTypes: ['Electric'] },
  { id: 'hy-alcazar', category: 'Car & SUV', manufacturer: 'Hyundai', model: 'Alcazar', variants: ['Executive', 'Prestige', 'Platinum', 'Signature'], fuelTypes: ['Petrol', 'Diesel'] },
  { id: 'hy-verna', category: 'Car & SUV', manufacturer: 'Hyundai', model: 'Verna', variants: ['EX', 'S', 'SX', 'SX (O)'], fuelTypes: ['Petrol'] },
  { id: 'hy-tucson', category: 'Car & SUV', manufacturer: 'Hyundai', model: 'Tucson', variants: ['Platinum', 'Signature'], fuelTypes: ['Petrol', 'Diesel'] },
  { id: 'hy-ioniq5', category: 'Car & SUV', manufacturer: 'Hyundai', model: 'Ioniq 5', variants: ['RWD Long Range'], fuelTypes: ['Electric'] },

  // Tata Motors
  { id: 'ta-tiago', category: 'Car & SUV', manufacturer: 'Tata', model: 'Tiago', variants: ['XE', 'XM', 'XT', 'XZ', 'XZ+'], fuelTypes: ['Petrol', 'CNG'] },
  { id: 'ta-tiago-ev', category: 'Car & SUV', manufacturer: 'Tata', model: 'Tiago.ev', variants: ['XE', 'XT', 'XZ+', 'XZ+ Tech Lux'], fuelTypes: ['Electric'] },
  { id: 'ta-tigor', category: 'Car & SUV', manufacturer: 'Tata', model: 'Tigor', variants: ['XM', 'XT', 'XZ', 'XZ+'], fuelTypes: ['Petrol', 'CNG'] },
  { id: 'ta-tigor-ev', category: 'Car & SUV', manufacturer: 'Tata', model: 'Tigor.ev', variants: ['XE', 'XT', 'XZ+', 'XZ+ Lux'], fuelTypes: ['Electric'] },
  { id: 'ta-altroz', category: 'Car & SUV', manufacturer: 'Tata', model: 'Altroz', variants: ['XE', 'XM+', 'XT', 'XZ', 'XZ+ S', 'Racer'], fuelTypes: ['Petrol', 'Diesel', 'CNG'] },
  { id: 'ta-punch', category: 'Car & SUV', manufacturer: 'Tata', model: 'Punch', variants: ['Pure', 'Adventure', 'Accomplished', 'Creative'], fuelTypes: ['Petrol', 'CNG'] },
  { id: 'ta-punch-ev', category: 'Car & SUV', manufacturer: 'Tata', model: 'Punch.ev', variants: ['Smart', 'Adventure', 'Empowered', 'Empowered+'], fuelTypes: ['Electric'] },
  { id: 'ta-nexon', category: 'Car & SUV', manufacturer: 'Tata', model: 'Nexon', variants: ['Smart', 'Pure', 'Creative', 'Fearless', 'Fearless+'], fuelTypes: ['Petrol', 'Diesel', 'CNG'] },
  { id: 'ta-nexon-ev', category: 'Car & SUV', manufacturer: 'Tata', model: 'Nexon.ev', variants: ['Creative', 'Fearless', 'Empowered', 'Empowered+'], fuelTypes: ['Electric'] },
  { id: 'ta-curvv', category: 'Car & SUV', manufacturer: 'Tata', model: 'Curvv', variants: ['Smart', 'Pure+', 'Creative', 'Accomplished'], fuelTypes: ['Petrol', 'Diesel'] },
  { id: 'ta-curvv-ev', category: 'Car & SUV', manufacturer: 'Tata', model: 'Curvv.ev', variants: ['Creative', 'Accomplished', 'Empowered+'], fuelTypes: ['Electric'] },
  { id: 'ta-harrier', category: 'Car & SUV', manufacturer: 'Tata', model: 'Harrier', variants: ['Smart', 'Pure', 'Adventure', 'Fearless'], fuelTypes: ['Diesel'] },
  { id: 'ta-safari', category: 'Car & SUV', manufacturer: 'Tata', model: 'Safari', variants: ['Smart', 'Pure', 'Adventure', 'Accomplished'], fuelTypes: ['Diesel'] },

  // Mahindra
  { id: 'ma-bolero', category: 'Car & SUV', manufacturer: 'Mahindra', model: 'Bolero', variants: ['B4', 'B6', 'B6 (O)'], fuelTypes: ['Diesel'] },
  { id: 'ma-bolero-neo', category: 'Car & SUV', manufacturer: 'Mahindra', model: 'Bolero Neo', variants: ['N4', 'N8', 'N10', 'N10 (O)'], fuelTypes: ['Diesel'] },
  { id: 'ma-xuv3xo', category: 'Car & SUV', manufacturer: 'Mahindra', model: 'XUV 3XO', variants: ['MX1', 'MX2', 'MX3', 'AX5', 'AX7', 'AX7 L'], fuelTypes: ['Petrol', 'Diesel'] },
  { id: 'ma-xuv400', category: 'Car & SUV', manufacturer: 'Mahindra', model: 'XUV400 EV', variants: ['EC Pro', 'EL Pro'], fuelTypes: ['Electric'] },
  { id: 'ma-thar', category: 'Car & SUV', manufacturer: 'Mahindra', model: 'Thar', variants: ['AX (O)', 'LX'], fuelTypes: ['Petrol', 'Diesel'] },
  { id: 'ma-thar-roxx', category: 'Car & SUV', manufacturer: 'Mahindra', model: 'Thar Roxx', variants: ['MX1', 'MX3', 'MX5', 'AX3 L', 'AX5 L', 'AX7 L'], fuelTypes: ['Petrol', 'Diesel'] },
  { id: 'ma-scorpio-classic', category: 'Car & SUV', manufacturer: 'Mahindra', model: 'Scorpio Classic', variants: ['S', 'S11'], fuelTypes: ['Diesel'] },
  { id: 'ma-scorpion', category: 'Car & SUV', manufacturer: 'Mahindra', model: 'Scorpio-N', variants: ['Z2', 'Z4', 'Z6', 'Z8', 'Z8 L'], fuelTypes: ['Petrol', 'Diesel'] },
  { id: 'ma-xuv700', category: 'Car & SUV', manufacturer: 'Mahindra', model: 'XUV700', variants: ['MX', 'AX3', 'AX5', 'AX7', 'AX7 L'], fuelTypes: ['Petrol', 'Diesel'] },
  { id: 'ma-be6', category: 'Car & SUV', manufacturer: 'Mahindra', model: 'BE 6', variants: ['Pack One', 'Pack Two', 'Pack Three'], fuelTypes: ['Electric'] },
  { id: 'ma-xev9e', category: 'Car & SUV', manufacturer: 'Mahindra', model: 'XEV 9e', variants: ['Pack One', 'Pack Two', 'Pack Three'], fuelTypes: ['Electric'] },

  // Kia
  { id: 'ki-sonet', category: 'Car & SUV', manufacturer: 'Kia', model: 'Sonet', variants: ['HTE', 'HTK', 'HTK+', 'HTX', 'GTX+', 'X-Line'], fuelTypes: ['Petrol', 'Diesel'] },
  { id: 'ki-syros', category: 'Car & SUV', manufacturer: 'Kia', model: 'Syros', variants: ['HTK', 'HTK+', 'HTX', 'HTX+', 'HTX+ (O)'], fuelTypes: ['Petrol', 'Diesel'] },
  { id: 'ki-seltos', category: 'Car & SUV', manufacturer: 'Kia', model: 'Seltos', variants: ['HTE', 'HTK', 'HTK+', 'HTX', 'GTX+', 'X-Line'], fuelTypes: ['Petrol', 'Diesel'] },
  { id: 'ki-carens', category: 'Car & SUV', manufacturer: 'Kia', model: 'Carens', variants: ['Premium', 'Prestige', 'Luxury', 'Luxury Plus', 'X-Line'], fuelTypes: ['Petrol', 'Diesel'] },
  { id: 'ki-carnival', category: 'Car & SUV', manufacturer: 'Kia', model: 'Carnival', variants: ['Limousine', 'Limousine Plus'], fuelTypes: ['Diesel'] },
  { id: 'ki-ev6', category: 'Car & SUV', manufacturer: 'Kia', model: 'EV6', variants: ['GT Line RWD', 'GT Line AWD'], fuelTypes: ['Electric'] },

  // Toyota
  { id: 'to-glanza', category: 'Car & SUV', manufacturer: 'Toyota', model: 'Glanza', variants: ['E', 'S', 'G', 'V'], fuelTypes: ['Petrol', 'CNG'] },
  { id: 'to-taisor', category: 'Car & SUV', manufacturer: 'Toyota', model: 'Urban Cruiser Taisor', variants: ['E', 'S', 'S+', 'G', 'V'], fuelTypes: ['Petrol', 'CNG'] },
  { id: 'to-rumion', category: 'Car & SUV', manufacturer: 'Toyota', model: 'Rumion', variants: ['S', 'G', 'V'], fuelTypes: ['Petrol', 'CNG'] },
  { id: 'to-hyryder', category: 'Car & SUV', manufacturer: 'Toyota', model: 'Urban Cruiser Hyryder', variants: ['E', 'S', 'G', 'V'], fuelTypes: ['Petrol', 'Hybrid', 'CNG'] },
  { id: 'to-innova-crysta', category: 'Car & SUV', manufacturer: 'Toyota', model: 'Innova Crysta', variants: ['GX', 'GX+', 'VX', 'ZX'], fuelTypes: ['Diesel'] },
  { id: 'to-innova-hycross', category: 'Car & SUV', manufacturer: 'Toyota', model: 'Innova Hycross', variants: ['GX', 'GX (O)', 'VX', 'ZX', 'ZX (O)'], fuelTypes: ['Petrol', 'Hybrid'] },
  { id: 'to-fortuner', category: 'Car & SUV', manufacturer: 'Toyota', model: 'Fortuner', variants: ['4x2', '4x4', 'Legender', 'GR-S'], fuelTypes: ['Petrol', 'Diesel'] },
  { id: 'to-hilux', category: 'Car & SUV', manufacturer: 'Toyota', model: 'Hilux', variants: ['Std', 'High'], fuelTypes: ['Diesel'] },
  { id: 'to-camry', category: 'Car & SUV', manufacturer: 'Toyota', model: 'Camry', variants: ['Elegance'], fuelTypes: ['Hybrid'] },

  // Honda
  { id: 'ho-amaze', category: 'Car & SUV', manufacturer: 'Honda', model: 'Amaze', variants: ['V', 'VX', 'ZX'], fuelTypes: ['Petrol'] },
  { id: 'ho-city', category: 'Car & SUV', manufacturer: 'Honda', model: 'City', variants: ['SV', 'V', 'VX', 'ZX'], fuelTypes: ['Petrol'] },
  { id: 'ho-city-hev', category: 'Car & SUV', manufacturer: 'Honda', model: 'City e:HEV', variants: ['V', 'ZX'], fuelTypes: ['Hybrid'] },
  { id: 'ho-elevate', category: 'Car & SUV', manufacturer: 'Honda', model: 'Elevate', variants: ['SV', 'V', 'VX', 'ZX'], fuelTypes: ['Petrol'] },

  // MG Motor
  { id: 'mg-comet', category: 'Car & SUV', manufacturer: 'MG', model: 'Comet EV', variants: ['Executive', 'Excite', 'Exclusive'], fuelTypes: ['Electric'] },
  { id: 'mg-windsor', category: 'Car & SUV', manufacturer: 'MG', model: 'Windsor EV', variants: ['Excite', 'Exclusive', 'Essence'], fuelTypes: ['Electric'] },
  { id: 'mg-astor', category: 'Car & SUV', manufacturer: 'MG', model: 'Astor', variants: ['Sprint', 'Shine', 'Select', 'Sharp Pro', 'Savvy Pro'], fuelTypes: ['Petrol'] },
  { id: 'mg-hector', category: 'Car & SUV', manufacturer: 'MG', model: 'Hector', variants: ['Style', 'Shine Pro', 'Select Pro', 'Smart Pro', 'Sharp Pro', 'Savvy Pro'], fuelTypes: ['Petrol', 'Diesel'] },
  { id: 'mg-hector-plus', category: 'Car & SUV', manufacturer: 'MG', model: 'Hector Plus', variants: ['Select Pro', 'Smart Pro', 'Sharp Pro', 'Savvy Pro'], fuelTypes: ['Petrol', 'Diesel'] },
  { id: 'mg-zs-ev', category: 'Car & SUV', manufacturer: 'MG', model: 'ZS EV', variants: ['Executive', 'Excite Pro', 'Exclusive Plus', 'Essence'], fuelTypes: ['Electric'] },
  { id: 'mg-gloster', category: 'Car & SUV', manufacturer: 'MG', model: 'Gloster', variants: ['Sharp', 'Savvy'], fuelTypes: ['Diesel'] },

  // Skoda & Volkswagen
  { id: 'sk-kylaq', category: 'Car & SUV', manufacturer: 'Skoda', model: 'Kylaq', variants: ['Classic', 'Signature', 'Signature+', 'Prestige'], fuelTypes: ['Petrol'] },
  { id: 'sk-kushaq', category: 'Car & SUV', manufacturer: 'Skoda', model: 'Kushaq', variants: ['Classic', 'Signature', 'Monte Carlo', 'Prestige'], fuelTypes: ['Petrol'] },
  { id: 'sk-slavia', category: 'Car & SUV', manufacturer: 'Skoda', model: 'Slavia', variants: ['Classic', 'Signature', 'Monte Carlo', 'Prestige'], fuelTypes: ['Petrol'] },
  { id: 'sk-kodiaq', category: 'Car & SUV', manufacturer: 'Skoda', model: 'Kodiaq', variants: ['L&K'], fuelTypes: ['Petrol'] },
  { id: 'vw-taigun', category: 'Car & SUV', manufacturer: 'Volkswagen', model: 'Taigun', variants: ['Comfortline', 'Highline', 'Topline', 'GT', 'GT Plus'], fuelTypes: ['Petrol'] },
  { id: 'vw-virtus', category: 'Car & SUV', manufacturer: 'Volkswagen', model: 'Virtus', variants: ['Comfortline', 'Highline', 'Topline', 'GT', 'GT Plus'], fuelTypes: ['Petrol'] },
  { id: 'vw-tiguan', category: 'Car & SUV', manufacturer: 'Volkswagen', model: 'Tiguan', variants: ['Elegance'], fuelTypes: ['Petrol'] },
  { id: 'vw-polo', category: 'Car & SUV', manufacturer: 'Volkswagen', model: 'Polo', variants: ['Trendline', 'Comfortline', 'Highline Plus', 'GT TSI'], fuelTypes: ['Petrol', 'Diesel'] },

  // Renault, Nissan, Citroen, Jeep, BYD, Force, Isuzu
  { id: 're-kwid', category: 'Car & SUV', manufacturer: 'Renault', model: 'Kwid', variants: ['RXE', 'RXL (O)', 'RXT', 'Climber'], fuelTypes: ['Petrol'] },
  { id: 're-triber', category: 'Car & SUV', manufacturer: 'Renault', model: 'Triber', variants: ['RXE', 'RXL', 'RXT', 'RXZ'], fuelTypes: ['Petrol'] },
  { id: 're-kiger', category: 'Car & SUV', manufacturer: 'Renault', model: 'Kiger', variants: ['RXE', 'RXL', 'RXT (O)', 'RXZ'], fuelTypes: ['Petrol'] },
  { id: 'ni-magnite', category: 'Car & SUV', manufacturer: 'Nissan', model: 'Magnite', variants: ['Visia', 'Visia+', 'Acenta', 'N-Connecta', 'Tekna', 'Tekna+'], fuelTypes: ['Petrol'] },
  { id: 'ci-c3', category: 'Car & SUV', manufacturer: 'Citroen', model: 'C3', variants: ['Live', 'Feel', 'Shine'], fuelTypes: ['Petrol'] },
  { id: 'ci-ec3', category: 'Car & SUV', manufacturer: 'Citroen', model: 'eC3', variants: ['Live', 'Feel', 'Shine'], fuelTypes: ['Electric'] },
  { id: 'ci-basalt', category: 'Car & SUV', manufacturer: 'Citroen', model: 'Basalt', variants: ['You', 'Plus', 'Max'], fuelTypes: ['Petrol'] },
  { id: 'ci-aircross', category: 'Car & SUV', manufacturer: 'Citroen', model: 'Aircross', variants: ['You', 'Plus', 'Max'], fuelTypes: ['Petrol'] },
  { id: 'je-compass', category: 'Car & SUV', manufacturer: 'Jeep', model: 'Compass', variants: ['Sport', 'Longitude', 'Limited (O)', 'Model S'], fuelTypes: ['Diesel'] },
  { id: 'je-meridian', category: 'Car & SUV', manufacturer: 'Jeep', model: 'Meridian', variants: ['Longitude', 'Limited (O)', 'Overland'], fuelTypes: ['Diesel'] },
  { id: 'byd-atto3', category: 'Car & SUV', manufacturer: 'BYD', model: 'Atto 3', variants: ['Dynamic', 'Premium', 'Superior'], fuelTypes: ['Electric'] },
  { id: 'byd-seal', category: 'Car & SUV', manufacturer: 'BYD', model: 'Seal', variants: ['Dynamic', 'Premium', 'Performance'], fuelTypes: ['Electric'] },
  { id: 'byd-emax7', category: 'Car & SUV', manufacturer: 'BYD', model: 'eMAX 7', variants: ['Premium', 'Superior'], fuelTypes: ['Electric'] },
  { id: 'fm-gurkha', category: 'Car & SUV', manufacturer: 'Force Motors', model: 'Gurkha', variants: ['3-Door', '5-Door'], fuelTypes: ['Diesel'] },
  { id: 'is-vcross', category: 'Car & SUV', manufacturer: 'Isuzu', model: 'D-Max V-Cross', variants: ['Z 4x2', 'Z 4x4', 'Z Prestige'], fuelTypes: ['Diesel'] },

  // Luxury Cars (India)
  { id: 'bm-3lwb', category: 'Car & SUV', manufacturer: 'BMW', model: '3 Series Gran Limousine', variants: ['330Li M Sport', '320Ld M Sport'], fuelTypes: ['Petrol', 'Diesel'] },
  { id: 'bm-x1', category: 'Car & SUV', manufacturer: 'BMW', model: 'X1', variants: ['sDrive18i M Sport', 'sDrive18d M Sport'], fuelTypes: ['Petrol', 'Diesel'] },
  { id: 'bm-x3', category: 'Car & SUV', manufacturer: 'BMW', model: 'X3', variants: ['xDrive20 M Sport', 'xDrive20d M Sport'], fuelTypes: ['Petrol', 'Diesel'] },
  { id: 'mb-cclass', category: 'Car & SUV', manufacturer: 'Mercedes-Benz', model: 'C-Class', variants: ['C 200', 'C 220d', 'C 300 AMG Line'], fuelTypes: ['Petrol', 'Diesel'] },
  { id: 'mb-eclass', category: 'Car & SUV', manufacturer: 'Mercedes-Benz', model: 'E-Class LWB', variants: ['E 200', 'E 220d', 'E 450 4MATIC'], fuelTypes: ['Petrol', 'Diesel'] },
  { id: 'mb-gla', category: 'Car & SUV', manufacturer: 'Mercedes-Benz', model: 'GLA', variants: ['GLA 200', 'GLA 220d 4MATIC'], fuelTypes: ['Petrol', 'Diesel'] },
  { id: 'mb-glc', category: 'Car & SUV', manufacturer: 'Mercedes-Benz', model: 'GLC', variants: ['GLC 300 4MATIC', 'GLC 220d 4MATIC'], fuelTypes: ['Petrol', 'Diesel'] },
  { id: 'au-a4', category: 'Car & SUV', manufacturer: 'Audi', model: 'A4', variants: ['Premium', 'Premium Plus', 'Technology'], fuelTypes: ['Petrol'] },
  { id: 'au-q3', category: 'Car & SUV', manufacturer: 'Audi', model: 'Q3', variants: ['Premium Plus', 'Technology', 'Bold Edition'], fuelTypes: ['Petrol'] },
  { id: 'au-q5', category: 'Car & SUV', manufacturer: 'Audi', model: 'Q5', variants: ['Premium Plus', 'Technology'], fuelTypes: ['Petrol'] },
  { id: 'vo-xc60', category: 'Car & SUV', manufacturer: 'Volvo', model: 'XC60', variants: ['B5 Ultimate'], fuelTypes: ['Hybrid'] },
  { id: 'lr-defender', category: 'Car & SUV', manufacturer: 'Land Rover', model: 'Defender', variants: ['90', '110', '130'], fuelTypes: ['Petrol', 'Diesel'] },

  // Popular Indian Two-Wheelers
  { id: 'tw-ho-activa', category: 'Two-Wheeler', manufacturer: 'Honda Two-Wheelers', model: 'Activa 6G', variants: ['Std', 'DLX', 'H-Smart'], fuelTypes: ['Petrol'] },
  { id: 'tw-ho-shine', category: 'Two-Wheeler', manufacturer: 'Honda Two-Wheelers', model: 'Shine 125', variants: ['Drum', 'Disc'], fuelTypes: ['Petrol'] },
  { id: 'tw-ho-cb350', category: 'Two-Wheeler', manufacturer: 'Honda Two-Wheelers', model: "H'ness CB350", variants: ['DLX', 'DLX Pro', 'DLX Pro Chrome'], fuelTypes: ['Petrol'] },
  { id: 'tw-he-splendor', category: 'Two-Wheeler', manufacturer: 'Hero MotoCorp', model: 'Splendor+', variants: ['Drum', 'i3S', 'XTEC'], fuelTypes: ['Petrol'] },
  { id: 'tw-he-xpulse', category: 'Two-Wheeler', manufacturer: 'Hero MotoCorp', model: 'Xpulse 200 4V', variants: ['Standard', 'Pro'], fuelTypes: ['Petrol'] },
  { id: 'tw-tv-jupiter', category: 'Two-Wheeler', manufacturer: 'TVS', model: 'Jupiter 110 / 125', variants: ['Drum', 'Disc', 'SmartXonnect'], fuelTypes: ['Petrol'] },
  { id: 'tw-tv-apache160', category: 'Two-Wheeler', manufacturer: 'TVS', model: 'Apache RTR 160 4V', variants: ['Single Disc', 'Dual Channel ABS'], fuelTypes: ['Petrol'] },
  { id: 'tw-tv-iqube', category: 'Two-Wheeler', manufacturer: 'TVS', model: 'iQube', variants: ['2.2 kWh', '3.4 kWh', 'S', 'ST'], fuelTypes: ['Electric'] },
  { id: 'tw-ba-pulsar', category: 'Two-Wheeler', manufacturer: 'Bajaj', model: 'Pulsar N160 / NS200', variants: ['Single Channel ABS', 'Dual Channel ABS'], fuelTypes: ['Petrol'] },
  { id: 'tw-ba-chetak', category: 'Two-Wheeler', manufacturer: 'Bajaj', model: 'Chetak EV', variants: ['2903', '3501', '3502'], fuelTypes: ['Electric'] },
  { id: 'tw-re-classic', category: 'Two-Wheeler', manufacturer: 'Royal Enfield', model: 'Classic 350', variants: ['Heritage', 'Medallion', 'Signals', 'Dark', 'Emerald'], fuelTypes: ['Petrol'] },
  { id: 'tw-re-hunter', category: 'Two-Wheeler', manufacturer: 'Royal Enfield', model: 'Hunter 350', variants: ['Retro', 'Metro', 'Metro Rebel'], fuelTypes: ['Petrol'] },
  { id: 'tw-re-himalayan', category: 'Two-Wheeler', manufacturer: 'Royal Enfield', model: 'Himalayan 450', variants: ['Base', 'Pass', 'Summit'], fuelTypes: ['Petrol'] },
  { id: 'tw-su-access', category: 'Two-Wheeler', manufacturer: 'Suzuki Two-Wheelers', model: 'Access 125', variants: ['Drum', 'Disc', 'Ride Connect'], fuelTypes: ['Petrol'] },
  { id: 'tw-ya-r15', category: 'Two-Wheeler', manufacturer: 'Yamaha', model: 'R15 V4', variants: ['Standard', 'M', 'MotoGP'], fuelTypes: ['Petrol'] },
  { id: 'tw-ya-mt15', category: 'Two-Wheeler', manufacturer: 'Yamaha', model: 'MT-15 V2', variants: ['Standard', 'DLX'], fuelTypes: ['Petrol'] },
  { id: 'tw-ola-s1', category: 'Two-Wheeler', manufacturer: 'Ola Electric', model: 'S1 Pro', variants: ['Gen 2', 'Gen 3'], fuelTypes: ['Electric'] },
  { id: 'tw-at-450x', category: 'Two-Wheeler', manufacturer: 'Ather', model: '450X', variants: ['2.9 kWh', '3.7 kWh'], fuelTypes: ['Electric'] },
  { id: 'tw-at-rizta', category: 'Two-Wheeler', manufacturer: 'Ather', model: 'Rizta', variants: ['S', 'Z'], fuelTypes: ['Electric'] },
];

export const INDIAN_MANUFACTURERS_BY_CATEGORY = {
  all: Array.from(new Set(INDIAN_VEHICLES_CATALOG.map((v) => v.manufacturer))),
  cars: Array.from(
    new Set(
      INDIAN_VEHICLES_CATALOG.filter((v) => v.category === 'Car & SUV').map((v) => v.manufacturer)
    )
  ),
  twoWheelers: Array.from(
    new Set(
      INDIAN_VEHICLES_CATALOG.filter((v) => v.category === 'Two-Wheeler').map((v) => v.manufacturer)
    )
  ),
};
