import { createHash } from 'node:crypto';
import { STORIES } from './stories.mjs';

const LANGUAGES = ['zh-CN', 'zh-TW', 'en'];
const ID = /^[A-Za-z0-9:_-]{1,120}$/;
const UUID = /^[a-f0-9-]{36}$/;
const validId = value => typeof value === 'string' && ID.test(value);
const validUuid = value => typeof value === 'string' && UUID.test(value);
const translations = values => Object.fromEntries(LANGUAGES.map((language, index) => [language, values[index]]));
const plain = value => !!value && typeof value === 'object' && !Array.isArray(value);
const exactKeys = (value, keys) => plain(value) && Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key));
const integer = (value, max) => Number.isInteger(value) && value >= 0 && value < max;
const validDate = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  Number.isFinite(Date.parse(value + 'T12:00:00Z')) && new Date(value + 'T12:00:00Z').toISOString().slice(0, 10) === value;
const distance = (later, earlier) => (Date.parse(later + 'T12:00:00Z') - Date.parse(earlier + 'T12:00:00Z')) / 86400000;
const usableText = value => typeof value === 'string' && value.trim().length > 0 && value.length <= 240 &&
  !/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value);
const storyById = new Map(STORIES.map(story => [story.id, story]));
const tr = (values, language) => values[LANGUAGES.indexOf(language)];

// These are character-written scene details, not observations of the user's
// room, feelings, meals or work. Facts are inserted separately and literally.
const OPENINGS = [
  ['今天这一页，我想从一件小事写起。', '今天這一頁，我想從一件小事寫起。', 'I wanted to begin this page with one small thing.'],
  ['有些值得记住的东西，落在很不起眼的地方。', '有些值得記住的東西，落在很不起眼的地方。', 'Some things worth keeping arrive in very small places.'],
  ['我为这一天留了一个小小的页码。', '我為這一天留了一個小小的頁碼。', 'I gave this day a small page number of its own.'],
  ['这一次，我先写下让我停了一下的那一处。', '這一次，我先寫下讓我停了一下的那一處。', 'This time I began with the detail that made me pause.'],
  ['这一页不长，里面却有一个清楚的落点。', '這一頁不長，裡面卻有一個清楚的落點。', 'This is a short page, but I know what belongs here.'],
  ['我在见闻集里添了一笔，笔尖比想象中轻快。', '我在見聞集裡添了一筆，筆尖比想像中輕快。', 'The first line went into my little journal more lightly than I expected.'],
  ['比起写得齐整，我今天更想把一件小事留得准确。', '比起寫得齊整，我今天更想把一件小事留得準確。', 'Today I cared more about keeping a small thing accurately than neatly.'],
  ['有一小段日常，被我留在了这一页。', '有一小段日常，被我留在了這一頁。', 'I kept a little piece of our day on this page.'],
  ['今天的见闻集，没有从一段大道理开始。', '今天的見聞集，沒有從一段大道理開始。', 'This journal page did not begin with a grand lesson.'],
  ['这一页的第一行，我留给了今天留下的片段。', '這一頁的第一行，我留給了今天留下的片段。', 'I saved the first line for a fragment that actually stayed with us.'],
  ['我想记住的，是这一天里一个很小的转折。', '我想記住的，是這一天裡一個很小的轉折。', 'What I wanted to keep was a very small turn in the day.'],
  ['这一页有自己的次序，我决定顺着它写。', '這一頁有自己的次序，我決定順著它寫。', 'This page had an order of its own. I decided to follow it.'],
  ['我没有为这一页找宏大的题目。', '我沒有為這一頁找宏大的題目。', 'I did not look for a grand title for this page.'],
  ['记录者也会偏心：今天我想多留意一点小事。', '記錄者也會偏心：今天我想多留意一點小事。', 'Even a recorder has preferences. Today mine were for the little things.'],
  ['同样一本见闻集，也会出现不同的写法。', '同樣一本見聞集，也會出現不同的寫法。', 'Even the same little journal can find a different way to tell a day.'],
  ['今天我先留住一个细节，再给它找个位置。', '今天我先留住一個細節，再給它找個位置。', 'Today I kept one detail first, then found a place for it.'],
];
const CLOSINGS = [
  ['合上小册子时，我记住的是这件小事本来的样子。', '合上小冊子時，我記住的是這件小事本來的樣子。', 'When I closed the booklet, I kept the small thing just as it was.'],
  ['这一笔先留在这里。我没有再替它加上一个过分郑重的结论。', '這一筆先留在這裡。我沒有再替它加上一個過分鄭重的結論。', 'I left this line here without adding an unnecessarily solemn conclusion.'],
  ['原来记录者的见闻，也可以这么小。', '原來記錄者的見聞，也可以這麼小。', 'A recorder’s discoveries can be this small, too.'],
  ['这页写得不算整齐，我却很清楚该从哪里找回来。', '這頁寫得不算整齊，我卻很清楚該從哪裡找回來。', 'The page is not perfectly neat, but I know exactly where to find it again.'],
  ['我在日期旁轻轻点了一笔，觉得这样已经很好认了。', '我在日期旁輕輕點了一筆，覺得這樣已經很好認了。', 'I put a small mark by the date. That was enough to recognize it.'],
  ['这一页没有被我改成一份清单。它只是今天的一小段。', '這一頁沒有被我改成一份清單。它只是今天的一小段。', 'I let the page stay a little piece of the day rather than a checklist.'],
  ['我认得这一页了。下次再翻到，不必重新猜它的来处。', '我認得這一頁了。下次再翻到，不必重新猜它的來處。', 'I know this page now. Next time, I will not have to guess where it came from.'],
  ['今天的这一笔，比我原先准备写的题目更像日常。', '今天的這一筆，比我原先準備寫的題目更像日常。', 'This line feels more like daily life than the title I first had in mind.'],
  ['这一页就收在这里，旁边仍然有继续见闻的位置。', '這一頁就收在這裡，旁邊仍然有繼續見聞的位置。', 'I kept this page here, with room beside it for whatever I notice next.'],
  ['我看了看写好的几行，决定这次不重抄一遍。', '我看了看寫好的幾行，決定這次不重抄一遍。', 'I looked over the lines and decided not to copy them out again this time.'],
  ['原来熟悉的桌边，也够我学会一点新的记录方式。', '原來熟悉的桌邊，也夠我學會一點新的記錄方式。', 'Even this familiar place can teach me another way of keeping a record.'],
  ['这一处先记好，见闻集又多了一点自己的模样。', '這一處先記好，見聞集又多了一點自己的模樣。', 'With this detail kept, the journal looks a little more like my own.'],
  ['我没有替它写得更夸张，只是把这一页留住了。', '我沒有替它寫得更誇張，只是把這一頁留住了。', 'I did not make it sound bigger. I simply kept the page.'],
  ['收笔之前，我又认了一次页码。嗯，没有记错地方。', '收筆之前，我又認了一次頁碼。嗯，沒有記錯地方。', 'Before putting down the pen, I checked the page number. Yes, the right place.'],
  ['这一页让我记住的，比纸面上看起来的还要具体一点。', '這一頁讓我記住的，比紙面上看起來的還要具體一點。', 'What I kept from this page feels a little more particular than it looks.'],
  ['我把这一笔留得很轻，刚好够日后再认出来。', '我把這一筆留得很輕，剛好夠日後再認出來。', 'I left a light mark, just enough for me to recognize later.'],
];
const MOTIFS = [
  ['尾巴差点压住小册子的书角。我把它轻轻挪开，又看了看那叠不太齐的纸，最后只压稳这一页，没有从头整理一遍。', '尾巴差點壓住小冊子的書角。我把它輕輕挪開，又看了看那疊不太齊的紙，最後只壓穩這一頁，沒有從頭整理一遍。', 'My tail nearly caught the page. I moved it aside and let the rest of the little stack stay as it was.'],
  ['落笔前，我先理平了一边袖口，另一边却还翘着一点。我看了它一会儿，还是先把要写的那句记好，免得只顾准备。', '落筆前，我先理平了一邊袖口，另一邊卻還翹著一點。我看了它一會兒，還是先把要寫的那句記好，免得只顧準備。', 'I smoothed one cuff before writing. The other could wait; the small book was already open.'],
  ['我把书签往外留了一点，和从前习惯的位置不大一样。这样更容易找到这一页。我试着合上又翻开，果然一眼就认出来了。', '我把書籤往外留了一點，和從前習慣的位置不大一樣。這樣更容易找到這一頁。我試著合上又翻開，果然一眼就認出來了。', 'I left the bookmark farther out this time. Easy to find mattered more than a perfect line.'],
  ['手指碰到鬓边的玫瑰时，我才发现自己又在确认它有没有放正。我把手放下来，小册子还摊着，下一行并不会因此跑掉。', '手指碰到鬢邊的玫瑰時，我才發現自己又在確認它有沒有放正。我把手放下來，小冊子還攤著，下一行並不會因此跑掉。', 'I touched the rose at my temple, then lowered my hand. The next line could wait without another fuss.'],
  ['我轻轻收拢翅膀，把小册子放稳，才发现原本已经很安稳了。于是只换了个舒服一点的姿势，继续写，没再调整第三次。', '我輕輕收攏翅膀，把小冊子放穩，才發現原本已經很安穩了。於是只換了個舒服一點的姿勢，繼續寫，沒再調整第三次。', 'I folded my wings closer and settled the booklet. One small adjustment was enough.'],
  ['纸上的一个字稍稍歪着。我盯了两遍，觉得还能认清，就没有把这一页重新抄过。原来有些小地方，留着也不妨碍继续读。', '紙上的一個字稍稍歪著。我盯了兩遍，覺得還能認清，就沒有把這一頁重新抄過。原來有些小地方，留著也不妨礙繼續讀。', 'One letter leaned slightly. I looked twice and decided not to copy the whole page again.'],
  ['我凝了一点小霜花，轻轻托住卷起的页边。等纸自己放平，就让那点霜光散开了；这次没有为了好看，另外添上一圈花纹。', '我凝了一點小霜花，輕輕托住捲起的頁邊。等紙自己放平，就讓那點霜光散開了；這次沒有為了好看，另外添上一圈花紋。', 'A tiny frost flower held the paper for a moment. I let it fade once the page lay flat.'],
  ['翻动封皮的轻响，让我想起书库里那些反复检查过的页角。我用指腹轻轻按了一下这本小册子，觉得现在这样也很像一本见闻集。', '翻動封皮的輕響，讓我想起書庫裡那些反覆檢查過的頁角。我用指腹輕輕按了一下這本小冊子，覺得現在這樣也很像一本見聞集。', 'The cover made me think of the library, where I used to check every corner twice.'],
];

function validFact(fact) {
  if (!plain(fact) || !validId(fact.id)) return false;
  if (['moment', 'reply', 'bookmark'].includes(fact.kind) && !usableText(fact.text)) return false;
  if (fact.kind === 'moment') return validUuid(fact.momentId);
  if (fact.kind === 'reply') return validDate(fact.sourceDate);
  if (fact.kind === 'bookmark') return validUuid(fact.noteId) && (fact.action === undefined || ['saved', 'revisited', 'resolved'].includes(fact.action));
  if (fact.kind === 'story') return storyById.has(fact.storyId) && ['opened', 'favorite'].includes(fact.action);
  if (fact.kind === 'interaction') return ['click', 'drag'].includes(fact.action);
  return ['focus', 'round'].includes(fact.kind) && Number.isInteger(fact.count) && fact.count > 0 &&
    (fact.kind !== 'focus' || Number.isInteger(fact.minutes) && fact.minutes > 0);
}

/** Metadata only: neither quotes nor generated body text may be hidden here. */
export function validNarrativeRecipe(value) {
  if (!exactKeys(value, ['version','structure','opening','closing','motif','titleSourceId','quietInteraction','continuation','paragraphs']) || value.version !== 2 ||
      !integer(value.structure, 6) || !integer(value.opening, OPENINGS.length) || !integer(value.closing, CLOSINGS.length) || !integer(value.motif, MOTIFS.length) ||
      !validId(value.titleSourceId) || typeof value.quietInteraction !== 'boolean' || !Array.isArray(value.paragraphs) || value.paragraphs.length < 1 || value.paragraphs.length > 3) return false;
  if (value.continuation !== null && (!exactKeys(value.continuation, ['sourceId','date']) || !validId(value.continuation.sourceId) || !validDate(value.continuation.date))) return false;
  const seen = new Set();
  for (const paragraph of value.paragraphs) {
    if (!exactKeys(paragraph, ['key','sourceIds','parts']) || typeof paragraph.key !== 'string' || !/^p[0-2]$/.test(paragraph.key) || seen.has(paragraph.key) ||
        !Array.isArray(paragraph.sourceIds) || paragraph.sourceIds.length < 1 || paragraph.sourceIds.length > 2 || new Set(paragraph.sourceIds).size !== paragraph.sourceIds.length ||
        !paragraph.sourceIds.every(validId) ||
        !Array.isArray(paragraph.parts) || paragraph.parts.length < 1 || paragraph.parts.length > 5) return false;
    seen.add(paragraph.key);
    for (const part of paragraph.parts) if (!exactKeys(part, ['kind','sourceId']) || !['opening','fact','motif','closing','continuation'].includes(part.kind) || !paragraph.sourceIds.includes(part.sourceId)) return false;
    if (paragraph.sourceIds.some(sourceId => !paragraph.parts.some(part => part.sourceId === sourceId))) return false;
  }
  const parts = value.paragraphs.flatMap(paragraph => paragraph.parts);
  if (['opening','motif','closing'].some(kind => parts.filter(part => part.kind === kind).length !== 1) || parts.filter(part => part.kind === 'fact').length > 2 || parts.filter(part => part.kind === 'continuation').length !== (value.continuation ? 1 : 0)) return false;
  return parts[0].kind === 'opening' && parts.at(-1).kind === 'closing' && (!value.continuation || parts.some(part => part.kind === 'continuation' && part.sourceId === value.continuation.sourceId));
}
export function copyNarrativeRecipe(value) {
  if (!validNarrativeRecipe(value)) throw new TypeError('invalid-daily-narrative-recipe');
  return { version: 2, structure: value.structure, opening: value.opening, closing: value.closing, motif: value.motif,
    titleSourceId: value.titleSourceId, quietInteraction: value.quietInteraction,
    continuation: value.continuation && { ...value.continuation },
    paragraphs: value.paragraphs.map(paragraph => ({ key: paragraph.key, sourceIds: [...paragraph.sourceIds], parts: paragraph.parts.map(part => ({ ...part })) })) };
}

function seedFor(date, facts) {
  return createHash('sha256').update(JSON.stringify([date, facts.map(fact => [fact.id, fact.kind, fact.text ?? '', fact.action ?? ''])])).digest().readUInt32LE(0);
}
function choose(length, unavailable, seed) {
  for (let i = 0; i < length; i++) { const index = (seed % length + i) % length; if (!unavailable.has(index)) return index; }
  return seed % length;
}
function historyFor(date, entries) {
  return entries.filter(entry => validDate(entry?.date) && distance(date, entry.date) > 0)
    .sort((a,b) => b.date.localeCompare(a.date));
}
function rank(fact) {
  return fact.kind === 'moment' ? 0 : fact.kind === 'reply' ? 1 : fact.kind === 'bookmark' ? (fact.action === 'saved' || !fact.action ? 2 : 1) :
    fact.kind === 'story' ? 3 : fact.kind === 'focus' ? 4 : fact.kind === 'interaction' ? 5 : 6;
}
function continuationFor(date, facts, history) {
  // Style cooldown counts pages, while factual continuation is limited to
  // seven calendar days even when the reader opens the app infrequently.
  history = history.filter(entry => distance(date, entry.date) <= 7);
  for (const fact of facts) {
    if (fact.kind === 'bookmark' && ['revisited','resolved'].includes(fact.action)) {
      const previous = history.find(entry => entry.facts?.some(old => old.kind === 'bookmark' && old.noteId === fact.noteId));
      const old = previous?.facts.find(value => value.kind === 'bookmark' && value.noteId === fact.noteId);
      if (old && (old.action !== fact.action || old.text !== fact.text)) return { sourceId: fact.id, date: previous.date };
    }
    if (fact.kind === 'reply' && distance(date, fact.sourceDate) > 0 && distance(date, fact.sourceDate) <= 7 &&
        history.some(entry => entry.date === fact.sourceDate) && !history.some(entry => entry.facts?.some(old => old.kind === 'reply' && old.sourceDate === fact.sourceDate && old.text === fact.text))) return { sourceId: fact.id, date: fact.sourceDate };
  }
  return null;
}
function makeRecipe(date, facts, previousEntries) {
  const history = historyFor(date, previousEntries), recent = history.filter(entry => validNarrativeRecipe(entry.narrative));
  const seed = seedFor(date, facts), recentThree = recent.slice(0, 3);
  const touchUnavailable = new Set(recentThree.flatMap(entry => {
    if (entry.narrative.quietInteraction) return [];
    const used = new Set(entry.narrative.paragraphs.flatMap(paragraph => paragraph.parts.filter(part => part.kind === 'fact').map(part => part.sourceId)));
    return (entry.facts ?? []).filter(fact => fact.kind === 'interaction' && used.has(fact.id)).map(fact => fact.action);
  }));
  let candidates = facts.filter(fact => fact.kind !== 'interaction' || !touchUnavailable.has(fact.action));
  let quietInteraction = false;
  if (!candidates.length) { candidates = facts; quietInteraction = true; }
  candidates = candidates.map((fact,index) => ({fact,index})).sort((a,b) => rank(a.fact)-rank(b.fact) || a.index-b.index).map(value => value.fact);
  const primary = candidates[0], secondary = candidates.find(fact => fact.id !== primary.id && (fact.kind !== 'round') && !(primary.kind === 'interaction' && fact.kind === 'interaction'));
  const picked = [primary, ...(secondary ? [secondary] : [])], continuation = continuationFor(date, picked, history);
  const structure = choose(6, new Set(recent.slice(0,5).map(entry => entry.narrative.structure)), seed);
  const opening = choose(OPENINGS.length, new Set(recent.slice(0,7).map(entry => entry.narrative.opening)), seed >>> 2);
  const closing = choose(CLOSINGS.length, new Set(recent.slice(0,7).map(entry => entry.narrative.closing)), seed >>> 6);
  const motif = choose(MOTIFS.length, new Set(recentThree.map(entry => entry.narrative.motif)), seed >>> 10);
  const p = kind => ({kind, sourceId:primary.id}), s = kind => ({kind, sourceId:secondary?.id ?? primary.id});
  const fact = p('fact'), second = secondary ? [s('fact')] : [];
  const patterns = [
    [[p('opening'),fact],[...second,s('motif'),s('closing')]],
    [[p('opening'),p('motif'),fact],[...second,s('closing')]],
    [[p('opening')],[fact,p('motif'),...second],[s('closing')]],
    [[p('opening'),fact,p('motif')],[...second],[s('closing')]],
    [[p('opening'),fact],[s('motif'),...second],[s('closing')]],
    [[p('opening'),p('motif')],[fact,...second,s('closing')]],
  ];
  let groups = patterns[structure].filter(parts => parts.length);
  if (continuation) {
    const position = groups.findIndex(parts => parts.some(part => part.kind === 'fact' && part.sourceId === continuation.sourceId));
    const parts = groups[position];const at = parts.findIndex(part => part.kind === 'fact' && part.sourceId === continuation.sourceId);
    parts.splice(at+1,0,{kind:'continuation',sourceId:continuation.sourceId});
  }
  const narrative = {version:2,structure,opening,closing,motif,titleSourceId:primary.id,quietInteraction,continuation,
    paragraphs:groups.map((parts,index) => ({key:'p'+index,sourceIds:[...new Set(parts.map(part => part.sourceId))],parts}))};
  if (!validNarrativeRecipe(narrative)) throw new Error('daily-narrative-recipe-construction-failed');
  return narrative;
}

function factText(fact, language, variant, quietInteraction) {
  const q = fact.text;
  if (fact.kind === 'moment') return tr([
    [`你写下：“${q}”。我把这句话记在了今天。`,`这次，你愿意留下的是：“${q}”。`,`“${q}”——这是你给今天添的一笔。`,`你把“${q}”留在小事里，我给它单独留了一行。`,`我读到你记的那句：“${q}”。`,`今天的小事里，有你写下的“${q}”。`][variant],
    [`你寫下：「${q}」。我把這句話記在了今天。`,`這次，你願意留下的是：「${q}」。`,`「${q}」——這是你給今天添的一筆。`,`你把「${q}」留在小事裡，我給它單獨留了一行。`,`我讀到你記的那句：「${q}」。`,`今天的小事裡，有你寫下的「${q}」。`][variant],
    [`You wrote: “${q}”. I kept those words with this day.`,`The small thing you chose to leave was: “${q}”.`,`“${q}” was your addition to this day.`,`You left “${q}” among the little things. I gave it a line of its own.`,`I read the line you had kept: “${q}”.`,`Among today’s small things were your words: “${q}”.`][variant],
  ],language);
  if (fact.kind === 'reply') return tr([`你给${fact.sourceDate}那一页补了一句：“${q}”。`,`你給${fact.sourceDate}那一頁補了一句：「${q}」。`,`You added a line to the page for ${fact.sourceDate}: “${q}”.`],language);
  if (fact.kind === 'bookmark') {
    if (fact.action === 'resolved') return tr([`你把“${q}”标为告一段落，我记下这张书签新的落点。`,`你把「${q}」標為告一段落，我記下這張書籤新的落點。`,`You marked “${q}” as settled for now. I kept a place for that change.`],language);
    if (fact.action === 'revisited') return tr([`你又打开了“${q}”那张书签，熟悉的那一处重新有了动静。`,`你又打開了「${q}」那張書籤，熟悉的那一處重新有了動靜。`,`You reopened the bookmark for “${q}”. That familiar place had a new beginning.`],language);
    return tr([`你给“${q}”夹上了书签，我把它记在容易找到的地方。`,`你給「${q}」夾上了書籤，我把它記在容易找到的地方。`,`You left a bookmark for “${q}”. I kept it somewhere easy to find.`],language);
  }
  if (fact.kind === 'story') {
    const title = storyById.get(fact.storyId).title[language];
    return tr(fact.action === 'favorite' ? [`你收藏了《${title}》，我也重新想起这篇小故事。`,`你收藏了《${title}》，我也重新想起這篇小故事。`,`You saved “${title}” as a favorite. I thought of that little story again.`] : [`你翻到了《${title}》。看到这个题目，我也想起了故事里的那一处。`,`你翻到了《${title}》。看到這個題目，我也想起了故事裡的那一處。`,`You turned to “${title}”. The title brought that corner of the story back to me.`],language);
  }
  if (fact.kind === 'focus') return tr(['专注计时走完了一段，我也给这段相伴的时间留了一行。','專注計時走完了一段，我也給這段相伴的時間留了一行。','A focus timer reached its end. I kept a line for that time together.'],language);
  if (fact.kind === 'round') return tr(['有一轮对话在这里收了尾，我先记下这个落点。','有一輪對話在這裡收了尾，我先記下這個落點。','A conversation turn came to a close here. I kept that small stopping place.'],language);
  if (quietInteraction) return '';
  return tr(fact.action === 'drag' ? ['你替我换了个位置，我扶住小册子，重新把这一页放好。','你替我換了個位置，我扶住小冊子，重新把這一頁放好。','You moved me to another spot. I held my booklet and settled the page again.'] : ['你轻轻点了点我。我抬起眼，给这次小小的招呼也留了一笔。','你輕輕點了點我。我抬起眼，給這次小小的招呼也留了一筆。','You gave me a little tap. I looked up and kept a line for that small hello.'],language);
}
function titleText(fact) {
  if (!fact) return translations(['留给你的一页','留給你的一頁','A page left for you']);
  if (fact.kind === 'moment' || fact.kind === 'reply') {
    const segments = [...new Intl.Segmenter('zh',{granularity:'grapheme'}).segment(fact.text)].map(value => value.segment);
    const line = segments.slice(0,18).join('') + (segments.length>18?'…':'');
    return translations([`记下“${line}”`,`記下「${line}」`,`Keeping “${line}”`]);
  }
  if (fact.kind === 'bookmark') return translations(fact.action === 'resolved' ? ['这张书签，告一段落','這張書籤，告一段落','A bookmark settled for now'] : fact.action === 'revisited' ? ['又翻到的那张书签','又翻到的那張書籤','That bookmark, opened again'] : ['给一件事留个位置','給一件事留個位置','A place kept for something']);
  if (fact.kind === 'story') return Object.fromEntries(LANGUAGES.map(language => [language,language==='en' ? `Back to “${storyById.get(fact.storyId).title[language]}”` : `翻到《${storyById.get(fact.storyId).title[language]}》`]));
  if (fact.kind === 'focus') return translations(['专注之后的一小页','專注之後的一小頁','A little page after focus']);
  if (fact.kind === 'interaction') return translations(fact.action === 'drag' ? ['小册子换了个位置','小冊子換了個位置','The booklet finds another spot'] : ['一次小小的招呼','一次小小的招呼','A small hello']);
  return translations(['桌边留下的一页','桌邊留下的一頁','A page kept beside you']);
}
const EMPTY = {title:translations(['留给你的一页','留給你的一頁','A page left for you']),body:translations([
  '这一页的片段已经收起。我把小册子放好，没有替留下的空白编出别的事。你原先写下的文字，仍然留在自己的位置。',
  '這一頁的片段已經收起。我把小冊子放好，沒有替留下的空白編出別的事。你原先寫下的文字，仍然留在自己的位置。',
  'The fragments on this page have been put away. I settled the booklet without inventing anything to fill the space. Your own writing still has its place.',
])};

/** A stable, local recipe. Rebuilds never inspect old body text or invent facts. */
export function composeDailyNarrative({date,facts,previousEntries=[],recipe=null}) {
  if (!validDate(date) || !Array.isArray(facts) || !Array.isArray(previousEntries)) throw new TypeError('invalid-daily-narrative-input');
  const unique = new Map();for (const fact of facts) if (validFact(fact) && !unique.has(fact.id)) unique.set(fact.id,fact);
  const usable = [...unique.values()];
  if (recipe !== null && !validNarrativeRecipe(recipe)) throw new TypeError('invalid-daily-narrative-recipe');
  if (!usable.length) return {title:{...EMPTY.title},body:{...EMPTY.body},narrative:recipe===null?null:copyNarrativeRecipe(recipe)};
  const narrative = recipe===null ? makeRecipe(date,usable,previousEntries) : copyNarrativeRecipe(recipe);
  const body = Object.fromEntries(LANGUAGES.map(language => {
    const paragraphs = narrative.paragraphs.map(paragraph => paragraph.parts.flatMap(part => {
      const fact = unique.get(part.sourceId);if (!fact) return [];
      if (part.kind==='opening') return [tr(OPENINGS[narrative.opening],language)];
      if (part.kind==='closing') return [tr(CLOSINGS[narrative.closing],language)];
      if (part.kind==='motif') return [tr(MOTIFS[narrative.motif],language)];
      if (part.kind==='fact') return [factText(fact,language,narrative.structure,narrative.quietInteraction)];
      return [tr(['上次那一页，这回又接上了新的一笔。','上次那一頁，這回又接上了新的一筆。','That earlier page has a new line connected to it now.'],language)];
    }).filter(Boolean).join(language==='en'?' ':''));
    const text = paragraphs.filter(Boolean).join('\n\n') || EMPTY.body[language];
    if (text.length>1000) throw new RangeError('daily-narrative-body-too-long');
    return [language,text];
  }));
  return {title:titleText(unique.get(narrative.titleSourceId)),body,narrative};
}
