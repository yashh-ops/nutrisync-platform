import { Apple, Bean, Beef, Carrot, CupSoda, Droplet, Egg, Fish, Milk, Nut, Soup, UtensilsCrossed, Wheat } from 'lucide-react';
import { useImageUrl } from '../../utils/images.js';

// A food's picture, in this order (see utils/images.js):
//   1. the picture an admin uploaded to Cloudinary (the API sends it as `image`),
//   2. the local file public/images/foods/<slug>.webp (or .jpg, .png, .avif) committed with the frontend,
//   3. a designed placeholder for the food's category. There is never a broken-image icon.
const ICONS = {
  fruits: Apple,
  vegetables: Carrot,
  'grains-breads': Wheat,
  'dairy-eggs': Milk,
  'meat-fish-soy': Fish,
  'nuts-seeds': Nut,
  beverages: CupSoda,
  'oils-fats-sugar': Droplet,
  'prepared-dishes': Soup,
  'pulses-legumes': Bean,
};
const slugOf = (category) => category?.slug ?? String(category?.name ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function CategoryPlaceholder({ category, className = '' }) {
  const Icon = ICONS[slugOf(category)] ?? (slugOf(category).includes('egg') ? Egg : slugOf(category).includes('meat') ? Beef : UtensilsCrossed);
  return (
    <div aria-hidden="true" className={`flex flex-col items-center justify-center gap-1.5 bg-brand-100 text-brand-700 ${className}`}>
      <Icon className="h-8 w-8" strokeWidth={1.5} />
      {category?.name && <span className="px-2 text-center text-[11px] font-medium leading-tight text-brand-800/80">{category.name}</span>}
    </div>
  );
}

export default function FoodPicture({ food, width = 480, className = 'aspect-[4/3] w-full', eager = false }) {
  const { url, onError } = useImageUrl({ src: food.image, kind: 'foods', slug: food.slug, width });
  if (!url) return <CategoryPlaceholder category={food.category} className={className} />;
  return <img src={url} alt="" onError={onError} loading={eager ? 'eager' : 'lazy'} decoding="async" className={`${className} bg-brand-100 object-cover`} />;
}
