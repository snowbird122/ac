// ===== Data: critters, items, furniture, villagers, recipes, stamps, dialogue =====
// fish: id|name|price|shadow(1-7)|loc(R river, U upper river, M river mouth, P pond, RP, S sea)|months|hours|shape|c1|c2|quip
const FISH_SRC = `bitterling|bitterling|900|1|R|11-3|all|fish|#a8c8e8|#e870a0|It's tiny, but it shimmers like a rainbow!
palechub|pale chub|200|1|R|all|9-16|fish|#c8d0d8|#8898a8|Pale, quick, and very proud of it.
cruciancarp|crucian carp|160|2|R|all|all|fish|#b89868|#806040|A carp's cousin with a cozy shape.
dace|dace|240|3|R|all|16-9|fish|#a8b0b8|#606870|It likes the river best at night.
carp|carp|300|4|P|all|all|fish|#a08050|#604020|A classic pond giant with whiskers!
koi|koi|4000|4|P|all|16-9|fish|#fff4e8|#f05030|A koi! It looks like a floating painting.
goldfish|goldfish|1300|1|P|all|all|goldfish|#ff9030|#ffd080|A goldfish! Lucky little thing.
popeyed|pop-eyed goldfish|1300|1|P|all|9-16|goldfish|#202030|#ff8040|Those eyes see everything!
killifish|killifish|300|1|P|4-8|all|fish|#c0c8a0|#4080c0|A small fish with a big summer spirit.
crawfish|crawfish|200|2|P|4-9|all|crab|#d04030|#801810|Snip snap! A crawfish!
tadpole|tadpole|100|1|P|3-7|all|tadpole|#303030|#606060|It's a tadpole. A frog in training!
frog|frog|120|2|P|5-8|all|frog|#70b050|#406030|A frog! It caught me as much as I caught it.
goby|freshwater goby|400|2|R|all|16-9|fish|#a89070|#605040|A goby! It hides under stones all day.
loach|loach|400|2|R|3-5|all|long|#b0a080|#706040|A loach, wiggly as a noodle.
catfish|catfish|800|4|P|5-10|16-9|fish|#605848|#383020|A catfish! Look at those whiskers.
bluegill|bluegill|180|2|R|all|9-16|tall|#6080a0|#f0a040|A bluegill, blue as a summer sky.
yellowperch|yellow perch|300|3|R|10-3|all|fish|#e0c040|#506030|A yellow perch with tiger stripes!
blackbass|black bass|400|4|R|all|all|fish|#506040|#303820|A black bass! It put up a real fight.
pike|pike|1800|5|R|9-12|all|long|#80a060|#e0e8c0|A pike! Long, sharp, and a little grumpy.
pondsmelt|pond smelt|500|2|R|12-2|all|fish|#c8d8e0|#8090a0|A pond smelt that loves the cold.
sweetfish|sweetfish|900|3|R|7-9|all|fish|#a0b090|#e8e070|A sweetfish. It even smells a bit like melon!
cherrysalmon|cherry salmon|1000|3|U|3-6,9-11|16-9|fish|#c08890|#706068|A cherry salmon from the clear upper stream.
char|char|3800|3|U|3-6,9-11|16-9|fish|#8890a0|#f0b0a0|A char! It loves cold mountain water.
rainbowtrout|rainbow trout|800|3|U|10-3|9-16|fish|#a0b8a0|#ff8090|A rainbow trout with a stripe of sunset.
stringfish|stringfish|15000|5|U|12-3|16-9|long|#807868|#c0a890|A stringfish! A legend of the high river!
salmon|salmon|700|4|M|9|all|fish|#b07060|#e09080|A salmon heading home upstream.
kingsalmon|king salmon|1800|6|M|9|all|fish|#a07870|#e0a090|A king salmon! It's royally huge!
sturgeon|sturgeon|10000|6|M|9-3|all|long|#708090|#b0b8c0|A sturgeon! It's older than dinosaurs, in a way.
mittencrab|mitten crab|2000|2|R|9-11|16-9|crab|#806040|#403020|A crab with fuzzy little mittens!
guppy|guppy|1300|1|R|4-11|9-16|goldfish|#40a0f0|#ff70c0|A guppy with a fancy tail.
snakehead|giant snakehead|5500|5|P|6-8|9-16|long|#607050|#303828|A giant snakehead! What a beast!
softturtle|soft-shelled turtle|3750|4|R|8-9|16-9|turtle|#908868|#605840|A soft-shelled turtle. It's squishy-ish!
seabass|sea bass|400|5|S|all|all|fish|#708090|#405060|A sea bass! It's big and it knows it.
horsemackerel|horse mackerel|150|2|S|all|all|fish|#8098b0|#d0d8e0|A horse mackerel. Neigh-ver seen one so shiny.
anchovy|anchovy|200|2|S|all|4-21|fish|#90a8c0|#e0e8f0|A tiny anchovy, tasty on toast!
dab|dab|300|3|S|10-4|all|flat|#a89878|#706048|A dab! Flat as a pancake.
flounder|olive flounder|800|5|S|all|all|flat|#807858|#504830|An olive flounder, hiding in the sand.
redsnapper|red snapper|3000|4|S|all|all|fish|#e05050|#ffb0a0|A red snapper! Bright as a festival lantern.
squid|squid|500|3|S|12-8|all|squid|#f0d8e0|#c06080|A squid! Ten arms and no worries.
seahorse|sea horse|1100|1|S|4-11|all|horse|#f0a040|#c06020|A sea horse! Smallest horse in the stable.
clownfish|clownfish|650|1|S|4-9|all|fish|#ff8030|#ffffff|A clownfish! It's always smiling.
blowfish|blowfish|5000|3|S|11-2|21-4|round|#d8c890|#806840|A blowfish! Please don't puff up at me!
seabutterfly|sea butterfly|1000|1|S|12-3|all|butterfly|#c0e8ff|#80b0e0|A sea butterfly, a snail that learned to swim.
footballfish|football fish|2500|4|S|11-3|16-9|round|#403850|#e0d070|A football fish! It has its own little lantern.
tuna|tuna|7000|6|S|11-4|all|fish|#405880|#c0c8d8|A tuna! A champion of the open sea!
oarfish|oarfish|9000|6|S|12-5|all|long|#d0d8e0|#ff5050|An oarfish! It's as long as a bridge!
morayeel|moray eel|2000|4|S|8-10|all|long|#a08840|#604820|A moray eel! It looks surprised to see me too.
ray|ray|3000|5|S|8-11|4-21|flat|#606878|#a0a8b8|A ray! It glides like a kite underwater.
hammerhead|hammerhead shark|8000|7|S|6-9|16-9|shark|#708898|#c0ccd8|A hammerhead! Its head is a toolbox!
whaleshark|whale shark|13000|7|S|6-9|all|shark|#405878|#e0e8f0|A whale shark! A gentle giant with polka dots!
sunfish|ocean sunfish|4000|7|S|7-9|4-21|round|#a0a8b8|#d0d8e0|An ocean sunfish, sunbathing at sea!
barreleye|barreleye|15000|2|S|all|21-4|fish|#304050|#80ffd0|A barreleye! I can see right through its head!
coelacanth|coelacanth|15000|6|S|all|all|fish|#405878|#a0b0d0|A coelacanth! A living fossil, and it only comes up in the rain!`;
// bugs: id|name|price|loc(F fly, FL flower, T tree trunk, SH shaken from tree, G ground, RK on rock, W water, B beach, D underground, PALM)|months|hours|shape|c1|c2|quip
const BUG_SRC = `commonbutterfly|common butterfly|160|F|9-6|4-19|butterfly|#ffffff|#303030|A common butterfly, uncommonly cute!
yellowbutterfly|yellow butterfly|160|F|3-6,9-10|4-19|butterfly|#ffe050|#303030|A yellow butterfly, like a bit of sunshine.
tigerbutterfly|tiger butterfly|240|F|3-9|4-19|butterfly|#ffd040|#202020|A tiger butterfly! Rawr, but gently.
peacockbutterfly|peacock butterfly|2500|FL|3-6|4-19|butterfly|#304080|#40e0c0|A peacock butterfly, dressed for a party!
monarch|monarch butterfly|140|F|9-11|4-17|butterfly|#ff8020|#202020|A monarch! The royalty of autumn.
emperor|emperor butterfly|4000|F|6-9,12-3|17-8|butterfly|#2050e0|#101030|An emperor butterfly, shining like the sea!
paperkite|paper kite butterfly|1000|FL|all|8-19|butterfly|#f8f8f0|#303030|A paper kite butterfly, light as tissue.
moth|moth|130|F|all|19-4|moth|#c0b090|#806848|A moth! It came for the lights.
wintermoth|winter moth|300|F|11-2|17-8|moth|#d8d0c0|#908878|A winter moth, flying while everyone sleeps.
atlasmoth|atlas moth|3000|T|4-9|19-4|moth|#c06030|#f0d0a0|An atlas moth! Its wings are like a map.
honeybee|honeybee|200|F|3-7|8-17|bee|#ffc020|#302010|A honeybee! Busy, busy, buzz!
wasp|wasp|2500|SH|all|all|bee|#ffd020|#201810|Got it! No more stings today!
reddragonfly|red dragonfly|180|F|9-10|8-19|dragonfly|#e04030|#802010|A red dragonfly, the color of autumn.
darner|darner dragonfly|230|W|4-10|8-17|dragonfly|#40a0e0|#203050|A darner dragonfly zooming by!
damselfly|damselfly|500|W|11-2|all|dragonfly|#40c0d0|#205060|A damselfly, delicate as a snowflake.
firefly|firefly|300|W|6|19-4|firefly|#404030|#f0ff60|A firefly! A little lantern with wings.
molecricket|mole cricket|500|D|11-5|all|cricket|#806040|#403020|A mole cricket! I heard it singing underground.
cricket|cricket|130|G|9-11|17-8|cricket|#403828|#201810|A cricket! It's the night's little violinist.
bellcricket|bell cricket|430|G|9-10|17-8|cricket|#504830|#302818|A bell cricket, ringing in the grass.
grasshopper|grasshopper|160|G|7-9|8-17|hopper|#70b040|#406020|A grasshopper! It hops like it's on springs.
locust|migratory locust|600|G|8-11|8-19|hopper|#a09060|#605030|A migratory locust, always on the move.
ricegrasshopper|rice grasshopper|160|G|8-11|8-19|hopper|#a0c060|#607030|A rice grasshopper, the color of a harvest field.
mantis|mantis|430|FL|3-11|8-17|mantis|#60b040|#305020|A mantis! It's praying I'll let it go.
orchidmantis|orchid mantis|2400|FL|3-11|8-17|mantis|#fff0f8|#ff90c0|An orchid mantis, pretending to be a flower!
ladybug|ladybug|200|FL|3-6,10|8-17|ladybug|#e03020|#101010|A ladybug! Count the spots for luck.
stinkbug|stinkbug|120|FL|3-10|all|beetle|#607840|#304020|A stinkbug. Let's not hold it too long.
cicada|cicada|250|T|7-8|8-17|cicada|#607050|#c0d0b0|A cicada! The sound of summer.
eveningcicada|evening cicada|550|T|7-8|4-8,16-19|cicada|#708060|#d0e0c0|An evening cicada, singing the day goodbye.
cicadashell|cicada shell|10|T|7-8|all|cicada|#c09050|#806030|A cicada shell. Someone outgrew their jacket!
walkingstick|walking stick|600|T|7-11|4-8,17-19|stick|#907850|#605030|A walking stick! Or is it a stick that walks?
bagworm|bagworm|600|SH|all|all|bag|#806848|#504030|A bagworm, swinging in its sleeping bag.
ant|ant|80|G|all|all|ant|#302020|#100808|An ant! Small but super strong.
hermitcrab|hermit crab|1000|B|all|19-8|crab|#f0a070|#e0d0b0|A hermit crab, carrying its house around.
wharfroach|wharf roach|200|RK|all|all|roach|#605850|#302820|A wharf roach. Speedy little beach runner.
snail|snail|250|RK|all|all|snail|#c0a070|#a0a090|A snail! It only comes out when it rains.
pillbug|pill bug|250|G|9-6|23-16|pill|#707078|#404048|A pill bug, rolled up like a tiny ball.
centipede|centipede|300|G|9-6|16-23|long|#a04020|#401808|A centipede! So many shoes to buy.
spider|spider|600|SH|all|19-8|spider|#504030|#e0c040|A spider dropped down to say hi!
tarantula|tarantula|8000|G|11-4|19-4|spider|#403028|#e07030|A tarantula! Fuzzy, brave and very rare.
scorpion|scorpion|8000|G|5-10|19-4|scorpion|#c06040|#602010|A scorpion! Careful, careful...
rhinobeetle|rhinoceros beetle|3000|T|7-8|23-8|beetle|#402818|#201008|A rhinoceros beetle with a mighty horn!
stagbeetle|stag beetle|2000|T|7-8|all|stag|#382010|#180800|A stag beetle! Look at those jaws!
scarab|scarab beetle|10000|T|7-8|23-8|beetle|#40c060|#e0c040|A scarab beetle, shining like treasure!
dungbeetle|dung beetle|3000|G|12-2|all|beetle|#302818|#101008|A dung beetle, rolling a snowball of its own.
snowflea|snow flea|700|G|12-2|all|pill|#4060a0|#203060|A snow flea! It springs across the snow.
tigerbeetle|tiger beetle|1500|G|2-10|all|beetle|#30a080|#e0f060|A tiger beetle! Fastest runner around.
longhorn|longhorn beetle|700|T|5-6,9-11|all|longhorn|#303040|#e0e0e0|A longhorn beetle with antennas like ribbons!
pondskater|pondskater|130|W|5-9|8-19|skater|#504838|#a09880|A pondskater, ice skating on water!
divingbeetle|diving beetle|800|W|5-9|8-19|beetle|#304030|#c0c060|A diving beetle! It brought its own air bubble.
waterbug|giant water bug|2000|W|4-9|19-8|beetle|#605040|#302818|A giant water bug! It's a tiny submarine.
mosquito|mosquito|130|F|6-9|17-4|mosquito|#404040|#a0a0a0|A mosquito. No snacks for you!`;
// fossils: id|name|price|shape|colour|fact
const FOSSIL_SRC = `ammonite|ammonite|1100|spiral|#c8a878|Ammonites were sea creatures with coiled shells. Their cousins today are squid and octopus!
trilobite|trilobite|1300|trilo|#a09080|Trilobites crawled the seafloor for nearly 300 million years. Some could roll into a ball!
amber|amber|1200|amber|#f0a030|Amber is tree resin that hardened over ages. Sometimes tiny bugs are trapped inside!
fern|fern fossil|800|leaf|#a0a890|Ferns were around long before flowers. This leaf print is older than dinosaurs!
sharktooth|shark tooth|1000|tooth|#d0d0c8|Sharks lose thousands of teeth in a lifetime, so their teeth are very common fossils.
coprolite|coprolite|1100|lump|#a08058|A coprolite is fossilized dino droppings. Ahem. It tells us what they ate!
dinoegg|dinosaur egg|1500|egg|#c8b8a0|Some dinosaurs laid eggs in nests and may have kept them warm, like birds.
archaeo|archaeopteryx|1300|wing|#c8b898|Archaeopteryx had feathers AND teeth. It's a famous link between dinos and birds!
mammothskull|mammoth skull|3000|skull|#d8c8a8|Woolly mammoths lived during the Ice Age, and people painted them on cave walls.
mammothtusk|mammoth tusk|2500|tusk|#e8dcc0|Mammoth tusks could grow longer than a car! They used them to clear snow.
sabertooth|sabertooth skull|2500|skull|#d0c0a0|Sabertooth cats had fangs up to 7 inches long, but a gentle bite. Strange, isn't it?
trexskull|T. rex skull|6000|skull|#c8b090|T. rex had teeth the size of bananas and one of the strongest bites ever!
trextorso|T. rex torso|5500|rib|#c8b090|A T. rex weighed about as much as an elephant. Its tiny arms were surprisingly strong.
trextail|T. rex tail|5000|tail|#c8b090|The heavy tail balanced that enormous head, like a seesaw.
trikeskull|triceratops skull|5500|skull|#c0a888|Triceratops had three horns and a big frill, perhaps to impress others.
stegoplates|stegosaurus plates|5000|plate|#b8a080|Stegosaurus plates may have helped it warm up in the sun.
plesioneck|plesiosaur neck|4500|tail|#a8a098|Plesiosaurs swam with four flippers, like an underwater bird flying.
pterowing|pterosaur wing|4500|wing|#c0b0a0|Pterosaurs were flying reptiles, not dinosaurs. Their wings were stretched skin!
ichthyo|ichthyosaur|5000|fishbone|#b0a8a0|Ichthyosaurs looked like dolphins, but they were reptiles!
dimetrodon|dimetrodon sail|5500|sail|#c09070|Dimetrodon lived before dinosaurs. It's actually closer to mammals!
megalodon|megalodon jaw|4000|jaw|#c8c0b0|Megalodon was a shark about three times longer than a great white.
dodo|dodo bones|2000|bone|#e0d8c8|The dodo was a flightless bird from the island of Mauritius.
horseshoe|horseshoe crab|1500|crab|#a09070|Horseshoe crabs are older than dinosaurs and still live today!
anomalo|anomalocaris|2000|trilo|#b09070|Anomalocaris was a top hunter of the ancient seas with grabby front arms.`;
function parseSrc(src, keys) { return src.trim().split('\n').map(l => { const p = l.split('|'), o = {}; keys.forEach((k, i) => o[k] = p[i]); o.price = +o.price; return o; }); }
const FISH = parseSrc(FISH_SRC, ['id', 'name', 'price', 'sz', 'loc', 'mon', 'hrs', 'shape', 'c1', 'c2', 'q']);
FISH.forEach(f => { f.sz = +f.sz; f.kind = 'fish'; if (f.id === 'coelacanth') f.rain = true; });
const BUGS = parseSrc(BUG_SRC, ['id', 'name', 'price', 'loc', 'mon', 'hrs', 'shape', 'c1', 'c2', 'q']);
BUGS.forEach(b => { b.kind = 'bug'; if (b.id === 'snail') b.rain = true; b.skit = !['snail', 'bagworm', 'cicadashell', 'pillbug', 'ant', 'wasp', 'spider'].includes(b.id); });
const FOSSILS = parseSrc(FOSSIL_SRC, ['id', 'name', 'price', 'shape', 'c1', 'q']);

// ---- item registry ----
const IT = {};
function defItem(o) { IT[o.id] = o; return o; }
for (const f of FISH) defItem({ ...f, cat: 'fish' });
for (const b of BUGS) defItem({ ...b, cat: 'bug' });
for (const f of FOSSILS) defItem({ ...f, cat: 'fossil' });
defItem({ id: 'fossilU', name: 'unknown fossil', cat: 'fossilU', price: 100 });
const FRUITS = { apple: ['#e8402c', '#7a3'], orange: ['#ff9a1a', '#4a3'], pear: ['#cfe04a', '#7a3'], peach: ['#ffb0a0', '#6a3'], cherry: ['#d0203a', '#4a2'], coconut: ['#8a5a32', '#5a3'] };
for (const k in FRUITS) defItem({ id: k, name: k, cat: 'fruit', price: 100, c1: FRUITS[k][0], c2: FRUITS[k][1], edible: true });
const MATS = [['branch', 'tree branch', 5, '#9a6a3a'], ['wood', 'wood', 60, '#b07840'], ['stone', 'stone', 75, '#a0a0a8'], ['clay', 'clay', 100, '#d08850'], ['iron', 'iron nugget', 375, '#7a8090'], ['gold', 'gold nugget', 10000, '#ffc830'],
  ['weeds', 'clump of weeds', 10, '#5a9a3a'], ['pinecone', 'pinecone', 200, '#8a5a30'], ['mapleleaf', 'maple leaf', 200, '#e85a20'], ['snowflake', 'snowflake', 100, '#cfe8ff'], ['petal', 'cherry petal', 200, '#ffc0d8'], ['starfrag', 'star fragment', 500, '#ffe060'],
  ['acornnut', 'acorn', 200, '#b07838'], ['pumpkin', 'pumpkin', 300, '#ff8a20']];
for (const [id, name, price, c1] of MATS) defItem({ id, name, cat: 'mat', price, c1 });
const SHELLS = [['cowrie', 'cowrie', 60, '#f0d8b8'], ['conch', 'conch', 700, '#ffc0a8'], ['sanddollar', 'sand dollar', 120, '#f0e8d0'], ['coral', 'coral', 500, '#ff7070'], ['scallop', 'scallop', 600, '#ffb080'], ['seaglass', 'sea glass', 300, '#90e0c8']];
for (const [id, name, price, c1] of SHELLS) defItem({ id, name, cat: 'shell', price, c1 });
const MUSH = [['roundmush', 'round mushroom', 200, '#d04030'], ['flatmush', 'flat mushroom', 250, '#c08850'], ['skinnymush', 'skinny mushroom', 300, '#e0d0b0'], ['raremush', 'golden mushroom', 16000, '#ffd040']];
for (const [id, name, price, c1] of MUSH) defItem({ id, name, cat: 'mush', price, c1, edible: true });
// flowers
const FLOWER_SP = ['tulip', 'rose', 'cosmos', 'pansy', 'lily', 'hyacinth'];
const FCOL = { red: '#e8303a', yellow: '#ffd52a', white: '#fbfbf4', pink: '#ff8cc0', orange: '#ff8c28', purple: '#9a5ae0', blue: '#4a8af0', black: '#3a2a3a' };
for (const sp of FLOWER_SP) {
  defItem({ id: sp + 'seed', name: sp + ' seeds', cat: 'seed', price: 80, sp });
  for (const c in FCOL) defItem({ id: c + sp, name: c + ' ' + sp, cat: 'flower', price: ['red', 'yellow', 'white'].includes(c) ? 40 : c === 'blue' || c === 'black' ? 300 : 80, sp, col: c });
}
for (const f of ['apple', 'orange', 'pear', 'peach', 'cherry']) defItem({ id: f + 'sap', name: f + ' sapling', cat: 'sapling', price: 160, fruit: f });
defItem({ id: 'oaksap', name: 'oak sapling', cat: 'sapling', price: 160 });
defItem({ id: 'pinesap', name: 'pine sapling', cat: 'sapling', price: 160 });
// tools
const TOOLS = [['net', 'bug net', 'net'], ['rod', 'fishing rod', 'rod'], ['shovel', 'shovel', 'shovel'], ['axe', 'axe', 'axe'], ['can', 'watering can', 'can'], ['sling', 'slingshot', 'sling']];
for (const [id, name, tool] of TOOLS) {
  defItem({ id, name, cat: 'tool', tool, dur: 60, price: 400 });
  defItem({ id: 'g' + id, name: 'golden ' + name, cat: 'tool', tool, dur: 300, price: 3000, gold: true });
}
defItem({ id: 'medicine', name: 'medicine', cat: 'misc', price: 160, edible: true });
defItem({ id: 'present', name: 'present', cat: 'present', price: 0 });
defItem({ id: 'bottle', name: 'message bottle', cat: 'bottle', price: 0 });
defItem({ id: 'pouch', name: 'acorn pouch', cat: 'pouch', price: 0 });
defItem({ id: 'wrap', name: 'wrapping paper', cat: 'misc', price: 30 });
defItem({ id: 'recipe', name: 'recipe card', cat: 'recipe', price: 200 });
defItem({ id: 'popper', name: 'party popper', cat: 'misc', price: 80 });
defItem({ id: 'sparkler', name: 'sparkler', cat: 'misc', price: 120 });

// ---- furniture: id|name|shape|w|h|price|c|c2|source ----
const FURN_SRC = `logbed|log bed|bed|2|2|2000|#b07840|#e8e0d0|craft
logtable|log table|tableSq|2|1|1500|#b07840|#8a5a30|craft
logchair|log chair|chair|1|1|900|#b07840|#c8a070|craft
logstool|log stool|stump|1|1|600|#a87038|#e8c890|craft
logshelf|log shelf|shelf|2|1|1500|#b07840|#d8b080|craft
logbench|log bench|bench|2|1|1200|#a87038|#8a5a30|craft
woodbox|wooden box|crate|1|1|300|#c09050|#8a6030|craft
barrel|barrel|barrel|1|1|900|#a86a30|#5a5a60|craft
cozylamp|cozy lamp|lamp|1|1|1200|#e0c890|#8a6a40|craft
potplant|potted plant|plant|1|1|500|#5aa040|#c86a40|craft
bonsai|bonsai tree|bonsai|1|1|2800|#4a8a3a|#8a5a3a|craft
campfire|campfire|campfire|1|1|1000|#e06020|#6a4a30|craft
starlamp|star lamp|starlamp|1|1|4000|#ffe060|#8070c0|craft
starclock|star clock|clock|1|1|4500|#3a3a70|#ffe060|craft
starwand|star wand|wand|1|1|3000|#ffe060|#a090ff|craft
shelllamp|shell lamp|lamp|1|1|2400|#ffd0c0|#f0e0c8|craft
shellbed|shell bed|bed|2|2|4800|#ffc8b8|#f8f0e8|craft
shelltable|shell table|tableRd|1|1|2400|#ffd0c0|#f0e0c8|craft
shellfountain|shell fountain|fountain|1|1|5000|#ffd0c0|#80c8f0|craft
coralstatue|coral statue|statue|1|1|3000|#ff7070|#ffd0c0|craft
leafrug|maple leaf rug|rug|2|2|2000|#e85a20|#f09040|craft
leafpile|maple leaf pile|leafpile|1|1|1000|#e85a20|#ffa030|craft
pineconelamp|pinecone lamp|lamp|1|1|1600|#8a5a30|#ffd080|craft
acornpot|acorn pot|plant|1|1|1200|#b07838|#e0b070|craft
pumpkinlamp|pumpkin lantern|pumpkin|1|1|1500|#ff8a20|#ffe080|craft
harvesttable|harvest table|tableSq|2|1|3000|#a06830|#ffe0a0|event
harvestchair|harvest chair|chair|1|1|1500|#a06830|#ff9040|event
cornucopia|cornucopia|cornucopia|1|1|2500|#c89050|#ff7030|event
harvestlamp|harvest lamp|lamp|1|1|2000|#d08840|#ffc060|event
haybale|hay bale|hay|1|1|800|#e8c860|#b09030|event
harvestrug|harvest rug|rug|2|2|2400|#c86a30|#ffd070|event
snowman|frosty snowman|snowman|1|1|2000|#ffffff|#e04040|craft
icelamp|ice lamp|lamp|1|1|2400|#cfe8ff|#ffffff|craft
snowflakerug|snowflake rug|rug|2|2|2400|#a8d0ff|#ffffff|craft
wintertree|winter tree|xmastree|1|1|4000|#2a7a4a|#ffd040|event
giftpile|gift pile|gifts|1|1|2000|#e04040|#40a060|event
cherrylamp|cherry blossom lamp|lamp|1|1|2400|#ffc0d8|#ffffff|craft
cherrypond|blossom pond|fountain|1|1|3500|#ffc0d8|#80c8f0|craft
whitebed|cottage bed|bed|2|2|3800|#fffaf0|#ff9cc0|shop
whitetable|cottage table|tableRd|1|1|1800|#fffaf0|#ffd0e0|shop
whitechair|cottage chair|chair|1|1|1200|#fffaf0|#ff9cc0|shop
whitedresser|cottage dresser|dresser|2|1|2600|#fffaf0|#ffb0c8|shop
whitewardrobe|cottage wardrobe|wardrobe|1|1|2800|#fffaf0|#ffb0c8|shop
whitesofa|cottage sofa|sofa|2|1|3000|#fffaf0|#ff9cc0|shop
whitelamp|cottage lamp|lamp|1|1|1400|#fffaf0|#ffc0d8|shop
cabinbed|cabin bed|bed|2|2|3600|#8a5a30|#c04040|shop
cabinsofa|cabin sofa|sofa|2|1|3200|#8a5a30|#c06040|shop
cabinchair|cabin armchair|armchair|1|1|2200|#8a5a30|#c04040|shop
cabinshelf|cabin bookshelf|bookshelf|2|1|3000|#6a4020|#c08050|shop
fireplace|stone fireplace|fireplace|2|1|6000|#9a9088|#ff8030|shop
grandclock|grandfather clock|grandclock|1|1|4500|#6a4020|#e8d8a0|shop
rockchair|rocking chair|chair|1|1|2000|#8a5a30|#e8c890|shop
modernbed|modern bed|bed|2|2|4000|#404048|#6ab0e0|shop
modernsofa|modern sofa|sofa|2|1|3400|#505058|#6ab0e0|shop
moderntable|modern table|tableSq|2|1|2400|#e8e8e8|#808088|shop
moderntv|flat TV|tv|2|1|8000|#202028|#4090d0|shop
stereo|stereo|stereo|1|1|3500|#303038|#e04040|shop
recordplayer|record player|record|1|1|4200|#8a5030|#303030|shop
piano|upright piano|piano|2|1|9000|#2a2028|#f8f8f0|shop
fishtank|fish tank|tank|1|1|3000|#80c8f0|#f0a040|shop
kitchen|kitchen counter|kitchen|2|1|5000|#f0e8d8|#80b0d0|shop
fridge|refrigerator|fridge|1|1|4000|#f0f0f0|#a0c8e0|shop
bathtub|bathtub|bathtub|2|1|5500|#ffffff|#80d0f0|shop
plantbig|monstera plant|plant|1|1|1800|#3a9a4a|#e0e0e0|shop
cactus|cactus|cactus|1|1|900|#5aa050|#d87a50|shop
sunflowerpot|sunflower pot|sunflower|1|1|1200|#ffd020|#a06030|shop
globe|globe|globe|1|1|2400|#4a90d0|#c09050|shop
telescope|telescope|telescope|1|1|5000|#6a6a80|#c0a060|shop
easel|easel|easel|1|1|2800|#b08050|#ffffff|shop
guitar|acoustic guitar|guitar|1|1|4000|#d0884a|#3a2a20|shop
drum|drum set|drums|2|1|7500|#e04040|#e0e0e0|shop
arcade|arcade machine|arcade|1|1|9000|#4040a0|#40e0ff|shop
trophy|fishing trophy|trophy|1|1|5000|#ffd040|#8a5030|gift
bugtrophy|bug trophy|trophy|1|1|5000|#c0c0d0|#40a060|gift
cushion|floor cushion|cushion|1|1|800|#ffb040|#ff8020|shop
beanbag|bean bag|beanbag|1|1|2000|#e05a8a|#c04070|shop
lantern|paper lantern|lantern|1|1|1400|#ff6040|#ffe0a0|shop
mushlamp|mushroom lamp|mushlamp|1|1|2400|#e04030|#fff0e0|craft
mushstool|mushroom stool|mushlamp|1|1|1600|#c08850|#f0e0c8|craft
teddy|giant teddy bear|teddy|1|1|3600|#c08050|#ffd0a0|shop
toybox|toy box|crate|1|1|1500|#ff8080|#80c0ff|shop
wardrobe|wooden wardrobe|wardrobe|1|1|2600|#b07840|#e0c080|shop
dresser|wooden dresser|dresser|2|1|2200|#b07840|#e0c080|shop
deskwood|writing desk|desk|2|1|2800|#9a6030|#e0d0a0|shop
officechair|desk chair|chair|1|1|1500|#404048|#606070|shop
bookstack|book stack|books|1|1|600|#c04040|#4060c0|shop
fan|electric fan|fan|1|1|1400|#80c0e0|#f0f0f0|shop
rugred|red rug|rug|2|2|1600|#c84040|#f0d0a0|shop
rugblue|blue rug|rug|2|2|1600|#4070c0|#d0e0ff|shop
rugcircle|round rug|rugRd|2|2|1800|#8ac060|#f0f8d0|shop
flowervase|flower vase|vase|1|1|900|#80a0e0|#ff80a0|shop
birdcage|birdcage|birdcage|1|1|3400|#e0c060|#60c0f0|wren
lighthouse|model lighthouse|lighthouse|1|1|6000|#ffffff|#e04040|wren
ship|ship in a bottle|shipbottle|1|1|5000|#a0d8f0|#8a5030|wren
crystal|crystal ball|crystal|1|1|7000|#c0a0ff|#5a3a80|wren
gongora|golden statue|statue|1|1|20000|#ffd040|#c09020|wren
framedphoto|framed photo|photo|1|1|0|#c09050|#ffffff|gift`;
const FURN = parseSrc(FURN_SRC, ['id', 'name', 'sh', 'w', 'h', 'price', 'c', 'c2', 'src']);
for (const f of FURN) { f.w = +f.w; f.h = +f.h; defItem({ ...f, cat: 'furn' }); }
IT.rugred.floor = IT.rugblue.floor = IT.rugcircle.floor = IT.leafrug.floor = IT.snowflakerug.floor = IT.harvestrug.floor = true;
for (const f of FURN) if (f.sh === 'rug' || f.sh === 'rugRd') IT[f.id].floor = true;

// ---- clothes: tops (shape, colour, colour2, pattern), hats, specs ----
const TOP_SRC = `tee|white tee|tee|#f8f8f4|#e0e0e0|plain
redtee|red tee|tee|#e04848|#b03030|plain
stripetee|sailor stripes|tee|#ffffff|#3a5aa0|stripes
yellowtee|sunny tee|tee|#ffd84a|#e0b020|plain
greentank|leaf tank top|tank|#7ac860|#4a9a40|plain
pinkdress|petal dress|dress|#ff9cc0|#ffffff|dots
bluedress|sky dress|dress|#80b8f0|#ffffff|plain
sundress|sunflower dress|dress|#ffd040|#ff8020|flowers
hoodiegrey|grey hoodie|hoodie|#9a9aa4|#7a7a84|plain
hoodiemint|mint hoodie|hoodie|#90e0c0|#60b090|plain
sweatercream|cream sweater|sweater|#f0e4c8|#d0c0a0|knit
sweaterred|holiday sweater|sweater|#d03838|#ffffff|knit
sweatergreen|pine sweater|sweater|#3a8a5a|#ffffff|knit
overalls|denim overalls|overalls|#4a70b0|#f8f8f4|plain
plaid|flannel shirt|tee|#c04030|#2a2a2a|plaid
coat|cozy coat|coat|#a06a40|#e0c090|plain
raincoat|yellow raincoat|coat|#ffd020|#e0a000|plain
kimonostar|star robe|dress|#3a3a80|#ffe060|stars
harvestvest|harvest vest|tee|#c87830|#ffe0a0|plaid
aloha|beach shirt|tee|#40c0c0|#ffe060|flowers`;
const TOPS = parseSrc(TOP_SRC, ['id', 'name', 'sh', 'c', 'c2', 'pat']);
for (const t of TOPS) { t.price = t.price || 800 + (hashStr(t.id) % 9) * 100; defItem({ ...t, cat: 'top' }); }
const HAT_SRC = `cap|ball cap|cap|#e04848|#ffffff
capblue|blue cap|cap|#4a70c0|#ffffff
beanie|knit beanie|beanie|#e0a040|#ffffff
beaniered|pompom hat|beanie|#d03838|#ffffff
straw|straw hat|straw|#e8c870|#e04848
bow|big bow|bow|#ff6aa8|#ff9cc8
bowblue|blue bow|bow|#5a9af0|#a0c8ff
crown|flower crown|flowercrown|#7ac860|#ff8cc0
tophat|top hat|tophat|#2a2a30|#c04040
beret|beret|beret|#a04060|#80304a
santa|holiday hat|santa|#d03838|#ffffff
pumpkinhat|pumpkin hat|pumpkinhat|#ff8a20|#5a9a3a
chef|chef's hat|chef|#ffffff|#e0e0e0
witch|star hat|witch|#4a3a8a|#ffe060
earmuffs|earmuffs|earmuffs|#ff9cc0|#ffffff`;
const HATS = parseSrc(HAT_SRC, ['id', 'name', 'sh', 'c', 'c2']);
for (const t of HATS) { t.price = 600 + (hashStr(t.id) % 8) * 100; defItem({ ...t, cat: 'hat' }); }
const SPEC_SRC = `roundspecs|round glasses|round|#3a2a20
sunnies|sunglasses|sun|#202020
heartspecs|heart glasses|heart|#ff4a8a
starspecs|star glasses|star|#ffc020`;
const SPECS = parseSrc(SPEC_SRC, ['id', 'name', 'sh', 'c']);
for (const t of SPECS) { t.price = 700; defItem({ ...t, cat: 'specs' }); }
// wallpapers & floors: id|name|pattern|c|c2
const WALL_SRC = `wplain|cream wall|plain|#f4e8d0|#e8d8b8
wpink|blossom wall|dots|#ffd8e4|#ffffff
wstripe|mint stripes|stripes|#c8f0dc|#a8e0c4
wlog|log wall|logs|#b8804a|#8a5a30
wbrick|brick wall|brick|#c8704a|#a85838
wstar|starry wall|stars|#2a3a70|#ffe060
wsky|sky wall|clouds|#a8d8ff|#ffffff
wflower|garden wall|flowers|#e8f4d0|#ff9cc0
wwave|ocean wall|waves|#80c8e8|#ffffff
wplaid|plaid wall|plaid|#e8d0a0|#c05040
wlemon|lemon wall|stripes|#fff4a8|#ffe878
wlav|lavender wall|dots|#e0d4ff|#c8b8f8
wforest|forest wall|trees|#a8d098|#5a9a5a
wharvest|harvest wall|leaves|#f0c890|#d86a30
wsnow|snowy wall|snow|#d8ecff|#ffffff
wshell|seashell wall|shells|#ffe8dc|#ffb8a0`;
const FLOOR_SRC = `fwood|wooden floor|boards|#c8945a|#a87840
fdark|dark wood floor|boards|#7a5030|#5a3820
fcheck|checker floor|checker|#f0f0f0|#e86a6a
fmint|mint tiles|tiles|#c8f0e0|#a8dcc8
fcarpet|cozy carpet|carpet|#c8a0e0|#b88cd0
fstone|stone floor|stones|#b8b0a8|#989088
fgrass|grass floor|grass|#8ac860|#70b048
fsand|sandy floor|sand|#f0dca8|#e0c890
fparquet|parquet|parquet|#d0a060|#b08040
fpink|pink tiles|tiles|#ffd0e0|#ffb8d0
fblue|blue carpet|carpet|#80a8e0|#7098d0
fstar|star floor|stars|#283060|#ffe060
fleaves|leafy floor|leaves|#e8b070|#d86a30
fsnow|snow floor|snow|#e8f4ff|#ffffff
fcloud|cloud floor|clouds|#d0e8ff|#ffffff
fmoss|moss floor|grass|#6a9a50|#5a8a40`;
const WALLS = parseSrc(WALL_SRC, ['id', 'name', 'pat', 'c', 'c2']);
const FLOORS = parseSrc(FLOOR_SRC, ['id', 'name', 'pat', 'c', 'c2']);
for (const w of WALLS) defItem({ ...w, cat: 'wall', price: 1200 });
for (const f of FLOORS) defItem({ ...f, cat: 'floor', price: 1200 });

// ---- recipes: out <- materials ----
const REC = {
  net: { branch: 5 }, rod: { branch: 5 }, shovel: { wood: 4 }, axe: { branch: 5, stone: 1 }, can: { wood: 5 }, sling: { branch: 5 },
  gnet: { net: 1, gold: 1 }, grod: { rod: 1, gold: 1 }, gshovel: { shovel: 1, gold: 1 }, gaxe: { axe: 1, gold: 1 }, gcan: { can: 1, gold: 1 }, gsling: { sling: 1, gold: 1 },
  logstool: { wood: 4 }, woodbox: { wood: 3 }, logchair: { wood: 6 }, logtable: { wood: 10 }, logbed: { wood: 14 }, logshelf: { wood: 8 }, logbench: { wood: 8, branch: 2 },
  barrel: { wood: 6, iron: 1 }, cozylamp: { wood: 4, clay: 2 }, potplant: { clay: 3, weeds: 5 }, bonsai: { clay: 4, branch: 6, stone: 2 }, campfire: { branch: 5, stone: 3 },
  starlamp: { starfrag: 3, iron: 2 }, starclock: { starfrag: 2, iron: 3, wood: 2 }, starwand: { starfrag: 3, branch: 1 },
  shelllamp: { conch: 1, cowrie: 4 }, shellbed: { scallop: 3, cowrie: 6, wood: 6 }, shelltable: { sanddollar: 3, cowrie: 4 }, shellfountain: { conch: 2, stone: 6, coral: 1 }, coralstatue: { coral: 4, stone: 4 },
  leafrug: { mapleleaf: 6 }, leafpile: { mapleleaf: 5, branch: 3 }, pineconelamp: { pinecone: 4, clay: 1 }, acornpot: { acornnut: 6, clay: 2 }, pumpkinlamp: { pumpkin: 3 },
  snowman: { snowflake: 6 }, icelamp: { snowflake: 4, iron: 1 }, snowflakerug: { snowflake: 8 },
  cherrylamp: { petal: 4, wood: 2 }, cherrypond: { petal: 6, stone: 4 },
  mushlamp: { roundmush: 2, wood: 2 }, mushstool: { flatmush: 2, wood: 3 },
  medicine: { weeds: 3, honeybee: 1 }, wrap: { weeds: 1 }, popper: { branch: 2, clay: 1 },
  harvestvest: { pumpkin: 2, weeds: 6 }, pumpkinhat: { pumpkin: 3 }, crown: { redtulip: 1, whiterose: 1, yellowcosmos: 1 },
};
const START_RECIPES = ['net', 'rod', 'shovel', 'axe', 'can', 'sling', 'logstool', 'woodbox', 'campfire', 'medicine', 'wrap', 'potplant'];
const BOTTLE_RECIPES = ['logchair', 'logtable', 'logbed', 'logshelf', 'logbench', 'barrel', 'cozylamp', 'bonsai', 'shelllamp', 'shellbed', 'shelltable', 'shellfountain', 'coralstatue', 'popper', 'starwand'];

// ---- villagers ----
const VILL = [
  { id: 'pippa', name: 'Pippa', sp: 'rabbit', pers: 'sunny', cp: 'hop-hop', fur: '#f8dce6', fur2: '#ff9fbf', shirt: '#ffd84a', shirt2: '#ff9a3a', bday: [3, 14], pitch: 520, likes: ['fruit', 'flower'], home: { wall: 'wpink', floor: 'fpink', items: ['whitebed', 'whitetable', 'whitechair', 'flowervase', 'teddy', 'sunflowerpot', 'rugcircle'] }, roof: '#ff8cb0', hobby: 'flowers' },
  { id: 'barnaby', name: 'Barnaby', sp: 'bear', pers: 'grumpy', cp: 'hrmph', fur: '#9a6a42', fur2: '#d8b088', shirt: '#4a6fa5', shirt2: '#2a4a80', bday: [10, 2], pitch: 165, likes: ['fish', 'furn'], home: { wall: 'wlog', floor: 'fdark', items: ['cabinbed', 'cabinchair', 'fireplace', 'cabinshelf', 'trophy', 'rugred', 'barrel'] }, roof: '#8a4a30', hobby: 'fishing' },
  { id: 'tofu', name: 'Tofu', sp: 'cat', pers: 'sleepy', cp: 'mrrp', fur: '#f4f0e6', fur2: '#b8b0a4', shirt: '#9fd3c7', shirt2: '#6fb0a0', bday: [7, 22], pitch: 330, likes: ['fish', 'furn'], home: { wall: 'wsky', floor: 'fcarpet', items: ['beanbag', 'cushion', 'logbed', 'fishtank', 'lantern', 'bookstack', 'rugblue'] }, roof: '#6fb0d0', hobby: 'naps' },
  { id: 'juno', name: 'Juno', sp: 'frog', pers: 'sporty', cp: 'ribbit-go', fur: '#7ccf5a', fur2: '#f0f8c0', shirt: '#ff6b4a', shirt2: '#e04a2a', bday: [5, 30], pitch: 280, likes: ['bug', 'fruit'], home: { wall: 'wstripe', floor: 'fmint', items: ['logbed', 'stereo', 'fan', 'moderntable', 'cactus', 'drum', 'rugcircle'] }, roof: '#e04a2a', hobby: 'fitness' },
  { id: 'clover', name: 'Clover', sp: 'sheep', pers: 'sweet', cp: 'baa-bee', fur: '#fffaf0', fur2: '#5a4a46', shirt: '#c5a3ff', shirt2: '#a080e0', bday: [12, 8], pitch: 460, likes: ['flower', 'furn'], home: { wall: 'wflower', floor: 'fwood', items: ['whitebed', 'whitesofa', 'piano', 'flowervase', 'whitelamp', 'potplant', 'rugred'] }, roof: '#a080e0', hobby: 'music' },
  { id: 'rococo', name: 'Rococo', sp: 'bird', pers: 'fancy', cp: 'darling', fur: '#6ec6ff', fur2: '#ffb347', shirt: '#ff8fd8', shirt2: '#e060b0', bday: [1, 19], pitch: 610, likes: ['shell', 'furn'], home: { wall: 'wlav', floor: 'fcheck', items: ['modernbed', 'modernsofa', 'easel', 'globe', 'plantbig', 'whitedresser', 'rugcircle'] }, roof: '#e060b0', hobby: 'fashion' },
  { id: 'mossy', name: 'Mossy', sp: 'mouse', pers: 'dreamy', cp: 'squeakly', fur: '#bab2aa', fur2: '#ffb0b8', shirt: '#88c070', shirt2: '#5a9a48', bday: [9, 3], pitch: 650, likes: ['mush', 'fossil'], home: { wall: 'wforest', floor: 'fmoss', items: ['logbed', 'mushlamp', 'telescope', 'bookstack', 'bonsai', 'logstool', 'leafpile'] }, roof: '#5a9a48', hobby: 'stars' },
  { id: 'ziggy', name: 'Ziggy', sp: 'goat', pers: 'bold', cp: 'yo-yo', fur: '#ece2c8', fur2: '#a08060', shirt: '#3a3a44', shirt2: '#ffd040', bday: [6, 11], pitch: 230, likes: ['bug', 'furn'], home: { wall: 'wbrick', floor: 'fstone', items: ['modernbed', 'arcade', 'guitar', 'recordplayer', 'moderntv', 'beanbag', 'rugblue'] }, roof: '#3a3a44', hobby: 'music' },
  // newcomers: they visit the plaza first, and move in once you help them
  { id: 'fennel', nc: 1, name: 'Fennel', sp: 'fox', pers: 'bold', cp: 'snap-snap', fur: '#f08a3a', fur2: '#fff4e4', shirt: '#2f8f8a', shirt2: '#ffffff', bday: [11, 4], pitch: 300, likes: ['bug', 'top'], home: { wall: 'wharvest', floor: 'fparquet', items: ['modernbed', 'guitar', 'globe', 'lantern', 'woodbox', 'cabinchair', 'rugred'] }, roof: '#d8602a', hobby: 'exploring', hello: 'Heh, hey there! Name\'s Fennel. I\'ve seen a lot of islands, but this one? This one\'s got something, {cp}.' },
  { id: 'waffle', nc: 1, name: 'Waffle', sp: 'dog', pers: 'sunny', cp: 'arf-arf', fur: '#ecc890', fur2: '#a8743e', shirt: '#ff6b6b', shirt2: '#ffffff', bday: [4, 22], pitch: 480, likes: ['fruit', 'top'], home: { wall: 'wlemon', floor: 'fwood', items: ['whitebed', 'kitchen', 'fridge', 'whitetable', 'whitechair', 'potplant', 'rugcircle'] }, roof: '#e85a4a', hobby: 'cooking', hello: 'Hi! Hi hi! I\'m Waffle! Is this Acorn Cove? It smells like fresh air and pancakes here, {cp}!' },
  { id: 'parsnip', nc: 1, name: 'Parsnip', sp: 'pig', pers: 'sleepy', cp: 'oinkly', fur: '#ffc8d0', fur2: '#ff9aa8', shirt: '#7ab8e8', shirt2: '#ffffff', bday: [2, 9], pitch: 260, likes: ['fruit', 'mush'], home: { wall: 'wplaid', floor: 'fcarpet', items: ['cabinbed', 'kitchen', 'cabinsofa', 'teddy', 'cushion', 'fridge', 'rugblue'] }, roof: '#9a7ad0', hobby: 'cooking', hello: 'Oh... hello. I\'m Parsnip. I was looking for a quiet place for a snack and a nap. This might be it, {cp}...' },
  { id: 'tansy', nc: 1, name: 'Tansy', sp: 'squirrel', pers: 'sporty', cp: 'zip-zip', fur: '#c87a3e', fur2: '#f4dcb8', shirt: '#58b858', shirt2: '#ffffff', bday: [8, 17], pitch: 590, likes: ['fruit', 'bug'], home: { wall: 'wforest', floor: 'fleaves', items: ['logbed', 'logtable', 'logchair', 'logshelf', 'acornpot', 'drum', 'leafrug'] }, roof: '#4a9a4a', hobby: 'fitness', hello: 'Whoa, hi! I\'m Tansy! I just ran here from the dock. Twice. Look at all these trees to climb, {cp}!' },
  { id: 'fern', nc: 1, name: 'Fern', sp: 'deer', pers: 'sweet', cp: 'dearie', fur: '#c89460', fur2: '#fff0dc', shirt: '#ffb0c8', shirt2: '#ffffff', bday: [5, 8], pitch: 500, likes: ['flower', 'shell'], home: { wall: 'wflower', floor: 'fgrass', items: ['whitebed', 'deskwood', 'bookstack', 'flowervase', 'sunflowerpot', 'rockchair', 'rugcircle'] }, roof: '#e8a0b8', hobby: 'reading', hello: 'Oh, hello! I\'m Fern. I\'m visiting for the day. Everyone here seems so kind, {cp}.' },
  { id: 'percival', nc: 1, name: 'Percival', sp: 'penguin', pers: 'fancy', cp: 'indeed', fur: '#3a4a66', fur2: '#ffffff', shirt: '#d8304a', shirt2: '#ffd040', bday: [1, 30], pitch: 350, likes: ['fish', 'furn'], home: { wall: 'wsnow', floor: 'fblue', items: ['modernbed', 'grandclock', 'cabinshelf', 'piano', 'icelamp', 'globe', 'snowflakerug'] }, roof: '#3a5aa0', hobby: 'reading', hello: 'Good day! Percival, at your service. I am touring the finest islands, and this one is rather charming, {cp}.' },
  { id: 'wattle', nc: 1, name: 'Wattle', sp: 'koala', pers: 'dreamy', cp: 'mmhmm', fur: '#a8a8b4', fur2: '#f4f0f4', shirt: '#f8d878', shirt2: '#e8b040', bday: [10, 21], pitch: 300, likes: ['fruit', 'fossil'], home: { wall: 'wstar', floor: 'fcloud', items: ['logbed', 'starlamp', 'telescope', 'bonsai', 'plantbig', 'beanbag', 'rugblue'] }, roof: '#7a9a7a', hobby: 'stars', hello: 'Oh... hi. I\'m Wattle. I followed a cloud shaped like a boat, and it brought me here, {cp}.' },
  { id: 'puddle', nc: 1, name: 'Puddle', sp: 'duck', pers: 'grumpy', cp: 'quack-ack', fur: '#fff8e8', fur2: '#ffd860', shirt: '#4a8ad0', shirt2: '#ffffff', bday: [6, 26], pitch: 420, likes: ['fish', 'shell'], home: { wall: 'wwave', floor: 'fsand', items: ['shellbed', 'shelltable', 'fishtank', 'barrel', 'shelllamp', 'rockchair', 'rugblue'] }, roof: '#3a8aa0', hobby: 'fishing', hello: 'Hmph. Puddle. I\'m only here for the fishing. ...It\'s good fishing, I\'ll give you that, {cp}.' },
];
const STAFF = {
  juniper: { name: 'Juniper', sp: 'capybara', fur: '#b8844e', fur2: '#8a5a30', shirt: '#3f8f6f', shirt2: '#ffffff', pitch: 400 },
  bramble: { name: 'Bramble', sp: 'badger', fur: '#6e6e76', fur2: '#f4f4f4', shirt: '#2f6f9f', shirt2: '#ffffff', pitch: 250 },
  pemberton: { name: 'Pemberton', sp: 'tortoise', fur: '#a8ba6a', fur2: '#7a5a3a', shirt: '#7a3a5a', shirt2: '#ffd040', pitch: 175 },
  wren: { name: 'Wren', sp: 'bird', fur: '#b98a5a', fur2: '#f0d0a0', shirt: '#e05a5a', shirt2: '#ffd040', pitch: 720 },
  hazel: { name: 'Hazel', sp: 'hedgehog', fur: '#8a6a4a', fur2: '#f0d8b8', shirt: '#ffffff', shirt2: '#e04040', pitch: 560 },
};

// ---- dialogue (templates: {p} player name, {cp} catchphrase, {v} another villager, {s} season, {f} native fruit) ----
const LINES = {
  sunny: {
    hi: ['Hey hey, {p}! Isn\'t today just the BEST day? {cp}!', 'Oh! {p}! I was just thinking about you! {cp}!', 'Hiya, {p}! Let\'s make today sparkle, {cp}!'],
    chat: ['I planted a flower and named it after you. It\'s doing great, {cp}!', 'Have you met {v}? We\'re best buddies, {cp}!', 'I tried to count all the stars last night. I got to eleven and fell asleep!', 'Shaking trees is like opening presents, except sometimes the present is a wasp, {cp}.', 'If you water flowers next to each other, sometimes a brand new color pops up!', 'Bramble says the shop gets new furniture every single morning!'],
    night: ['Yawn... it\'s late, {p}! Stars are so twinkly though, {cp}...'], rain: ['Rain, rain! Puddle jumping time, {cp}!'],
    bye: ['See you later, alligator! {cp}!', 'Bye-bye! Come back soon!'],
  },
  grumpy: {
    hi: ['Oh. It\'s you, {p}. Well... hello, I suppose. {cp}.', 'Hmph. You again. ...Nice to see you. Don\'t tell anyone, {cp}.', 'What? Oh, {p}. Thought you were a seagull. {cp}.'],
    chat: ['In my day, we fished with a stick and a dream. {cp}.', '{v} keeps singing outside my window. It\'s... not terrible, {cp}.', 'You want a tip? Big fish shadows mean big fish. Simple as that, {cp}.', 'The sea bass around here are a menace. Every cast, sea bass, {cp}.', 'Nighttime is when the rare fish come out. Not that I care, {cp}.', 'Pemberton snores in the museum. Don\'t ask how I know, {cp}.'],
    night: ['Shouldn\'t you be asleep? Hmph. Me neither, {cp}.'], rain: ['Rain. Good fishing weather. Bad hair weather, {cp}.'],
    bye: ['Yeah, yeah. See you, {cp}.', 'Off you go then. ...Come back, {cp}.'],
  },
  sleepy: {
    hi: ['Mmm... oh, hi {p}... I was resting my eyes, {cp}.', 'Heya {p}... is it snack time? It feels like snack time, {cp}.', 'Oh! {p}! ...Yawn. Sorry. Hi, {cp}.'],
    chat: ['I had a dream I was a fish. It was very relaxing, {cp}.', 'If you shake a tree and a sleeping bag falls out, that\'s a bagworm, {cp}. Cozy.', '{v} told me to exercise. I stretched. That counts, {cp}.', 'The best nap spot is under the big oak in the plaza, {cp}.', 'Rocks give stuff when you hit them. I hit one once. Then I napped, {cp}.', 'Fruit tastes even better when it\'s from your own tree, {cp}.'],
    night: ['Shh... it\'s the sleepy hours, {cp}... zzz...'], rain: ['Rain is nature\'s lullaby, {cp}...'],
    bye: ['Okay... nap time... bye, {cp}.', 'See you in my dreams, {cp}.'],
  },
  sporty: {
    hi: ['Yo, {p}! Ready to get those steps in? {cp}!', '{p}! Perfect timing! I just did 200 jumping jacks, {cp}!', 'Hey champ! Lookin\' strong today, {cp}!'],
    chat: ['Running past bugs scares them off. Sneak up slow, {cp}!', 'Hold the swing button to creep up, then release to swing! Pro tip, {cp}!', '{v} said I\'m too loud. I said THANK YOU, {cp}!', 'Fishing is all about reflexes! Wait for the big splash, then GO, {cp}!', 'I bet I could lift that whole rock. Haven\'t tried. Yet, {cp}.', 'Running on the beach is great for the calves, {cp}!'],
    night: ['Late night training! The moon is my coach, {cp}!'], rain: ['Rain workout! Extra challenge, {cp}!'],
    bye: ['Keep moving, {cp}!', 'Catch you on the next lap!'],
  },
  sweet: {
    hi: ['Oh, {p}! You look lovely today, {cp}!', 'Hello, dear {p}! Would you like some tea? Pretend tea, {cp}.', 'Hi, {p}! I was hoping I\'d see you, {cp}.'],
    chat: ['I\'m knitting a scarf for {v}. Don\'t tell, {cp}!', 'Flowers grow faster when someone waters them with love. And water, {cp}.', 'I found a pretty shell on the beach this morning. The sea leaves gifts every day, {cp}!', 'Do you write letters? I love getting mail, {cp}.', 'Juniper works so hard at Cove Hall. We should all say thank you, {cp}.', 'When the sky is clear at night, make a wish on a shooting star, {cp}.'],
    night: ['It\'s so peaceful at night, isn\'t it, {cp}?'], rain: ['I brought my umbrella! Want to share, {cp}?'],
    bye: ['Take care, {p}! {cp}!', 'Bye-bye, sweetie!'],
  },
  fancy: {
    hi: ['{p}, darling! Your outfit is simply... fine. Lovely! {cp}!', 'Ah, {p}! The island\'s style just went up a notch, {cp}.', 'Bonjour, {p}! Isn\'t this weather simply couture, {cp}?'],
    chat: ['A true lady always carries a spare shell. For emergencies, {cp}.', 'Bramble\'s shop has new clothes every day. I check twice, {cp}.', '{v} wore stripes with polka dots. Brave. Very brave, {cp}.', 'Wren the traveling merchant sells the RAREST things. Wednesdays and Saturdays, {cp}!', 'Decorating is self-expression, darling. Your home is your runway, {cp}.', 'Pearls of wisdom: always sell your extra fruit. Fruit from far away sells for more, {cp}!'],
    night: ['Moonlight is SO flattering, don\'t you think, {cp}?'], rain: ['My feathers! The humidity! Oh well, {cp}.'],
    bye: ['Ciao, darling! {cp}!', 'Until next time, {cp}!'],
  },
  dreamy: {
    hi: ['Oh! {p}! I was just counting clouds. Hi, {cp}.', 'Hello, {p}... did you know mushrooms are like little umbrellas for elves? {cp}.', 'Hi {p}! The wind told me you\'d come by, {cp}.'],
    chat: ['In autumn, mushrooms pop up around the trees. I love the round ones, {cp}.', 'I think {v} might secretly be a wizard. Or a very good baker, {cp}.', 'On clear nights you can see shooting stars. Press A to wish! Er, I mean... wish, {cp}.', 'Pemberton says fossils are just old stories in stone, {cp}.', 'There are star-shaped cracks in the ground every day. Dig them up with a shovel, {cp}!', 'I put my ear to the ground once and heard a cricket singing! A mole cricket, {cp}.'],
    night: ['The stars are out! Maybe a shooting star will come, {cp}...'], rain: ['Rain makes the snails come out on the rocks, {cp}!'],
    bye: ['Bye-bye... drift safely, {cp}.', 'See you in the clouds, {cp}.'],
  },
  bold: {
    hi: ['Ayyy, {p}! What\'s good? {cp}!', 'Yo yo yo, {p}! Island legend in the house, {cp}!', '{p}! Just the person I wanted to see. Seriously, {cp}!'],
    chat: ['I\'m writing a song about this island. It\'s called "Acorn Cove Groove", {cp}.', 'Hit a rock with a shovel and stuff comes flying out. Rock and roll, {cp}!', '{v} and I are starting a band. We need a triangle player, {cp}.', 'Balloons float by with presents. Slingshot \'em out of the sky, {cp}!', 'The money rock changes every day. One rock just rains acorns, {cp}!', 'Gotta catch \'em big! The tarantula only comes out on autumn and winter nights, {cp}!'],
    night: ['Night owls unite! {cp}!'], rain: ['Rain\'s just the sky drumming, {cp}!'],
    bye: ['Stay cool, {cp}!', 'Later, {p}! Keep it real!'],
  },
};
const GIFT_LINES = {
  love: ['WHOA! For me?! This is perfect! {cp}!', 'Oh my... I LOVE this! Thank you so much, {cp}!'],
  like: ['Oh, how nice! Thank you, {p}, {cp}!', 'A gift? You\'re so thoughtful, {cp}!'],
  meh: ['Oh... um, thank you! I\'ll find a spot for it, {cp}.', 'That\'s... interesting! Thanks, {cp}.'],
};
const STAMPS = [
  { id: 'fish', name: 'Angler', desc: 'Catch fish', stat: 'fish', tiers: [1, 10, 50, 100, 300] },
  { id: 'fishsp', name: 'Fish Finder', desc: 'Catch different kinds of fish', stat: 'fishsp', tiers: [5, 15, 30, 45] },
  { id: 'bug', name: 'Bug Buddy', desc: 'Catch bugs', stat: 'bug', tiers: [1, 10, 50, 100, 300] },
  { id: 'bugsp', name: 'Bug Spotter', desc: 'Catch different kinds of bugs', stat: 'bugsp', tiers: [5, 15, 30, 45] },
  { id: 'fossil', name: 'Fossil Hunter', desc: 'Dig up fossils', stat: 'fossil', tiers: [1, 10, 30, 60] },
  { id: 'donate', name: 'Museum Patron', desc: 'Donate to the museum', stat: 'donate', tiers: [1, 10, 30, 60, 100] },
  { id: 'sell', name: 'Shopkeeper\'s Friend', desc: 'Earn acorns by selling', stat: 'earned', tiers: [1000, 10000, 100000, 500000] },
  { id: 'shake', name: 'Tree Shaker', desc: 'Shake trees', stat: 'shake', tiers: [10, 50, 200] },
  { id: 'wood', name: 'Lumberjack', desc: 'Chop wood', stat: 'wood', tiers: [10, 50, 200] },
  { id: 'rock', name: 'Rock Knocker', desc: 'Hit rocks', stat: 'rock', tiers: [10, 50, 200] },
  { id: 'weed', name: 'Tidy Town', desc: 'Pull weeds', stat: 'weed', tiers: [5, 30, 100] },
  { id: 'plant', name: 'Green Thumb', desc: 'Plant flowers and trees', stat: 'plant', tiers: [3, 20, 60] },
  { id: 'hybrid', name: 'Flower Wizard', desc: 'Grow new flower colors', stat: 'hybrid', tiers: [1, 5, 20] },
  { id: 'water', name: 'Rain Maker', desc: 'Water flowers', stat: 'water', tiers: [10, 50, 200] },
  { id: 'craft', name: 'Handy Crafter', desc: 'Craft things', stat: 'craft', tiers: [1, 10, 50, 100] },
  { id: 'fruit', name: 'Fruit Fan', desc: 'Eat fruit', stat: 'eat', tiers: [1, 10, 50] },
  { id: 'shell', name: 'Beachcomber', desc: 'Pick up shells', stat: 'shell', tiers: [5, 30, 100] },
  { id: 'wish', name: 'Stargazer', desc: 'Wish on shooting stars', stat: 'wish', tiers: [1, 10, 50] },
  { id: 'balloon', name: 'Sky Popper', desc: 'Pop balloons', stat: 'balloon', tiers: [1, 10, 30] },
  { id: 'talk', name: 'Good Neighbor', desc: 'Chat with neighbors', stat: 'talk', tiers: [10, 100, 500] },
  { id: 'gift', name: 'Gift Giver', desc: 'Give gifts to neighbors', stat: 'gift', tiers: [1, 10, 50] },
  { id: 'request', name: 'Helping Hand', desc: 'Finish neighbor requests', stat: 'request', tiers: [1, 10, 30] },
  { id: 'friend', name: 'Best Friends', desc: 'Become close friends with neighbors', stat: 'bff', tiers: [1, 4, 8] },
  { id: 'decor', name: 'Interior Designer', desc: 'Place furniture at home', stat: 'decor', tiers: [5, 20, 50] },
  { id: 'house', name: 'Home Sweet Home', desc: 'Upgrade your house', stat: 'house', tiers: [1, 2, 3] },
  { id: 'days', name: 'Islander', desc: 'Play on different days', stat: 'days', tiers: [2, 7, 30, 100] },
  { id: 'letter', name: 'Pen Pal', desc: 'Read letters', stat: 'letter', tiers: [1, 10, 30] },
  { id: 'wasp', name: 'Brave Heart', desc: 'Catch a wasp', stat: 'waspcatch', tiers: [1, 5] },
  { id: 'mush', name: 'Mushroom Forager', desc: 'Pick mushrooms', stat: 'mush', tiers: [1, 10, 40] },
  { id: 'festival', name: 'Harvest Helper', desc: 'Help Hazel at the Harvest Festival', stat: 'festival', tiers: [1, 3] },
];
const TODO = [
  { id: 'talkall', text: 'Say hello to all 8 neighbors' },
  { id: 'craft', text: 'Craft something at a workbench' },
  { id: 'sell', text: 'Sell something to Bramble' },
  { id: 'donate', text: 'Donate a critter or fossil to Pemberton' },
  { id: 'fish', text: 'Catch a fish' },
  { id: 'bug', text: 'Catch a bug' },
  { id: 'dig', text: 'Dig up a fossil' },
  { id: 'decor', text: 'Place furniture in your house' },
  { id: 'loan', text: 'Pay off your loan to grow your house' },
];
