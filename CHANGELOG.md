# Changelog

Versions follow MAJOR.MINOR.PATCH: patch for fixes, minor for new features, major
when updating needs you to do something.

## 0.18.0 — 2026-12-01

### Added
- Coffee Plant (Coffea arabica): a few slim upright stems, as nurseries pot them,
  dressed in pairs of glossy, wavy-edged dark green leaves with sunken veins.
  Grown past 100% the stems turn woody and send out level side branches in tiers;
  older still it blooms white at the leaf joints and sets clusters of coffee
  cherries, green ripening to red. It has a care preset.

## 0.17.1 — 2026-12-01

### Fixed
- After an update, a browser could keep drawing with old copies of the card's
  drawing files (Home Assistant's offline cache hands out stored copies first),
  so the Christmas shelf or new plants didn't show until its site data was
  cleared. The card and every file it loads are now served under the release's
  version, so each update is picked up on the first load.
- A dashboard left open now dresses up for a holiday (and back) by itself within
  a minute, instead of waiting to be reloaded.

## 0.17.0 — 2026-12-01

### Added
- Burle Marx Flame (Monstera 'Burle Marx Flame'): one short stem in the middle
  of the pot with its nodes close together, a leaf at each on a stalk arching
  out to alternate sides, big low down and smaller toward the top, like a
  compact version of how it grows on the pole. Young leaves are whole, wavy and
  bent to one side like little flames; grown ones are cut almost to the midrib
  into narrow leaflets set wide apart, each a long arc that leaves the midrib
  and bends up toward the leaf's tip, nested inside the one below so together
  they make the leaf's oval, every leaflet its own width, reach and bend. Once
  it's overgrown it climbs a moss pole like the Swiss Cheese Plant. It has a
  care preset.

## 0.16.0 — 2026-12-01

### Added
- Zebra Plant (Aphelandra squarrosa 'Dania'): a squat mound of big glossy dark
  green leaves striped with white veins on one short stem in the middle of the
  pot, the pairs crossing up the stem and biggest at the bottom. Grown past 100%
  it flowers, with a golden bract cone standing above the leaves. Young plants
  start as a single sprout; overgrown ones stretch and lose their lowest leaves.
  It has a care preset that keeps it evenly moist.
- Epipremnum pinnatum 'Marble': long heart-shaped leaves on trailing vines,
  marbled with cream along the veins, some with a broad cream patch. As it grows
  the leaves split along their veins into strap-like segments, a few cuts a side
  reaching almost to the midrib, more of them the fuller the plant. It has a
  care preset.
- Christmas on the bookshelf: with Holiday decorations on, from 1 December to
  1 January strings of coloured lights swag across the top of every shelf and
  twinkle, a fir garland with red bows hangs under the top, snow lies along the
  shelves and snowflakes drift down past the plants. The add-ons turn to a
  little Christmas tree, presents, a snowman, a gingerbread man, a mug of cocoa,
  stockings, baubles and wreaths hung from the shelf above, and holly on the
  posts.

## 0.15.0 — 2026-10-12

### Added
- Brazil Pothos (Philodendron hederaceum 'Brasil'): the Heartleaf Philodendron's
  variegated cultivar, with a ragged lime stripe down the middle of each heart
  leaf that fades through lighter green and feathers out along the veins, wide
  on some leaves and a thin streak on others, and a care preset.

## 0.14.0 — 2026-10-09

### Added
- **Propagation**, a plant type for a cutting rooting in water. Adding one asks
  which plant it's a cutting of; it's drawn as a baby of that plant in a little
  jar of water, with its stem running down to roots in the water, takes that
  plant's comfortable temperatures and counts down to fresh water every week.
  Fullness grows its roots and leaves, from a fresh single-leaf cutting to one
  ready to pot up; as it dries out the water level drops and the cutting wilts.
- Ficus elastica 'Tineke', listed as Rubber Plant (Ficus elastica 'Tineke'):
  the Ruby's cream-variegated sister, with a dark green middle, a grey-green band
  and a cream edge on each leaf, pale pink midribs and a pink new-leaf sheath.
- Marble Queen Pothos (Epipremnum aureum 'Marble Queen'): heart-shaped leaves
  streaked and flecked with cream along the veins, some far more cream than
  green, on trailing vines, with a care preset.

### Changed
- Golden Pothos leaves are marbled like the Marble Queen's, with golden-yellow
  streaks and flecks along the veins (less than a Marble Queen carries) instead
  of straight stripes.

## 0.13.0 — 2026-10-09

### Added
- White Princess Philodendron (Philodendron erubescens 'White Princess'): the
  Pink Princess's sister, with brighter green, slightly narrower leaves splashed
  with white on green stems, and a care preset.

## 0.12.0 — 2026-10-07

### Added
- **Holiday decorations**, a new setting under Configure → Settings (off by
  default). With the card's bookshelf background, the bookshelf dresses up for
  the season: from 1 October to 1 November its add-ons turn to Halloween, with
  pumpkins, a bubbling cauldron, a witch's hat, a headstone, spooky candles,
  sleeping bats, bat bunting and cobwebs, and little ghosts floating about every
  shelf with the odd bat flitting past.

### Changed
- The Ming Aralia no longer has bright, parsley-like tufts in its crown, and has
  a skirt of leaves low round the top of its trunk instead of bare stems.

## 0.11.0 — 2026-10-07

### Added
- Ming Aralia (Polyscias fruticosa): a fat, braided trunk under a dense crown of
  spiny-toothed leaflets with parsley-like new growth, and a care preset that
  reminds you to check for spider mites.
- **Fullness**, a slider on each plant's device page that sets how grown-up the
  plant is: from a single leaf (0%) through the usual drawing (100%) to
  overgrown (200%). Plants grow up the way they really do:
  - Young plants have their juvenile leaves: monsteras, the mini monstera and
    the Thai Constellation start as solid hearts and split with age; the monkey
    mask gains rows of holes; the split-leaf philodendron's lobes deepen; the
    arrowhead plant's leaves divide into three; umbrella plants and the money
    tree go from 3 leaflets to up to 10; climbing aroids' leaves grow bigger.
  - Swiss Cheese Plants and Thai Constellations start as a loose clump of leaves
    on long arching stalks; overgrown, they're trained up a moss pole, climbing
    it with aerial roots, one long root dropping to the soil, and leaves held out
    from the pole, big and well split at the bottom, smaller toward the top. The
    mini monstera climbs a moss pole too once it's overgrown.
  - Dragon trees start as a grassy clump and become tufts on tall bare canes;
    the rubber plant grows taller, bare at the bottom; neither branches unless
    pruned.
  - Clumping plants spread by pups instead of piling on leaves: snake plants,
    aloes, gasteria, alocasias (which also show the next leaf still rolled), ZZs
    (with a new stalk pushing up furled), banana, bird of paradise, arrowhead
    and spider plant.
  - The spider plant only sends out runners once it's mature, with white flowers
    and babies along them.
  - Mature plants flower: snake plant and aloe spikes, gasteria's arching pink
    stalk, lipstick plant clusters at the vine tips, Easter cactus, purple
    passion, inch plant, peperomia and nerve plant spikes, and million hearts.
  - And more: vines branch and grow aerial roots; inch plant, purple passion and
    Persian shield turn leggy or woody; bird of paradise and banana leaves split
    along their veins; the nerve plant creeps over the rim; lucky bamboo sprouts
    side shoots; Easter cactus chains fork and go woody at the base; the
    asparagus fern sets berries and pushes up tubers; the terrarium moss sends
    up spore stalks.

### Changed
- No two plants look exactly alike: each one gets its own number of stems and
  leaves, its own height, spread and size, and faces left or right, so two
  plants of the same type are easy to tell apart.
- Leaves vary in angle and size, so plants look less regimented. Plants whose
  leaves really are orderly, like the Easter Cactus, ZZ plants, Umbrella Plant
  and Money Tree, keep them neat.
- Pothos, Monkey Mask, Purple Passion Plant, Dragon Tail Plant, Inch Plant, Hope
  Peperomia, Radiator Plant, Lipstick Plant and Heartleaf Philodendron are
  fuller. On trailing plants the top now runs on into the hanging vines, which
  grow out of the clump instead of hanging off the rim on their own.
- Monstera leaves are redrawn: young ones are true hearts, and the splits follow
  the veins up and out. Mini monstera leaves are lopsided ovals with a few deep
  splits, placed differently on each side and on every leaf. Monstera leaves sit
  in front of the pot, higher ones over lower ones.
- Satin Pothos spots are irregular silvery splotches that stay on the leaf.
- The Thai Constellation's leaves no longer have a white glare line.
- Golden Pothos's care note now mentions that brighter light brings out more
  yellow in its leaves.

### Fixed
- The Small Tree drawing (for plants without a preset) has coloured leaf stalks
  again.

## 0.10.0 — 2026-10-05

### Added
- **Fertilizer reminders**, a new setting under Configure → Settings (off by
  default). Plants follow a two-on, one-off cycle: Foliage Focus with two
  waterings in a row, then one of plain water. Each plant's popup says what its
  next watering should be and how much to mix in (3–5 ml per litre, depending on
  the plant), and a **Next watering** setting on each plant puts it back in step.
  The moss terrarium is never fed.

## 0.9.1 — 2026-10-03

### Changed
- Plant types are named the same way everywhere: **Common Name (Scientific
  name)**, with every common name capitalised. That covers the add-plant list,
  each plant's device model and the card's details. Plant types that went by a
  cultivar or scientific name now use their common name, for example Swiss
  Cheese Plant (*Monstera deliciosa*) and African Mask Plant (*Alocasia ×
  amazonica 'Polly'*). The names you gave your own plants don't change.

## 0.9.0 — 2026-10-03

### Added
- Five more plants, each with a care preset and its own drawing: Persian shield
  (Strobilanthes dyerianus), Purple passion plant (Gynura aurantiaca), Alocasia
  'Polly', Alocasia chienlii and Alocasia 'Regal Shield'.

## 0.8.0 — 2026-10-03

### Added
- **Sweating** and **scorching** moods: when a plant's thermometer says the room
  is a little too hot, its face sweats; 5 °C (9 °F) or more over its range, it
  scorches, with a red-hot pot and heat rising beside it. The `heat` attribute
  on the status and temperature sensors reports the same, for automations.

## 0.7.1 — 2026-10-03

### Changed
- Bookshelf dividers are as thick as the side posts and join the crown and base
  the same way, instead of looking set in behind them. Plant labels on the
  bookshelf are all the same width with their text centred both ways, so each
  divider sits evenly between its neighbours and every label in a row lines up.

## 0.7.0 — 2026-10-03

### Added
- A **Wood** choice for the bookshelf: walnut, oak, maple, cherry, mahogany,
  ebony, whitewash, or any custom colour, with the whole case shaded from it.

## 0.6.0 — 2026-10-03

### Added
- A global **Temperature unit** setting (Configure → Settings): the same as Home
  Assistant, Celsius or Fahrenheit, for every plant's forms, entities and the
  card's default.
- Bookshelf **dividers**: wooden uprights splitting each row into equal
  compartments of three plants (or two, when a row's plants don't divide by
  three), so long rows on wide screens are broken up (`dividers: false` turns
  them off).

## 0.5.0 — 2026-10-03

### Added
- Moss terrarium: moss and a string of fairy lights in a glass jar with a
  wooden lid. Its pot colour becomes a ribbon round the jar's neck.
- New bookshelf surprises: a toadstool cottage with a lit window, a frog with
  fairy wings, a dripping candle, a crystal and herb charm hanging from a twig,
  two little mushroom people leaning together, a mortar and pestle with the triple
  moon, a mushroom garland, acorns, a beetle, a jar of jam, a basket of
  mushrooms, a tree stump with shelf fungi, a newt climbing a post, a frog on a
  crescent-moon swing, a cobweb in a corner, and now and then a snail with
  mushrooms growing on its shell.
- A **Whimsy** slider for the bookshelf (`whimsy`, 0–4): from just the shelves to
  four surprises per plant. Fireflies follow it too.

### Removed
- The sleeping dragon, the fairy and the mouse hole are gone from the bookshelf.

### Fixed
- On the bookshelf, props (like a snail on a side post) no longer slip
  underneath plant labels; they always sit on top, while still tucking behind
  the plants themselves.

## 0.4.1 — 2026-10-03

### Changed
- The satin pothos drawing has a fuller middle instead of a fan of bare stems.

## 0.4.0 — 2026-10-03

### Added
- A **bookshelf** background for the card (`background: bookshelf`, or
  Background in the card editor): each row of plants stands on a cartoon wooden
  walnut shelf with its name on a little label, and a different handful of
  surprises turns up on every page load: books, a snail, a peeking fairy, a
  climbing vine, a mouse hole and more, always with something magical (potions,
  crystals, a sleeping baby dragon or a moon mobile). Fireflies twinkle on
  every shelf.
- Six more plants, each with a care preset and its own drawing: Jade pothos,
  Alocasia 'Frydek', Money tree, Mini monstera (Rhaphidophora tetrasperma),
  Nerve plant (Fittonia albivenis) and Variegated million hearts (Dischidia
  ruscifolia 'Variegata').

### Fixed
- A countdown just under two days read "1 day 24 h" instead of "2 days".

## 0.3.0 — 2026-10-02

### Added
- Six new plants, each with a care preset and its own drawing: Epipremnum
  pinnatum, Inch plant (Tradescantia zebrina), White bird of paradise
  (Strelitzia nicolai), Monstera deliciosa, Thai Constellation monstera and
  Black Raven ZZ plant.
- A **Light** setting for each plant, changeable from the card's plant popup or
  the plant's device page (`select.<plant>_light`). The next watering moves as
  soon as you change it.
- Export and import under Settings → Devices & services → Lil Wet Guys →
  **Configure**. An export is a `.zip` with every plant's settings,
  last-watered time, notes and photo; import it on this or another Home
  Assistant.

### Changed
- Published as numbered GitHub releases, so HACS shows versions and offers
  updates instead of tracking every commit.
- Stored data now carries version numbers with upgrade hooks, so future releases
  can change how plants are stored without losing them. An entry saved by a
  newer version is refused rather than damaged.

## 0.2.3 — 2026-09-30

### Fixed
- Animations no longer restart every time Home Assistant sends an update, and
  run smoothly: each drawing is split into layers that the browser can move
  without redrawing.

### Changed
- Eyes, mouths and brows are black on every pot except black ones, and the eyes
  have no glint.

## 0.2.1 — 2026-09-30

### Changed
- Each plant gets a random arm-and-feet pose on every page load.

## 0.2.0 — 2026-09-30

### Changed
- Renamed to Lil Wet Guys, including the integration id (`lil_wet_guys`) and the
  card (`custom:lil-wet-guys-card`). Installs of 0.1.0 have to be removed and
  reinstalled.

### Added
- Notes for each plant, editable in the card's popup.
- A °C/°F switch on the card.

## 0.1.0 — 2026-09-30

- First version, as Plant Tracker.
