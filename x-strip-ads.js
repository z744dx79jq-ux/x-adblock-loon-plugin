// X / Twitter GraphQL 时间线推广条目清理 (Loon)
// 移除 entry_id 以 promoted 开头或带 promoted_metadata 的条目
(function () {
  if (!$response || !$response.body) { $done({}); return; }
  var root;
  try { root = JSON.parse($response.body); } catch (e) { $done({}); return; }
  var ENTRY_ID_KEYS = ['entry_id', 'entryId'];
  var PROMO_KEYS = ['promoted_metadata', 'promotedMetadata', 'promoted_trend', 'promotedTrend'];
  var CHILD_KEYS = ['content', 'item', 'itemContent', 'item_content', 'entry'];
  function isPromotedItem(v) {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
    for (var i = 0; i < ENTRY_ID_KEYS.length; i++) {
      var idVal = v[ENTRY_ID_KEYS[i]];
      if (typeof idVal === 'string' && idVal.toLowerCase().indexOf('promoted') === 0) return true;
    }
    for (var j = 0; j < PROMO_KEYS.length; j++) {
      if (v[PROMO_KEYS[j]] !== undefined && v[PROMO_KEYS[j]] !== null) return true;
    }
    for (var k = 0; k < CHILD_KEYS.length; k++) {
      if (v[CHILD_KEYS[k]] && isPromotedItem(v[CHILD_KEYS[k]])) return true;
    }
    return false;
  }
  var removed = 0;
  function stripPromoted(v) {
    if (!v || typeof v !== 'object') return v;
    if (Array.isArray(v)) {
      var out = [];
      for (var i = 0; i < v.length; i++) {
        if (isPromotedItem(v[i])) { removed++; continue; }
        out.push(stripPromoted(v[i]));
      }
      return out;
    }
    var keys = Object.keys(v);
    for (var j = 0; j < keys.length; j++) v[keys[j]] = stripPromoted(v[keys[j]]);
    return v;
  }
  var cleaned = stripPromoted(root);
  if (removed === 0) { $done({}); return; }
  console.log('X 去广告：移除 ' + removed + ' 条推广');
  $done({ body: JSON.stringify(cleaned) });
})();
