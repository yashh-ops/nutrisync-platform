// Everyday foods to offer with one tap for each meal, so adding breakfast does not start with a blank search box.
// Each word is a search that finds real foods in the list (they were checked against the seed data). `meat` and `dairy`
// mark picks to leave out for vegetarian and vegan diets.
export const QUICK_PICKS = {
  breakfast: [['Poha'], ['Idli'], ['Dosa'], ['Upma'], ['Paratha'], ['Oats'], ['Egg', 'meat'], ['Banana'], ['Chai', 'dairy'], ['Bread']],
  lunch: [['Roti'], ['Rice'], ['Dal'], ['Paneer', 'dairy'], ['Curd', 'dairy'], ['Rajma'], ['Chicken', 'meat'], ['Salad'], ['Sambar']],
  snack: [['Banana'], ['Almonds'], ['Apple'], ['Peanuts'], ['Makhana'], ['Biscuit'], ['Lassi', 'dairy'], ['Chai', 'dairy'], ['Sandwich']],
  dinner: [['Roti'], ['Dal'], ['Rice'], ['Khichdi'], ['Paneer', 'dairy'], ['Chicken', 'meat'], ['Fish', 'meat'], ['Soup'], ['Sambar']],
};

export function quickPicksFor(meal, diet) {
  const strict = diet === 'vegan' ? ['meat', 'dairy'] : diet === 'vegetarian' ? ['meat'] : diet === 'eggetarian' ? [] : [];
  return (QUICK_PICKS[meal] ?? QUICK_PICKS.lunch).filter(([, tag]) => !strict.includes(tag)).map(([name]) => name);
}
