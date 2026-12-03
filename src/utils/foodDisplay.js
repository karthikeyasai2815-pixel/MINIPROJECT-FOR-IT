export const CATEGORY_BADGE_STYLES = {
  'South Indian': 'bg-amber-100 text-amber-800 border-amber-200',
  'Snacks & Rolls': 'bg-orange-100 text-orange-800 border-orange-200',
  'Meals & Biryani': 'bg-rose-100 text-rose-800 border-rose-200',
  'Chinese & Rice': 'bg-fuchsia-100 text-fuchsia-800 border-fuchsia-200',
  Beverages: 'bg-sky-100 text-sky-800 border-sky-200',
  Desserts: 'bg-pink-100 text-pink-800 border-pink-200',
}

export const FOOD_EMOJI_OPTIONS = ['🍽️', '🥞', '🍛', '🍚', '🌯', '🥟', '🧋', '🍵', '🍔', '🍕', '🍜', '🍰']

const ITEM_EMOJI_KEYWORDS = [
  ['dosa', '🥞'],
  ['idli', '🍥'],
  ['fried rice', '🍚'],
  ['biryani', '🍛'],
  ['roll', '🌯'],
  ['coffee', '🧋'],
  ['tea', '🍵'],
  ['chai', '🍵'],
  ['samosa', '🥟'],
  ['burger', '🍔'],
  ['pizza', '🍕'],
  ['pasta', '🍝'],
  ['noodle', '🍜'],
  ['sandwich', '🥪'],
  ['juice', '🧃'],
  ['cake', '🍰'],
  ['ice', '🍨'],
]

const CATEGORY_EMOJIS = {
  'South Indian': '🥞',
  'Snacks & Rolls': '🥟',
  'Meals & Biryani': '🍛',
  'Chinese & Rice': '🍜',
  Beverages: '🧋',
  Desserts: '🍨',
}

export function getFoodEmoji(item) {
  if (item?.emoji && item.emoji.trim()) {
    return item.emoji.trim()
  }
  const lowerName = (item?.name || '').toLowerCase()
  const match = ITEM_EMOJI_KEYWORDS.find(([keyword]) => lowerName.includes(keyword))
  if (match) return match[1]
  return CATEGORY_EMOJIS[item?.category] || '🍽️'
}

export function inferIsVeg(item) {
  if (typeof item?.veg === 'boolean') return item.veg
  const lowerName = (item?.name || '').toLowerCase()
  const nonVegKeywords = ['chicken', 'mutton', 'egg', 'fish', 'prawn', 'meat']
  return !nonVegKeywords.some((kw) => lowerName.includes(kw))
}
