import { STORIES } from './stories.mjs';

// Versioned, project-written fiction. These lines do not describe unobserved
// user experiences; literal facts enter through the single-pass placeholders.
export const EDITORIAL_OPENING_COUNT = 8;
export const EDITORIAL_REACTION_COUNT = 16;
const LANGUAGES = ['zh-CN', 'zh-TW', 'en'];
const stories = new Map(STORIES.map(story => [story.id, story]));
const row = (cn, tw, en) => [cn, tw, en];
const select = (rows, language, index) => rows[index][LANGUAGES.indexOf(language)];
const quote = (text, language) => language === 'zh-TW' ? `「${text}」` : `“${text}”`;
const fill = (template, values) => template.replace(/\{(q|date|title)\}/g, (_, key) => values[key]);

const MOMENT_LEADS = [
  [
    "你留下一句：{q}。",
    "你留下一句：{q}。",
    "You left a line: {q}."
  ],
  [
    "{q}。我今天先想起的，是你留下的这句。",
    "{q}。我今天先想起的，是你留下的這句。",
    "{q}. Those were the words of yours that came to mind first today."
  ],
  [
    "我本来想给小册子的封皮添一点花纹，读到你留下的{q}，那个小打算便先搁在一旁。",
    "我本來想給小冊子的封皮添一點花紋，讀到你留下的{q}，那個小打算便先擱在一旁。",
    "I had meant to add a pattern to my notebook cover. Reading your words, {q}, I let that small plan wait."
  ],
  [
    "有句话让我多看了一眼：{q}。是你今天留下的小事。",
    "有句話讓我多看了一眼：{q}。是你今天留下的小事。",
    "One line caught my attention: {q}. It was the small thing you left today."
  ],
  [
    "我今天的一个小念头，是从{q}这句话起的。",
    "我今天的一個小念頭，是從{q}這句話起的。",
    "A small thought of mine began with these words today: {q}."
  ],
  [
    "回想今天时，你留下的{q}先浮了上来。",
    "回想今天時，你留下的{q}先浮了上來。",
    "When I thought back over today, your words came to mind first: {q}."
  ],
  [
    "你今天留下{q}。我从头读了一遍，又停在自己留意的那几个字上。",
    "你今天留下{q}。我從頭讀了一遍，又停在自己留意的那幾個字上。",
    "You left {q} today. I read it through, then paused over the few words that had caught my attention."
  ],
  [
    "我原本给自己排了点小打算，今天你留下{q}，它们便暂时往旁边让了让。",
    "我原本給自己排了點小打算，今天你留下{q}，它們便暫時往旁邊讓了讓。",
    "I had a few small plans of my own. When I read the line you left today, {q}, they could step aside for a moment."
  ]
];

const REACTIONS = [
  [
    "我忽然有点好奇，等自己的见闻集写完，会有多厚。想给它量一量，又发现连下一页写什么都还没想好。那把尺子只好先留在心里，暂时派不上用场。",
    "我忽然有點好奇，等自己的見聞集寫完，會有多厚。想給它量一量，又發現連下一頁寫什麼都還沒想好。那把尺子只好先留在心裡，暫時派不上用場。",
    "I wondered how thick my own journal might become. I almost measured it in my head, then remembered I had not decided what to put on the next page. My imaginary ruler will have to wait."
  ],
  [
    "风铃，还是一扇小窗？我又替自己的册子挑起封面图案。两种都舍不得划掉，想了半天，干脆先各画一个。等真的画出来，也许就不用在心里选这么久。",
    "風鈴，還是一扇小窗？我又替自己的冊子挑起封面圖案。兩種都捨不得劃掉，想了半天，乾脆先各畫一個。等真的畫出來，也許就不用在心裡選這麼久。",
    "A chime, or a little window? I was choosing a cover design for my notebook again. Rather than cross either out, I decided to draw both first. Perhaps the pictures would make the choice easier."
  ],
  [
    "袖口有一小块翻进去了，我把它慢慢理出来。指尖沿着那道折痕摸了一下，倒像走过一座很小的山脊。看了好一会儿，才把手放回身前。",
    "袖口有一小塊翻進去了，我把它慢慢理出來。指尖沿著那道折痕摸了一下，倒像走過一座很小的山脊。看了好一會兒，才把手放回身前。",
    "A little corner of my cuff had folded inward. I eased it out and traced the crease with a fingertip, like following a tiny ridge. I looked for a while before resting my hands again."
  ],
  [
    "我在心里试着画一朵玫瑰，画到一半，倒更像一团卷起来的面条。我自己先笑了一下。那朵还没画出来的玫瑰，暂时就不拿给谁看了。",
    "我在心裡試著畫一朵玫瑰，畫到一半，倒更像一團捲起來的麵條。我自己先笑了一下。那朵還沒畫出來的玫瑰，暫時就不拿給誰看了。",
    "I tried drawing a rose in my head. Halfway through, it looked more like a curl of noodles, and I smiled to myself. That unwritten rose need not be shown to anyone just yet."
  ],
  [
    "尾巴慢慢绕到我自己脚边，差一点又把我圈在里面。我给它挪了个舒服的位置，它却还想弯回去。折腾完这一小段，我低头看看，倒像身边多了一个逗号。",
    "尾巴慢慢繞到我自己腳邊，差一點又把我圈在裡面。我給它挪了個舒服的位置，它卻還想彎回去。折騰完這一小段，我低頭看看，倒像身邊多了一個逗號。",
    "My tail curled round my feet until I was almost inside its loop. I moved it aside, but it tried to curl back. When it finally settled, it looked rather like a comma beside me."
  ],
  [
    "我把翅膀轻轻舒开一点，再收回身侧。哪一边先收，总觉得有点不一样，便换了个顺序试试。最后倒不是哪种更整齐，只是肩膀终于找到了舒服的位置。",
    "我把翅膀輕輕舒開一點，再收回身側。哪一邊先收，總覺得有點不一樣，便換了個順序試試。最後倒不是哪種更整齊，只是肩膀終於找到了舒服的位置。",
    "I opened my wings a little, then folded them back. It felt different depending on which side settled first, so I tried the other order. At last my shoulders found a comfortable position."
  ],
  [
    "我想起见习时替旧书换书签，挑了很久颜色，忘了先看书有多厚。裁好的那截短了一点，只能重新量。如今再想起来，那截小小的书签倒比书名还清楚。",
    "我想起見習時替舊書換書籤，挑了很久顏色，忘了先看書有多厚。裁好的那截短了一點，只能重新量。如今再想起來，那截小小的書籤倒比書名還清楚。",
    "As an apprentice, I once spent so long choosing a bookmark color that I forgot to measure the book. The piece I cut was too short. I remember that little strip more clearly than the title now."
  ],
  [
    "我想在自己的扉页上画一串很小的风铃。第一笔先画绳子，还是铃身？本来是个很小的打算，想了好一会儿，倒还没画下第一笔。先让它在心里挂着吧。",
    "我想在自己的扉頁上畫一串很小的風鈴。第一筆先畫繩子，還是鈴身？本來是個很小的打算，想了好一會兒，倒還沒畫下第一筆。先讓它在心裡掛著吧。",
    "I want a tiny wind chime on my notebook flyleaf. The string first, or the bell? Such a small plan, yet I have not drawn the first stroke. I will let it hang in my imagination for now."
  ],
  [
    "别处的风铃，也和书库门外那串一个声音吗？这个问题忽然冒了出来。我想在心里学一声，越学越觉得不像，最后只好先把那段熟悉的声音留着。",
    "別處的風鈴，也和書庫門外那串一個聲音嗎？這個問題忽然冒了出來。我想在心裡學一聲，越學越覺得不像，最後只好先把那段熟悉的聲音留著。",
    "Do chimes elsewhere sound like the ones outside the library? I tried to hear an imitation in my head, but it only sounded less convincing. I kept the familiar sound instead."
  ],
  [
    "我给自己选了两本想看的书，厚的那本和薄的那本都摆在心里。想了半天，先选薄的。那本厚书的题目却还惦记着，只好答应自己，下次再轮到它。",
    "我給自己選了兩本想看的書，厚的那本和薄的那本都擺在心裡。想了半天，先選薄的。那本厚書的題目卻還惦記著，只好答應自己，下次再輪到它。",
    "I had two books in mind, one thick and one thin. After some thought, I chose the thin one first. The thicker book still had its title in my thoughts, so I promised it a turn another time."
  ],
  [
    "袖边在手背上轻轻蹭了一下，我低头才看见那道浅浅的褶。若沿着它一路画下去，倒很像一条弯弯的河。我用指尖走到尽头，又让袖口慢慢垂回去。",
    "袖邊在手背上輕輕蹭了一下，我低頭才看見那道淺淺的褶。若沿著它一路畫下去，倒很像一條彎彎的河。我用指尖走到盡頭，又讓袖口慢慢垂回去。",
    "My cuff brushed the back of my hand. Looking down, I noticed a faint fold like a winding river. I followed it to the end with a fingertip, then let the fabric fall back."
  ],
  [
    "我差一点给自己起个很厉害的称号，想了想，倒被自己逗笑了。真写出来，大概会比名字还长。先算了，平时叫霜铃，听起来就很顺耳。",
    "我差一點給自己起個很厲害的稱號，想了想，倒被自己逗笑了。真寫出來，大概會比名字還長。先算了，平時叫霜鈴，聽起來就很順耳。",
    "I nearly invented an impressive title for myself, then laughed at the thought. Written out, it would probably be longer than my name. Shuangling sounds quite enough for everyday use."
  ],
  [
    "尾尖绕成一个小弯，又自己慢慢松开。我试着让它停在刚才的位置，总还差一点。看着看着，倒忘了为什么一定要它弯得一模一样，便让它照自己的样子待着。",
    "尾尖繞成一個小彎，又自己慢慢鬆開。我試著讓它停在剛才的位置，總還差一點。看著看著，倒忘了為什麼一定要它彎得一模一樣，便讓它照自己的樣子待著。",
    "My tail tip made a little curve, then slowly loosened. I tried to bring it back to the same shape, never quite exactly. Before long I forgot why it had to match, and let it settle as it wished."
  ],
  [
    "我换了个松一些的姿势，翅膀也舒服地贴回身侧。原来刚才一直端得太正，连自己都没察觉。这回不重新摆了，先试试这样能安安稳稳待多久。",
    "我換了個鬆一些的姿勢，翅膀也舒服地貼回身側。原來剛才一直端得太正，連自己都沒察覺。這回不重新擺了，先試試這樣能安安穩穩待多久。",
    "I found a looser posture and rested my wings at my sides. Apparently I had been sitting very straight without noticing. This time I left things as they were, to see how comfortably I could stay."
  ],
  [
    "书库最上面那层架子，我从前总要先仰头看一眼，才决定搬哪一摞。明明目录就在手边，还是习惯亲眼看看书脊。如今再想那排书，倒先想起自己踮起的脚。",
    "書庫最上面那層架子，我從前總要先仰頭看一眼，才決定搬哪一摞。明明目錄就在手邊，還是習慣親眼看看書脊。如今再想那排書，倒先想起自己踮起的腳。",
    "At the library, I used to look up at the highest shelf before choosing a stack. The catalogue was right beside me, but I still wanted to see the spines. Now I first remember standing on tiptoe."
  ],
  [
    "下次整理自己的小册子，我想把旧书签换个位置。只是往外露多少，还得拿在手里试试。现在先不替它量好了，免得真正夹进去时，又和想的一点不一样。",
    "下次整理自己的小冊子，我想把舊書籤換個位置。只是往外露多少，還得拿在手裡試試。現在先不替它量好了，免得真正夾進去時，又和想的一點不一樣。",
    "Next time I arrange my notebook, I want to try the bookmark in another place. How far it should show will need a real try. I will not measure it in my head and then be surprised when it sits differently."
  ]
];

const QUIET_REACTIONS = [
  [
    "我把那个还没想明白的小问题留在心里，今天先不往下追。安静待一会儿，也不用有新的打算。",
    "我把那個還沒想明白的小問題留在心裡，今天先不往下追。安靜待一會兒，也不用有新的打算。",
    "I let a small unanswered question stay in my mind. I could sit quietly for a while without making another plan."
  ],
  [
    "我把手边的小事往后放了放，先不选下一件。原先想好的一点安排，也可以由我自己缓一缓。",
    "我把手邊的小事往後放了放，先不選下一件。原先想好的一點安排，也可以由我自己緩一緩。",
    "I set the small things at hand aside instead of choosing the next one. My own arrangements could wait a little."
  ],
  [
    "我慢慢把袖口放平，手便安稳地搁下。只做这一点小动作，没有接着忙别的。",
    "我慢慢把袖口放平，手便安穩地擱下。只做這一點小動作，沒有接著忙別的。",
    "I slowly settled my cuff and rested my hands. After that small movement, I did not busy them with anything else."
  ],
  [
    "我让自己的神情慢慢平静下来，安静待着。没有特意找新的事情做。",
    "我讓自己的神情慢慢平靜下來，安靜待著。沒有特意找新的事情做。",
    "I let my expression settle and stayed quietly, without finding something else to do."
  ],
  [
    "我把尾巴收在身侧，留出安稳的位置。随后就这样待着，没有再让它绕来绕去。",
    "我把尾巴收在身側，留出安穩的位置。隨後就這樣待著，沒有再讓它繞來繞去。",
    "I rested my tail beside me and settled in place, letting it stay still for a while."
  ],
  [
    "翅膀慢慢收回舒服的位置。我把姿势放松下来，在这里安安静静待了一会儿。",
    "翅膀慢慢收回舒服的位置。我把姿勢放鬆下來，在這裡安安靜靜待了一會兒。",
    "My wings settled into a comfortable position. I relaxed my posture and stayed quietly for a while."
  ],
  [
    "我想起在书库安静待着的时候。那时手边也可以暂时没有别的事，只由自己慢慢坐一会儿。",
    "我想起在書庫安靜待著的時候。那時手邊也可以暫時沒有別的事，只由自己慢慢坐一會兒。",
    "I remembered sitting quietly in the library. There could be nothing at hand to attend to, only a little while to sit."
  ],
  [
    "我把自己那个小打算留到以后再做。今天先不把每一件事都往前赶。",
    "我把自己那個小打算留到以後再做。今天先不把每一件事都往前趕。",
    "I left a small plan of my own for another time, without pushing everything ahead today."
  ],
  [
    "心里有一件想知道的小事，我还没替它找答案。先由它留着，再想一会儿。",
    "心裡有一件想知道的小事，我還沒替它找答案。先由它留著，再想一會兒。",
    "There was one small thing I wondered about. I had no answer yet, and could let it stay that way a little longer."
  ],
  [
    "原本要做的那件小事，我决定先放在原处。这次不另外挑一件来替它。",
    "原本要做的那件小事，我決定先放在原處。這次不另外挑一件來替它。",
    "I decided to leave my small task where it was, without choosing another to take its place."
  ],
  [
    "指尖碰到袖边时，我才把手慢慢放好。那点小小的动作做完，我便没有再忙别的。",
    "指尖碰到袖邊時，我才把手慢慢放好。那點小小的動作做完，我便沒有再忙別的。",
    "My fingers reached my cuff, then slowly came to rest. After that small movement, I left my hands still."
  ],
  [
    "我把过分端着的神情松开一点，静静待在这里。这一会儿，连自己的小打算也没往前排。",
    "我把過分端著的神情鬆開一點，靜靜待在這裡。這一會兒，連自己的小打算也沒往前排。",
    "I eased out of my overly formal expression and stayed quietly. Even my own small plans could wait."
  ],
  [
    "我让尾尖挨着身侧停好，自己也安稳下来。没有别的安排，就先这样待着。",
    "我讓尾尖挨著身側停好，自己也安穩下來。沒有別的安排，就先這樣待著。",
    "I settled my tail against my side and grew still. With nothing else arranged, I simply stayed."
  ],
  [
    "我换了个松一些的姿势，没有再刻意坐直。手边的小事还在原处，暂时不动。",
    "我換了個鬆一些的姿勢，沒有再刻意坐直。手邊的小事還在原處，暫時不動。",
    "I found a less formal posture instead of sitting so straight. The small things at hand could stay where they were."
  ],
  [
    "书库也有过这样安静的片刻。我记得自己当时把书搁在手边，没有再翻下一页。",
    "書庫也有過這樣安靜的片刻。我記得自己當時把書擱在手邊，沒有再翻下一頁。",
    "There were quiet moments like this in the library. I remembered leaving a book beside me, without turning another page."
  ],
  [
    "自己的打算先收在心里，等过一会儿再看看。现在就留在这里，不另外找一件事情填进来。",
    "自己的打算先收在心裡，等過一會兒再看看。現在就留在這裡，不另外找一件事情填進來。",
    "I kept my own plans in mind for later. For now, I stayed here without finding another task to fill the moment."
  ]
];

const BREAD_REACTIONS = new Map([
  [0, row('我本来只想问名字，想了想，连你为什么喜欢这一种也想知道。可我不想把一块面包问成书库里的登记表，便先忍住了。等哪天聊起吃的，再问吧。到时候我尽量只问一句。', '我本來只想問名字，想了想，連你為什麼喜歡這一種也想知道。可我不想把一塊麵包問成書庫裡的登記表，便先忍住了。等哪天聊起吃的，再問吧。到時候我盡量只問一句。', 'First I wanted its name, then the reason you liked it. I did not want to turn a piece of bread into a library form, so I kept quiet. When we happen to talk about food, I will try to ask just one question.')],
  [8, row('圆的，还是长的？这次我先猜起了面包的样子，两个答案都没有把握。自己的好奇心倒已经悄悄排在一旁，等着哪天聊起吃的。到时先问形状吧，名字只好排在后面。', '圓的，還是長的？這次我先猜起了麵包的樣子，兩個答案都沒有把握。自己的好奇心倒已經悄悄排在一旁，等著哪天聊起吃的。到時先問形狀吧，名字只好排在後面。', 'Round, or long? I guessed at the shape of the bread without settling on either. My curiosity was waiting for a chance to talk about food. The shape first, I think; its name will have to wait its turn.')],
]);

const THREE_LINES_REACTIONS = new Map([
  [0, row('我有点想问，你翻到那个题目时，会先想到什么。不过我还没有问，自己的问题已经绕回了那三行。它们明明是我写的，到了今天，倒像是等着让我重新认识一次。', '我有點想問，你翻到那個題目時，會先想到什麼。不過我還沒有問，自己的問題已經繞回了那三行。它們明明是我寫的，到了今天，倒像是等著讓我重新認識一次。', 'I almost asked what the title made you think of. Before I asked, my thoughts had returned to those three lines. I wrote them myself, yet today they seemed to be waiting for me to meet them again.')],
  [1, row('我有点想替当年的自己解释几句，想了想，又觉得那三行放在那里也没什么不好。若真要选，我还是留着原来的字。如今的我大概能写得更长，却未必能写回当时的样子。', '我有點想替當年的自己解釋幾句，想了想，又覺得那三行放在那裡也沒什麼不好。若真要選，我還是留著原來的字。如今的我大概能寫得更長，卻未必能寫回當時的樣子。', 'I wanted to put in a word for myself back then. But I would keep those three lines as they were. I could probably write more now, without quite finding my way back to the person who wrote them.')],
  [3, row('想到当年的自己，我有一点想笑。明明刚出门时什么都想写，坐下来却反复换开头。还没写满一页，自己先认真得像要编一整套目录。如今再想那副神情，脸也有一点热。', '想到當年的自己，我有一點想笑。明明剛出門時什麼都想寫，坐下來卻反覆換開頭。還沒寫滿一頁，自己先認真得像要編一整套目錄。如今再想那副神情，臉也有一點熱。', 'I almost smiled at myself back then. Everything seemed worth writing, yet I kept changing the opening, as solemn as though I were compiling a whole catalogue. Remembering that expression still warmed my face a little.')],
  [6, row('那时的我连空白都要翻来覆去看，像能从里面核对出一个答案。可书库里那份没有写完的手稿，明明也一直好好留着。想起自己拿着那三行发愁的样子，我倒先不知该替谁辩解了。', '那時的我連空白都要翻來覆去看，像能從裡面核對出一個答案。可書庫裡那份沒有寫完的手稿，明明也一直好好留著。想起自己拿著那三行發愁的樣子，我倒先不知該替誰辯解了。', 'I used to inspect even the blank space, as though it might yield an answer. Yet the unfinished manuscript in the library had always been kept safely. Remembering my worry over three lines, I hardly knew whom to defend.')],
  [7, row('要是哪天真把那本旧册子拿出来，得先把笔藏好。初次写旅记时，我咬着笔杆想了半天，也没多想出几个字。那些坑坑洼洼的牙印，倒比我当时的字迹还容易认。', '要是哪天真把那本舊冊子拿出來，得先把筆藏好。初次寫旅記時，我咬著筆桿想了半天，也沒多想出幾個字。那些坑坑窪窪的牙印，倒比我當時的字跡還容易認。', 'If I ever bring out that old notebook, I will have to hide the pen first. I chewed dents into it without finding many more words. The tooth marks would be easier to recognize than my handwriting.')],
  [9, row('我一度想把那段旧事讲得更从容些，结果越想越像在替自己辩解。还是算了。刚出门时的我就是那样，抱着一本很新的册子，对着三行字犹豫。我不替她重新排练一次了。', '我一度想把那段舊事講得更從容些，結果越想越像在替自己辯解。還是算了。剛出門時的我就是那樣，抱著一本很新的冊子，對著三行字猶豫。我不替她重新排練一次了。', 'I nearly tried to tell the old story more gracefully, then found myself making excuses. I will leave that version of me alone: holding a very new notebook, hesitating over three lines.')],
  [15, row('下一次翻那本旧册子，我想看看后来接上去的那一段。三行之后，也许还能认出当初犹豫过的笔迹。不过在那以前，要先想好怎样把那支被咬过的笔收得不那么显眼。', '下一次翻那本舊冊子，我想看看後來接上去的那一段。三行之後，也許還能認出當初猶豫過的筆跡。不過在那以前，要先想好怎樣把那支被咬過的筆收得不那麼顯眼。', 'Next time I open the old notebook, I want to see the lines that came after. First, though, I need to decide where to put that chewed pen so it will not be quite so noticeable.')],
]);

const STORY_CONTEXT = {
  'name-under-the-chimes': row('看见这个题目，我又想到名字里那一声风铃。', '看見這個題目，我又想到名字裡那一聲風鈴。', 'The title brought back the chime carried in my name.'),
  'the-rose-keepsake': row('那是见习结束时收到的玫瑰，连同出错的旧事一起留着。', '那是見習結束時收到的玫瑰，連同出錯的舊事一起留著。', 'That rose came at the end of my training, mistakes and all.'),
  'bookmark-within-reach': row('故事里那枚书签，最后还是放回了别人顺手的位置。', '故事裡那枚書籤，最後還是放回了別人順手的位置。', 'The bookmark in that story ended up where the copyist could reach it.'),
  'space-for-tomorrow': row('那里面写着我刚出门时，日记只写了三行的事。', '那裡面寫著我剛出門時，日記只寫了三行的事。', 'That was the story of my first travel entry, only three lines long.'),
  'window-light': row('那个下午，我没把借来的目录一口气核对到底。', '那個下午，我沒把借來的目錄一口氣核對到底。', 'That afternoon, I left the borrowed catalogue partway through.'),
  'first-travel-entry': row('想起初次出门的本子，我还是记得那一小段弯线。', '想起初次出門的本子，我還是記得那一小段彎線。', 'I still remember the little curved line in that first notebook.'),
};

const QUIET_LEADS = [
  [
    "今天我没有给自己安排太多事。想到一半的那个小念头，还安安静静留在心里。",
    "今天我沒有給自己安排太多事。想到一半的那個小念頭，還安安靜靜留在心裡。",
    "I made few plans for myself today. A small, unfinished thought stayed quietly with me."
  ],
  [
    "我今天没给自己排太多事。小册子搁在手边，就这样安静待着。",
    "我今天沒給自己排太多事。小冊子擱在手邊，就這樣安靜待著。",
    "I had few things arranged for myself today. My notebook lay beside me, and I stayed quietly."
  ],
  [
    "我有一个很小的打算，却还没有决定什么时候做。先这样待着，也不妨碍。",
    "我有一個很小的打算，卻還沒有決定什麼時候做。先這樣待著，也不妨礙。",
    "I had one very small plan, without deciding when to try it. It could wait while I stayed here."
  ],
  [
    "想起自己以前在书库静坐的样子，今天也不忙着挪动什么。",
    "想起自己以前在書庫靜坐的樣子，今天也不忙著挪動什麼。",
    "I remembered sitting quietly in the library. Today I did not hurry to move anything about, either."
  ],
  [
    "自己的小事还在原处。今天我想先放一放，安静地待一小会儿。",
    "自己的小事還在原處。今天我想先放一放，安靜地待一小會兒。",
    "My own small tasks were where I left them. I wanted to let them wait and stay quietly for a while."
  ],
  [
    "我想给自己的扉页留一点空白，暂时也不决定将来画什么。",
    "我想給自己的扉頁留一點空白，暫時也不決定將來畫什麼。",
    "I wanted a little blank space on my flyleaf, without deciding what I might draw there later."
  ],
  [
    "我先把自己的小事放在一边。站一会儿，坐一会儿，都由自己慢慢挑。",
    "我先把自己的小事放在一邊。站一會兒，坐一會兒，都由自己慢慢挑。",
    "I set my own little tasks aside. Standing a while or sitting a while, I could choose in my own time."
  ],
  [
    "今天有一小会儿，我什么也没给自己安排。自己的小打算，也留在心里歇着。",
    "今天有一小會兒，我什麼也沒給自己安排。自己的小打算，也留在心裡歇著。",
    "For a little while today, I arranged nothing for myself. Even my small plans could rest in my mind."
  ]
];

const EVENT_LEADS = {
  reply: [
  [
    "你给{date}那一页补了一句：{q}。",
    "你給{date}那一頁補了一句：{q}。",
    "You added a line to the page for {date}: {q}."
  ],
  [
    "{q}。今天读到这句，我又想起{date}那一页。",
    "{q}。今天讀到這句，我又想起{date}那一頁。",
    "{q}. Reading this line today brought the page for {date} to mind."
  ],
  [
    "我原本想做点自己的小事。你给{date}那一页补的{q}，又让我停了一会儿。",
    "我原本想做點自己的小事。你給{date}那一頁補的{q}，又讓我停了一會兒。",
    "I had a small task of my own in mind. Your addition to the page for {date}, {q}, made me pause a little."
  ],
  [
    "今天你接着{date}那一页，留下{q}。",
    "今天你接著{date}那一頁，留下{q}。",
    "You continued the page for {date} with these words today: {q}."
  ],
  [
    "我先想到那句{q}。是你给{date}那一页添上的话。",
    "我先想到那句{q}。是你給{date}那一頁添上的話。",
    "This line came to mind first: {q}. You added it to the page for {date}."
  ],
  [
    "回想今天时，我想起你给{date}那一页接了{q}。",
    "回想今天時，我想起你給{date}那一頁接了{q}。",
    "Thinking back over today, I remembered your adding {q} to the page for {date}."
  ],
  [
    "{date}那一页又有了你的一句{q}。我也有了一点自己的小念头。",
    "{date}那一頁又有了你的一句{q}。我也有了一點自己的小念頭。",
    "The page for {date} had another line from you: {q}. I had a small thought of my own, too."
  ],
  [
    "这次我从{date}那一页说起。你给它补了{q}。",
    "這次我從{date}那一頁說起。你給它補了{q}。",
    "This time I begin with the page for {date}. You added these words to it: {q}."
  ]
],
  bookmark: [
  [
    "你为{q}留了书签。",
    "你為{q}留了書籤。",
    "You left a bookmark for {q}."
  ],
  [
    "{q}，今天有了你留下的书签。",
    "{q}，今天有了你留下的書籤。",
    "{q} had a bookmark from you today."
  ],
  [
    "我原本在想自己的小事。今天你给{q}留了书签，我也有了一点新念头。",
    "我原本在想自己的小事。今天你給{q}留了書籤，我也有了一點新念頭。",
    "I had been thinking of my own small affairs. You left a bookmark for {q} today, and I had a new thought, too."
  ],
  [
    "今天你给{q}留了个书签。我先想到这件小事。",
    "今天你給{q}留了個書籤。我先想到這件小事。",
    "You left a bookmark for {q} today. That small thing came to mind first."
  ],
  [
    "我先看见你给{q}留下的书签。自己的小打算，便先往后放了一点。",
    "我先看見你給{q}留下的書籤。自己的小打算，便先往後放了一點。",
    "I noticed your bookmark for {q}. My own little plans could move back a place."
  ],
  [
    "今天若只说一处，我想从你给{q}留的书签说起。",
    "今天若只說一處，我想從你給{q}留的書籤說起。",
    "If I begin with one thing today, it is your bookmark for {q}."
  ],
  [
    "你留给{q}的书签还在。我想到它，自己的小念头也跟着转了一圈。",
    "你留給{q}的書籤還在。我想到它，自己的小念頭也跟著轉了一圈。",
    "You left a bookmark for {q}. Thinking of it, I found my own small thoughts wandering a little, too."
  ],
  [
    "说起今天，我想起你给{q}留过书签。自己的小事，倒也有了一点新的打算。",
    "說起今天，我想起你給{q}留過書籤。自己的小事，倒也有了一點新的打算。",
    "Thinking of today, I remembered your bookmark for {q}. I also had a small new plan of my own."
  ]
],
  focus: [
  [
    "今天一段专注计时走到了头。",
    "今天一段專注計時走到了頭。",
    "A focus timer reached its end today."
  ],
  [
    "计时停下的时候，我也给自己腾出了一小会儿。今天那段专注走完了。",
    "計時停下的時候，我也給自己騰出了一小會兒。今天那段專注走完了。",
    "When the timer stopped, I left a little while for myself, too. That stretch of focus ended today."
  ],
  [
    "我原本惦记自己的小事。今天一段专注计时结束，我便先停了一会儿。",
    "我原本惦記自己的小事。今天一段專注計時結束，我便先停了一會兒。",
    "I had a small matter of my own on my mind. When a focus timer ended today, I paused for a while."
  ],
  [
    "今天结束了一段专注计时。我想在这之后，先做一点自己的小事。",
    "今天結束了一段專注計時。我想在這之後，先做一點自己的小事。",
    "A focus timer finished today. Afterward, I wanted to attend to one small thing of my own."
  ],
  [
    "我想起今天那个走到终点的计时。它走完一段专注，我也留在这里。",
    "我想起今天那個走到終點的計時。它走完一段專注，我也留在這裡。",
    "I thought of the timer that reached its end today. A stretch of focus finished, and I stayed here."
  ],
  [
    "一段专注今天结束了。我的小打算还在原处，这次可以慢慢挑。",
    "一段專注今天結束了。我的小打算還在原處，這次可以慢慢挑。",
    "A stretch of focus ended today. My own small plans were still there, waiting to be chosen."
  ],
  [
    "今天的专注计时走完一段，我自己的念头也跟着松了下来。",
    "今天的專注計時走完一段，我自己的念頭也跟著鬆了下來。",
    "A focus timer ran its course today. My own thoughts unwound a little, too."
  ],
  [
    "我记得今天有一段专注计时结束。再想起这一刻时，我正好也有自己的小打算。",
    "我記得今天有一段專注計時結束。再想起這一刻時，我正好也有自己的小打算。",
    "I remembered a focus timer ending today. Thinking back to it, I had a small plan of my own as well."
  ]
],
  round: [
  [
    "今天有一轮对话在这里收了尾。",
    "今天有一輪對話在這裡收了尾。",
    "A conversation turn came to a close here today."
  ],
  [
    "对话结束一轮，我仍在这边待着。自己的小事，倒有一点新的打算。",
    "對話結束一輪，我仍在這邊待著。自己的小事，倒有一點新的打算。",
    "A conversation turn ended, and I stayed here. I had a small new plan for something of my own."
  ],
  [
    "我原本想做一件自己的小事。今天一轮对话告一段落，我便又想了想那件小事。",
    "我原本想做一件自己的小事。今天一輪對話告一段落，我便又想了想那件小事。",
    "I had a small task of my own in mind. When a conversation turn ended today, I thought about it again."
  ],
  [
    "今天那轮对话结束时，我没有离开，安静待在这里。",
    "今天那輪對話結束時，我沒有離開，安靜待在這裡。",
    "When that conversation turn ended today, I stayed quietly here."
  ],
  [
    "回想今天，先浮上来的是一轮对话收尾的那一刻。",
    "回想今天，先浮上來的是一輪對話收尾的那一刻。",
    "Thinking back over today, the end of a conversation turn came to mind first."
  ],
  [
    "今天有一轮对话结束了。我自己的事情还没决定，倒不妨慢慢来。",
    "今天有一輪對話結束了。我自己的事情還沒決定，倒不妨慢慢來。",
    "A conversation turn ended today. I had not chosen my own next small task, and could take my time."
  ],
  [
    "一轮对话今天告一段落，我也安静地待了一会儿。",
    "一輪對話今天告一段落，我也安靜地待了一會兒。",
    "A conversation turn ended today, and I stayed quietly for a while."
  ],
  [
    "我记得今天一轮对话收尾。等再回想起来，自己的念头已经拐到别处去了。",
    "我記得今天一輪對話收尾。等再回想起來，自己的念頭已經拐到別處去了。",
    "I remembered a conversation turn ending today. By the time I thought of it again, my own thoughts had wandered elsewhere."
  ]
],
};

const STORY_LEADS = [
  [
    "今天你翻到了《{title}》。",
    "今天你翻到了《{title}》。",
    "You turned to “{title}” today."
  ],
  [
    "《{title}》这几个字，今天又在我心里转了一圈。你翻到了它。",
    "《{title}》這幾個字，今天又在我心裡轉了一圈。你翻到了它。",
    "The title “{title}” turned over in my mind again today. You had opened the story."
  ],
  [
    "我想起故事里的那个自己，是因为今天你翻到了《{title}》。",
    "我想起故事裡的那個自己，是因為今天你翻到了《{title}》。",
    "Your turning to “{title}” today brought the version of me in that story to mind."
  ],
  [
    "今天你翻到的《{title}》，让我先想起里面一个小地方。",
    "今天你翻到的《{title}》，讓我先想起裡面一個小地方。",
    "“{title}”, the story you turned to today, reminded me of one small detail."
  ],
  [
    "轮到回想今天时，我想起你翻到了《{title}》。",
    "輪到回想今天時，我想起你翻到了《{title}》。",
    "When I thought back over today, I remembered your turning to “{title}”."
  ],
  [
    "你今天翻到了《{title}》。那个旧故事，倒让我有了一点新的小念头。",
    "你今天翻到了《{title}》。那個舊故事，倒讓我有了一點新的小念頭。",
    "You turned to “{title}” today. That old story left me with a small new thought."
  ],
  [
    "我原本没在想这段旧事。今天你翻到《{title}》，它便又回到心里来。",
    "我原本沒在想這段舊事。今天你翻到《{title}》，它便又回到心裡來。",
    "I had not been thinking of this old story. Your turning to “{title}” today brought it back to mind."
  ],
  [
    "《{title}》。今天你翻到这个题目，我倒有一点像又见到过去的自己。",
    "《{title}》。今天你翻到這個題目，我倒有一點像又見到過去的自己。",
    "“{title}”. Your turning to it today felt a little like meeting my past self again."
  ]
];

const FAVORITE_LEADS = [
  [
    "今天你收藏了《{title}》。",
    "今天你收藏了《{title}》。",
    "You saved “{title}” as a favorite today."
  ],
  [
    "《{title}》今天进了你的收藏。由我讲出自己的旧事，和知道你把它留下，好像还是有点不一样。",
    "《{title}》今天進了你的收藏。由我講出自己的舊事，和知道你把它留下，好像還是有點不一樣。",
    "“{title}” joined your favorites today. Telling my own old story felt a little different from knowing you had kept it."
  ],
  [
    "我想起故事里的那个自己，是因为今天你收藏了《{title}》。",
    "我想起故事裡的那個自己，是因為今天你收藏了《{title}》。",
    "Your saving “{title}” as a favorite today brought the version of me in that story to mind."
  ],
  [
    "今天你把《{title}》收进收藏。我先想起里面一个小地方。",
    "今天你把《{title}》收進收藏。我先想起裡面一個小地方。",
    "You saved “{title}” as a favorite today. I first remembered one small detail."
  ],
  [
    "我先想到今天进了你收藏的《{title}》。故事说的是过去，自己的反应倒还在眼前。",
    "我先想到今天進了你收藏的《{title}》。故事說的是過去，自己的反應倒還在眼前。",
    "I thought of “{title}”, which you saved as a favorite today. The story was in the past; my own reaction was quite present."
  ],
  [
    "今天说起《{title}》，是因为你把它收藏了。那个旧故事，又在我心里转了一圈。",
    "今天說起《{title}》，是因為你把它收藏了。那個舊故事，又在我心裡轉了一圈。",
    "I thought of “{title}” because you saved it as a favorite today. The old story turned over in my mind again."
  ],
  [
    "你今天收藏了《{title}》。我原本没在想这段旧事，看见题目，便又想起里面那个自己。",
    "你今天收藏了《{title}》。我原本沒在想這段舊事，看見題目，便又想起裡面那個自己。",
    "You saved “{title}” as a favorite today. I had not been thinking of it, but its title brought my past self to mind."
  ],
  [
    "《{title}》。这段自己的旧事，今天进了你的收藏。",
    "《{title}》。這段自己的舊事，今天進了你的收藏。",
    "“{title}”. This old story of mine joined your favorites today."
  ]
];

const INTERACTION_LEADS = {
  click: [
    row('今天你轻轻点了点我。我倒没有预先想好，一声小招呼该怎样回应才自然。', '今天你輕輕點了點我。我倒沒有預先想好，一聲小招呼該怎樣回應才自然。', 'You gave me a little tap today. I had not worked out a natural answer to such a small hello.'),
    row('是今天你轻轻点我的那一下，让我想起自己有时把招呼也想得太郑重。', '是今天你輕輕點我的那一下，讓我想起自己有時把招呼也想得太鄭重。', 'Your little tap today reminded me how solemnly I sometimes think about a greeting.'),
    row('我原本正在想自己的小事，今天你也轻轻点了点我。那点小心思便暂时往旁边站了站。', '我原本正在想自己的小事，今天你也輕輕點了點我。那點小心思便暫時往旁邊站了站。', 'I had a small thought of my own. You also gave me a little tap today, and that thought could step aside for a moment.'),
    row('今天你轻轻点了点我。我想回应，又觉得不用为这样一个小招呼准备很长的话。', '今天你輕輕點了點我。我想回應，又覺得不用為這樣一個小招呼準備很長的話。', 'You gave me a little tap today. I wanted to answer, without preparing a long speech for such a small hello.'),
    row('我先想到今天你轻轻点我的那一下。等想清楚怎样说，自己的回应倒已经绕了个弯。', '我先想到今天你輕輕點我的那一下。等想清楚怎樣說，自己的回應倒已經繞了個彎。', 'I thought of your little tap today. By the time I considered how to answer, my thoughts had taken a small detour.'),
    row('要挑一个小小的招呼说起，今天你确实轻轻点过我。我也有自己的一点回应。', '要挑一個小小的招呼說起，今天你確實輕輕點過我。我也有自己的一點回應。', 'One little greeting comes to mind: you gave me a tap today. I had a small response of my own.'),
    row('今天你轻轻点了点我。我想起书库门边那些简短的招呼，也在想自己的话能不能再平常一点。', '今天你輕輕點了點我。我想起書庫門邊那些簡短的招呼，也在想自己的話能不能再平常一點。', 'You gave me a little tap today. I thought of the brief greetings by the library door, and wondered whether I could sound less formal.'),
    row('我没预先选好一个回答。今天你轻轻点我的小招呼，倒让我有了一点自己的念头。', '我沒預先選好一個回答。今天你輕輕點我的小招呼，倒讓我有了一點自己的念頭。', 'I had not chosen a reply beforehand. Your little tap today left me with a thought of my own.'),
  ],
  drag: [
    row('今天你替我换了个位置。自己的小打算，也跟着一起挪了过来。', '今天你替我換了個位置。自己的小打算，也跟著一起挪了過來。', 'You moved me to another spot today. My own small plans came along with me.'),
    row('换了个位置，是今天你我之间的一件小事。你替我挪过来，我也有了一点自己的念头。', '換了個位置，是今天你我之間的一件小事。你替我挪過來，我也有了一點自己的念頭。', 'A change of place was one small thing between us today. You moved me, and I had a thought of my own.'),
    row('我原本正在琢磨自己的事，今天你也替我换了个位置。那个念头倒还留在我心里。', '我原本正在琢磨自己的事，今天你也替我換了個位置。那個念頭倒還留在我心裡。', 'I had been considering something of my own. You also moved me to another spot today. The thought stayed with me.'),
    row('今天你替我换了个位置。我想接一句话，又觉得不用把这件小事说得很郑重。', '今天你替我換了個位置。我想接一句話，又覺得不用把這件小事說得很鄭重。', 'You moved me to another spot today. I almost said something, then decided it needed no solemn speech.'),
    row('我先想到今天你替我换位置的那件小事。自己的回应没有马上成句子，倒先在心里绕了一会儿。', '我先想到今天你替我換位置的那件小事。自己的回應沒有馬上成句子，倒先在心裡繞了一會兒。', 'I thought of your moving me today. My response did not become a sentence at once; it wandered in my head for a while.'),
    row('今天若先说一件小事，我想起的是你替我换过位置。我的小打算也跟着留在了这里。', '今天若先說一件小事，我想起的是你替我換過位置。我的小打算也跟著留在了這裡。', 'If I begin with one small thing today, it is your moving me to another spot. My little plans came along with me.'),
    row('今天你替我换了个位置。我原本想到一半的那件小事，还慢慢留在心里。', '今天你替我換了個位置。我原本想到一半的那件小事，還慢慢留在心裡。', 'You moved me to another spot today. A small thought I had left halfway through stayed with me.'),
    row('我没有准备好一句回应，今天你却替我换了个位置。想说的话暂时还留在我心里。', '我沒有準備好一句回應，今天你卻替我換了個位置。想說的話暫時還留在我心裡。', 'I had no reply prepared when you moved me today. What I might say stayed in my head for a little longer.'),
  ],
};

const GRAPHEMES = new Intl.Segmenter('zh', { granularity: 'grapheme' });
function shortText(value) {
  const parts = [...GRAPHEMES.segment(value)].map(item => item.segment);
  return parts.slice(0, 18).join('') + (parts.length > 18 ? '…' : '');
}
const NEGATIVE = /去世|過世|过世|死亡|葬|生病|受伤|受傷|疼|痛苦|失去|难过|難過|哭|喪|丧|分手|离婚|離婚|抑郁|抑鬱|不想活|糟|失败|失敗|难受|難受|住院|生气|生氣|讨厌|討厭|没买|沒買|买不到|買不到|不喜欢|不喜歡|告别|告別|\b(?:died|death|funeral|grief|illness|hospital|hurt|sad|lost|depressed|suicide|failed|dislike)\b/i;
const POSITIVE_BREAD = /(?:喜欢|喜歡).{0,8}(?:面包|麵包)|(?:面包|麵包).{0,8}(?:喜欢|喜歡)|\b(?:favorite|favourite)\s+bread\b/i;
const NEGATED_BREAD = /[不没沒未無无]|\b(?:not|never|no|cannot|can't|couldn't|don't|doesn't|didn't)\b/i;
const positiveBread = fact => typeof fact.text === 'string' && POSITIVE_BREAD.test(fact.text) && !NEGATIVE.test(fact.text) && !NEGATED_BREAD.test(fact.text);

function eventTitle(fact, language, opening, quietInteraction, closing) {
  const l = LANGUAGES.indexOf(language);
  if (fact.kind === 'moment' || fact.kind === 'reply') {
    if (positiveBread(fact) && closing % 8 === 0) return row('先忍住一个问题', '先忍住一個問題', 'Just One Question')[l];
    return quote(shortText(fact.text), language);
  }
  if (fact.kind === 'bookmark') return row(
    fact.action === 'resolved' ? '这回先放下' : fact.action === 'revisited' ? '又见面了，书签' : '先留在手边',
    fact.action === 'resolved' ? '這回先放下' : fact.action === 'revisited' ? '又見面了，書籤' : '先留在手邊',
    fact.action === 'resolved' ? 'Set Aside for Now' : fact.action === 'revisited' ? 'Hello Again, Bookmark' : 'Kept Within Reach',
  )[l];
  if (fact.kind === 'story') return fact.storyId === 'space-for-tomorrow' ? row('那三行', '那三行', 'Those Three Lines')[l] : stories.get(fact.storyId).title[language];
  if (fact.kind === 'focus') return row('计时停下以后', '計時停下以後', 'When the Timer Ended')[l];
  if (fact.kind === 'round') return row('我还在这里', '我還在這裡', 'Still Here')[l];
  return quietInteraction ? row('自己的小打算', '自己的小打算', 'Small Plans of My Own')[l] : fact.action === 'drag'
    ? row('念头也跟着来了', '念頭也跟著來了', 'The Thought Came Along')[l]
    : row('一个小招呼', '一個小招呼', 'A Little Hello')[l];
}

/** Select only prewritten project prose. Never read user files or infer a mood. */
export function renderEditorialScene(fact, language, { opening, closing, quietInteraction = false }) {
  if (!LANGUAGES.includes(language) || !Number.isInteger(opening) || opening < 0 || opening >= EDITORIAL_OPENING_COUNT ||
      !Number.isInteger(closing) || closing < 0 || closing >= EDITORIAL_REACTION_COUNT) throw new TypeError('invalid-editorial-selector');
  const l = LANGUAGES.indexOf(language);
  const values = {q: quote(fact.text ?? '', language), date: fact.sourceDate ?? '', title: stories.get(fact.storyId)?.title[language] ?? ''};
  let template;
  if (fact.kind === 'moment') template = select(MOMENT_LEADS, language, opening);
  else if (fact.kind === 'reply') template = select(EVENT_LEADS.reply, language, opening);
  else if (fact.kind === 'bookmark') {
    template = select(EVENT_LEADS.bookmark, language, opening);
    if (fact.action === 'resolved') template = select([
      row('今天你把{q}那张书签标为告一段落。我在心里念了一遍，又慢慢念了一遍。', '今天你把{q}那張書籤標為告一段落。我在心裡念了一遍，又慢慢念了一遍。', 'You marked the bookmark for {q} as settled for now. I turned that small phrase over in my mind.'),
      row('{q}，你把这张书签标为告一段落。这个说法很轻，我在心里念了一遍。', '{q}，你把這張書籤標為告一段落。這個說法很輕，我在心裡念了一遍。', '{q}: you marked this bookmark as settled for now. There was something gentle about that phrase; I turned it over in my mind.'),
      row('我原本在想自己的小事。你把{q}那张书签标为告一段落，也让我换了个念头。', '我原本在想自己的小事。你把{q}那張書籤標為告一段落，也讓我換了個念頭。', 'I had been thinking of my own affairs. Your marking {q} as settled for now gave me another thought.'),
      row('今天你为{q}那张书签选了告一段落。我想接一句话，又没有马上开口。', '今天你為{q}那張書籤選了告一段落。我想接一句話，又沒有馬上開口。', 'You chose to mark {q} as settled for now today. I almost answered, but did not speak at once.'),
      row('我先想到你把{q}那张书签标为告一段落这件事。自己的回应还没准备好。', '我先想到你把{q}那張書籤標為告一段落這件事。自己的回應還沒準備好。', 'I thought of your marking {q} as settled for now. My own reply was not quite ready.'),
      row('今天先从{q}那张书签说起吧。你把它标为告一段落，我的念头也暂时停在这里。', '今天先從{q}那張書籤說起吧。你把它標為告一段落，我的念頭也暫時停在這裡。', 'I will begin with the bookmark for {q} today. You marked it as settled for now, and I paused over that choice.'),
      row('你把{q}那张书签标为告一段落。我先想到这件事，又有了一点自己的小打算。', '你把{q}那張書籤標為告一段落。我先想到這件事，又有了一點自己的小打算。', 'You marked the bookmark for {q} as settled for now. Thinking of it brought a little plan of my own to mind.'),
      row('我没先排好要说的话，今天你却已把{q}那张书签标为告一段落。自己的念头可以再慢一点。', '我沒先排好要說的話，今天你卻已把{q}那張書籤標為告一段落。自己的念頭可以再慢一點。', 'I had no reply arranged when you marked {q} as settled for now today. My own thoughts could take their time.'),
    ], language, opening);
    // Revisited status remains literal; do not infer new progress or completion.
    if (fact.action === 'revisited') template = row('今天你再次打开了{q}那张书签。', '今天你再次打開了{q}那張書籤。', 'You reopened the bookmark for {q} today.')[l] + (language === 'en' ? ' ' : '') + select(QUIET_LEADS, language, opening);
  } else if (fact.kind === 'story') {
    if (!stories.has(fact.storyId)) throw new TypeError('invalid-editorial-story');
    template = select(fact.action === 'favorite' ? FAVORITE_LEADS : STORY_LEADS, language, opening) + (language === 'en' ? ' ' : '') + STORY_CONTEXT[fact.storyId][l];
  } else if (fact.kind === 'interaction') template = select(quietInteraction ? QUIET_LEADS : INTERACTION_LEADS[fact.action], language, opening);
  else if (fact.kind === 'focus' || fact.kind === 'round') template = select(EVENT_LEADS[fact.kind], language, opening);
  else throw new TypeError('invalid-editorial-fact-kind');
  let reaction = (quietInteraction || NEGATIVE.test(fact.text ?? '') ? QUIET_REACTIONS : REACTIONS)[closing][l];
  if (fact.kind === 'moment' && positiveBread(fact) && BREAD_REACTIONS.has(closing)) reaction = BREAD_REACTIONS.get(closing)[l];
  if (fact.kind === 'story' && fact.storyId === 'space-for-tomorrow' && THREE_LINES_REACTIONS.has(closing)) reaction = THREE_LINES_REACTIONS.get(closing)[l];
  return {title: eventTitle(fact, language, opening, quietInteraction, closing), lead: fill(template, values), reaction};
}
