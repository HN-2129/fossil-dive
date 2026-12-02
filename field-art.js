(() => {
  'use strict';

  const setup = window.BrawlSetup;
  const painted = new Map();
  const barePeriods = new Set(['cambrian', 'ordovician', 'silurian']);
  const ancient = {陸:'arena-ancient-land', 水辺:'arena-ancient-shore'};
  // Each vignette depicts one identifiable inhabitant of this interval and setting.
  const inhabitants = {
    cambrian:      {海:'trilobite'},
    ordovician:    {海:'crinoid'},
    silurian:      {海:'favosites', 陸:'cooksonia'},
    devonian:      {海:'trilobite', 水辺:'tiktaalik'},
    'devonian-post':{海:'crinoid', 水辺:'ichthyostega'},
    carboniferous: {海:'crinoid', 陸:'lepidodendron'},
    permian:       {海:'trilobite', 陸:'calamites'},
    triassic:      {海:'ammonite', 陸:'cycad'},
    jurassic:      {海:'ammonite', 陸:'cycad', 水辺:'horseshoe'},
    cretaceous:    {海:'inoceramus', 陸:'kamuy'},
    paleogene:     {陸:'metasequoia'},
    neogene:       {水辺:'desmostylus', 陸:'metasequoia'},
    quaternary:    {陸:'mammoth'}
  };

  function field(key) {
    if (painted.has(key)) return painted.get(key);
    const original = setup.field(key);
    let art = original.art;
    if (original.habitat === '海' && (original.period === 'cambrian' || original.eraKey === 'mesozoic')) {
      // An underwater scene keeps the animals below the surface.
      art = 'arena-pre-sea';
    } else if (original.eraKey === 'precambrian' || barePeriods.has(original.period)) {
      art = ancient[original.habitat] || art;
    } else if (original.eraKey === 'cenozoic' && original.habitat === '海') {
      // Keep the sheltered, tree-lined lagoon for river-mouth and tidal habitats.
      art = 'arena-meso-sea';
    }
    const inhabitant = inhabitants[key.split(':')[0]]?.[original.habitat];
    const scene = Object.freeze({...original, art, inhabitant});
    painted.set(key, scene);
    return scene;
  }

  // Artwork is a browser presentation concern. The server and fixed-seed battle
  // tests can keep loading the identical drafting and field metadata implementation.
  window.BrawlSetup = Object.freeze({...setup, field});
})();
