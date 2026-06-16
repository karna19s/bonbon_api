// =========================================
// 1. DATA CONFIGURATION
// =========================================

// Локальные фото товаров: static/images/products/
const productImg = (file) => `/static/images/products/${file}.jpg`;
const BENTO_MINI_MONSTER = '/static/images/products/bento-mini-monster-green.png';
const BENTO_MINI_SLICE = '/static/images/products/bento-mini-pistachio-slice.png';
const BENTO_MINI_CARD = {
    name: 'Бенто-мини «Бархатное сердце»',
    weight: '0.45 кг',
    portions: 2,
    category: 'bento',
    image: BENTO_MINI_MONSTER,
    image2: BENTO_MINI_SLICE,
    tag: 'New',
    stock: 20,
    composition: 'Bento-торт с бархатным покрытием, вертикальными сегментами и объёмным красным сердцем на верху. Внутри — фисташковый бисквит, сливочный крем, малиновый компот и свежая малина. Нежный вкус с ярким ягодным акцентом.',
    description: 'Bento-торт с бархатным покрытием и объёмным красным сердцем на верху...'
};
const BENTO_BERRY_BOX = '/static/images/products/bento-berry-box.png';
const BENTO_BERRY_SLICE = '/static/images/products/bento-berry-slice.png';
const BENTO_BERRY_CARD = {
    name: 'Бенто «Клубничный»',
    weight: '0.45 кг',
    portions: 2,
    category: 'bento',
    image: BENTO_BERRY_BOX,
    image2: BENTO_BERRY_SLICE,
    tag: '',
    stock: 18,
    composition: 'Мини-торт в эко-коробке с кремовым бортиком из розочек и свежей клубникой наверху. Внутри — два слоя воздушного бисквита, сливочный крем и клубника в начинке. Удобно забрать с собой или подарить.',
    description: 'Нежный bento-торт с розочками из крема и спелой клубникой в эко-коробке...'
};
const BENTO_CHOCO_HEART = '/static/images/products/bento-choco-heart.png';
const BENTO_CHOCO_SLICE = '/static/images/products/bento-choco-slice.png';
const BENTO_CHOCO_CARD = {
    name: 'Бенто «Шоколадное сердце»',
    weight: '0.45 кг',
    portions: 2,
    category: 'bento',
    image: BENTO_CHOCO_HEART,
    image2: BENTO_CHOCO_SLICE,
    tag: '',
    stock: 15,
    composition: 'Шоколадный bento в форме сердца с надписью «Merry Christmas», шоколадным декором по краю и атласными бантами. Внутри — шоколадный бисквит, сливочный крем, солёная карамель и обжаренный арахис. Праздничный подарок на Новый год или романтический повод.',
    description: 'Шоколадный bento в форме сердца с надписью Merry Christmas и атласными бантами...'
};

const CLASSIC_RED_VELVET_CAKE = '/static/images/products/classic-red-velvet-cake.png';
const CLASSIC_RED_VELVET_SLICE = '/static/images/products/classic-red-velvet-slice.png';
const CLASSIC_RED_VELVET_CARD = {
    name: 'Красный бархат «Классический»',
    weight: '1.3 кг',
    portions: 10,
    category: 'classic',
    image: CLASSIC_RED_VELVET_CAKE,
    image2: CLASSIC_RED_VELVET_SLICE,
    tag: 'Топ',
    stock: 10,
    composition: 'Три слоя красного бархатного бисквита и крем-чиза в стиле semi-naked: бортики открыты, сверху — спираль из крема и красная крошка. Классический вкус Red Velvet с насыщенным какао и нежной кислинкой сыра.',
    description: 'Красный бархат semi-naked со спиралью из крем-чиза и посыпкой из крошки...'
};

const CLASSIC_NAPOLEON_CAKE = '/static/images/products/classic-napoleon-cake.png';
const CLASSIC_NAPOLEON_SLICE = '/static/images/products/classic-napoleon-slice.png';
const CLASSIC_NAPOLEON_CARD = {
    name: 'Наполеон «Парижский»',
    weight: '1.2 кг',
    portions: 9,
    category: 'classic',
    image: CLASSIC_NAPOLEON_CAKE,
    image2: CLASSIC_NAPOLEON_SLICE,
    tag: '',
    stock: 12,
    composition: 'Многослойный наполеон из тонкого слоёного теста, заварного крема и яркой ягодной прослойки. Сверху и по бокам — золотистая крошка. Хрустящие коржи, нежный крем и сочные ягоды в каждом кусочке.',
    description: 'Многослойный наполеон с хрустящими коржами, заварным кремом и ягодной начинкой...'
};

const CLASSIC_MEDOVIK_CAKE = '/static/images/products/classic-medovik-cake.png';
const CLASSIC_MEDOVIK_SLICE = '/static/images/products/classic-medovik-slice.png';
const CLASSIC_MEDOVIK_CARD = {
    name: 'Медовик «Домашний»',
    weight: '1.0 кг',
    portions: 8,
    category: 'classic',
    image: CLASSIC_MEDOVIK_CAKE,
    image2: CLASSIC_MEDOVIK_SLICE,
    tag: 'Хит',
    stock: 15,
    composition: 'Домашний медовик с тонкими пропитанными коржами и сметанным кремом. Украшен кусочками сот, потоками мёда и грецкими орехами — тёплый медовый аромат и сочная текстура.',
    description: 'Домашний медовик с медовыми коржами, сметанным кремом, сотами и орехами...'
};

const MULTI_WEDDING_CAKE = '/static/images/products/multi-wedding-cake.png';
const MULTI_WEDDING_SLICE = '/static/images/products/multi-wedding-slice.png';
const MULTI_WEDDING_CARD = {
    name: 'Свадебный «Элегант»',
    weight: '4.5 кг',
    portions: 25,
    category: 'multi',
    image: MULTI_WEDDING_CAKE,
    image2: MULTI_WEDDING_SLICE,
    tag: 'Premium',
    stock: 3,
    composition: 'Трёхъярусный свадебный торт в белом матовом покрытии с вафельными «волнами» и съедобными жемчужинами. Внутри — нежный бисквит, сливочный крем, карамелизированные фрукты и кокосовая стружка. Элегантный центр торжества.',
    description: 'Трёхъярусный белый торт с вафельными декорами, жемчужинами и нежной начинкой...'
};

const MULTI_JUBILEE_CAKE = '/static/images/products/multi-jubilee-cake.png';
const MULTI_JUBILEE_SLICE = '/static/images/products/multi-jubilee-slice.png';
const MULTI_JUBILEE_CARD = {
    name: 'Юбилейный «Торт»',
    weight: '4.0 кг',
    portions: 25,
    category: 'multi',
    image: MULTI_JUBILEE_CAKE,
    image2: MULTI_JUBILEE_SLICE,
    tag: '',
    stock: 2,
    composition: 'Двухъярусный торт с белым кремом, ажурной отделкой, свежими ягодами и белыми атласными бантами. Внутри — бисквит, ягодный компот и нежный ягодный мусс. Идеален для юбилея и торжественного застолья.',
    description: 'Двухъярусный торт с белым кремом, свежими ягодами и атласными бантами...'
};

const MULTI_KIDS_PARTY_CAKE = '/static/images/products/multi-kids-party-cake.png';
const MULTI_KIDS_PARTY_SLICE = '/static/images/products/multi-kids-party-slice.png';
const MULTI_KIDS_PARTY_CARD = {
    name: 'Детский «Праздник»',
    weight: '3.5 кг',
    portions: 20,
    category: 'multi',
    image: MULTI_KIDS_PARTY_CAKE,
    image2: MULTI_KIDS_PARTY_SLICE,
    tag: '',
    stock: 4,
    composition: 'Трёхъярусный торт матовой розовой глазури с атласными бантами на каждом ярусе. Внутри — бисквит, сливочный крем, ягодный компот и лавандовый ягодный мусс. Яркий и нежный центр детского праздника.',
    description: 'Трёхъярусный розовый торт с атласными бантами — идеален для детского торжества...'
};

const PASTRY_ECLAIR_VANILLA = '/static/images/products/pastry-eclair-vanilla.png';
const PASTRY_ECLAIR_VANILLA_SLICE = '/static/images/products/pastry-eclair-vanilla-slice.png';
const PASTRY_ECLAIR_VANILLA_CARD = {
    name: 'Эклер «Ванильный»',
    weight: '0.8 кг',
    portions: 5,
    category: 'pastry',
    image: PASTRY_ECLAIR_VANILLA,
    image2: PASTRY_ECLAIR_VANILLA_SLICE,
    tag: '',
    stock: 14,
    composition: 'Заварное тесто, нежный ванильный крем патисьер и глянцевая тёмная шоколадная глазурь. Воздушная текстура, сливочная начинка и насыщенный шоколадный верх — классика французской кондитерской.',
    description: 'Классический эклер с ванильным кремом и глянцевой шоколадной глазурью...'
};

const PASTRY_FRUIT_TARTLET_BOX = '/static/images/products/pastry-fruit-tartlet-box.png';
const PASTRY_FRUIT_TARTLET_SLICE = '/static/images/products/pastry-fruit-tartlet-slice.png';
const PASTRY_FRUIT_TARTLET_CARD = {
    name: '«Набор фруктовых пирожных»',
    weight: '0.7 кг',
    portions: 6,
    category: 'pastry',
    image: PASTRY_FRUIT_TARTLET_BOX,
    image2: PASTRY_FRUIT_TARTLET_SLICE,
    tag: 'Хит',
    stock: 20,
    composition: 'Реалистичные пирожные в форме банана, лимона, манго, малины, черники и кофейного зёрна в эко-упаковке. Внутри — фруктовый мусс и конфи: манго с ярким центром, персик с фисташковым муссом и ягодным сердцем.',
    description: 'Набор пирожных в форме фруктов и кофейного зёрна в эко-упаковке...'
};

const PASTRY_MACARON_ASSORTMENT = '/static/images/products/pastry-macaron-assortment.png';
const PASTRY_MACARON_SLICE = '/static/images/products/pastry-macaron-slice.png';
const PASTRY_MACARON_CARD = {
    name: '«Мадлен и макарон ассорти»',
    weight: '0.5 кг',
    portions: 12,
    category: 'pastry',
    image: PASTRY_MACARON_ASSORTMENT,
    image2: PASTRY_MACARON_SLICE,
    tag: 'New',
    stock: 25,
    composition: 'Мадлен в белом и молочном шоколаде с сублимированной малиной и пищевым золотом. Макароны четырёх вкусов: шоколад с карамелью, красный бархат, мак и ягодный с ярким конфитюром.',
    description: 'Ассорти мадлен с шоколадом и малиной, а также макароны четырёх вкусов...'
};

const OTHER_CHEESECAKE_BOX = '/static/images/products/other-cheesecake-box.png';
const OTHER_CHEESECAKE_SET = '/static/images/products/other-cheesecake-set.png';
const OTHER_CHEESECAKE_CARD = {
    name: '«Набор bento и капкейков»',
    weight: '0.9 кг',
    portions: 6,
    category: 'other',
    image: OTHER_CHEESECAKE_BOX,
    image2: OTHER_CHEESECAKE_SET,
    tag: '',
    stock: 8,
    composition: 'Подарочный набор: мини-торт bento с надписью Happy Birthday и капкейки с крем-чизом. Розовый или белый декор с бабочками, жемчужинами, ягодами, Oreo и шоколадом.',
    description: 'Подарочный набор bento-торта и капкейков с надписью Happy Birthday...'
};

const OTHER_TIRAMISU_CAKE = '/static/images/products/other-tiramisu-cake.png';
const OTHER_TIRAMISU_SLICE = '/static/images/products/other-tiramisu-slice.png';
const OTHER_TIRAMISU_CARD = {
    name: 'Тирамису «Классик»',
    weight: '1.0 кг',
    portions: 8,
    category: 'other',
    image: OTHER_TIRAMISU_CAKE,
    image2: OTHER_TIRAMISU_SLICE,
    tag: 'Топ',
    stock: 6,
    composition: 'Круглый тирамису с ровным слоем какао, прозрачной лентой и атласной лентой с бантом. Слои пропитанного кофе савоярди и нежного крема маскарпоне — классический итальянский десерт.',
    description: 'Круглый тирамису с бархатным какао, лентой с бантом и слоями маскарпоне...'
};

const OTHER_PANNA_COTTA = '/static/images/products/other-panna-cotta.png';
const OTHER_PANNA_COTTA_SLICE = '/static/images/products/other-panna-cotta-slice.png';
const OTHER_PANNA_COTTA_CARD = {
    name: 'Кейк-пops «Нежные»',
    weight: '0.6 кг',
    portions: 8,
    category: 'other',
    image: OTHER_PANNA_COTTA,
    image2: OTHER_PANNA_COTTA_SLICE,
    tag: '',
    stock: 10,
    composition: 'Кейк-пops в кремовой глазури с белой жемчужной посыпкой и розовыми бантами на палочках; вариант с полосками белого шоколада и хрустящей посыпкой. Внутри — воздушный золотистый бисквит.',
    description: 'Нежные кейк-пops в кремовой глазури с жемчужной посыпкой и розовыми бантами...'
};

const defaultCakes = [
// === БЕНТО (3) ===
{ id: 1, name: BENTO_MINI_CARD.name, price: 60, weight: BENTO_MINI_CARD.weight, portions: BENTO_MINI_CARD.portions, category: BENTO_MINI_CARD.category, image: BENTO_MINI_CARD.image, image2: BENTO_MINI_CARD.image2, tag: BENTO_MINI_CARD.tag, stock: BENTO_MINI_CARD.stock, composition: BENTO_MINI_CARD.composition, description: BENTO_MINI_CARD.description },
{ id: 2, name: BENTO_BERRY_CARD.name, price: 40, weight: BENTO_BERRY_CARD.weight, portions: BENTO_BERRY_CARD.portions, category: BENTO_BERRY_CARD.category, image: BENTO_BERRY_CARD.image, image2: BENTO_BERRY_CARD.image2, tag: BENTO_BERRY_CARD.tag, stock: BENTO_BERRY_CARD.stock, composition: BENTO_BERRY_CARD.composition, description: BENTO_BERRY_CARD.description },
{ id: 3, name: BENTO_CHOCO_CARD.name, price: 80, weight: BENTO_CHOCO_CARD.weight, portions: BENTO_CHOCO_CARD.portions, category: BENTO_CHOCO_CARD.category, image: BENTO_CHOCO_CARD.image, image2: BENTO_CHOCO_CARD.image2, tag: BENTO_CHOCO_CARD.tag, stock: BENTO_CHOCO_CARD.stock, composition: BENTO_CHOCO_CARD.composition, description: BENTO_CHOCO_CARD.description },

// === КЛАССИЧЕСКИЙ (3) ===
{ id: 4, name: CLASSIC_MEDOVIK_CARD.name, price: 70, weight: CLASSIC_MEDOVIK_CARD.weight, portions: CLASSIC_MEDOVIK_CARD.portions, category: CLASSIC_MEDOVIK_CARD.category, image: CLASSIC_MEDOVIK_CARD.image, image2: CLASSIC_MEDOVIK_CARD.image2, tag: CLASSIC_MEDOVIK_CARD.tag, stock: CLASSIC_MEDOVIK_CARD.stock, composition: CLASSIC_MEDOVIK_CARD.composition, description: CLASSIC_MEDOVIK_CARD.description },
{ id: 5, name: CLASSIC_NAPOLEON_CARD.name, price: 100, weight: CLASSIC_NAPOLEON_CARD.weight, portions: CLASSIC_NAPOLEON_CARD.portions, category: CLASSIC_NAPOLEON_CARD.category, image: CLASSIC_NAPOLEON_CARD.image, image2: CLASSIC_NAPOLEON_CARD.image2, tag: CLASSIC_NAPOLEON_CARD.tag, stock: CLASSIC_NAPOLEON_CARD.stock, composition: CLASSIC_NAPOLEON_CARD.composition, description: CLASSIC_NAPOLEON_CARD.description },
{ id: 6, name: CLASSIC_RED_VELVET_CARD.name, price: 50, weight: CLASSIC_RED_VELVET_CARD.weight, portions: CLASSIC_RED_VELVET_CARD.portions, category: CLASSIC_RED_VELVET_CARD.category, image: CLASSIC_RED_VELVET_CARD.image, image2: CLASSIC_RED_VELVET_CARD.image2, tag: CLASSIC_RED_VELVET_CARD.tag, stock: CLASSIC_RED_VELVET_CARD.stock, composition: CLASSIC_RED_VELVET_CARD.composition, description: CLASSIC_RED_VELVET_CARD.description },

// === МНОГОЯРУСНЫЙ (3) ===
{ id: 7, name: MULTI_WEDDING_CARD.name, price: 200, weight: MULTI_WEDDING_CARD.weight, portions: MULTI_WEDDING_CARD.portions, category: MULTI_WEDDING_CARD.category, image: MULTI_WEDDING_CARD.image, image2: MULTI_WEDDING_CARD.image2, tag: MULTI_WEDDING_CARD.tag, stock: MULTI_WEDDING_CARD.stock, composition: MULTI_WEDDING_CARD.composition, description: MULTI_WEDDING_CARD.description },
{ id: 8, name: MULTI_JUBILEE_CARD.name, price: 150, weight: MULTI_JUBILEE_CARD.weight, portions: MULTI_JUBILEE_CARD.portions, category: MULTI_JUBILEE_CARD.category, image: MULTI_JUBILEE_CARD.image, image2: MULTI_JUBILEE_CARD.image2, tag: MULTI_JUBILEE_CARD.tag, stock: MULTI_JUBILEE_CARD.stock, composition: MULTI_JUBILEE_CARD.composition, description: MULTI_JUBILEE_CARD.description },
{ id: 9, name: MULTI_KIDS_PARTY_CARD.name, price: 230, weight: MULTI_KIDS_PARTY_CARD.weight, portions: MULTI_KIDS_PARTY_CARD.portions, category: MULTI_KIDS_PARTY_CARD.category, image: MULTI_KIDS_PARTY_CARD.image, image2: MULTI_KIDS_PARTY_CARD.image2, tag: MULTI_KIDS_PARTY_CARD.tag, stock: MULTI_KIDS_PARTY_CARD.stock, composition: MULTI_KIDS_PARTY_CARD.composition, description: MULTI_KIDS_PARTY_CARD.description },

// === ПИРОЖНЫЕ (3) ===
{ id: 10, name: PASTRY_ECLAIR_VANILLA_CARD.name, price: 20, weight: PASTRY_ECLAIR_VANILLA_CARD.weight, portions: PASTRY_ECLAIR_VANILLA_CARD.portions, category: PASTRY_ECLAIR_VANILLA_CARD.category, image: PASTRY_ECLAIR_VANILLA_CARD.image, image2: PASTRY_ECLAIR_VANILLA_CARD.image2, tag: PASTRY_ECLAIR_VANILLA_CARD.tag, stock: PASTRY_ECLAIR_VANILLA_CARD.stock, composition: PASTRY_ECLAIR_VANILLA_CARD.composition, description: PASTRY_ECLAIR_VANILLA_CARD.description },
{ id: 11, name: PASTRY_FRUIT_TARTLET_CARD.name, price: 50, weight: PASTRY_FRUIT_TARTLET_CARD.weight, portions: PASTRY_FRUIT_TARTLET_CARD.portions, category: PASTRY_FRUIT_TARTLET_CARD.category, image: PASTRY_FRUIT_TARTLET_CARD.image, image2: PASTRY_FRUIT_TARTLET_CARD.image2, tag: PASTRY_FRUIT_TARTLET_CARD.tag, stock: PASTRY_FRUIT_TARTLET_CARD.stock, composition: PASTRY_FRUIT_TARTLET_CARD.composition, description: PASTRY_FRUIT_TARTLET_CARD.description },
{ id: 12, name: PASTRY_MACARON_CARD.name, price: 30, weight: PASTRY_MACARON_CARD.weight, portions: PASTRY_MACARON_CARD.portions, category: PASTRY_MACARON_CARD.category, image: PASTRY_MACARON_CARD.image, image2: PASTRY_MACARON_CARD.image2, tag: PASTRY_MACARON_CARD.tag, stock: PASTRY_MACARON_CARD.stock, composition: PASTRY_MACARON_CARD.composition, description: PASTRY_MACARON_CARD.description },

// === ДРУГИЕ (3) ===
{ id: 13, name: OTHER_CHEESECAKE_CARD.name, price: 15, weight: OTHER_CHEESECAKE_CARD.weight, portions: OTHER_CHEESECAKE_CARD.portions, category: OTHER_CHEESECAKE_CARD.category, image: OTHER_CHEESECAKE_CARD.image, image2: OTHER_CHEESECAKE_CARD.image2, tag: OTHER_CHEESECAKE_CARD.tag, stock: OTHER_CHEESECAKE_CARD.stock, composition: OTHER_CHEESECAKE_CARD.composition, description: OTHER_CHEESECAKE_CARD.description },
{ id: 14, name: OTHER_TIRAMISU_CARD.name, price: 30, weight: OTHER_TIRAMISU_CARD.weight, portions: OTHER_TIRAMISU_CARD.portions, category: OTHER_TIRAMISU_CARD.category, image: OTHER_TIRAMISU_CARD.image, image2: OTHER_TIRAMISU_CARD.image2, tag: OTHER_TIRAMISU_CARD.tag, stock: OTHER_TIRAMISU_CARD.stock, composition: OTHER_TIRAMISU_CARD.composition, description: OTHER_TIRAMISU_CARD.description },
{ id: 15, name: OTHER_PANNA_COTTA_CARD.name, price: 10, weight: OTHER_PANNA_COTTA_CARD.weight, portions: OTHER_PANNA_COTTA_CARD.portions, category: OTHER_PANNA_COTTA_CARD.category, image: OTHER_PANNA_COTTA_CARD.image, image2: OTHER_PANNA_COTTA_CARD.image2, tag: OTHER_PANNA_COTTA_CARD.tag, stock: OTHER_PANNA_COTTA_CARD.stock, composition: OTHER_PANNA_COTTA_CARD.composition, description: OTHER_PANNA_COTTA_CARD.description }
];

let cakes = JSON.parse(localStorage.getItem('sweet_catalog')) || defaultCakes;
(function migrateBentoMiniCard() {
    const mini = cakes.find(c => c.id === 1);
    if (!mini) return;
    const legacy = /1621303837174-89787a7d4729|1627834377411-8da5f4f09de8|bento-mini-pig|bento-mini-cherry-slice|bento-mini-monster\.png|bento-mini-choco-cherry/;
    const isLegacy = mini.name === 'Бенто-мини Ваниль'
        || mini.name === 'Бенто-мини «Розовый монстрик»'
        || mini.name === 'Бенто-мини «Розовая свинка»'
        || mini.composition === 'Бисквит ванильный, крем-чиз, начинка по выбору.'
        || mini.composition === 'Шоколадный бисквит, шоколадный крем, вишнёвый компот. Снаружи — «пушистый» розовый крем и декоративные глазки.'
        || mini.composition === 'Шоколадный бисквит, шоколадный крем, вишни в сиропе. Снаружи — нежный розовый крем в форме свинки с мордочкой, ушками и праздничным колпачком.'
        || legacy.test(String(mini.image || ''))
        || legacy.test(String(mini.image2 || ''));
    const alreadyMigrated = mini.name === BENTO_MINI_CARD.name
        && mini.composition === BENTO_MINI_CARD.composition
        && mini.image === BENTO_MINI_MONSTER;
    if (!isLegacy && alreadyMigrated) return;
    const price = mini.price;
    Object.assign(mini, BENTO_MINI_CARD, { price });
    try { localStorage.setItem('sweet_catalog', JSON.stringify(cakes)); } catch (e) { /* ignore */ }
})();
(function migrateBentoBerryCard() {
    const berry = cakes.find(c => c.id === 2);
    if (!berry) return;
    const legacy = /1621303837174-89787a7d4729|1627834377411-8da5f4f09de8/;
    const isLegacy = berry.name === 'Бенто Ягодный'
        || berry.composition === 'Ванильный бисквит, ягодный мусс, свежие ягоды.'
        || legacy.test(String(berry.image || ''))
        || legacy.test(String(berry.image2 || ''));
    const alreadyMigrated = berry.name === BENTO_BERRY_CARD.name
        && berry.composition === BENTO_BERRY_CARD.composition
        && berry.image === BENTO_BERRY_BOX;
    if (!isLegacy && alreadyMigrated) return;
    const price = berry.price;
    Object.assign(berry, BENTO_BERRY_CARD, { price });
    try { localStorage.setItem('sweet_catalog', JSON.stringify(cakes)); } catch (e) { /* ignore */ }
})();
(function migrateBentoChocoCard() {
    const choco = cakes.find(c => c.id === 3);
    if (!choco) return;
    const legacy = /1621303837174-89787a7d4729|1627834377411-8da5f4f09de8/;
    const isLegacy = choco.name === 'Бенто Шоколад'
        || choco.composition === 'Шоколадный бисквит, ганаш, карамель.'
        || legacy.test(String(choco.image || ''))
        || legacy.test(String(choco.image2 || ''));
    const alreadyMigrated = choco.name === BENTO_CHOCO_CARD.name
        && choco.composition === BENTO_CHOCO_CARD.composition
        && choco.image === BENTO_CHOCO_HEART;
    if (!isLegacy && alreadyMigrated) return;
    const price = choco.price;
    Object.assign(choco, BENTO_CHOCO_CARD, { price });
    try { localStorage.setItem('sweet_catalog', JSON.stringify(cakes)); } catch (e) { /* ignore */ }
})();
(function migrateClassicRedVelvetCard() {
    const cake = cakes.find(c => c.id === 6);
    if (!cake) return;
    const legacy = /1614707267537-b85aaf00c4b7|1616541823729-00fe0aacd32c/;
    const isLegacy = cake.name === 'Красный Бархат'
        || cake.composition === 'Бисквит красный, крем-чиз, крошка.'
        || legacy.test(String(cake.image || ''))
        || legacy.test(String(cake.image2 || ''));
    const alreadyMigrated = cake.name === CLASSIC_RED_VELVET_CARD.name
        && cake.composition === CLASSIC_RED_VELVET_CARD.composition
        && cake.image === CLASSIC_RED_VELVET_CAKE;
    if (!isLegacy && alreadyMigrated) return;
    const price = cake.price;
    Object.assign(cake, CLASSIC_RED_VELVET_CARD, { price });
    try { localStorage.setItem('sweet_catalog', JSON.stringify(cakes)); } catch (e) { /* ignore */ }
})();
(function migrateClassicMedovikCard() {
    const cake = cakes.find(c => c.id === 4);
    if (!cake) return;
    const legacy = /1588195538326-c5f1f23fa17a|1612240498936-65f5101365d2/;
    const isLegacy = cake.composition === 'Медовые коржи, крем сметанный, крошка.'
        || legacy.test(String(cake.image || ''))
        || legacy.test(String(cake.image2 || ''));
    const alreadyMigrated = cake.name === CLASSIC_MEDOVIK_CARD.name
        && cake.composition === CLASSIC_MEDOVIK_CARD.composition
        && cake.image === CLASSIC_MEDOVIK_CAKE;
    if (!isLegacy && alreadyMigrated) return;
    const price = cake.price;
    Object.assign(cake, CLASSIC_MEDOVIK_CARD, { price });
    try { localStorage.setItem('sweet_catalog', JSON.stringify(cakes)); } catch (e) { /* ignore */ }
})();
(function migrateClassicNapoleonCard() {
    const cake = cakes.find(c => c.id === 5);
    if (!cake) return;
    const legacy = /1612240498936-65f5101365d2|1588195538326-c5f1f23fa17a/;
    const isLegacy = cake.composition === 'Слоёное тесто, заварной крем, обсыпка.'
        || cake.composition === 'Тонкие слои слоёного теста, заварной крем, обсыпка из крошки, свежие ягоды.'
        || legacy.test(String(cake.image || ''))
        || legacy.test(String(cake.image2 || ''));
    const alreadyMigrated = cake.composition === CLASSIC_NAPOLEON_CARD.composition
        && cake.image === CLASSIC_NAPOLEON_CAKE;
    if (!isLegacy && alreadyMigrated) return;
    const price = cake.price;
    Object.assign(cake, CLASSIC_NAPOLEON_CARD, { price });
    try { localStorage.setItem('sweet_catalog', JSON.stringify(cakes)); } catch (e) { /* ignore */ }
})();
(function migrateMultiWeddingCard() {
    const cake = cakes.find(c => c.id === 7);
    if (!cake) return;
    const legacy = /1535254973040-605b87e5439b|1562440499-64c9a111f713/;
    const isLegacy = cake.composition === '3 яруса, ваниль-ягода, живые цветы.'
        || legacy.test(String(cake.image || ''))
        || legacy.test(String(cake.image2 || ''));
    const alreadyMigrated = cake.composition === MULTI_WEDDING_CARD.composition
        && cake.image === MULTI_WEDDING_CAKE;
    if (!isLegacy && alreadyMigrated) return;
    const price = cake.price;
    Object.assign(cake, MULTI_WEDDING_CARD, { price });
    try { localStorage.setItem('sweet_catalog', JSON.stringify(cakes)); } catch (e) { /* ignore */ }
})();
(function migrateMultiJubileeCard() {
    const cake = cakes.find(c => c.id === 8);
    if (!cake) return;
    const legacy = /1535254973040-605b87e5439b|1562440499-64c9a111f713/;
    const isLegacy = cake.composition === '3 яруса, шоколад-вишня, мастика.'
        || legacy.test(String(cake.image || ''))
        || legacy.test(String(cake.image2 || ''));
    const alreadyMigrated = cake.composition === MULTI_JUBILEE_CARD.composition
        && cake.image === MULTI_JUBILEE_CAKE;
    if (!isLegacy && alreadyMigrated) return;
    const price = cake.price;
    Object.assign(cake, MULTI_JUBILEE_CARD, { price });
    try { localStorage.setItem('sweet_catalog', JSON.stringify(cakes)); } catch (e) { /* ignore */ }
})();
(function migrateMultiKidsPartyCard() {
    const cake = cakes.find(c => c.id === 9);
    if (!cake) return;
    const legacy = /1535254973040-605b87e5439b|1562440499-64c9a111f713/;
    const isLegacy = cake.composition === '2 яруса, разные начинки, яркий декор.'
        || legacy.test(String(cake.image || ''))
        || legacy.test(String(cake.image2 || ''));
    const alreadyMigrated = cake.composition === MULTI_KIDS_PARTY_CARD.composition
        && cake.image === MULTI_KIDS_PARTY_CAKE;
    if (!isLegacy && alreadyMigrated) return;
    const price = cake.price;
    Object.assign(cake, MULTI_KIDS_PARTY_CARD, { price });
    try { localStorage.setItem('sweet_catalog', JSON.stringify(cakes)); } catch (e) { /* ignore */ }
})();
(function migratePastryEclairVanillaCard() {
    const cake = cakes.find(c => c.id === 10);
    if (!cake) return;
    const legacy = /1571115177098-24ec42ed204d|1558301211-0d8c8ddee6ec/;
    const isLegacy = cake.composition === 'Заварное тесто, крем патисьер, глазурь.'
        || legacy.test(String(cake.image || ''))
        || legacy.test(String(cake.image2 || ''));
    const alreadyMigrated = cake.composition === PASTRY_ECLAIR_VANILLA_CARD.composition
        && cake.image === PASTRY_ECLAIR_VANILLA;
    if (!isLegacy && alreadyMigrated) return;
    const price = cake.price;
    Object.assign(cake, PASTRY_ECLAIR_VANILLA_CARD, { price });
    try { localStorage.setItem('sweet_catalog', JSON.stringify(cakes)); } catch (e) { /* ignore */ }
})();
(function migratePastryFruitTartletCard() {
    const cake = cakes.find(c => c.id === 11);
    if (!cake) return;
    const legacy = /1558301211-0d8c8ddee6ec|1571115177098-24ec42ed204d/;
    const isLegacy = cake.composition === 'Песочная основа, заварной крем, сезонные фрукты.'
        || (legacy.test(String(cake.image || '')) && cake.id === 11)
        || (legacy.test(String(cake.image2 || '')) && cake.id === 11);
    const alreadyMigrated = cake.composition === PASTRY_FRUIT_TARTLET_CARD.composition
        && cake.image === PASTRY_FRUIT_TARTLET_BOX;
    if (!isLegacy && alreadyMigrated) return;
    const price = cake.price;
    Object.assign(cake, PASTRY_FRUIT_TARTLET_CARD, { price });
    try { localStorage.setItem('sweet_catalog', JSON.stringify(cakes)); } catch (e) { /* ignore */ }
})();
(function migratePastryMacaronCard() {
    const cake = cakes.find(c => c.id === 12);
    if (!cake) return;
    const legacy = /1587668178277-295251f900ce|1569864358642-6b729548350f/;
    const isLegacy = cake.composition === 'Миндальная мука, разные ганаш-начинки.'
        || legacy.test(String(cake.image || ''))
        || legacy.test(String(cake.image2 || ''));
    const alreadyMigrated = cake.composition === PASTRY_MACARON_CARD.composition
        && cake.image === PASTRY_MACARON_ASSORTMENT;
    if (!isLegacy && alreadyMigrated) return;
    const price = cake.price;
    Object.assign(cake, PASTRY_MACARON_CARD, { price });
    try { localStorage.setItem('sweet_catalog', JSON.stringify(cakes)); } catch (e) { /* ignore */ }
})();
(function migrateOtherCheesecakeCard() {
    const cake = cakes.find(c => c.id === 13);
    if (!cake) return;
    const legacy = /1565958011703-44f9829ba187|1524351199678-941a58a3df20/;
    const isLegacy = cake.composition === 'Сливочный сыр, основа песочная, ягодный соус.'
        || legacy.test(String(cake.image || ''))
        || legacy.test(String(cake.image2 || ''));
    const alreadyMigrated = cake.composition === OTHER_CHEESECAKE_CARD.composition
        && cake.image === OTHER_CHEESECAKE_BOX;
    if (!isLegacy && alreadyMigrated) return;
    const price = cake.price;
    Object.assign(cake, OTHER_CHEESECAKE_CARD, { price });
    try { localStorage.setItem('sweet_catalog', JSON.stringify(cakes)); } catch (e) { /* ignore */ }
})();
(function migrateOtherTiramisuCard() {
    const cake = cakes.find(c => c.id === 14);
    if (!cake) return;
    const legacy = /1571875257727-256c39da42af|1563729768-6af7c46d6eb1/;
    const isLegacy = cake.composition === 'Печенье савоярди, крем маскарпоне, кофе.'
        || legacy.test(String(cake.image || ''))
        || legacy.test(String(cake.image2 || ''));
    const alreadyMigrated = cake.composition === OTHER_TIRAMISU_CARD.composition
        && cake.image === OTHER_TIRAMISU_CAKE;
    if (!isLegacy && alreadyMigrated) return;
    const price = cake.price;
    Object.assign(cake, OTHER_TIRAMISU_CARD, { price });
    try { localStorage.setItem('sweet_catalog', JSON.stringify(cakes)); } catch (e) { /* ignore */ }
})();
(function migrateOtherPannaCottaCard() {
    const cake = cakes.find(c => c.id === 15);
    if (!cake) return;
    const legacy = /1562772379-08ae7e4a9139|1542826438-bd32f43d626f/;
    const isLegacy = cake.composition === 'Сливки, ваниль, желатин, ягодный топинг.'
        || legacy.test(String(cake.image || ''))
        || legacy.test(String(cake.image2 || ''));
    const alreadyMigrated = cake.composition === OTHER_PANNA_COTTA_CARD.composition
        && cake.image === OTHER_PANNA_COTTA;
    if (!isLegacy && alreadyMigrated) return;
    const price = cake.price;
    Object.assign(cake, OTHER_PANNA_COTTA_CARD, { price });
    try { localStorage.setItem('sweet_catalog', JSON.stringify(cakes)); } catch (e) { /* ignore */ }
})();

const PRODUCT_CARD_BY_ID = {
    1: BENTO_MINI_CARD,
    2: BENTO_BERRY_CARD,
    3: BENTO_CHOCO_CARD,
    4: CLASSIC_MEDOVIK_CARD,
    5: CLASSIC_NAPOLEON_CARD,
    6: CLASSIC_RED_VELVET_CARD,
    7: MULTI_WEDDING_CARD,
    8: MULTI_JUBILEE_CARD,
    9: MULTI_KIDS_PARTY_CARD,
    10: PASTRY_ECLAIR_VANILLA_CARD,
    11: PASTRY_FRUIT_TARTLET_CARD,
    12: PASTRY_MACARON_CARD,
    13: OTHER_CHEESECAKE_CARD,
    14: OTHER_TIRAMISU_CARD,
    15: OTHER_PANNA_COTTA_CARD
};

(function syncProductCardData() {
    let changed = false;
    Object.entries(PRODUCT_CARD_BY_ID).forEach(([id, card]) => {
        const cake = cakes.find(c => Number(c.id) === Number(id));
        if (!cake) return;
        const price = cake.price;
        const snapshot = JSON.stringify({
            name: cake.name,
            weight: cake.weight,
            portions: cake.portions,
            category: cake.category,
            image: cake.image,
            image2: cake.image2,
            tag: cake.tag,
            stock: cake.stock,
            composition: cake.composition,
            description: cake.description
        });
        Object.assign(cake, card, { price });
        const next = JSON.stringify({
            name: cake.name,
            weight: cake.weight,
            portions: cake.portions,
            category: cake.category,
            image: cake.image,
            image2: cake.image2,
            tag: cake.tag,
            stock: cake.stock,
            composition: cake.composition,
            description: cake.description
        });
        if (snapshot !== next) changed = true;
    });
    if (changed) try { localStorage.setItem('sweet_catalog', JSON.stringify(cakes)); } catch (e) { /* ignore */ }
})();

function truncateCardDescription(text, maxLen = 78) {
    const t = String(text || '').trim();
    if (!t) return '';
    if (t.endsWith('...')) return t;
    const firstSentence = t.match(/^[^.!?]+[.!?]/)?.[0]?.trim();
    if (firstSentence && firstSentence.length <= maxLen + 25) {
        return firstSentence.replace(/[.!?]$/, '') + '...';
    }
    if (t.length <= maxLen) return t;
    const cut = t.slice(0, maxLen);
    const sp = cut.lastIndexOf(' ');
    const base = (sp > 24 ? cut.slice(0, sp) : cut).replace(/[.,;:!?\s]+$/, '');
    return `${base}...`;
}

function buildFullComposition(desc, comp) {
    desc = (desc || '').trim();
    comp = (comp || '').trim();
    if (!desc) return comp;
    if (!comp) return desc;
    if (desc.endsWith('...') && comp.length >= desc.replace(/\.\.\.$/, '').length) return comp;
    if (desc.includes(comp)) return desc;
    if (comp.includes(desc)) return comp;
    return `${desc} ${comp}`;
}

function normalizeCakeCardText(cake) {
    const desc = (cake.description || '').trim();
    const comp = (cake.composition || '').trim();
    if (!desc && !comp) return cake;
    const excerpt = desc.endsWith('...') ? desc : truncateCardDescription(desc || comp);
    const fullComp = desc.endsWith('...') && comp.length > excerpt.replace(/\.\.\.$/, '').length
        ? comp
        : buildFullComposition(desc.endsWith('...') ? '' : desc, comp);
    if (cake.composition === fullComp && cake.description === excerpt) return cake;
    return { ...cake, composition: fullComp, description: excerpt };
}

(function normalizeCatalogCardTexts() {
    let changed = false;
    for (let i = 0; i < cakes.length; i++) {
        const next = normalizeCakeCardText(cakes[i]);
        if (next !== cakes[i]) {
            cakes[i] = next;
            changed = true;
        }
    }
    if (changed) try { localStorage.setItem('sweet_catalog', JSON.stringify(cakes)); } catch (e) { /* ignore */ }
})();

const i18n = {
ru: {
nav_home: "Главная", nav_catalog: "Каталог", nav_fav: "Избранное", nav_cart: "Корзина", nav_orders: "Заказы", nav_settings: "Настройки",
title_home: "Главная", title_catalog: "Каталог", title_fav: "Избранное", title_cart: "Корзина", title_orders: "Заказы", title_profile: "Профиль",
title_contacts: "Контакты", title_about: "О нас", title_builder: "Конструктор", title_admin: "Администрирование",
guest_name: "Гость", btn_login: "Войти", btn_settings: "Настройки",
auth_title: "Аккаунт",
auth_benefits: "С авторизацией вам будут доступны оформление заказов, история покупок, бонусы, уведомления и другие функции.",
auth_google_hint: "Войдите с помощью Google аккаунта",
account_profile: "Мой профиль", account_favorites: "Избранное", account_logout: "Выйти",
notif_title: "Уведомления", notif_clear: "Очистить", notif_mark_all: "Прочитать все",
notif_empty_title: "Нет уведомлений", notif_empty_desc: "Здесь будут появляться новости о ваших заказах и акциях",
tab_general: "Общие", tab_notifications: "Уведомления", tab_admin: "Админ",
label_appearance_section: "Оформление", dark_mode_hint: "Переключить тему оформления",
theme_classic: "Классика", theme_mint: "Мята", theme_lavender: "Лаванда", theme_sunset: "Закат",
label_lang_section: "Язык / Language", nav_support: "Поддержка", nav_contacts: "Контакты", nav_about: "О нас",
stock_out: "Нет в наличии", stock_left: "Осталось: {n} шт.", btn_composition: "Состав", portions_short: "порц.",
profile_sign_in: "Войдите в аккаунт",
admin_panel_title: "Панель администратора", admin_panel_sub: "Управление системой",
admin_pass_label: "Код доступа", admin_pass_ph: "••••••", admin_pass_btn: "Войти",
admin_active: "Режим активен", admin_active_hint: "Нажмите «Выйти из режима», чтобы снова ввести код доступа", admin_deactivate: "Выйти из режима", admin_hint: "* Код по умолчанию: admin",
toast_admin_on: "✅ Режим администратора активен", toast_admin_denied: "❌ Неверный код доступа",
toast_admin_exit: "👋 Вы вышли из панели администратора",
home_hero_tag: "Artisan Confectionery",
home_hero_title: '<span class="home-hero-line home-hero-line--main">Сладкие моменты</span><span class="home-hero-line home-hero-line--accent"><span class="home-hero-accent-text">каждый день</span></span>',
home_hero_desc: "Авторские десерты ручной работы из премиальных ингредиентов. Доставляем радость и вкус.",
home_btn_catalog: "В каталог", home_btn_quick: "Быстрый заказ",
catalog_title: "Каталог", catalog_sub: "Выберите категорию десертов",
catalog_ai_title: "AI Конструктор", catalog_ai_sub: "Создай торт мечты",
cat_all_title: "Все десерты", cat_all_sub: "Полный ассортимент",
cat_bento_title: "Бенто", cat_bento_sub: "Мини-торты",
cat_classic_title: "Классический", cat_classic_sub: "Традиционные торты",
cat_multi_title: "Многоярусный", cat_multi_sub: "Праздничные торты",
cat_pastry_title: "Пирожные", cat_pastry_sub: "Маленькие десерты",
cat_other_title: "Другие", cat_other_sub: "Особые десерты",
cat_pick_hint: "Выберите понравившийся десерт", cat_back: "Категории",
cat_price_label: "Цена", cat_price_upto: "до {n} Br",
review_detail_title: "Просмотр отзыва", review_write_title: "Оставить отзыв",
review_reply_title: "Ваш ответ", all_notif_title: "Все уведомления",
mark_all_read_link: "Отметить все как прочитанные",
admin_page_title: "Панель Администратора", admin_page_sub: "Управление заказами, товарами и системой",
admin_exit: "Выйти в сайт", admin_tab_orders: "Заказы", admin_tab_catalog: "Каталог",
admin_tab_reviews: "Отзывы", admin_tab_support: "Поддержка",
admin_add_product: "Добавить",
admin_empty_orders: "Заказов пока нет", admin_empty_orders_hint: "Новые заказы появятся здесь после оформления",
admin_empty_catalog: "Каталог пуст", admin_empty_catalog_hint: "Добавьте первый товар кнопкой «Добавить»",
admin_empty_reviews: "Отзывов пока нет", admin_empty_reviews_hint: "Отзывы клиентов будут отображаться здесь",
admin_empty_support: "Заявок пока нет", admin_empty_support_hint: "Обращения из формы поддержки появятся здесь",
admin_product_err_required: "⚠️ Заполните все поля товара (скидка необязательна)",
cat_bento: "Бенто", cat_classic: "Классический", cat_multi: "Многоярусный", cat_pastry: "Пирожные", cat_other: "Другие",
fav_empty_hint: "Добавляйте понравившиеся десерты из каталога, чтобы они появились здесь",
fav_no_results_hint: "Попробуйте изменить запрос или очистите поиск",
fav_clear_search: "Очистить поиск",
catalog_empty_hint: "Попробуйте выбрать другую категорию или изменить запрос",
hero_tag: "Artisan Confectionery", hero_title: 'Создаём <br><em class="text-text-muted font-light">сладкие</em> истории', hero_desc: "Авторские десерты ручной работы из натуральных ингредиентов.",
btn_catalog: "Каталог", btn_orders: "Мои заказы", btn_quick_order: "Быстрый заказ",
quick_order: "Быстрый заказ", opt_select: "Выберите торт...", btn_order: "Заказать", promo_text: "Скидка на первый заказ",
popular_title: "Популярное", popular_sub: "Хиты продаж этой недели", btn_all: "Все десерты",
filter_all: "Все", filter_choco: "Шоколад", filter_berry: "Ягоды", filter_bento: "Бенто", empty_catalog: "Ничего не найдено",
fav_title: "Избранное", empty_fav: "Вы пока ничего не добавили в избранное", btn_to_catalog: "Перейти в каталог",
cart_title: "Корзина", cart_total_title: "Итого", cart_items: "Товары", cart_delivery: "Доставка", cart_free: "Бесплатно", cart_pay: "К оплате",
cart_address_ph: "Выберите адрес доставки...",
pickup_hours: "Пн-Вс: 10:00 - 22:00", pickup_no_days_off: "Работаем без выходных",
pickup_open_today: "Сегодня открыто до {time}", pickup_closed_today: "Сегодня магазин уже закрыт",
status_open: "Открыто", status_closed: "Закрыто", status_working: "Работаем",
status_break: "Перерыв", status_not_working: "Не работаем",
contacts_response_fast: "~15 мин", contacts_response_late: "с 10:00",
btn_checkout: "Оформить заказ", empty_cart: "Корзина пуста", btn_add_cakes: "Добавить десерты",
orders_title: "История заказов", empty_orders: "У вас пока нет заказов",
profile_title: "Мой профиль", profile_stats_orders: "Заказов", profile_stats_fav: "Избранное", profile_stats_bonus: "Бонусы",
settings_title: "Настройки", label_theme: "Цветовая тема", label_lang: "Язык / Language", label_appearance: "Оформление", dark_mode: "Тёмная тема", label_password: "Пароль",
toast_search: "🔍 Поиск скоро появится", toast_notif: "🔔 Нет новых уведомлений", toast_order_req: "✅ Заявка отправлена!",
toast_added_cart: "Добавлено в корзину", toast_removed_cart: "Удалено из корзины", toast_removed_fav: "Удалено из избранного", toast_added_fav: "Добавлено в избранное",
toast_logout_pending: "Выход из аккаунта…", toast_undo: "Отмена", toast_logout_cancelled: "Выход отменён", toast_action_cancelled: "Действие отменено", toast_logout_guest: "👋 До скорой встречи!",
toast_order_placed: "🎉 Заказ оформлен!", toast_auth_success: "✅ Добро пожаловать!", toast_auth_builder: "Войдите в аккаунт, чтобы пользоваться конструктором", toast_auth_checkout: "Войдите в аккаунт, чтобы оформить заказ", toast_auth_cart: "Войдите в аккаунт, чтобы добавить товар в корзину", toast_auth_fav: "Войдите в аккаунт, чтобы добавить в избранное", toast_auth_review: "Войдите в аккаунт, чтобы оставить отзыв", btn_add_to_cart: "В корзину",
status_processing: "Готовится", status_ready: "Готов", status_delivered: "Доставлен",
placeholder_search: "Поиск десерта...", order_prefix: "Заказ"
},
en: {
nav_home: "Home", nav_catalog: "Catalog", nav_fav: "Favorites", nav_cart: "Cart", nav_orders: "Orders", nav_settings: "Settings",
title_home: "Home", title_catalog: "Catalog", title_fav: "Favorites", title_cart: "Cart", title_orders: "Orders", title_profile: "Profile",
title_contacts: "Contacts", title_about: "About Us", title_builder: "AI Builder", title_admin: "Administration",
guest_name: "Guest", btn_login: "Sign in", btn_settings: "Settings",
auth_title: "Account",
auth_benefits: "Sign in to access checkout, order history, bonuses, notifications, and more.",
auth_google_hint: "Sign in with your Google account",
account_profile: "My Profile", account_favorites: "Favorites", account_logout: "Log out",
notif_title: "Notifications", notif_clear: "Clear", notif_mark_all: "Mark all read",
notif_empty_title: "No notifications", notif_empty_desc: "Order updates and promotions will appear here",
tab_general: "General", tab_notifications: "Notifications", tab_admin: "Admin",
label_appearance_section: "Appearance", dark_mode_hint: "Toggle light / dark mode",
theme_classic: "Classic", theme_mint: "Mint", theme_lavender: "Lavender", theme_sunset: "Sunset",
label_lang_section: "Language", nav_support: "Support", nav_contacts: "Contacts", nav_about: "About",
stock_out: "Out of stock", stock_left: "{n} left in stock", btn_composition: "Ingredients",
portions_short: "serv.", profile_sign_in: "Sign in to your account",
admin_panel_title: "Admin panel", admin_panel_sub: "System management",
admin_pass_label: "Access code", admin_pass_ph: "••••••", admin_pass_btn: "Sign in",
admin_active: "Admin mode active", admin_active_hint: "Click «Exit admin mode» to enter the access code again", admin_deactivate: "Exit admin mode", admin_hint: "* Default code: admin",
toast_admin_on: "✅ Admin mode enabled", toast_admin_denied: "❌ Invalid access code",
toast_admin_exit: "👋 You left the admin panel",
home_hero_tag: "Artisan Confectionery",
home_hero_title: '<span class="home-hero-line home-hero-line--main">Sweet moments</span><span class="home-hero-line home-hero-line--accent"><span class="home-hero-accent-text">every day</span></span>',
home_hero_desc: "Handcrafted artisan desserts from premium ingredients. We deliver joy and flavor.",
home_btn_catalog: "Browse catalog", home_btn_quick: "Quick order",
catalog_title: "Catalog", catalog_sub: "Choose a dessert category",
catalog_ai_title: "AI Builder", catalog_ai_sub: "Create your dream cake",
cat_all_title: "All desserts", cat_all_sub: "Full assortment",
cat_bento_title: "Bento", cat_bento_sub: "Mini cakes",
cat_classic_title: "Classic", cat_classic_sub: "Traditional cakes",
cat_multi_title: "Tiered", cat_multi_sub: "Celebration cakes",
cat_pastry_title: "Pastries", cat_pastry_sub: "Small desserts",
cat_other_title: "Other", cat_other_sub: "Special desserts",
cat_pick_hint: "Pick a dessert you like", cat_back: "Categories",
cat_price_label: "Price", cat_price_upto: "up to {n} Br",
review_detail_title: "Review details", review_write_title: "Leave a review",
review_reply_title: "Your reply", all_notif_title: "All notifications",
mark_all_read_link: "Mark all as read",
admin_page_title: "Admin Dashboard", admin_page_sub: "Orders, products & system",
admin_exit: "Back to site", admin_tab_orders: "Orders", admin_tab_catalog: "Catalog",
admin_tab_reviews: "Reviews", admin_tab_support: "Support",
admin_add_product: "Add",
admin_empty_orders: "No orders yet", admin_empty_orders_hint: "New orders will appear here after checkout",
admin_empty_catalog: "Catalog is empty", admin_empty_catalog_hint: "Add your first product with the «Add» button",
admin_empty_reviews: "No reviews yet", admin_empty_reviews_hint: "Customer reviews will appear here",
admin_empty_support: "No tickets yet", admin_empty_support_hint: "Support requests from the form will appear here",
admin_product_err_required: "⚠️ Fill in all product fields (discount is optional)",
cat_bento: "Bento", cat_classic: "Classic", cat_multi: "Tiered", cat_pastry: "Pastries", cat_other: "Other",
fav_empty_hint: "Add desserts from the catalog and they will appear here",
fav_no_results_hint: "Try changing your search or clear it",
fav_clear_search: "Clear search",
catalog_empty_hint: "Try another category or change your search",
hero_tag: "Artisan Confectionery", hero_title: 'Crafting <br><em class="text-text-muted font-light">sweet</em> stories', hero_desc: "Handcrafted artisan desserts made from natural ingredients.",
btn_catalog: "Catalog", btn_orders: "My Orders", btn_quick_order: "Quick Order",
quick_order: "Quick Order", opt_select: "Select a cake...", btn_order: "Order", promo_text: "15% off your first order",
popular_title: "Popular", popular_sub: "This week's bestsellers", btn_all: "All desserts",
filter_all: "All", filter_choco: "Chocolate", filter_berry: "Berry", filter_bento: "Bento", empty_catalog: "Nothing found",
fav_title: "Favorites", empty_fav: "You haven't added anything to favorites yet", btn_to_catalog: "Go to catalog",
cart_title: "Cart", cart_total_title: "Total", cart_items: "Items", cart_delivery: "Delivery", cart_free: "Free", cart_pay: "To pay",
cart_address_ph: "Select delivery address...",
pickup_hours: "Mon-Sun: 10:00 - 22:00", pickup_no_days_off: "Open every day",
pickup_open_today: "Open today until {time}", pickup_closed_today: "Closed for today",
status_open: "Open", status_closed: "Closed", status_working: "Delivering",
status_break: "Break", status_not_working: "Unavailable",
contacts_response_fast: "~15 min", contacts_response_late: "from 10:00",
btn_checkout: "Checkout", empty_cart: "Your cart is empty", btn_add_cakes: "Add desserts",
orders_title: "Order History", empty_orders: "You have no orders yet",
profile_title: "My Profile", profile_stats_orders: "Orders", profile_stats_fav: "Favorites", profile_stats_bonus: "Bonus",
settings_title: "Settings", label_theme: "Color Theme", label_lang: "Language", label_appearance: "Appearance", dark_mode: "Dark Mode", label_password: "Password",
toast_search: "🔍 Search coming soon", toast_notif: "🔔 No new notifications", toast_order_req: "✅ Request sent!",
toast_added_cart: "Added to cart", toast_removed_cart: "Removed from cart", toast_removed_fav: "Removed from favorites", toast_added_fav: "Added to favorites",
toast_logout_pending: "Signing out…", toast_undo: "Cancel", toast_logout_cancelled: "Sign-out cancelled", toast_action_cancelled: "Action cancelled", toast_logout_guest: "👋 See you soon!",
toast_order_placed: "🎉 Order placed!", toast_auth_success: "✅ Welcome!", toast_auth_builder: "Sign in to use the AI builder", toast_auth_checkout: "Sign in to place an order", toast_auth_cart: "Sign in to add items to your cart", toast_auth_fav: "Sign in to add items to favorites", toast_auth_review: "Sign in to leave a review", btn_add_to_cart: "Add to Cart",
status_processing: "Processing", status_ready: "Ready", status_delivered: "Delivered",
placeholder_search: "Search desserts...", order_prefix: "Order"
}
};
let state = {
    cart: JSON.parse(localStorage.getItem('sweet_cart')) || [],
    favorites: JSON.parse(localStorage.getItem('sweet_favs')) || [],
    page: 'home', filter: 'all',
    theme: localStorage.getItem('sweet_theme') || 'default',
    lang: localStorage.getItem('sweet_lang') || 'ru',
    dark: localStorage.getItem('sweet_dark') === 'true',
    orders: JSON.parse(localStorage.getItem('sweet_orders')) || [],
completedOrders: JSON.parse(localStorage.getItem('sweet_completed_orders')) || [], // <-- Добавлено
    bonusPoints: (() => {
        try {
            const userStr = localStorage.getItem('bonbon_user');
            if (userStr) {
                const u = JSON.parse(userStr);
                if (u?.id) {
                    const cached = localStorage.getItem(`sweet_bonuses_${u.id}`);
                    if (cached != null && cached !== '') return parseInt(cached, 10) || 0;
                }
            }
        } catch (e) { /* ignore */ }
        return parseInt(localStorage.getItem('sweet_bonuses'), 10) || 0;
    })(),
    deliveryType: 'delivery', // Тип получения по умолчанию
    deliveryTime: '',
    addresses: JSON.parse(localStorage.getItem('sweet_addresses')) || [],
    isAdmin: (() => {
        try {
            if (sessionStorage.getItem('sweet_isAdmin') === 'true') return true;
            if (localStorage.getItem('sweet_isAdmin') === 'true') {
                sessionStorage.setItem('sweet_isAdmin', 'true');
                localStorage.removeItem('sweet_isAdmin');
                return true;
            }
        } catch (e) { /* ignore */ }
        return false;
    })(),
};
let editingCard = null; // Хранит ссылку на карточку, которую редактируем
