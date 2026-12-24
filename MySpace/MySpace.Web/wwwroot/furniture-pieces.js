(() => {
  const normalize = value => String(value ?? '').trim().toLowerCase();
  const aliases = {sofa:/sofa|couch|seating/i, rug:/rug|carpet/i, lighting:/lamp|lighting|light fixture/i};
  let catalogueRequest;

  function matchesCategory(entry, piece) {
    return normalize(entry.category) === piece.category ||
      Boolean(aliases[piece.category]?.test((entry.title || entry.name || '')+' '+(entry.category || '')));
  }

  function catalogue() {
    if (!catalogueRequest) catalogueRequest = fetch('furniture-catalog.json')
      .then(response => {
        if (!response.ok) throw new Error('Catalogue unavailable');
        return response.json();
      }).then(items => Array.isArray(items) ? items : []);
    return catalogueRequest;
  }

  function rank(items, piece) {
    return items.filter(item => matchesCategory(item, piece)).map(item => {
      const reasons = ['Same category'];
      if (piece.color && normalize(item.color).includes(normalize(piece.color))) reasons.push('Similar color');
      if (piece.material && normalize(item.material) === normalize(piece.material)) reasons.push('Same material');
      if (piece.width && item.width >= piece.width[0] && item.width <= piece.width[1]) reasons.push('Within suggested width');
      return {item,reasons};
    }).sort((a,b)=>b.reasons.length-a.reasons.length);
  }

  function forDesign(design, room) {
    if (Array.isArray(design.pieces) && design.pieces.length) return design.pieces;
    const input = design.inputs || room.details || {};
    const palette = input.colors?.length ? input.colors : ['Ivory','Beige'];
    const color = palette[(design.variant || 0) % palette.length];
    const compact = Number(input.size) > 0 && Number(input.size) < 16;
    const type = room.type || room.name || '';
    const sizes = {sofa:compact?[140,180]:[180,220],desk:[100,140]};
    const materials = {sofa:'fabric'};
    const needs = input.furniture?.length ? input.furniture : [/bedroom|kids/i.test(type)?'Bed':/kitchen/i.test(type)?'Storage':/dining/i.test(type)?'Dining table':/office/i.test(type)?'Desk':'Sofa'];
    const items = new Map();
    for (const name of [...needs,'Rug','Lighting']) {
      const category = /sofa|seating/i.test(name)?'sofa':/rug/i.test(name)?'rug':/light|lamp/i.test(name)?'lighting':name.split('/')[0].trim().toLowerCase();
      const display = {sofa:'sofa',rug:'rug',lighting:'lighting'}[category] || name.split('/')[0].trim().toLowerCase();
      if (!items.has(category)) items.set(category,{name:display,category,color,material:materials[category]||'',width:sizes[category]||null});
    }
    return [...items.values()];
  }
  function draft() {
    try { return JSON.parse(sessionStorage.getItem(window.MySpaceData.scopedKey('myspace_shop_design'))); }
    catch { return null; }
  }
  window.MySpaceFurniture = {forDesign,draft,catalogue,rank,matchesCategory};
})();
