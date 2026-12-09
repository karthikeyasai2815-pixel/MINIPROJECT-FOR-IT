export const CATEGORY_BADGE_STYLES = {
  'South Indian': 'bg-amber-100 text-amber-800 border-amber-200',
  'Snacks & Rolls': 'bg-orange-100 text-orange-800 border-orange-200',
  'Meals & Biryani': 'bg-rose-100 text-rose-800 border-rose-200',
  'Chinese & Rice': 'bg-fuchsia-100 text-fuchsia-800 border-fuchsia-200',
  Beverages: 'bg-sky-100 text-sky-800 border-sky-200',
  Desserts: 'bg-pink-100 text-pink-800 border-pink-200',
}

export const FALLBACK_FOOD_IMAGE =
  'https://images.unsplash.com/photo-1742281257687-092746ad6021?auto=format&fit=crop&w=800&q=80'

const FOOD_IMAGE_KEYWORDS = [
  ['dosa', 'https://images.unsplash.com/photo-1694849789325-914b71ab4075?auto=format&fit=crop&w=800&q=80'],
  ['idli', 'https://images.unsplash.com/photo-1741376509166-cbd74b608f5a?auto=format&fit=crop&w=800&q=80'],
  ['biryani', 'https://images.unsplash.com/photo-1630409346824-4f0e7b080087?auto=format&fit=crop&w=800&q=80'],
  ['fried rice', 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=80'],
  ['noodles', 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80'],
  ['samosa', 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80'],
  ['puff', 'https://images.unsplash.com/photo-1732519970445-8f2d6998961f?auto=format&fit=crop&w=800&q=80'],
  ['burger', 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80'],
  ['pizza', 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80'],
  ['sandwich', 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=800&q=80'],
  ['coffee', 'https://images.unsplash.com/photo-1765690835487-8da60d318d0f?auto=format&fit=crop&w=800&q=80'],
  ['chai', 'https://images.unsplash.com/photo-1762708156343-26472227daeb?auto=format&fit=crop&w=800&q=80'],
  ['tea', 'https://images.unsplash.com/photo-1762708156343-26472227daeb?auto=format&fit=crop&w=800&q=80'],
  ['juice', 'https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&w=800&q=80'],
  ['roll', 'https://images.unsplash.com/photo-1566740933430-b5e70b06d2d5?auto=format&fit=crop&w=800&q=80'],
  ['wrap', 'https://images.unsplash.com/photo-1566740933430-b5e70b06d2d5?auto=format&fit=crop&w=800&q=80'],
  ['parotta', 'https://images.unsplash.com/photo-1742599361498-79824d24e355?auto=format&fit=crop&w=800&q=80'],
  ['paratha', 'https://images.unsplash.com/photo-1742599361498-79824d24e355?auto=format&fit=crop&w=800&q=80'],
  ['meals', 'https://images.unsplash.com/photo-1742281257687-092746ad6021?auto=format&fit=crop&w=800&q=80'],
  ['thali', 'https://images.unsplash.com/photo-1742281257687-092746ad6021?auto=format&fit=crop&w=800&q=80'],
  ['paneer', 'https://images.unsplash.com/photo-1680991172715-4074203a40d3?auto=format&fit=crop&w=800&q=80'],
  ['chicken', 'https://images.unsplash.com/photo-1559528896-c5310744cce8?auto=format&fit=crop&w=800&q=80'],
]

const CATEGORY_FALLBACK_IMAGES = {
  'South Indian': 'https://images.unsplash.com/photo-1694849789325-914b71ab4075?auto=format&fit=crop&w=800&q=80',
  'Snacks & Rolls': 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80',
  'Meals & Biryani': 'https://images.unsplash.com/photo-1630409346824-4f0e7b080087?auto=format&fit=crop&w=800&q=80',
  'Chinese & Rice': 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=80',
  Beverages: 'https://images.unsplash.com/photo-1765690835487-8da60d318d0f?auto=format&fit=crop&w=800&q=80',
  Desserts: FALLBACK_FOOD_IMAGE,
}

export function matchFoodImageByName(name, category) {
  const lowerName = (name || '').toLowerCase()
  const match = FOOD_IMAGE_KEYWORDS.find(([keyword]) => lowerName.includes(keyword))
  if (match) return match[1]
  if (category && CATEGORY_FALLBACK_IMAGES[category]) {
    return CATEGORY_FALLBACK_IMAGES[category]
  }
  return FALLBACK_FOOD_IMAGE
}

export function getFoodImage(item) {
  if (item?.image && item.image.trim()) {
    return item.image.trim()
  }
  return matchFoodImageByName(item?.name, item?.category)
}

export function handleFoodImageError(event) {
  const img = event.currentTarget
  if (img.dataset.fallbackApplied === 'true') return
  img.dataset.fallbackApplied = 'true'
  img.src = FALLBACK_FOOD_IMAGE
}

export function inferIsVeg(item) {
  if (typeof item?.veg === 'boolean') return item.veg
  const lowerName = (item?.name || '').toLowerCase()
  const nonVegKeywords = ['chicken', 'mutton', 'egg', 'fish', 'prawn', 'meat']
  return !nonVegKeywords.some((kw) => lowerName.includes(kw))
}
