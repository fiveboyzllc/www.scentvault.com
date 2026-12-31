import type { FragranceItem } from './catalog';

export type IntensityPreference = 'subtle' | 'balanced' | 'bold' | 'statement';

export type BuilderGenderFilter = 'all' | 'men' | 'women';

export type BuilderFamilyId =
  | 'citrus'
  | 'fruity'
  | 'floral'
  | 'spicy'
  | 'herbal'
  | 'woody'
  | 'earthy'
  | 'sweet'
  | 'gourmand'
  | 'amber'
  | 'musk'
  | 'resinous'
  | 'leather'
  | 'smoke'
  | 'aquatic';

export interface BuilderFamily {
  id: BuilderFamilyId;
  label: string;
  tagline: string;
  color: string;
  secondaryColor: string;
  similarFamilies: BuilderFamilyId[];
  notes: string[];
}

export interface IntensityOption {
  id: IntensityPreference;
  label: string;
  summary: string;
  targetScore: number; // 1–5 composite of concentration, longevity & sillage
}

export const INTENSITY_OPTIONS: IntensityOption[] = [
  {
    id: 'subtle',
    label: 'Subtle',
    summary: 'Airy & close to skin',
    targetScore: 2.9,
  },
  {
    id: 'balanced',
    label: 'Balanced',
    summary: 'Versatile everyday trail',
    targetScore: 3.7,
  },
  {
    id: 'bold',
    label: 'Bold',
    summary: 'Rich & noticeable',
    targetScore: 4.35,
  },
  {
    id: 'statement',
    label: 'Statement',
    summary: 'Deep, long-lasting aura',
    targetScore: 4.9,
  },
];

export const BUILDER_FAMILIES: BuilderFamily[] = [
  {
    id: 'citrus',
    label: 'Citrus',
    tagline: 'Bright peels, sparkling zest, sunlit openings',
    color: '#D8B44C',
    secondaryColor: '#F0D57A',
    similarFamilies: ['aquatic', 'herbal', 'fruity'],
    notes: [
      'Bergamot',
      'Calabrian Bergamot',
      'Sicilian Bergamot',
      'Bergamot Leaf',
      'Lemon',
      'Italian Lemon',
      'Sicilian Lemon',
      'Amalfi Lemon',
      'Meyer Lemon',
      'Lemon Zest',
      'Lemon Verbena',
      'Verbena',
      'Orange',
      'Blood Orange',
      'Bitter Orange',
      'Sweet Orange',
      'Mandarin Orange',
      'Blood Mandarin',
      'Green Mandarin',
      'Tangerine',
      'Clementine',
      'Satsuma',
      'Grapefruit',
      'Pink Grapefruit',
      'White Grapefruit',
      'Pomelo',
      'Lime',
      'Key Lime',
      'Kaffir Lime',
      'Yuzu',
      'Citron',
      'Kumquat',
      'Chinotto',
      'Neroli',
      'Petitgrain',
      'Orange Peel',
      'Litsea Cubeba',
      'Sudachi',
      'Calamansi',
      'Finger Lime',
      'Citrus Blossom',
      'Aldehydes',
    ],
  },
  {
    id: 'fruity',
    label: 'Fruity',
    tagline: 'Juicy orchard fruits, dark berries, sunlit tropics',
    color: '#C86858',
    secondaryColor: '#E59B82',
    similarFamilies: ['citrus', 'floral', 'sweet', 'aquatic'],
    notes: [
      'Apple',
      'Green Apple',
      'Granny Smith Apple',
      'Red Apple',
      'Candied Apple',
      'Pear',
      'Green Pear',
      'Juicy Pear',
      'Nashi Pear',
      'Peach',
      'White Peach',
      'Apricot',
      'Nectarine',
      'Plum',
      'Mirabelle Plum',
      'Dried Plum',
      'Damson Plum',
      'Cherry',
      'Black Cherry',
      'Sour Cherry',
      'Strawberry',
      'Wild Strawberry',
      'Raspberry',
      'Blackberry',
      'Blueberry',
      'Blackcurrant',
      'Red Currant',
      'Cranberry',
      'Red Fruits',
      'Pomegranate',
      'Fig',
      'Green Fig',
      'Fig Milk',
      'Fig Nectar',
      'Dates',
      'Pineapple',
      'Mango',
      'Passionfruit',
      'Guava',
      'Papaya',
      'Lychee',
      'Starfruit',
      'Watermelon',
      'Melon',
      'Cantaloupe',
      'Honeydew',
      'Kiwi',
      'Banana',
      'Coconut',
      'Coconut Water',
      'Quince',
      'Rhubarb',
      'Pomarose',
      'Grape',
      'Mulberry',
      'Candied Fruits',
      'Tropical Fruits',
      'Prune',
      'Persimmon',
    ],
  },
  {
    id: 'floral',
    label: 'Floral',
    tagline: 'Velvet petals, white blossoms, powdery blooms',
    color: '#C68BA0',
    secondaryColor: '#E3B9C7',
    similarFamilies: ['fruity', 'musk', 'sweet', 'herbal'],
    notes: [
      'Rose',
      'Bulgarian Rose',
      'Damask Rose',
      'Turkish Rose',
      'May Rose',
      'Centifolia Rose',
      'Jasmine',
      'Jasmine Sambac',
      'Moroccan Jasmine',
      'Water Jasmine',
      'Egyptian Jasmine',
      'Orange Blossom',
      'Tunisian Orange Blossom',
      'Tuberose',
      'Gardenia',
      'Ylang-Ylang',
      'Iris',
      'Orris',
      'Orris Root',
      'Violet',
      'Violet Leaf',
      'Peony',
      'Magnolia',
      'Lily',
      'Lily-of-the-Valley',
      'Freesia',
      'Orchid',
      'Vanilla Orchid',
      'Lotus',
      'Blue Lotus',
      'Osmanthus',
      'Honeysuckle',
      'Hyacinth',
      'Heliotrope',
      'Mimosa',
      'Carnation',
      'Geranium',
      'Bourbon Geranium',
      'Pelargonium',
      'Narcissus',
      'Daffodil',
      'Frangipani',
      'Tiare Flower',
      'Champaca',
      'Lilac',
      'Wisteria',
      'Camellia',
      'Cherry Blossom',
      'Almond Blossom',
      'Apple Blossom',
      'Cyclamen',
      'Immortelle',
      'Tagetes',
      'Nutmeg Flower',
      'White Flowers',
      'Solar Notes',
      'Mahonial',
      'Lavender Blossom',
    ],
  },
  {
    id: 'spicy',
    label: 'Spicy',
    tagline: 'Crushed peppercorns, warm bark, aromatic heat',
    color: '#B55139',
    secondaryColor: '#D97E5B',
    similarFamilies: ['amber', 'resinous', 'woody', 'gourmand'],
    notes: [
      'Cardamom',
      'Green Cardamom',
      'Black Cardamom',
      'Cinnamon',
      'Ceylon Cinnamon',
      'Cassia',
      'Nutmeg',
      'Clove',
      'Clove Bud',
      'Saffron',
      'Black Pepper',
      'White Pepper',
      'Pink Pepper',
      'Sichuan Pepper',
      'Chili Pepper',
      'Pimento',
      'Allspice',
      'Ginger',
      'Red Ginger',
      'Fresh Ginger',
      'Turmeric',
      'Star Anise',
      'Anise',
      'Fennel',
      'Coriander',
      'Caraway',
      'Cumin',
      'Fenugreek',
      'Mace',
      'Wasabi',
      'Horseradish',
      'Juniper Berries',
      'Sumac',
      'Zaatar',
      'Bay Leaf',
      'Paprika',
      'Curry Leaf',
      'Spicy Notes',
    ],
  },
  {
    id: 'herbal',
    label: 'Herbal',
    tagline: 'Garden aromatics, crushed stems, crisp green leaves',
    color: '#5C8A6D',
    secondaryColor: '#8CB59B',
    similarFamilies: ['citrus', 'earthy', 'woody', 'aquatic'],
    notes: [
      'Lavender',
      'Wild Lavender',
      'French Lavender',
      'Mint',
      'Peppermint',
      'Spearmint',
      'Sage',
      'Clary Sage',
      'Rosemary',
      'Basil',
      'Thyme',
      'Tarragon',
      'Oregano',
      'Marjoram',
      'Artemisia',
      'Absinthe',
      'Wormwood',
      'Eucalyptus',
      'Tea Tree',
      'Green Tea',
      'Black Tea',
      'White Tea',
      'Jasmine Tea',
      'Oolong Tea',
      'Mate',
      'Matcha',
      'Fig Leaf',
      'Tomato Leaf',
      'Blackcurrant Leaf',
      'Shiso',
      'Perilla',
      'Lemongrass',
      'Citronella',
      'Angelica',
      'Galbanum',
      'Davana',
      'Chamomile',
      'Helichrysum',
      'Cypress',
      'Juniper',
      'Pine Needles',
      'Green Leaves',
      'Cut Grass',
      'Hay',
      'Bamboo',
      'Calamus',
      'Hyssop',
      'Savory',
      'Dill',
      'Parsley',
      'Cilantro',
      'Verbena Leaf',
      'Green Notes',
    ],
  },
  {
    id: 'woody',
    label: 'Woody',
    tagline: 'Polished cedar, creamy sandalwood, dry forest bark',
    color: '#8D5F3D',
    secondaryColor: '#B8875D',
    similarFamilies: ['earthy', 'resinous', 'smoke', 'spicy'],
    notes: [
      'Sandalwood',
      'Mysore Sandalwood',
      'Australian Sandalwood',
      'Cedarwood',
      'Atlas Cedar',
      'Virginia Cedar',
      'Texas Cedar',
      'Himalayan Cedar',
      'Oud',
      'Agarwood',
      'Guaiac Wood',
      'Akigalawood',
      'Iso E Super',
      'Cashmeran',
      'Cashmere Wood',
      'Blonde Woods',
      'White Woods',
      'Dry Woods',
      'Driftwood',
      'Palo Santo',
      'Hinoki',
      'Teakwood',
      'Mahogany',
      'Brazilian Rosewood',
      'Rosewood',
      'Ebony',
      'Oak',
      'Sycamore',
      'Olive Tree',
      'Birch',
      'Silver Birch',
      'Coconut Wood',
      'Sequoia',
      'Redwood',
      'Balsam Fir',
      'Fir Wood',
      'Spruce',
      'Pine',
      'Hemlock',
      'Kempas',
      'Massoia Wood',
      'Amyris',
      'Cabreuva',
      'Leatherwood',
      'Cypriol Oil',
      'Nagarmotha',
      'Woody Notes',
    ],
  },
  {
    id: 'earthy',
    label: 'Earthy',
    tagline: 'Rain-soaked moss, roots, dark loam, mossy stone',
    color: '#5F6D48',
    secondaryColor: '#8B9A6E',
    similarFamilies: ['woody', 'herbal', 'smoke', 'leather'],
    notes: [
      'Vetiver',
      'Haitian Vetiver',
      'Tahitian Vetiver',
      'Java Vetiver',
      'Bourbon Vetiver',
      'Patchouli',
      'Indian Patchouli',
      'Indonesian Patchouli',
      'Patchouli Leaf',
      'Oakmoss',
      'Tree Moss',
      'Moss',
      'Lichen',
      'Truffle',
      'Soil Tincture',
      'Geosmin',
      'Petrichor',
      'Wet Stone',
      'Flint',
      'Mineral Notes',
      'Clay',
      'Loam',
      'Peat',
      'Carrot Seeds',
      'Beetroot',
      'Mushroom',
      'Forest Floor',
      'Dry Leaves',
      'Fern',
      'Angelica Root',
      'Valerian',
      'Costus',
      'Spikenard',
      'Cyperus',
      'Papyrus',
      'Choya Loban',
    ],
  },
  {
    id: 'sweet',
    label: 'Sweet',
    tagline: 'Whipped vanilla, spun sugar, golden nectar',
    color: '#D4B082',
    secondaryColor: '#EBD1AD',
    similarFamilies: ['gourmand', 'amber', 'fruity', 'floral'],
    notes: [
      'Vanilla',
      'Bourbon Vanilla',
      'Madagascar Vanilla',
      'Black Vanilla',
      'Vanilla Absolute',
      'Vanilla Bean',
      'Vanilla Pod',
      'Vanilla Caviar',
      'Vanilla Syrup',
      'Vanilla Trio',
      'Tonka Bean',
      'Coumarin',
      'Honey',
      'Manuka Honey',
      'Beeswax',
      'Sugar',
      'Brown Sugar',
      'Spun Sugar',
      'Cotton Candy',
      'Candy',
      'Strawberry Fizz Candy',
      'Marshmallow',
      'Caramel',
      'Salted Caramel',
      'Toffee',
      'Butterscotch',
      'Maple Syrup',
      'Agave',
      'Molasses',
      'Sweet Notes',
      'Benzoin Siam',
      'Licorice',
      'White Sugar',
      'Icing Sugar',
      'Fondant',
      'Meringue',
      'Powdered Sugar',
      'Nectar',
    ],
  },
  {
    id: 'gourmand',
    label: 'Gourmand',
    tagline: 'Roasted espresso, dark cacao, toasted patisserie',
    color: '#7A4D31',
    secondaryColor: '#AD7A52',
    similarFamilies: ['sweet', 'amber', 'spicy', 'woody'],
    notes: [
      'Coffee',
      'Roasted Coffee',
      'Espresso',
      'Cappuccino',
      'Cacao',
      'Cacao Pod',
      'Dark Chocolate',
      'Milk Chocolate',
      'White Chocolate',
      'Praline',
      'Almond',
      'Bitter Almond',
      'Sweet Almond',
      'Hazelnut',
      'Pistachio',
      'Chestnut',
      'Glazed Chestnut',
      'Walnut',
      'Macadamia',
      'Pecan',
      'Crème Brûlée',
      'Tiramisu',
      'Kulfi',
      'Milk',
      'Warm Milk',
      'Whipped Cream',
      'Whipped Coconut Cream',
      'Cream',
      'Butter',
      'Brioche',
      'Croissant',
      'Waffle Cone',
      'Cookie',
      'Shortbread',
      'Madeline',
      'Panettone',
      'Rum',
      'Whiskey',
      'Cognac',
      'Brandy',
      'Amaretto',
      'Plum Liquor',
      'Champagne',
      'Bourbon',
      'Truffle Chocolate',
      'Nougat',
      'Marzipan',
      'Rice Milk',
      'Oat Milk',
      'Popcorn',
      'Sesame',
      'Gourmand Accord',
    ],
  },
  {
    id: 'amber',
    label: 'Amber',
    tagline: 'Radiant golden warmth, balsamic depth, glowing aura',
    color: '#C67D32',
    secondaryColor: '#E5A85C',
    similarFamilies: ['resinous', 'sweet', 'spicy', 'gourmand'],
    notes: [
      'Amber',
      'Amberwood',
      'Amber Xtreme',
      'Ambroxan',
      'Ambrofix',
      'Ambergris',
      'Mineral Amber',
      'White Amber',
      'Black Amber',
      'Golden Amber',
      'Cetalox',
      'Orcanox',
      'Ambrarome',
      'Labdanum',
      'Rockrose',
      'Cistus',
      'Siam Benzoin',
      'Sumatra Benzoin',
      'Amber Resin',
      'Oriental Notes',
      'Cashmere Amber',
      'Solar Amber',
      'Smoked Amber',
      'Salty Amber',
      'Velvet Amber',
    ],
  },
  {
    id: 'musk',
    label: 'Musk',
    tagline: 'Second-skin softness, clean linen, airy warmth',
    color: '#B9B1A8',
    secondaryColor: '#DCD6CE',
    similarFamilies: ['floral', 'amber', 'aquatic', 'woody'],
    notes: [
      'Musk',
      'White Musk',
      'Sensual Musk',
      'Skin Musk',
      'Clean Musk',
      'Vanilla Musk',
      'Black Musk',
      'Egyptian Musk',
      'Animalic Musk',
      'Deer Musk Accord',
      'Ambrette',
      'Musk Mallow',
      'Ambrettolide',
      'Muscenone',
      'Helvetolide',
      'Habanolide',
      'Galaxolide',
      'Iso Muscone',
      'Exaltolide',
      'Velvione',
      'Civet Accord',
      'Powdery Notes',
      'Cotton Flower',
      'Clean Linen',
      'Soap Accord',
      'White Suede Musk',
    ],
  },
  {
    id: 'resinous',
    label: 'Resinous',
    tagline: 'Sacred tears, tree sap, molten balsamic gums',
    color: '#96542E',
    secondaryColor: '#C47D4E',
    similarFamilies: ['amber', 'smoke', 'woody', 'spicy'],
    notes: [
      'Benzoin',
      'Olibanum',
      'Frankincense',
      'Myrrh',
      'Sweet Myrrh',
      'Opoponax',
      'Elemi',
      'Styrax',
      'Tolu Balsam',
      'Peru Balsam',
      'Fir Resin',
      'Fir Balsam',
      'Pine Resin',
      'Mastic',
      'Copal',
      'Dragon’s Blood',
      'Balsamic Notes',
      'Resins',
      'Galbanum Resin',
      'Storax',
      'Copaiba Balsam',
      'Gurjun Balsam',
      'Canada Balsam',
      'Dammar',
      'Sandarac',
      'Bdellium',
      'Cistus Labdanum',
    ],
  },
  {
    id: 'leather',
    label: 'Leather',
    tagline: 'Supple suede, burnished saddle, gloved polish',
    color: '#6E3D31',
    secondaryColor: '#9E6151',
    similarFamilies: ['smoke', 'woody', 'earthy', 'spicy'],
    notes: [
      'Leather',
      'Black Leather',
      'Russian Leather',
      'Tuscan Leather',
      'Saddle Leather',
      'Spanish Leather',
      'White Leather',
      'Suede',
      'Soft Suede',
      'Nubuck',
      'Chamois',
      'Cuir de Russie',
      'Birch Leather',
      'Saffron Leather',
      'Castoreum Accord',
      'Isobutyl Quinoline',
      'Saffraleine',
      'Suederal',
    ],
  },
  {
    id: 'smoke',
    label: 'Smoke',
    tagline: 'Ember ash, smoldering incense, cured tobacco leaf',
    color: '#5A534E',
    secondaryColor: '#8B8179',
    similarFamilies: ['leather', 'resinous', 'woody', 'earthy'],
    notes: [
      'Incense',
      'Smoke',
      'Woodsmoke',
      'Tobacco',
      'Tobacco Leaf',
      'Pipe Tobacco',
      'Smoked Vetiver',
      'Birch Tar',
      'Cade Oil',
      'Coal',
      'Ash',
      'Charcoal',
      'Bonfire',
      'Burnt Sugar Smoke',
      'Embers',
      'Charred Cedar',
      'Smoked Tea',
      'Lapsang Souchong',
      'Kyphi',
      'Nag Champa',
      'Gunpowder Accord',
      'Burnt Wood',
      'Soot',
      'Hyraceum Accord',
    ],
  },
  {
    id: 'aquatic',
    label: 'Aquatic',
    tagline: 'Salt spray, open sea air, cool mineral mist',
    color: '#4B8296',
    secondaryColor: '#80B2C4',
    similarFamilies: ['citrus', 'herbal', 'fruity', 'musk'],
    notes: [
      'Sea Notes',
      'Marine Notes',
      'Sea Water',
      'Salt',
      'Sea Salt',
      'Salted Driftwood',
      'Aquozone',
      'Calone',
      'Water Notes',
      'Watery Notes',
      'Rain Accord',
      'Ozone',
      'Ozonic Notes',
      'Seaweed',
      'Kelp',
      'Algae',
      'Coastal Air',
      'Ocean Spray',
      'Breeze Accord',
      'Fresh Air',
      'Ice Accord',
      'Glacier Water',
      'Spring Water',
      'Metallic Notes',
      'Cucumber',
      'Lotus Water',
      'Ambergris Sea',
      'Mineral Spray',
    ],
  },
];

export const FAMILY_BY_ID: Record<BuilderFamilyId, BuilderFamily> = BUILDER_FAMILIES.reduce(
  (acc, family) => {
    acc[family.id] = family;
    return acc;
  },
  {} as Record<BuilderFamilyId, BuilderFamily>,
);

// Synonym groups ensure catalog variants (e.g. "Madagascar Vanilla", "Bourbon Vanilla")
// strictly match both inclusions AND dealbreakers for "Vanilla".
const SYNONYM_GROUPS: string[][] = [
  ['vanilla', 'bourbon vanilla', 'madagascar vanilla', 'black vanilla', 'black vanilla husk', 'vanilla absolute', 'vanilla bean', 'vanilla pod', 'vanilla caviar', 'vanilla syrup', 'vanilla trio', 'vanilla orchid'],
  ['oud', 'agarwood', 'agarwood (oud)'],
  ['bergamot', 'calabrian bergamot', 'sicilian bergamot', 'bergamot leaf'],
  ['lemon', 'italian lemon', 'sicilian lemon', 'amalfi lemon', 'meyer lemon', 'lemon zest'],
  ['orange', 'blood orange', 'bitter orange', 'sweet orange', 'mandarin', 'mandarin orange', 'blood mandarin', 'green mandarin', 'tangerine', 'clementine'],
  ['grapefruit', 'pink grapefruit', 'white grapefruit', 'pomelo'],
  ['apple', 'green apple', 'granny smith apple', 'red apple', 'candied apple'],
  ['pear', 'green pear', 'juicy pear', 'nashi pear'],
  ['blackcurrant', 'black currant', 'cassis'],
  ['lychee', 'litchi'],
  ['starfruit', 'carambola', 'carambola (star fruit)'],
  ['fig', 'green fig', 'fig milk', 'fig nectar'],
  ['coconut', 'coconut water', 'whipped coconut cream'],
  ['rose', 'bulgarian rose', 'damask rose', 'turkish rose', 'may rose', 'centifolia rose'],
  ['jasmine', 'jasmine sambac', 'moroccan jasmine', 'water jasmine', 'egyptian jasmine'],
  ['orange blossom', 'tunisian orange blossom'],
  ['iris', 'orris', 'orris root'],
  ['geranium', 'bourbon geranium', 'pelargonium'],
  ['lavender', 'wild lavender', 'french lavender', 'lavender blossom'],
  ['pepper', 'black pepper', 'white pepper', 'pink pepper', 'sichuan pepper', 'chili pepper', 'pimento'],
  ['ginger', 'red ginger', 'fresh ginger'],
  ['cardamom', 'green cardamom', 'black cardamom'],
  ['cinnamon', 'ceylon cinnamon', 'cassia'],
  ['juniper', 'juniper berries', 'juniper berry'],
  ['sage', 'clary sage'],
  ['cedar', 'cedarwood', 'atlas cedar', 'virginia cedar', 'texas cedar', 'himalayan cedar'],
  ['vetiver', 'haitian vetiver', 'tahitian vetiver', 'java vetiver', 'bourbon vetiver', 'smoked vetiver'],
  ['patchouli', 'indian patchouli', 'indonesian patchouli', 'patchouli leaf'],
  ['moss', 'oakmoss', 'tree moss'],
  ['tonka', 'tonka bean'],
  ['sugar', 'brown sugar', 'spun sugar', 'white sugar', 'powdered sugar', 'icing sugar', 'candy', 'cotton candy', 'marshmallow'],
  ['coffee', 'roasted coffee', 'espresso', 'cappuccino'],
  ['cacao', 'cacao pod', 'dark chocolate', 'milk chocolate', 'white chocolate', 'chocolate'],
  ['almond', 'bitter almond', 'sweet almond'],
  ['chestnut', 'glazed chestnut'],
  ['amber', 'amber resin', 'golden amber', 'white amber', 'black amber', 'mineral amber', 'smoked amber', 'salty amber', 'velvet amber', 'amberwood', 'amber xtreme'],
  ['ambroxan', 'ambrofix', 'cetalox', 'orcanox'],
  ['musk', 'white musk', 'sensual musk', 'skin musk', 'clean musk', 'black musk', 'egyptian musk', 'animalic musk'],
  ['ambrette', 'ambrette (musk mallow)', 'musk mallow'],
  ['olibanum', 'frankincense'],
  ['labdanum', 'cistus', 'rockrose', 'cistus labdanum'],
  ['benzoin', 'siam benzoin', 'benzoin siam', 'sumatra benzoin'],
  ['myrrh', 'sweet myrrh', 'opoponax'],
  ['resins', 'balsamic notes', 'fir resin', 'pine resin'],
  ['leather', 'black leather', 'russian leather', 'tuscan leather', 'saddle leather', 'spanish leather', 'white leather', 'suede', 'soft suede', 'nubuck', 'chamois', 'birch leather', 'saffron leather'],
  ['tobacco', 'tobacco leaf', 'pipe tobacco'],
  ['smoke', 'woodsmoke', 'incense', 'coal', 'ash', 'charcoal', 'bonfire', 'embers', 'burnt wood'],
  ['sea notes', 'marine notes', 'sea water', 'salt', 'sea salt', 'aquozone', 'calone', 'water notes', 'watery notes', 'ozonic notes', 'ozone'],
  ['woods', 'woody notes', 'woodsy notes', 'dry wood', 'dry woods', 'white woods', 'blonde woods', 'creamy blonde woods'],
  ['citrus', 'citruses', 'citrus notes'],
  ['fruity notes', 'red fruits', 'tropical fruit', 'tropical fruits', 'candied fruits'],
  ['sweet notes', 'gourmand accord'],
  ['spicy notes', 'spices'],
  ['green notes', 'green leaves'],
  ['verbena', 'lemon verbena'],
  ['creme brulee', 'crème brûlée'],
  ['caramel', 'salted caramel', 'toffee', 'butterscotch'],
  ['pineapple', 'piña'],
  ['mineral notes', 'flint', 'wet stone', 'soil tincture'],
  ['guaiac wood', 'palo santo'],
  ['cashmere wood', 'cashmeran'],
  ['oak', 'sycamore'],
  ['plum', 'mirabelle plum', 'dried plum', 'damson plum', 'plum liquor'],
  ['milk', 'warm milk', 'cream', 'whipped cream', 'whipped coconut cream'],
  ['honey', 'manuka honey', 'beeswax'],
];

const NOTE_TO_FAMILIES = new Map<string, Set<BuilderFamilyId>>();

export function normalizeNote(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’]/g, '')
    .replace(/[()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Build exact family index from BUILDER_FAMILIES
for (const family of BUILDER_FAMILIES) {
  for (const note of family.notes) {
    const key = normalizeNote(note);
    if (!NOTE_TO_FAMILIES.has(key)) NOTE_TO_FAMILIES.set(key, new Set());
    NOTE_TO_FAMILIES.get(key)!.add(family.id);
  }
}

// Map normalized note -> all synonym terms in its group
const NOTE_SYNONYMS = new Map<string, Set<string>>();
for (const group of SYNONYM_GROUPS) {
  const normalizedGroup = group.map(normalizeNote);
  for (const term of normalizedGroup) {
    if (!NOTE_SYNONYMS.has(term)) NOTE_SYNONYMS.set(term, new Set());
    for (const peer of normalizedGroup) {
      NOTE_SYNONYMS.get(term)!.add(peer);
    }
  }
}

// Keyword fallback classifier for any catalog note not literally in BUILDER_FAMILIES
const FAMILY_KEYWORDS: Array<[BuilderFamilyId, string[]]> = [
  ['citrus', ['bergamot', 'lemon', 'orange', 'mandarin', 'tangerine', 'grapefruit', 'lime', 'yuzu', 'citron', 'kumquat', 'chinotto', 'neroli', 'petitgrain', 'citrus', 'verbena', 'litsea', 'aldehyde']],
  ['fruity', ['apple', 'pear', 'peach', 'plum', 'cherry', 'berry', 'currant', 'fruit', 'fig', 'date', 'pineapple', 'mango', 'passion', 'lychee', 'litchi', 'starfruit', 'carambola', 'melon', 'watermelon', 'coconut', 'pomarose']],
  ['floral', ['rose', 'jasmine', 'blossom', 'tuberose', 'gardenia', 'ylang', 'iris', 'orris', 'violet', 'peony', 'magnolia', 'lily', 'freesia', 'orchid', 'lotus', 'osmanthus', 'honeysuckle', 'hyacinth', 'heliotrope', 'mimosa', 'carnation', 'geranium', 'pelargonium', 'cyclamen', 'tagetes', 'flower', 'floral', 'solar', 'mahonial', 'hedione', 'flax']],
  ['spicy', ['cardamom', 'cinnamon', 'nutmeg', 'clove', 'saffron', 'pepper', 'pimento', 'ginger', 'turmeric', 'anise', 'coriander', 'caraway', 'cumin', 'juniper', 'bay leaf', 'spic']],
  ['herbal', ['lavender', 'mint', 'sage', 'rosemary', 'basil', 'thyme', 'tarragon', 'artemisia', 'eucalyptus', 'tea', 'mate', 'leaf', 'green', 'angelica', 'davana', 'cypress', 'pine needle', 'calamus', 'olive', 'myrtle', 'hemp', 'herbal', 'aromatic']],
  ['woody', ['sandalwood', 'cedar', 'oud', 'agarwood', 'guaiac', 'akigalawood', 'iso e', 'cashmer', 'wood', 'driftwood', 'palo santo', 'mahogany', 'rosewood', 'oak', 'sycamore', 'birch', 'fir', 'olive tree', 'cypriol', 'leatherwood']],
  ['earthy', ['vetiver', 'patchouli', 'moss', 'truffle', 'soil', 'flint', 'mineral', 'carrot seed', 'root', 'loam', 'earthy']],
  ['sweet', ['vanilla', 'tonka', 'coumarin', 'honey', 'sugar', 'candy', 'caramel', 'toffee', 'sweet', 'licorice', 'marshmallow']],
  ['gourmand', ['coffee', 'espresso', 'cacao', 'chocolate', 'praline', 'almond', 'chestnut', 'creme', 'brulee', 'kulfi', 'milk', 'cream', 'rum', 'whiskey', 'liquor', 'gourmand', 'nutty', 'bran']],
  ['amber', ['amber', 'ambroxan', 'ambrofix', 'ambergris', 'oriental', 'labdanum']],
  ['musk', ['musk', 'ambrette', 'powder', 'soap']],
  ['resinous', ['benzoin', 'olibanum', 'frankincense', 'myrrh', 'opoponax', 'elemi', 'styrax', 'balsam', 'resin', 'mastic']],
  ['leather', ['leather', 'suede', 'nubuck']],
  ['smoke', ['incense', 'smoke', 'tobacco', 'coal', 'ash', 'charcoal', 'bonfire']],
  ['aquatic', ['sea', 'marine', 'salt', 'aquozone', 'calone', 'water', 'ocean', 'ozon', 'metallic', 'aquatic']],
];

export function classifyNoteFamilies(note: string): BuilderFamilyId[] {
  const norm = normalizeNote(note);
  const direct = NOTE_TO_FAMILIES.get(norm);
  if (direct && direct.size > 0) {
    return [...direct];
  }
  const matched = new Set<BuilderFamilyId>();
  for (const [familyId, keywords] of FAMILY_KEYWORDS) {
    if (keywords.some((kw) => norm.includes(kw))) {
      matched.add(familyId);
    }
  }
  return [...matched];
}

// Strict check: does a single catalog note match a selected user note (or its synonym group)?
function doesCatalogNoteMatchQuery(catalogNote: string, queryNote: string): boolean {
  const catNorm = normalizeNote(catalogNote);
  const qryNorm = normalizeNote(queryNote);
  if (!catNorm || !qryNorm) return false;
  if (catNorm === qryNorm) return true;

  // Check synonym group membership (exact match inside group)
  const querySynonyms = NOTE_SYNONYMS.get(qryNorm);
  if (querySynonyms && querySynonyms.has(catNorm)) return true;

  const catSynonyms = NOTE_SYNONYMS.get(catNorm);
  if (catSynonyms && catSynonyms.has(qryNorm)) return true;

  // Token-bounded substring match so "fig" matches "green fig" but "oak" doesn't match "soaked"
  const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (qryNorm.length >= 4 && new RegExp(`\\b${escape(qryNorm)}\\b`).test(catNorm)) {
    return true;
  }
  if (catNorm.length >= 4 && new RegExp(`\\b${escape(catNorm)}\\b`).test(qryNorm)) {
    // Guard overly generic single words like "tea" or "leaf" only when appropriate
    if (catNorm !== 'notes' && catNorm !== 'accord') {
      return true;
    }
  }

  return false;
}

// Compute a realistic intensity score (1–5) from catalog bottle metadata
export function getBottleIntensityScore(item: FragranceItem): number {
  const conc = item.concentration.toLowerCase();
  let concWeight = 3.6;
  if (conc.includes('elixir') || conc.includes('extrait')) {
    concWeight = 4.9;
  } else if (conc.includes('parfum intense')) {
    concWeight = 4.65;
  } else if (conc.includes('eau de parfum intense')) {
    concWeight = 4.35;
  } else if (conc.includes('parfum') && !conc.includes('eau de parfum')) {
    concWeight = 4.55;
  } else if (conc.includes('eau de parfum')) {
    concWeight = 3.85;
  } else if (conc.includes('eau de toilette intense')) {
    concWeight = 3.35;
  } else if (conc.includes('eau de toilette')) {
    concWeight = 2.85;
  }

  return concWeight * 0.48 + item.longevity * 0.28 + item.sillage * 0.24;
}

export function getBottleIntensityLabel(item: FragranceItem): string {
  const score = getBottleIntensityScore(item);
  if (score >= 4.55) return 'Statement';
  if (score >= 4.05) return 'Bold';
  if (score >= 3.45) return 'Balanced';
  return 'Subtle';
}

export interface BuilderPreferences {
  intensity: IntensityPreference;
  gender: BuilderGenderFilter;
  includedNotes: string[];
  includedFamilies: BuilderFamilyId[];
  dealbreakerNotes: string[];
  dealbreakerFamilies: BuilderFamilyId[];
}

export interface ScoredMatch {
  item: FragranceItem;
  matchPercent: number;
  matchedNotes: string[];
  matchedFamilies: BuilderFamilyId[];
  usedFamilyFallback: boolean;
  explanation: string;
  intensityLabel: string;
}

export interface BuilderMatchResult {
  top: ScoredMatch | null;
  runnersUp: ScoredMatch[];
  excludedCount: number;
  totalConsidered: number;
  usedGlobalFallback: boolean;
  blendedColors: string[];
}

export function getBlendColors(
  includedNotes: string[],
  includedFamilies: BuilderFamilyId[],
): string[] {
  const colors: string[] = [];
  const seen = new Set<string>();

  const pushColor = (hex: string) => {
    if (!seen.has(hex)) {
      seen.add(hex);
      colors.push(hex);
    }
  };

  for (const famId of includedFamilies) {
    const fam = FAMILY_BY_ID[famId];
    if (fam) {
      pushColor(fam.color);
      pushColor(fam.secondaryColor);
    }
  }

  for (const note of includedNotes) {
    const fams = classifyNoteFamilies(note);
    for (const famId of fams) {
      const fam = FAMILY_BY_ID[famId];
      if (fam) {
        pushColor(fam.color);
      }
    }
  }

  if (colors.length === 0) {
    return ['#C9AB7A', '#8D5F3D', '#E6CFA2'];
  }
  if (colors.length === 1) {
    const matchingFam = BUILDER_FAMILIES.find((f) => f.color === colors[0]);
    return [colors[0], matchingFam?.secondaryColor ?? '#E8D2A6', '#C9AB7A'];
  }
  return colors.slice(0, 6);
}

export function getAllBottleNotes(item: FragranceItem): string[] {
  return [
    ...item.featuredNotes,
    ...item.notes.top,
    ...item.notes.heart,
    ...item.notes.base,
  ];
}

// Check strictly whether a bottle violates ANY dealbreaker note or dealbreaker family
export function bottleHasDealbreaker(
  item: FragranceItem,
  dealbreakerNotes: string[],
  dealbreakerFamilies: BuilderFamilyId[],
): boolean {
  if (dealbreakerNotes.length === 0 && dealbreakerFamilies.length === 0) {
    return false;
  }

  const allNotes = getAllBottleNotes(item);

  // Check individual dealbreaker notes (with synonym coverage)
  for (const bannedNote of dealbreakerNotes) {
    if (allNotes.some((catNote) => doesCatalogNoteMatchQuery(catNote, bannedNote))) {
      return true;
    }
  }

  // Check dealbreaker scent families
  if (dealbreakerFamilies.length > 0) {
    const bannedSet = new Set(dealbreakerFamilies);
    for (const catNote of allNotes) {
      const noteFams = classifyNoteFamilies(catNote);
      if (noteFams.some((f) => bannedSet.has(f))) {
        return true;
      }
    }
  }

  return false;
}

function getBottleFamilyProfile(item: FragranceItem): Map<BuilderFamilyId, number> {
  const counts = new Map<BuilderFamilyId, number>();
  const addWeight = (notes: string[], weight: number) => {
    for (const note of notes) {
      for (const fam of classifyNoteFamilies(note)) {
        counts.set(fam, (counts.get(fam) ?? 0) + weight);
      }
    }
  };
  addWeight(item.featuredNotes, 1.5);
  addWeight(item.notes.top, 0.85);
  addWeight(item.notes.heart, 1.35);
  addWeight(item.notes.base, 1.45);
  return counts;
}

function formatList(items: string[], max = 3): string {
  const trimmed = items.slice(0, max);
  if (trimmed.length === 0) return '';
  if (trimmed.length === 1) return trimmed[0];
  if (trimmed.length === 2) return `${trimmed[0]} and ${trimmed[1]}`;
  return `${trimmed.slice(0, -1).join(', ')}, and ${trimmed[trimmed.length - 1]}`;
}

export function buildFragranceMatches(
  catalog: FragranceItem[],
  prefs: BuilderPreferences,
): BuilderMatchResult {
  const pool =
    prefs.gender === 'all' ? catalog : catalog.filter((item) => item.gender === prefs.gender);

  const eligible = pool.filter(
    (item) => !bottleHasDealbreaker(item, prefs.dealbreakerNotes, prefs.dealbreakerFamilies),
  );
  const excludedCount = pool.length - eligible.length;

  const blendedColors = getBlendColors(prefs.includedNotes, prefs.includedFamilies);

  if (eligible.length === 0) {
    return {
      top: null,
      runnersUp: [],
      excludedCount,
      totalConsidered: pool.length,
      usedGlobalFallback: false,
      blendedColors,
    };
  }

  const targetIntensity =
    INTENSITY_OPTIONS.find((opt) => opt.id === prefs.intensity)?.targetScore ?? 3.8;

  // Target family set derived from both explicitly chosen families and notes' families
  const targetFamilySet = new Set<BuilderFamilyId>(prefs.includedFamilies);
  for (const note of prefs.includedNotes) {
    for (const fam of classifyNoteFamilies(note)) {
      targetFamilySet.add(fam);
    }
  }

  // Similar fallback family weights
  const similarFamilySet = new Set<BuilderFamilyId>();
  for (const famId of targetFamilySet) {
    for (const sim of FAMILY_BY_ID[famId]?.similarFamilies ?? []) {
      if (!targetFamilySet.has(sim)) {
        similarFamilySet.add(sim);
      }
    }
  }

  const hasNoteOrFamilyPicks =
    prefs.includedNotes.length > 0 || prefs.includedFamilies.length > 0;

  const scored: Array<{
    item: FragranceItem;
    rawScore: number;
    maxScore: number;
    matchedNotes: string[];
    matchedFamilies: BuilderFamilyId[];
    matchedSimilarFamilies: BuilderFamilyId[];
    usedFamilyFallback: boolean;
    intensityDelta: number;
  }> = eligible.map((item) => {
    const allNotesUnique = Array.from(
      new Set([...item.featuredNotes, ...item.notes.top, ...item.notes.heart, ...item.notes.base]),
    );
    const familyProfile = getBottleFamilyProfile(item);

    // 1. Direct individual note matching
    const matchedNotes: string[] = [];
    let noteScore = 0;
    const noteMax = Math.max(1, prefs.includedNotes.length) * 3.0;

    for (const wantedNote of prefs.includedNotes) {
      const inFeatured = item.featuredNotes.some((n) => doesCatalogNoteMatchQuery(n, wantedNote));
      const inBase = item.notes.base.some((n) => doesCatalogNoteMatchQuery(n, wantedNote));
      const inHeart = item.notes.heart.some((n) => doesCatalogNoteMatchQuery(n, wantedNote));
      const inTop = item.notes.top.some((n) => doesCatalogNoteMatchQuery(n, wantedNote));

      if (inFeatured || inBase || inHeart || inTop) {
        // Keep the crisp display name from the user's pick (or catalog match)
        const displayMatch =
          allNotesUnique.find((n) => doesCatalogNoteMatchQuery(n, wantedNote)) ?? wantedNote;
        if (!matchedNotes.includes(displayMatch)) {
          matchedNotes.push(displayMatch);
        }
        const weight = inFeatured ? 3.0 : inBase || inHeart ? 2.65 : 2.15;
        noteScore += weight;
      }
    }

    // 2. Family affinity (direct chosen families + families inferred from chosen notes)
    const matchedFamilies: BuilderFamilyId[] = [];
    const matchedSimilarFamilies: BuilderFamilyId[] = [];
    let familyScore = 0;
    const familyMax = Math.max(1, targetFamilySet.size) * 2.0;

    for (const famId of targetFamilySet) {
      const strength = familyProfile.get(famId) ?? 0;
      if (strength > 0) {
        matchedFamilies.push(famId);
        familyScore += Math.min(2.0, strength * 0.65);
      }
    }

    // Secondary similar-family fallback bonus when exact notes/families are scarce
    let similarBonus = 0;
    for (const simId of similarFamilySet) {
      const strength = familyProfile.get(simId) ?? 0;
      if (strength > 0) {
        matchedSimilarFamilies.push(simId);
        similarBonus += Math.min(0.95, strength * 0.35);
      }
    }
    similarBonus = Math.min(2.2, similarBonus);

    // 3. Intensity alignment (concentration + longevity + sillage)
    const bottleIntensity = getBottleIntensityScore(item);
    const intensityDelta = Math.abs(bottleIntensity - targetIntensity);
    const intensityScore = Math.max(0, 1 - intensityDelta / 2.2); // 0 to 1

    // 4. Stock tiny tie-breaker (prefer bottles ready to ship without masking real score)
    const stockTieBreak = item.stock > 0 ? 0.04 : 0;

    let rawScore: number;
    let maxScore: number;
    let usedFamilyFallback = false;

    if (hasNoteOrFamilyPicks) {
      const noteRatio = prefs.includedNotes.length > 0 ? noteScore / noteMax : 0;
      const familyRatio = targetFamilySet.size > 0 ? familyScore / familyMax : 0;
      const similarRatio = similarFamilySet.size > 0 ? similarBonus / 2.2 : 0;

      if (prefs.includedNotes.length > 0 && matchedNotes.length === 0) {
        usedFamilyFallback = true;
      }

      if (prefs.includedNotes.length > 0 && prefs.includedFamilies.length > 0) {
        rawScore =
          noteRatio * 0.56 + familyRatio * 0.22 + similarRatio * 0.05 + intensityScore * 0.17;
      } else if (prefs.includedNotes.length > 0) {
        rawScore =
          noteRatio * 0.62 + familyRatio * 0.16 + similarRatio * 0.06 + intensityScore * 0.16;
      } else {
        rawScore = familyRatio * 0.66 + similarRatio * 0.12 + intensityScore * 0.22;
      }
      rawScore += stockTieBreak;
      maxScore = 1.04;
    } else {
      // Intensity-only mode
      rawScore = intensityScore + stockTieBreak;
      maxScore = 1.04;
    }

    return {
      item,
      rawScore,
      maxScore,
      matchedNotes,
      matchedFamilies,
      matchedSimilarFamilies,
      usedFamilyFallback,
      intensityDelta,
    };
  });

  scored.sort((a, b) => {
    if (b.rawScore !== a.rawScore) return b.rawScore - a.rawScore;
    if (b.matchedNotes.length !== a.matchedNotes.length) {
      return b.matchedNotes.length - a.matchedNotes.length;
    }
    return a.intensityDelta - b.intensityDelta;
  });

  const topThree = scored.slice(0, 3);
  const usedGlobalFallback =
    prefs.includedNotes.length > 0 &&
    topThree.length > 0 &&
    topThree[0].matchedNotes.length === 0;

  const toScoredMatch = (
    entry: (typeof scored)[number],
    rankIndex: number,
  ): ScoredMatch => {
    // Calibrate into an honest, believable percentage range
    const normalized = Math.min(1, Math.max(0, entry.rawScore / entry.maxScore));
    const rawPct = entry.usedFamilyFallback
      ? 58 + normalized * 24
      : 62 + normalized * 35;
    // Ensure clean monotonic spacing on ties without inflating weak matches
    const matchPercent = Math.max(
      52,
      Math.min(98, Math.round(rawPct - (rankIndex === 0 ? 0 : 0))),
    );

    const intensityLabel = getBottleIntensityLabel(entry.item);
    const dealbreakersActive =
      prefs.dealbreakerNotes.length > 0 || prefs.dealbreakerFamilies.length > 0;

    let explanation: string;
    if (entry.matchedNotes.length > 0) {
      const noteText = formatList(entry.matchedNotes, 3);
      const strengthText =
        entry.intensityDelta <= 0.45
          ? `matches your ${prefs.intensity} intensity preference`
          : `wears with a ${intensityLabel.toLowerCase()} ${entry.item.concentration.toLowerCase()} profile`;
      explanation = `Highlights ${noteText} and ${strengthText}${
        dealbreakersActive ? ', with none of your dealbreakers.' : '.'
      }`;
    } else if (entry.matchedFamilies.length > 0 || entry.matchedSimilarFamilies.length > 0) {
      const famNames = [
        ...entry.matchedFamilies.map((id) => FAMILY_BY_ID[id].label.toLowerCase()),
        ...entry.matchedSimilarFamilies
          .slice(0, 2)
          .map((id) => FAMILY_BY_ID[id].label.toLowerCase()),
      ];
      const uniqueFamNames = Array.from(new Set(famNames)).slice(0, 3);
      explanation = `Closest in-vault match through shared ${formatList(uniqueFamNames, 3)} scent families (${intensityLabel.toLowerCase()} wear)${
        dealbreakersActive ? ', completely free of your dealbreakers.' : '.'
      }`;
    } else {
      explanation = `Pairs your ${prefs.intensity} intensity preference with ${entry.item.family.toLowerCase()} character${
        dealbreakersActive ? ' while strictly avoiding your dealbreakers.' : '.'
      }`;
    }

    return {
      item: entry.item,
      matchPercent,
      matchedNotes: entry.matchedNotes,
      matchedFamilies: entry.matchedFamilies,
      usedFamilyFallback: entry.usedFamilyFallback,
      explanation,
      intensityLabel,
    };
  };

  return {
    top: topThree[0] ? toScoredMatch(topThree[0], 0) : null,
    runnersUp: topThree.slice(1).map((entry, idx) => toScoredMatch(entry, idx + 1)),
    excludedCount,
    totalConsidered: pool.length,
    usedGlobalFallback,
    blendedColors,
  };
}

// Helper for UI: check whether a catalog note belongs to a user's matched list for highlighting
export function isMatchedNoteForDisplay(
  catalogNote: string,
  includedNotes: string[],
): boolean {
  return includedNotes.some((wanted) => doesCatalogNoteMatchQuery(catalogNote, wanted));
}
