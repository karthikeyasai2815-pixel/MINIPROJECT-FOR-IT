export const CATEGORY_BADGE_STYLES = {
  'South Indian': 'bg-amber-100 text-amber-800 border-amber-200',
  'Snacks & Rolls': 'bg-orange-100 text-orange-800 border-orange-200',
  'Meals & Biryani': 'bg-rose-100 text-rose-800 border-rose-200',
  'Chinese & Rice': 'bg-fuchsia-100 text-fuchsia-800 border-fuchsia-200',
  Beverages: 'bg-sky-100 text-sky-800 border-sky-200',
  Desserts: 'bg-pink-100 text-pink-800 border-pink-200',
}

const FOOD_PLATE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" fill="none">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="800" y2="450" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FFFBEB"/>
      <stop offset="50%" stop-color="#FFEDD5"/>
      <stop offset="100%" stop-color="#FFE4E6"/>
    </linearGradient>
    <linearGradient id="accent" x1="250" y1="110" x2="550" y2="340" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#F97316"/>
      <stop offset="100%" stop-color="#F43F5E"/>
    </linearGradient>
  </defs>
  <rect width="800" height="450" fill="url(#bg)"/>
  <circle cx="400" cy="225" r="145" fill="#FFFFFF" stroke="#FDBA74" stroke-width="6"/>
  <circle cx="400" cy="225" r="112" fill="#FFF7ED" stroke="#FB923C" stroke-width="2" stroke-dasharray="8 8"/>
  <path d="M330 245 C330 190 470 190 470 245 Z" fill="url(#accent)"/>
  <rect x="315" y="245" width="170" height="14" rx="7" fill="#EA580C"/>
  <circle cx="400" cy="184" r="10" fill="#F59E0B"/>
  <path d="M220 155 v140 M210 155 v45 a10 10 0 0 0 20 0 v-45 M220 200 v95" stroke="#EA580C" stroke-width="8" stroke-linecap="round"/>
  <path d="M580 155 c16 0 22 30 10 50 l-10 15 v75" stroke="#EA580C" stroke-width="8" stroke-linecap="round"/>
</svg>`

export const SVG_FOOD_FALLBACK = `data:image/svg+xml;utf8,${encodeURIComponent(FOOD_PLATE_SVG)}`

export const PLATED_MEAL_PHOTO =
  'https://images.pexels.com/photos/5410418/pexels-photo-5410418.jpeg?auto=compress&cs=tinysrgb&w=800'

const FOOD_IMAGE_KEYWORDS = [
  [
    'dosa',
    'https://images.pexels.com/photos/20422123/pexels-photo-20422123/free-photo-of-food-on-plate-and-soup-in-cup.jpeg?auto=compress&cs=tinysrgb&w=800',
  ],
  [
    'idli',
    'https://images.pexels.com/photos/35514447/pexels-photo-35514447/free-photo-of-delicious-south-indian-idli-sambar-meal.jpeg?auto=compress&cs=tinysrgb&w=800',
  ],
  [
    'biryani',
    'https://images.pexels.com/photos/40262796/pexels-photo-40262796/free-photo-of-delicious-biryani-with-sides-on-a-plate.jpeg?auto=compress&cs=tinysrgb&w=800',
  ],
  [
    'fried rice',
    'https://images.pexels.com/photos/34683317/pexels-photo-34683317/free-photo-of-delicious-shrimp-fried-rice-served-in-a-bowl.jpeg?auto=compress&cs=tinysrgb&w=800',
  ],
  [
    'noodles',
    'https://images.pexels.com/photos/39359499/pexels-photo-39359499/free-photo-of-delicious-nepali-stir-fried-noodles-with-veggies.jpeg?auto=compress&cs=tinysrgb&w=800',
  ],
  [
    'samosa',
    'https://images.pexels.com/photos/37153389/pexels-photo-37153389/free-photo-of-crispy-fried-samosas-on-white-paper-towel.jpeg?auto=compress&cs=tinysrgb&w=800',
  ],
  [
    'puff',
    'https://images.pexels.com/photos/37153389/pexels-photo-37153389/free-photo-of-crispy-fried-samosas-on-white-paper-towel.jpeg?auto=compress&cs=tinysrgb&w=800',
  ],
  [
    'burger',
    'https://images.pexels.com/photos/33502810/pexels-photo-33502810/free-photo-of-delicious-juicy-cheeseburgers-with-lettuce-and-tomato.jpeg?auto=compress&cs=tinysrgb&w=800',
  ],
  [
    'pizza',
    'https://images.pexels.com/photos/4109136/pexels-photo-4109136.jpeg?auto=compress&cs=tinysrgb&w=800',
  ],
  [
    'sandwich',
    'https://images.pexels.com/photos/5639682/pexels-photo-5639682.jpeg?auto=compress&cs=tinysrgb&w=800',
  ],
  [
    'coffee',
    'https://images.pexels.com/photos/33542190/pexels-photo-33542190/free-photo-of-chilled-iced-coffee-on-wooden-table-outdoors.jpeg?auto=compress&cs=tinysrgb&w=800',
  ],
  [
    'chai',
    'https://images.pexels.com/photos/34324342/pexels-photo-34324342/free-photo-of-street-vendor-pouring-traditional-chai.jpeg?auto=compress&cs=tinysrgb&w=800',
  ],
  [
    'tea',
    'https://images.pexels.com/photos/34324342/pexels-photo-34324342/free-photo-of-street-vendor-pouring-traditional-chai.jpeg?auto=compress&cs=tinysrgb&w=800',
  ],
  [
    'juice',
    'https://images.pexels.com/photos/41417478/pexels-photo-41417478/free-photo-of-refreshing-iced-tea-on-table-with-menu.jpeg?auto=compress&cs=tinysrgb&w=800',
  ],
  [
    'roll',
    'https://images.pexels.com/photos/29173104/pexels-photo-29173104/free-photo-of-delicious-indian-kathi-rolls-with-chutney.jpeg?auto=compress&cs=tinysrgb&w=800',
  ],
  [
    'wrap',
    'https://images.pexels.com/photos/29173104/pexels-photo-29173104/free-photo-of-delicious-indian-kathi-rolls-with-chutney.jpeg?auto=compress&cs=tinysrgb&w=800',
  ],
  [
    'parotta',
    'https://images.pexels.com/photos/29148133/pexels-photo-29148133/free-photo-of-traditional-indian-thali-meal-with-naan-bread.jpeg?auto=compress&cs=tinysrgb&w=800',
  ],
  [
    'paratha',
    'https://images.pexels.com/photos/29148133/pexels-photo-29148133/free-photo-of-traditional-indian-thali-meal-with-naan-bread.jpeg?auto=compress&cs=tinysrgb&w=800',
  ],
  [
    'meals',
    'https://images.pexels.com/photos/5410418/pexels-photo-5410418.jpeg?auto=compress&cs=tinysrgb&w=800',
  ],
  [
    'thali',
    'https://images.pexels.com/photos/5410418/pexels-photo-5410418.jpeg?auto=compress&cs=tinysrgb&w=800',
  ],
  [
    'paneer',
    'https://images.pexels.com/photos/29685056/pexels-photo-29685056/free-photo-of-spicy-indian-curry-in-brass-pan-on-white-background.jpeg?auto=compress&cs=tinysrgb&w=800',
  ],
  [
    'chicken',
    'https://images.pexels.com/photos/40262796/pexels-photo-40262796/free-photo-of-delicious-biryani-with-sides-on-a-plate.jpeg?auto=compress&cs=tinysrgb&w=800',
  ],
]

const CATEGORY_FALLBACK_IMAGES = {
  'South Indian':
    'https://images.pexels.com/photos/20422123/pexels-photo-20422123/free-photo-of-food-on-plate-and-soup-in-cup.jpeg?auto=compress&cs=tinysrgb&w=800',
  'Snacks & Rolls':
    'https://images.pexels.com/photos/37153389/pexels-photo-37153389/free-photo-of-crispy-fried-samosas-on-white-paper-towel.jpeg?auto=compress&cs=tinysrgb&w=800',
  'Meals & Biryani':
    'https://images.pexels.com/photos/40262796/pexels-photo-40262796/free-photo-of-delicious-biryani-with-sides-on-a-plate.jpeg?auto=compress&cs=tinysrgb&w=800',
  'Chinese & Rice':
    'https://images.pexels.com/photos/34683317/pexels-photo-34683317/free-photo-of-delicious-shrimp-fried-rice-served-in-a-bowl.jpeg?auto=compress&cs=tinysrgb&w=800',
  Beverages:
    'https://images.pexels.com/photos/33542190/pexels-photo-33542190/free-photo-of-chilled-iced-coffee-on-wooden-table-outdoors.jpeg?auto=compress&cs=tinysrgb&w=800',
  Desserts: PLATED_MEAL_PHOTO,
}

export function matchFoodImageByName(name, category) {
  const lowerName = (name || '').toLowerCase()
  const match = FOOD_IMAGE_KEYWORDS.find(([keyword]) => lowerName.includes(keyword))
  if (match) return match[1]
  if (category && CATEGORY_FALLBACK_IMAGES[category]) {
    return CATEGORY_FALLBACK_IMAGES[category]
  }
  return PLATED_MEAL_PHOTO
}

export function getFoodImage(item) {
  const raw = item?.image?.trim() || ''
  if (raw && !raw.includes('images.unsplash.com')) {
    return raw
  }
  return matchFoodImageByName(item?.name, item?.category)
}

export function handleFoodImageError(event) {
  const img = event.currentTarget
  if (img.dataset.fallbackApplied === 'true') return
  img.dataset.fallbackApplied = 'true'
  img.src = SVG_FOOD_FALLBACK
}

export function inferIsVeg(item) {
  if (typeof item?.veg === 'boolean') return item.veg
  const lowerName = (item?.name || '').toLowerCase()
  const nonVegKeywords = ['chicken', 'mutton', 'egg', 'fish', 'prawn', 'meat']
  return !nonVegKeywords.some((kw) => lowerName.includes(kw))
}
