// Simple grocery lists and preparation notes for the existing general meal library.
// No calorie or weight-loss prescriptions. Ingredient quantities depend on individual needs.
const entries={
 'Oatmeal with fruit and seeds':['Oats|Fruit|Seeds','Cook the oats, then top with fruit and seeds.'],
 'Chickpea and vegetable wrap':['Chickpeas|Wholegrain wraps|Mixed vegetables','Mash cooked chickpeas lightly; fill a wrap with chickpeas and washed vegetables.'],
 'Fruit and nuts':['Fruit|Nuts','Wash the fruit and serve with nuts if suitable.'],
 'Lentil curry, rice and vegetables':['Lentils|Rice|Mixed vegetables|Curry spices','Simmer lentils with spices until tender; serve with cooked rice and vegetables.'],
 'Wholegrain toast with hummus and tomato':['Wholegrain bread|Hummus|Tomatoes','Toast the bread; add hummus and sliced tomato.'],
 'Rice bowl with beans and vegetables':['Rice|Beans|Mixed vegetables','Combine cooked rice, cooked beans and steamed or sautéed vegetables.'],
 'Apple and nuts':['Apples|Nuts','Wash and slice the apple; serve with nuts if suitable.'],
 'Chickpea salad with bread':['Chickpeas|Salad vegetables|Wholegrain bread','Toss cooked chickpeas with washed salad vegetables and serve with bread.'],
 'Apple and nut butter':['Apples|Nut butter','Slice the apple and serve with nut butter if suitable.'],
 'Tofu and vegetable stir-fry with noodles':['Tofu|Noodles|Mixed vegetables','Cook noodles, sauté tofu and vegetables, then combine.'],
 'Porridge with fortified plant milk and berries':['Oats|Fortified plant milk|Berries','Cook oats in plant milk; add washed berries.'],
 'Lentil soup with wholegrain bread':['Lentils|Wholegrain bread|Mixed vegetables','Simmer lentils and vegetables until tender; serve with bread.'],
 'Roasted chickpeas and fruit':['Chickpeas|Fruit','Roast cooked chickpeas until crisp; pair with fruit.'],
 'Chana masala with roti and salad':['Chickpeas|Roti|Tomatoes|Salad vegetables|Curry spices','Simmer chickpeas with tomatoes and spices; serve with roti and washed salad.'],
 'Wholegrain toast with avocado and beans':['Wholegrain bread|Avocados|Beans','Toast bread and top with mashed avocado and cooked beans.'],
 'Hummus and vegetable grain bowl':['Hummus|Whole grains|Mixed vegetables','Cook the grains, add vegetables and spoon over hummus.'],
 'Fruit and seeds':['Fruit|Seeds','Wash and slice fruit; serve with seeds.'],
 'Bean chili with rice and vegetables':['Beans|Rice|Mixed vegetables|Tomatoes|Curry spices','Simmer beans, tomatoes and vegetables; serve with rice.'],
 'Oats with banana and seeds':['Oats|Bananas|Seeds','Cook oats and top with banana and seeds.'],
 'Pea and potato curry with roti':['Peas|Potatoes|Roti|Curry spices','Simmer peas and potatoes with spices until tender; serve with roti.'],
 'Pear and nuts':['Pears|Nuts','Wash and slice the pear; pair with nuts if suitable.'],
 'Tofu, rice and mixed vegetables':['Tofu|Rice|Mixed vegetables','Cook rice and sauté tofu and vegetables; serve together.'],
 'Smoothie with fruit, oats and fortified soy milk':['Fruit|Oats|Fortified soy milk','Blend fruit, oats and fortified soy milk until smooth.'],
 'Lentil and vegetable sandwich':['Lentils|Wholegrain bread|Mixed vegetables','Mash cooked lentils and layer with washed vegetables in bread.'],
 'Crackers and hummus':['Wholegrain crackers|Hummus','Serve crackers with hummus.'],
 'Vegetable and bean pasta':['Pasta|Beans|Mixed vegetables|Tomatoes','Cook pasta and toss with cooked beans and vegetables in a tomato sauce.'],
 'Wholegrain cereal with fortified plant milk':['Wholegrain cereal|Fortified plant milk','Serve cereal with plant milk.'],
 'Chickpea salad and bread':['Chickpeas|Salad vegetables|Wholegrain bread','Toss cooked chickpeas with washed salad vegetables; serve with bread.'],
 'Fruit and roasted seeds':['Fruit|Seeds','Wash fruit and serve with roasted seeds.'],
 'Dal with rice and seasonal vegetables':['Lentils|Rice|Seasonal vegetables|Curry spices','Simmer lentils with spices; serve with rice and cooked seasonal vegetables.'],
 'Eggs, wholegrain toast and fruit':['Eggs|Wholegrain bread|Fruit','Cook eggs thoroughly; serve with toast and fruit.'],
 'Chicken and vegetable rice bowl':['Chicken|Rice|Mixed vegetables','Cook chicken thoroughly and combine with rice and vegetables.'],
 'Yogurt and fruit':['Yogurt|Fruit','Serve yogurt with washed fruit.'],
 'Lentil curry, roti and vegetables':['Lentils|Roti|Mixed vegetables|Curry spices','Simmer lentils with spices; serve with roti and vegetables.'],
 'Oats with milk, fruit and seeds':['Oats|Milk|Fruit|Seeds','Cook oats in milk; top with fruit and seeds.'],
 'Bean and vegetable wrap':['Beans|Wholegrain wraps|Mixed vegetables','Fill a wrap with cooked beans and washed vegetables.'],
 'Fish, potatoes and greens':['Fish|Potatoes|Leafy greens','Cook fish thoroughly, boil or roast potatoes and cook greens.'],
 'Yogurt with oats and berries':['Yogurt|Oats|Berries','Mix yogurt, oats and washed berries.'],
 'Chicken and chickpea salad with bread':['Chicken|Chickpeas|Salad vegetables|Wholegrain bread','Cook chicken thoroughly; toss with cooked chickpeas and washed vegetables.'],
 'Fruit and cheese':['Fruit|Cheese','Wash fruit and pair with cheese if suitable.'],
 'Chana masala with rice and salad':['Chickpeas|Rice|Tomatoes|Salad vegetables|Curry spices','Simmer chickpeas with tomatoes and spices; serve with rice and salad.'],
 'Eggs, tomato and roti':['Eggs|Tomatoes|Roti','Cook eggs thoroughly and serve with tomato and roti.'],
 'Lentil soup with bread':['Lentils|Wholegrain bread|Mixed vegetables','Simmer lentils with vegetables until tender; serve with bread.'],
 'Chicken and vegetable stir-fry with rice':['Chicken|Rice|Mixed vegetables','Cook chicken thoroughly, stir-fry vegetables and serve with cooked rice.'],
 'Porridge with banana':['Oats|Bananas|Milk','Cook oats and top with sliced banana.'],
 'Fish, rice and mixed vegetables':['Fish|Rice|Mixed vegetables','Cook fish thoroughly and serve with rice and vegetables.'],
 'Wholegrain toast and eggs':['Wholegrain bread|Eggs','Toast bread and serve with thoroughly cooked eggs.'],
 'Chicken and vegetable wrap':['Chicken|Wholegrain wraps|Mixed vegetables','Cook chicken thoroughly and fill a wrap with chicken and vegetables.'],
 'Hummus and crackers':['Hummus|Wholegrain crackers','Serve hummus with crackers.'],
 'Dal with roti and salad':['Lentils|Roti|Salad vegetables|Curry spices','Simmer lentils with spices; serve with roti and washed salad.'],
 'Oatmeal, milk and fruit':['Oats|Milk|Fruit','Cook oats in milk; top with washed fruit.'],
 'Fruit and yogurt':['Fruit|Yogurt','Wash fruit and combine with yogurt.'],
 'Chicken curry with rice and vegetables':['Chicken|Rice|Mixed vegetables|Curry spices','Cook chicken thoroughly in curry sauce; serve with rice and vegetables.']
};
export function getMealDetails(name){
  const item=entries[name];
  return item?{ingredients:item[0].split('|'),prep:item[1]}:{ingredients:[],prep:'Choose ingredients that suit your needs and prepare them safely.'};
}
export function groceryItems(plan){
  return [...new Set(plan.flatMap(day=>['breakfast','lunch','snack','dinner'].flatMap(k=>getMealDetails(day[k]?.name).ingredients)))].sort((a,b)=>a.localeCompare(b));
}
export function localWeekKey(now=new Date()){
 const monday=new Date(now.getFullYear(),now.getMonth(),now.getDate()-((now.getDay()+6)%7));
 return [monday.getFullYear(),String(monday.getMonth()+1).padStart(2,'0'),String(monday.getDate()).padStart(2,'0')].join('-');
}
