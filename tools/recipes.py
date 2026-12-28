"""Writes the kitchen data: src/data/ingredients.json and src/data/recipes.json. Run: python3 tools/recipes.py
A step is: verb, what it is done to, and how (cut, pan, color of the result, shape, n times)."""
import json
# id name price pack
A={
'produce':"""tomato Tomatoes 2 2|onion Onion 1 2|garlic Garlic 1 4|carrot Carrots 2 2|potato Potatoes 2 2|bell-pepper Bell pepper 2 1|chili Chili pepper 1 3|cucumber Cucumber 2 2|lettuce Lettuce 2 2|spinach Spinach 2 2|cabbage Cabbage 2 2|eggplant Eggplant 3 1|zucchini Zucchini 2 1|mushroom Mushrooms 3 2|corn Corn 2 2|beet Beets 2 1|pumpkin Pumpkin 3 1|avocado Avocado 3 1|scallion Green onions 1 3|bean-sprouts Bean sprouts 2 2|ginger Ginger 2 4|okra Okra 2 1|plantain Plantain 2 1|green-beans Green beans 2 2|lemon Lemon 1 2|lime Lime 1 2|apple Apples 2 2|banana Bananas 2 2|strawberry Strawberries 3 2|blueberry Blueberries 3 2|mango Mango 3 1|kiwi Kiwi 2 2|cilantro Cilantro 1 3|parsley Parsley 1 3|basil Basil 1 3|mint Mint 1 3""",
'bakery':"""bread Bread 3 3|buns Burger buns 2 2|pita Pita 2 2|tortilla Corn tortillas 2 2""",
'dairy':"""milk Milk 2 3|butter Butter 3 4|cream Cream 3 2|yogurt Yogurt 2 2|egg Eggs 3 6|mozzarella Mozzarella 3 1|cheddar Cheddar 3 2|parmesan Parmesan 4 3|feta Feta 3 2|mascarpone Mascarpone 4 1""",
'meat':"""chicken Chicken 5 1|beef Beef 6 1|sausage Sausage 4 1|shrimp Shrimp 6 1|salmon Salmon 6 1|tofu Tofu 3 1""",
'pantry':"""flour Flour 2 4|sugar Sugar 2 5|rice Rice 3 3|pasta Pasta 2 2|noodles Noodles 2 2|rice-paper Rice paper 3 2|masa Corn flour 2 2|teff Teff flour 3 2|beans Black beans 2 1|chickpeas Chickpeas 2 1|lentils Lentils 2 2|coconut-milk Coconut milk 3 1|tomato-paste Tomato paste 2 3|broth Broth 2 1|peanuts Peanuts 2 3|chocolate Chocolate 3 2|cocoa Cocoa 3 3|honey Honey 3 4|yeast Yeast 1 3|ladyfingers Ladyfingers 3 1|coffee Coffee 3 3|olives Olives 3 2|condensed-milk Condensed milk 3 1|jam Berry jam 2 3""",
'world':"""soy-sauce Soy sauce 3 5|fish-sauce Fish sauce 3 5|sesame Sesame seeds 2 5|nori Seaweed 3 3|miso Miso 3 4|kimchi Kimchi 3 2|gochujang Gochujang 3 4|tahini Tahini 3 3|curry-paste Curry paste 3 3|tamarind Tamarind 2 3|berbere Berbere spice 3 4|garam-masala Garam masala 3 4|ras-el-hanout Ras el hanout 3 4|saffron Saffron 4 4""",
'spice':"""cinnamon Cinnamon 2 5|cumin Cumin 2 5|paprika Paprika 2 5|oregano Oregano 2 5|thyme Thyme 2 4|allspice Allspice 2 4|vanilla Vanilla 3 5|cardamom Cardamom 3 4|dill Dill 1 3"""}
L=[]
for a,s in A.items():
    for e in s.split('|'):
        q=e.split(); L.append(dict(id=q[0],name=' '.join(q[1:-2]),aisle=a,price=int(q[-2]),pack=int(q[-1])))
for i,n in (('oil','Oil'),('salt','Salt'),('pepper','Pepper'),('water','Water')): L.append(dict(id=i,name=n,aisle='staple',price=0,pack=1))
ID={x['id'] for x in L}; assert len(ID)==len(L)
R=[]
def r(id,name,frm,region,level,needs,*steps):
    st=[]
    for s in steps:
        do,_,rest=s.partition(' '); of,_,opt=rest.partition(':'); d=dict(do=do)
        l=[x for x in of.split() if x]
        if l: d['of']=l
        for o in opt.split():
            k,v=o.split('='); d[k]=int(v) if v.isdigit() else v
        st.append(d)
    R.append(dict(id=id,name=name,**{'from':frm},region=region,level=level,needs=needs.split(),steps=st))
E,AM,AF,ME,AS='europe','americas','africa','middle-east','asia'
r('pomodoro','Spaghetti pomodoro','Italy',E,1,'pasta tomato garlic basil parmesan','chop tomato garlic : cut=dice','boil pasta : pan=pot','stir garlic tomato : pan=pan color=#d8442f','toss pasta : pan=pan color=#d8442f','grate parmesan','garnish basil parmesan')
r('margherita','Pizza Margherita','Italy',E,2,'flour yeast tomato mozzarella basil','mix flour yeast water : color=#f3e2c4','knead : color=#f3e2c4','roll : shape=round','chop tomato mozzarella : cut=slice','spread tomato : color=#d8442f','top mozzarella tomato','bake : heat=3','garnish basil')
r('tiramisu','Tiramisu','Italy',E,2,'ladyfingers coffee mascarpone egg sugar cocoa','crack egg','whisk egg sugar mascarpone : color=#fff3d6','dip ladyfingers coffee : color=#6b412a','layer ladyfingers mascarpone : n=2','sprinkle cocoa')
r('crepes','Crêpes','France',E,1,'flour milk egg butter strawberry sugar','crack egg','whisk egg flour milk : color=#f8e6bd','chop strawberry : cut=slice','flip batter butter : pan=pan n=3 color=#eec88a','fold strawberry : wrap=crepe','sprinkle sugar')
r('ratatouille','Ratatouille','France',E,2,'eggplant zucchini tomato onion garlic thyme','chop eggplant zucchini tomato : cut=slice','chop onion garlic : cut=dice','stir onion garlic tomato : pan=pan color=#c9472f','arrange eggplant zucchini tomato : shape=spiral','bake : heat=2','garnish thyme')
r('paella','Paella','Spain',E,3,'rice shrimp bell-pepper onion green-beans saffron broth lemon','chop bell-pepper onion green-beans lemon : cut=slice','stir onion bell-pepper : pan=wide','pour rice broth saffron : pan=wide color=#f2b632','simmer : pan=wide color=#f2b632','arrange shrimp green-beans : shape=ring','garnish lemon')
r('tortilla-espanola','Tortilla española','Spain',E,2,'potato onion egg','peel potato','chop potato onion : cut=slice','stir potato onion : pan=pan color=#edc86a','crack egg','whisk egg : color=#f8d060','flip omelet : pan=pan n=1 color=#edb94a')
r('souvlaki','Souvlaki','Greece',E,1,'chicken bell-pepper onion lemon oregano pita yogurt','chop chicken bell-pepper onion : cut=cube','mix chicken lemon oregano oil : color=#e8c79a','skewer chicken bell-pepper onion : n=3','grill : n=3','garnish pita yogurt lemon')
r('pierogi','Pierogi','Poland',E,3,'flour egg potato cheddar onion butter','mix flour egg water : color=#f3e2c4','knead : color=#f3e2c4','boil potato : pan=pot','mash potato cheddar : color=#f6dc8c','roll : shape=rounds','fold potato : wrap=dumpling n=4','boil pierogi : pan=pot','chop onion : cut=slice','flip pierogi butter onion : pan=pan n=4 color=#e9bd74')
r('borscht','Borscht','Ukraine',E,2,'beet cabbage carrot potato onion broth dill yogurt','peel beet carrot potato','chop beet cabbage carrot potato onion : cut=dice','pour broth : pan=pot','simmer beet cabbage carrot potato onion : pan=pot color=#a3203f','garnish yogurt dill')
r('cinnamon-buns','Cinnamon buns','Sweden',E,3,'flour milk yeast butter sugar cinnamon cardamom','mix flour milk yeast cardamom : color=#f3dcb4','knead : color=#f3dcb4','roll : shape=square','spread butter : color=#ffe9a6','sprinkle cinnamon sugar','rollup : wrap=bun','bake : heat=3','sprinkle sugar')
r('pretzels','Soft pretzels','Germany',E,2,'flour yeast butter salt','mix flour yeast water : color=#f0dcb6','knead : color=#f0dcb6','rope : n=3','boil pretzel : pan=pot','brush butter','sprinkle salt','bake : heat=3')
r('pancakes','Blueberry pancakes','United States',AM,1,'flour milk egg blueberry butter honey','crack egg','whisk egg flour milk : color=#f8e6bd','flip batter : pan=pan n=3 color=#dfa152','stack : n=3','garnish blueberry butter honey')
r('burger','Cheeseburger','United States',AM,1,'beef buns lettuce tomato onion cheddar','chop tomato onion lettuce : cut=slice','shape beef : shape=patty','flip patty : pan=grill n=1 color=#6e3f2a','stack buns lettuce tomato onion cheddar')
r('mac-cheese','Mac and cheese','United States',AM,1,'pasta cheddar milk butter flour','boil pasta : pan=pot','grate cheddar','whisk butter flour milk cheddar : pan=pot color=#f6b73c','toss pasta : pan=pot color=#f6b73c','bake : heat=2')
r('gumbo','Gumbo','Louisiana',AM,3,'flour butter onion bell-pepper okra sausage shrimp broth rice','chop onion bell-pepper okra sausage : cut=slice','stir flour butter : pan=pot color=#8a4b26','pour broth : pan=pot','simmer onion bell-pepper okra sausage shrimp : pan=pot color=#9a5529','boil rice : pan=pot','garnish rice')
r('apple-pie','Apple pie','United States',AM,2,'apple flour butter sugar cinnamon','mix flour butter water : color=#f3dcb0','roll : shape=round','peel apple','chop apple : cut=slice','mix apple sugar cinnamon : color=#d99a50','lattice : color=#f3dcb0','bake : heat=3')
r('tacos','Tacos','Mexico',AM,1,'tortilla chicken onion cilantro lime avocado chili','chop chicken onion avocado : cut=dice','stir chicken onion chili : pan=pan color=#c96a35','flip tortilla : pan=pan n=3 color=#f0cf7a','fold chicken avocado : wrap=taco n=3','garnish cilantro lime onion')
r('guacamole','Guacamole','Mexico',AM,1,'avocado tomato onion lime cilantro chili','chop avocado tomato onion chili : cut=dice','mash avocado : color=#8fbc4c','squeeze lime','mix tomato onion chili : color=#8fbc4c','garnish cilantro')
r('empanadas','Empanadas','Argentina',AM,2,'flour butter beef onion olives cumin egg','mix flour butter water : color=#f3dcb0','chop onion olives : cut=dice','stir beef onion cumin olives : pan=pan color=#7c472c','roll : shape=rounds','fold beef : wrap=empanada n=4','brush egg','bake : heat=3')
r('arepas','Arepas','Venezuela and Colombia',AM,1,'masa beans mozzarella avocado','mix masa water salt : color=#f7dd92','shape masa : shape=patty','flip arepa : pan=pan n=3 color=#e8b95a','chop avocado mozzarella : cut=slice','fold beans mozzarella avocado : wrap=pocket n=3')
r('brigadeiros','Brigadeiros','Brazil',AM,1,'condensed-milk cocoa butter chocolate','stir condensed-milk cocoa butter : pan=pot color=#5a3322','grate chocolate','ball : n=6 color=#5a3322','coat chocolate : n=6')
r('lomo-saltado','Lomo saltado','Peru',AM,2,'beef onion tomato potato soy-sauce cilantro rice','chop beef onion tomato potato : cut=sticks','boil rice : pan=pot','flip potato : pan=pan n=4 color=#f0bf4e','stir beef onion tomato soy-sauce : pan=wok color=#7b4326','garnish potato cilantro')
r('jerk-chicken','Jerk chicken with rice and peas','Jamaica',AM,2,'chicken chili allspice thyme lime rice beans coconut-milk','chop chili thyme : cut=dice','squeeze lime','brush chili allspice thyme','simmer rice beans coconut-milk : pan=pot color=#d9b48c','grill chicken : n=3','garnish lime thyme')
r('jollof','Jollof rice','West Africa',AF,2,'rice tomato bell-pepper onion chili tomato-paste thyme plantain','chop onion plantain : cut=slice','blend tomato bell-pepper chili : color=#d23b22','stir onion tomato-paste : pan=pot color=#c5351f','simmer rice thyme : pan=pot color=#dd5a27','flip plantain : pan=pan n=4 color=#e0a035','garnish plantain')
r('misir-wat','Injera with misir wat','Ethiopia',AF,3,'teff lentils onion garlic ginger berbere spinach','whisk teff water : color=#b89a82','chop onion garlic ginger : cut=dice','stir onion garlic ginger berbere : pan=pot color=#a8341d','simmer lentils : pan=pot color=#b6421f','swirl teff : pan=wide color=#b89a82','stir spinach : pan=pan color=#3f7f3a','arrange lentils spinach : shape=mounds')
r('tagine','Vegetable tagine','Morocco',AF,2,'chickpeas carrot zucchini onion ras-el-hanout tomato olives lemon','chop carrot zucchini onion tomato lemon : cut=chunk','stir onion ras-el-hanout : pan=tagine color=#c98336','arrange carrot zucchini tomato chickpeas : shape=cone','simmer : pan=tagine color=#d08a3a','garnish olives lemon')
r('shakshuka','Shakshuka','North Africa and the Middle East',AF,1,'tomato bell-pepper onion garlic cumin paprika egg parsley','chop tomato bell-pepper onion garlic : cut=dice','stir onion garlic bell-pepper cumin paprika tomato : pan=pan color=#cf3f27','crack egg : pan=pan n=4','simmer : pan=pan color=#cf3f27','garnish parsley')
r('falafel','Falafel pita','The Levant',ME,2,'chickpeas parsley garlic cumin tahini pita tomato cucumber','blend chickpeas parsley garlic cumin : color=#9fae5c','ball : n=6 color=#9fae5c','flip falafel : pan=pan n=6 color=#8f5a2c','chop tomato cucumber : cut=dice','fold pita falafel tomato cucumber : wrap=pocket n=2','drizzle tahini')
r('hummus','Hummus','The Levant',ME,1,'chickpeas tahini lemon garlic paprika pita','squeeze lemon','blend chickpeas tahini garlic lemon : color=#ead2a0','swirl hummus : color=#ead2a0','drizzle oil','sprinkle paprika','flip pita : pan=grill n=2 color=#e6bf82')
r('butter-chicken','Butter chicken with naan','India',AS,3,'chicken yogurt garam-masala tomato butter cream garlic ginger flour yeast','mix flour yeast yogurt : color=#f3e4c8','knead : color=#f3e4c8','chop chicken : cut=cube','mix chicken yogurt garam-masala : color=#e39a58','blend tomato garlic ginger : color=#d8502f','stir chicken butter : pan=pan color=#d98a45','pour tomato cream : pan=pan color=#ee8a3e','flip naan : pan=pan n=2 color=#efcf95','garnish cream')
r('samosas','Samosas','India',AS,3,'flour butter potato cumin garam-masala onion mint yogurt','mix flour butter water : color=#f0dcb0','boil potato : pan=pot','chop onion : cut=dice','mash potato onion cumin garam-masala : color=#e2b54a','roll : shape=rounds','fold potato : wrap=samosa n=4','flip samosa : pan=pan n=4 color=#d6963f','blend mint yogurt : color=#a9cf8c')
r('fried-rice','Egg fried rice','China',AS,1,'rice egg carrot scallion soy-sauce','chop carrot scallion : cut=dice','boil rice : pan=pot','crack egg','stir egg carrot rice soy-sauce scallion : pan=wok color=#e3bd72','garnish scallion')
r('jiaozi','Dumplings','China',AS,2,'flour cabbage mushroom scallion ginger soy-sauce','mix flour water : color=#f5e8cf','knead : color=#f5e8cf','chop cabbage mushroom scallion ginger : cut=dice','roll : shape=rounds','fold cabbage : wrap=dumpling n=6','steam dumpling : n=6','pour soy-sauce : pan=dish')
r('sushi','Sushi rolls','Japan',AS,2,'rice nori salmon cucumber avocado sesame soy-sauce','boil rice : pan=pot','chop salmon cucumber avocado : cut=sticks','spread rice nori : on=nori color=#ffffff','arrange salmon cucumber avocado : shape=line','rollup : wrap=sushi','slice roll : n=6','sprinkle sesame','pour soy-sauce : pan=dish')
r('ramen','Miso ramen','Japan',AS,2,'noodles broth miso egg scallion corn nori mushroom','chop scallion mushroom : cut=slice','boil egg : pan=pot','simmer broth miso : pan=pot color=#d9a55a','boil noodles : pan=pot','arrange noodles egg corn mushroom nori : shape=bowl','garnish scallion')
r('bibimbap','Bibimbap','South Korea',AS,2,'rice spinach carrot bean-sprouts beef egg gochujang sesame','chop carrot beef spinach : cut=sticks','boil rice : pan=pot','stir beef carrot : pan=pan color=#8a5434','flip egg : pan=pan n=1 color=#ffffff','arrange spinach carrot bean-sprouts beef egg : shape=ring','drizzle gochujang','sprinkle sesame')
r('pad-thai','Pad thai','Thailand',AS,2,'noodles shrimp egg bean-sprouts tamarind fish-sauce peanuts lime scallion','chop scallion peanuts lime : cut=dice','whisk tamarind fish-sauce : color=#8a4b25','boil noodles : pan=pot','stir shrimp egg noodles bean-sprouts tamarind : pan=wok color=#d58b45','garnish peanuts lime scallion')
r('mango-sticky-rice','Mango sticky rice','Thailand',AS,1,'rice coconut-milk sugar mango sesame','steam rice : n=1','simmer coconut-milk sugar : pan=pot color=#fffaf0','chop mango : cut=slice','drizzle coconut-milk','sprinkle sesame')
r('summer-rolls','Summer rolls','Vietnam',AS,1,'rice-paper shrimp noodles lettuce mint carrot peanuts','chop carrot lettuce mint : cut=sticks','boil noodles : pan=pot','dip rice-paper : color=#f4f1ea','arrange lettuce noodles carrot mint shrimp : shape=line','rollup : wrap=summer','blend peanuts : color=#c98f4f')
r('nasi-goreng','Nasi goreng','Indonesia',AS,2,'rice shrimp garlic chili soy-sauce egg cucumber tomato','chop garlic chili cucumber tomato : cut=slice','boil rice : pan=pot','stir garlic chili shrimp rice soy-sauce : pan=wok color=#a9652f','flip egg : pan=pan n=1 color=#ffffff','garnish egg cucumber tomato')
r('pancit','Pancit','Philippines',AS,1,'noodles chicken cabbage carrot garlic soy-sauce lemon','chop chicken cabbage carrot garlic : cut=sticks','boil noodles : pan=pot','stir chicken garlic cabbage carrot noodles soy-sauce : pan=wok color=#d9a35c','garnish lemon')
r('pavlova','Pavlova','Australia and New Zealand','oceania',2,'egg sugar cream kiwi strawberry vanilla','crack egg','whisk egg sugar vanilla : color=#ffffff','swirl meringue : shape=nest color=#ffffff','bake : heat=1','whisk cream : color=#fffaf0','chop kiwi strawberry : cut=slice','garnish cream kiwi strawberry')
r('poke','Poke bowl','Hawaii','oceania',1,'rice salmon avocado cucumber scallion soy-sauce sesame','boil rice : pan=pot','chop salmon avocado cucumber scallion : cut=cube','mix salmon soy-sauce : color=#e8825a','arrange salmon avocado cucumber : shape=ring','sprinkle sesame scallion')
r('pumpkin-soup','Soup joumou','Haiti',AM,1,'pumpkin onion garlic cabbage carrot thyme broth','peel pumpkin','chop pumpkin onion garlic cabbage carrot : cut=chunk','pour broth : pan=pot','simmer pumpkin onion garlic cabbage carrot : pan=pot color=#e8952e','garnish thyme')
r('green-curry','Coconut curry with tofu','Thailand',AS,2,'tofu curry-paste coconut-milk eggplant green-beans basil rice','chop tofu eggplant green-beans : cut=cube','boil rice : pan=pot','stir curry-paste : pan=wok color=#7f9a45','pour coconut-milk : pan=wok color=#b9cc8a','simmer tofu eggplant green-beans : pan=wok color=#b3c77f','garnish basil')
r('kimchi-stew','Kimchi stew','South Korea',AS,1,'kimchi tofu mushroom scallion gochujang broth','chop tofu mushroom scallion : cut=slice','stir kimchi gochujang : pan=pot color=#c5391f','pour broth : pan=pot','simmer tofu mushroom : pan=pot color=#d2502b','garnish scallion')
r('greek-salad','Greek salad','Greece',E,1,'tomato cucumber onion olives feta oregano','chop tomato cucumber onion feta : cut=chunk','toss tomato cucumber onion olives','drizzle oil','garnish feta oregano')
r('french-toast','French toast','France',E,1,'bread egg milk cinnamon jam banana','crack egg','whisk egg milk cinnamon : color=#f6dc9c','dip bread : color=#f0c777','flip bread : pan=pan n=2 color=#c98436','chop banana : cut=slice','garnish jam banana')
r('onion-soup','French onion soup','France',E,2,'onion butter broth bread cheddar thyme','peel onion','chop onion : cut=slice','stir onion butter : pan=pot color=#b5702c','pour broth : pan=pot','simmer onion thyme : pan=pot color=#9c5a24','grate cheddar','arrange bread cheddar : shape=bowl','bake : heat=3')
r('croque-madame','Mushroom croque madame','France',E,2,'bread mushroom cheddar butter milk flour egg','chop mushroom : cut=slice','stir mushroom butter : pan=pan color=#a8794a','whisk butter flour milk : pan=pot color=#fff0c8','grate cheddar','layer bread mushroom cheddar : n=2','spread milk : color=#fff0c8','bake : heat=3','crack egg : pan=pan n=1','garnish egg')
r('salade-nicoise','Niçoise salad','France',E,2,'potato green-beans egg tomato olives lettuce salmon','boil potato green-beans egg : pan=pot','grill salmon : pan=grill','chop tomato potato egg : cut=wedge','toss lettuce tomato potato green-beans','drizzle oil','garnish egg salmon olives')
r('madeleines','Madeleines','France',E,1,'egg sugar flour butter lemon','crack egg','whisk egg sugar : color=#fff0b8','grate lemon','mix flour butter lemon : color=#f8dc98','ball : n=6 color=#f8dc98','bake : heat=2','sprinkle sugar')
r('lemon-pasta','Lemon pasta','Italy',E,1,'pasta lemon butter parmesan basil','grate lemon','boil pasta : pan=pot','stir butter lemon : pan=pan color=#ffe48a','toss pasta : pan=pan color=#ffe48a','grate parmesan','garnish basil parmesan lemon')
r('caprese','Caprese salad','Italy',E,1,'tomato mozzarella basil','chop tomato mozzarella : cut=slice','arrange tomato mozzarella basil : shape=ring','drizzle oil','sprinkle salt','garnish basil')
r('lemon-cake','Lemon cake','Italy',E,2,'flour egg sugar butter lemon yogurt','crack egg','whisk egg sugar : color=#fff0b8','grate lemon','mix flour butter yogurt lemon : color=#fbe49a','bake : heat=2','brush lemon','sprinkle sugar')
made={'batter','omelet','pierogi','pretzel','patty','arepa','falafel','hummus','naan','samosa','dumpling','roll','meringue'}
use=set()
P={x['id']:x for x in L}
for q in R:
    n=set(q['needs']); assert n<=ID,(q['id'],n-ID); u=set()
    for s in q['steps']:
        for o in s.get('of',[]):
            assert o in n or o in made or P.get(o,{}).get('aisle')=='staple',(q['id'],o); u.add(o)
    miss=[x for x in n if x not in u]; 
    if miss: print('unused',q['id'],miss)
    use|=n
print(len(R),'recipes',len(L),'ingredients; never used:',sorted(ID-use)); print('verbs',sorted({s['do'] for q in R for s in q['steps']}))
print('cost',[(q['id'],sum(P[x]['price'] for x in q['needs'])) for q in R][:50])
dump=lambda l:"[\n"+",\n".join("  "+json.dumps(x,ensure_ascii=False,separators=(",",":")) for x in l)+"\n]\n"
import os
L=[x for x in L if x['id'] in use or x['aisle']=='staple']
open('src/data/ingredients.json','w').write(dump(L)); open('src/data/recipes.json','w').write(dump(R)); print(len(L))
