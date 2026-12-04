import {
  Accessibility, Activity, Anchor, Apple, Banana, Bean, Beef, Beer, Bike, Cake, CakeSlice, Candy, Carrot, ChefHat, Cherry, Citrus, Coffee, Cookie, Croissant,
  CupSoda, Drumstick, Droplet, Dumbbell, Egg, Fish, Flame, Flower2, Footprints, GlassWater, Grape, Ham, Heart, HeartPulse, IceCreamCone,
  Leaf, Milk, Moon, Medal, Mountain, Nut, PersonStanding, Pizza, Popcorn, Rocket, Salad, Sandwich, Shield, Soup, Sprout, Sun, Target, Timer, Trophy, Utensils,
  UtensilsCrossed, Vegan, Waves, Weight, Wheat, Wind, Wine, Zap,
} from 'lucide-react';

// Every food, recipe, exercise, plan and template gets an icon instead of a photo. The glyph is chosen from the item's
// name (first matching rule wins), then from its category. The tint comes from the name, so neighbouring items differ
// even when they share a glyph. There are only about sixty food and fitness glyphs in the icon set, so two items can
// share a glyph, but the glyph and tint together rarely repeat side by side.
const FOOD_RULES = [
  [/\b(egg|omelette|bhurji)\b/, Egg],
  [/\b(coffee|cappuccino|chai|tea)\b/, Coffee],
  [/\b(beer)\b/, Beer], [/\b(wine)\b/, Wine],
  [/\b(coconut water|water|jaljeera)\b/, GlassWater],
  [/\b(juice|soda|cola|lemonade|nimbu|thandai|electrolyte|sugarcane)\b/, CupSoda],
  [/\b(milk|lassi|buttermilk|chaas|shake|smoothie|cream|shrikhand|condensed)\b/, Milk],
  [/\b(ice cream|kulfi)\b/, IceCreamCone],
  [/\b(cake|halwa|pudding|brownie|muffin)\b/, Cake],
  [/\b(kheer|payasam|rasgulla|gulab jamun|jalebi|ladoo|laddu|chocolate|candy|honey|jaggery|sugar|syrup|maple|jam)\b/, Candy],
  [/\b(biscuit|cookie|granola|protein bar|bar|marie|digestive)\b/, Cookie],
  [/\b(pizza)\b/, Pizza],
  [/\b(popcorn|fries|chips|namkeen|bhujia|samosa|kachori|pakora|vada|momos|manchurian)\b/, Popcorn],
  [/\b(burger|sandwich|toast|wrap|roll|sub)\b/, Sandwich],
  [/\b(bread|pav|bun|naan|pita|tortilla|croissant|bhature|puri)\b/, Croissant],
  [/\b(soup|sambar|rasam|kadhi|stew|lentil soup)\b/, Soup],
  [/\b(biryani|pulao|fried rice|noodles|hakka|pasta|alfredo|chowmein)\b/, UtensilsCrossed],
  [/\b(sprout|sprouts|methi|chia|flax|makhana|sesame)\b/, Sprout],
  [/\b(tofu|tempeh|soya|soy|chaap|edamame|hummus|vegan)\b/, Vegan],
  [/\b(dal|dhal|lentil|rajma|chana|chole|moong|masoor|urad|beans|lobia|peas|sundal|usal|kulthi|horse gram|besan)\b/, Bean],
  [/\b(chicken|keema|butter chicken|tikka|tandoori)\b/, Drumstick],
  [/\b(mutton|lamb|beef|pork|kebab)\b/, Beef], [/\b(ham|turkey)\b/, Ham],
  [/\b(fish|rohu|pomfret|salmon|tuna|sardine|mackerel|bangda|prawn|prawns|shrimp|crab)\b/, Fish],
  [/\b(paneer|cheese|curd|dahi|yogurt|yoghurt|raita|khoa|mawa|butter|ghee|margarine|oil|mayonnaise)\b/, Droplet],
  [/\b(apple|pear)\b/, Apple], [/\b(banana|raw banana|plantain)\b/, Banana],
  [/\b(orange|mosambi|sweet lime|lemon|grapefruit|amla|kinnow)\b/, Citrus],
  [/\b(grape|grapes|raisin|raisins)\b/, Grape],
  [/\b(cherry|cherries|berry|berries|strawberr\w*|blueberr\w*|cranberr\w*|jamun|lychee|plum|pomegranate|tomato|tomatoes)\b/, Cherry],
  [/\b(mango|papaya|guava|chikoo|sapota|kiwi|fig|figs|dates|apricot|jackfruit|custard apple|melon|watermelon|muskmelon|pineapple|peach|fruit)\b/, Apple],
  [/\b(carrot|beetroot|radish|mooli|turnip)\b/, Carrot],
  [/\b(broccoli|cauliflower|gobi)\b/, Flower2],
  [/\b(spinach|palak|lettuce|cabbage|salad|greens|asparagus|zucchini|cucumber)\b/, Salad],
  [/\b(chilli|chili|capsicum|pepper|ginger|garlic|onion)\b/, Flame],
  [/\b(almond|almonds|cashew|cashews|walnut|walnuts|pista|pistachio|pistachios|peanut|peanuts|hazelnut|macadamia|brazil|nuts|trail mix|seeds)\b/, Nut],
  [/\b(oats|oat|muesli|cornflakes|corn|rice|poha|upma|idli|dosa|uttapam|appam|idiyappam|pesarattu|khichdi|pongal|roti|chapati|paratha|thepla|atta|flour|dalia|millet|jowar|bajra|ragi|rava|suji|semolina|barley|couscous|quinoa|wheat|puffed|murmura)\b/, Wheat],
  [/\b(protein|whey)\b/, Dumbbell],
  [/\b(chutney|ketchup|sauce)\b/, Leaf],
  [/\b(gourd|lauki|karela|tori|turai|pumpkin|kaddu|okra|bhindi|brinjal|baingan|drumstick|gavar|cluster|yam|suran|potato|aloo|sweet potato|mushroom|vegetable|veg|sabzi|curry|bharta)\b/, Leaf],
];
const FOOD_BY_CATEGORY = {
  'Grains & Breads': Wheat, 'Pulses & Legumes': Bean, 'Dairy & Eggs': Milk, Vegetables: Carrot, Fruits: Apple, 'Meat, Fish & Soy': Drumstick,
  'Nuts & Seeds': Nut, 'Oils, Fats & Sugar': Droplet, 'Prepared Dishes': UtensilsCrossed, Beverages: CupSoda,
};
const MEAL_ICON = { breakfast: Coffee, lunch: Sandwich, dinner: Soup, snack: Cookie };

const EXERCISE_RULES = [
  [/\b(swim|swimming|rowing|battle rope)\b/, Waves],
  [/\b(plank|crunch|sit.?up|hollow|dead bug|bird dog|russian|v.?up|leg raise|flutter|rollout|wheel|woodchop|toe touch|core)\b/, Target],
  [/\b(cycl\w*|bike|bicycle)\b/, Bike],
  [/\b(walk\w*|run\w*|jog\w*|treadmill|stair\w*|hill|march|high knees|butt kicks|elliptical)\b/, Footprints],
  [/\b(jump|skater|jumping)\b/, Rocket],
  [/\b(mountain climber|slam|shadow boxing|dance)\b/, Zap],
  [/\b(burpee|thruster|inchworm|bear crawl|carry|kettlebell|farmer)\b/, Accessibility],
  [/\b(sun salutation|suryanamaskar)\b/, Sun], [/\b(child.?s pose|supine|neck stretch)\b/, Moon],
  [/\b(stretch|pose|circles|rotation|twist|cobra|pigeon|dog|butterfly|flow|mobility|cat.?cow)\b/, Wind],
  [/\b(curl|biceps|triceps|skull|hammer|dip|extension|wrist)\b/, Weight],
  [/\b(overhead|arnold|pike|lateral raise|front raise|shoulder|upright|reverse fly|face pull|halo|shrug)\b/, Medal],
  [/\b(push.?up|bench|chest|fly|press)\b/, Shield],
  [/\b(row|pull|chin|pulldown|superman|good morning|pullover|deadlift)\b/, Anchor],
  [/\b(squat|lunge|calf|glute|bridge|hip thrust|step.?up|wall sit|kickback|donkey|hydrant|nordic|leg curl|tibialis|walk)\b/, Mountain],
];
const EXERCISE_BY_CATEGORY = { cardio: Zap, core: Target, mobility: Wind, strength: Dumbbell };

const PLAN_RULES = [
  [/\b(mobility|recovery|stretch|reset)\b/, Wind], [/\b(core)\b/, Target], [/\b(walk|run)\b/, Footprints],
  [/\b(jump rope|conditioning|hiit)\b/, Zap], [/\b(desk)\b/, PersonStanding], [/\b(glute|leg)\b/, Mountain],
  [/\b(band|travel)\b/, Activity], [/\b(barbell|strength)\b/, Trophy], [/\b(push pull legs|muscle|dumbbell|upper)\b/, Dumbbell],
];
const PLAN_BY_GOAL = { muscle_building: Dumbbell, strength: Trophy, endurance: Footprints, general_fitness: HeartPulse, weight_loss: Flame };
const TEMPLATE_RULES = [
  [/\bnon.?veg/, Drumstick], [/\bprotein\b/, Dumbbell], [/\bmuscle\b/, Beef], [/\bplant|vegan\b/, Sprout], [/\blight\b/, Salad], [/\bvegetarian\b/, Leaf],
];

const TINTS = [
  'bg-brand-100 text-brand-800', 'bg-amber-100 text-amber-800', 'bg-orange-100 text-orange-800', 'bg-rose-100 text-rose-800',
  'bg-sky-100 text-sky-800', 'bg-violet-100 text-violet-800', 'bg-lime-100 text-lime-800', 'bg-teal-100 text-teal-800',
  'bg-yellow-100 text-yellow-800', 'bg-emerald-100 text-emerald-800',
];

function hash(text) {
  let h = 5381;
  for (let i = 0; i < text.length; i += 1) h = ((h << 5) + h + text.charCodeAt(i)) >>> 0;
  return h;
}
const firstMatch = (rules, text) => rules.find(([pattern]) => pattern.test(text))?.[1];
const categoryName = (item) => item.category?.name ?? item.category ?? '';

export function pickIcon(kind, item = {}) {
  const text = `${item.name ?? ''} ${(item.aliases ?? []).join(' ')}`.toLowerCase();
  if (kind === 'meal') return MEAL_ICON[item.mealType] ?? Utensils;
  if (kind === 'food') return firstMatch(FOOD_RULES, text) ?? FOOD_BY_CATEGORY[categoryName(item)] ?? Utensils;
  if (kind === 'recipe') return firstMatch(FOOD_RULES, text) ?? MEAL_ICON[item.mealTypes?.[0]] ?? ChefHat;
  if (kind === 'exercise') {
    const muscles = item.muscleGroups ?? [];
    return firstMatch(EXERCISE_RULES, text) ?? (item.category === 'strength' && muscles.some((m) => ['quads', 'hamstrings', 'glutes', 'calves'].includes(m)) ? Mountain : EXERCISE_BY_CATEGORY[item.category]) ?? Dumbbell;
  }
  if (kind === 'plan') return firstMatch(PLAN_RULES, text) ?? PLAN_BY_GOAL[item.goal] ?? Heart;
  if (kind === 'template') return firstMatch(TEMPLATE_RULES, text) ?? ChefHat;
  return Utensils;
}

// shape "tile": a small rounded square. shape "panel": a full-width tinted block for the top of a card.
export function ItemIcon({ kind, item, shape = 'tile', size = 'md', className = '' }) {
  const Icon = pickIcon(kind, item);
  const tint = TINTS[hash(String(item?.name ?? '').toLowerCase()) % TINTS.length];
  if (shape === 'panel') {
    return (
      <div aria-hidden="true" className={`flex aspect-[16/9] items-center justify-center ${tint} ${className}`}>
        <Icon className="h-12 w-12" strokeWidth={1.5} />
      </div>
    );
  }
  const box = { sm: 'h-10 w-10', md: 'h-12 w-12', lg: 'h-16 w-16' }[size];
  const glyph = { sm: 'h-5 w-5', md: 'h-6 w-6', lg: 'h-8 w-8' }[size];
  return (
    <span aria-hidden="true" className={`inline-flex shrink-0 items-center justify-center rounded-xl ${box} ${tint} ${className}`}>
      <Icon className={glyph} strokeWidth={1.75} />
    </span>
  );
}
