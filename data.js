const about="At Lindenhof Wien, we cook the food we would order on a long afternoon in Vienna. We start with clear broth and hand-cut pancake ribbons, bring the schnitzel straight from the pan, and leave room on the table for a shared skillet of Kaiserschmarrn."
const stockSeed={}
for(const [storageArea,list] of Object.entries({
'Refrigerator':'Beef broth:ml|Egg:pc|Milk:ml|Chives|Beef liver|Butter|Quark|Veal|Beef|Carrot|Horseradish|Chicken legs|Cabbage|Ham|Cream:ml|Cucumber|Dill|Lemon juice:ml|Parsley|Whipped cream',
'Freezer':'Apricots|Plum compote|Puff pastry|Chocolate sponge',
'Dry storage':'Flour|Bread crumbs|Semolina|Paprika|Rye bread|Oil:ml|Onion|Bread roll:pc|Potato|Square pasta|Vinegar:ml|Red onion|Apple|Cinnamon|Sugar|Raisins|Apricot jam|Dark chocolate|Coffee|Water:ml'
})){
for(const entry of list.split('|')){
 const [name,unit='g']=entry.split(':')
 const id=name.toLowerCase().replaceAll(' ','-')
 const quantity=unit==='pc'?30:name==='Veal'?1000:name==='Beef broth'?6000:3000
 stockSeed[id]={name,quantity,unit,minLevel:name==='Veal'?300:quantity/5,storageArea}
}}
const menuSeed={}
const rows=[
['Frittatensuppe',6,12,'Fine strips of savoury crêpe curl through clear beef broth.','beef-broth 300,flour 30,egg 1,milk 60,chives 3,oil 5','Pan-cook the batter, roll the pancake tightly and slice it across. Ladle hot broth over the ribbons and finish with chives.'],
['Leberknödelsuppe',7,25,'A tender beef liver dumpling sits in a bowl of clear broth with fresh parsley.','beef-broth 300,beef-liver 65,egg 1,bread-crumbs 45,parsley 4,onion 15','Mince the liver and onion, bind with egg and crumbs, then shape and poach until cooked through. Serve in broth with parsley.'],
['Grießnockerlsuppe',6,28,'Two buttery semolina dumplings soak up the broth as they rest.','beef-broth 300,semolina 60,butter 25,egg 1,chives 3','Beat butter with egg and fold in semolina. Rest the mixture, shape two ovals with spoons and simmer in broth. Scatter chives on top.'],
['Liptauerbrot',7,8,'Dark rye carries a tangy quark spread flecked with sweet paprika and onion.','rye-bread 90,quark 70,butter 15,paprika 3,onion 10,chives 2','Whip soft butter into quark, add paprika and finely diced onion, then spread thickly over rye and sprinkle with chives.'],
['Wiener Schnitzel',24,18,'A thin veal cutlet under a rippled golden crust, finished with lemon.','veal 180,egg 1,flour 25,bread-crumbs 65,oil 60,lemon-juice 10','Pound the veal evenly. Pass it through flour, beaten egg and loose crumbs. Fry until golden on both sides and dress with lemon.'],
['Tafelspitz',26,150,'Slices of slowly simmered beef with sweet carrots and a sharp touch of horseradish.','beef 250,beef-broth 400,carrot 80,onion 45,horseradish 15','Simmer the beef gently in broth with onion. Add carrots towards the end. Cut across the grain and serve with grated horseradish.'],
['Wiener Saftgulasch',19,135,'Onions melt into a thick paprika gravy around cubes of beef. A roll catches the last spoonful.','beef 210,onion 200,paprika 9,oil 15,beef-broth 180,bread-roll 1','Brown the onions slowly, stir in paprika away from the heat and pour in broth. Braise the beef until tender and serve with the roll.'],
['Zwiebelrostbraten',25,35,'A pan-seared beef steak with crisp onion curls and potatoes in pan juices.','beef 200,onion 95,flour 15,oil 30,potato 180,beef-broth 80','Boil the potatoes. Flour and fry the onion rings, then sear the steak. Reduce broth in the pan and spoon over the meat before adding onions.'],
['Backhendl',18,38,'Juicy chicken legs in a crisp crumb jacket with a squeeze of lemon.','chicken-legs 300,flour 30,egg 1,bread-crumbs 70,oil 60,lemon-juice 10','Dust chicken with flour, dip in egg and coat with crumbs. Fry gently until cooked through, drain well and season with lemon.'],
['Eiernockerl',14,22,'Soft little flour dumplings tossed in butter with barely set scrambled egg.','flour 110,egg 2,milk 55,butter 20,chives 4','Mix flour, milk and one egg. Drop small pieces into boiling water and cook until tender. Drain, toss in butter and stir in the second egg until set. Add chives.'],
['Krautfleckerl',13,32,'Caramelised cabbage clings to small pasta squares with browned onion at the edges.','square-pasta 115,cabbage 180,onion 45,sugar 6,butter 20','Cook the pasta. Melt sugar in butter, add shredded cabbage and onion and cook until bronze. Fold in the drained squares.'],
['Schinkenfleckerl',16,40,'A baked square pasta casserole with diced ham and a lightly browned cream topping.','square-pasta 110,ham 80,cream 70,egg 1,butter 10','Boil the pasta until just tender. Combine with diced ham, egg and cream and bake in a buttered dish until set and golden.'],
['Erdäpfelsalat',6,30,'Warm potato slices absorb a light broth dressing with red onion and vinegar.','potato 220,red-onion 25,beef-broth 50,vinegar 15,oil 12','Boil potatoes in their skins, peel and slice while warm. Toss with hot broth, vinegar, diced onion and oil until glossy.'],
['Gurkensalat',5,12,'Paper-thin cucumber rounds with fresh dill in a sweet and sour dressing.','cucumber 190,dill 4,vinegar 15,sugar 5,oil 8','Slice the cucumber finely. Dissolve sugar in vinegar, whisk in oil and toss with the cucumber and chopped dill. Chill briefly.'],
['Apfelstrudel',8,45,'Flaky pastry wraps tart apples, cinnamon and pockets of soft raisins.','puff-pastry 85,apple 140,cinnamon 2,raisins 15,sugar 15,butter 10,bread-crumbs 12','Toast crumbs in butter and scatter over the pastry. Add sliced apple, raisins, cinnamon and sugar. Roll and bake until crisp.'],
['Kaiserschmarrn',12,22,'Torn pieces of thick pancake with caramelised edges and cool plum compote.','flour 80,egg 2,milk 110,butter 22,sugar 20,plum-compote 70','Whisk milk, yolks and flour. Fold in beaten whites and cook in butter. Tear into pieces, caramelise with sugar and serve with plums.'],
['Sachertorte',9,20,'A thin seam of apricot jam cuts through dark chocolate sponge and glossy glaze.','chocolate-sponge 100,apricot-jam 25,dark-chocolate 35,cream 25,whipped-cream 30','Split the thawed sponge and brush with warm jam. Melt chocolate into hot cream, glaze the cake and let it set. Serve with whipped cream.'],
['Marillenknödel',10,35,'A soft quark dough hides an apricot centre beneath butter-toasted crumbs.','apricots 90,quark 100,flour 70,egg 1,butter 22,bread-crumbs 30,sugar 12','Combine quark, flour and egg. Wrap two thawed, pitted apricots in the dough and poach gently. Roll in crumbs toasted with butter and sugar.'],
['Marillenpalatschinken',8,16,'Two delicate rolled crêpes filled edge to edge with warm apricot jam.','flour 60,milk 120,egg 1,butter 12,apricot-jam 45,sugar 5','Whisk flour, milk and egg into a smooth batter. Swirl into a buttered pan in two batches. Spread with jam, roll and dust with sugar.'],
['Wiener Melange',5,5,'A mild Viennese coffee topped with steamed milk and a fine layer of foam.','coffee 10,water 65,milk 95','Brew a short coffee with hot water. Steam the milk until silky, pour it into the coffee and spoon the remaining foam on top.']
]
rows.forEach(([name,price,prepTime,description,raw,method],i)=>{
const id='dish'+String(i+1).padStart(2,'0')
const recipe=raw.split(',').map(pair=>{const [ingredient,n]=pair.split(' ');return {ingredient,quantity:Number(n),unit:stockSeed[ingredient].unit,name:stockSeed[ingredient].name}})
menuSeed[id]={name,price,prepTime,description,method,category:i<4?'Starters':i<12?'Mains':i<14?'Sides':i<19?'Desserts':'Coffee',photoPath:'images/'+id+'.jpg',recipe}
})
const ingredients=d=>d.recipe.map(r=>r.name+' '+r.quantity+' '+r.unit).join(' · ')
