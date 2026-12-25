/* The IDs match the approved asset manifest, and never change with the UI language.
   The first two entries for each mood are its primary pair. */
const moods = [
 ['💼','上班/上学','Work / class','今天工位和课桌都归我看着。','I’m covering your desk today.'],
 ['🍚','干饭','Hungry','先别管全世界，趁热吃。','The world can wait. Eat first.'],
 ['🌧️','emo','Feeling low','今天不开心也算全勤。','Showing up sad still counts.'],
 ['🎭','社交','Social','今天想躲起来，还是想闪亮登场？','Hiding today, or stealing the show?'],
 ['🌙','熬夜','Up late','再不睡，月亮都要收你房租了。','The moon is about to charge you rent.'],
 ['🤪','发疯','Unhinged','今天的理智我替你请假了。','I called in sick for your sanity.']
]
const deck = [
 ['work','下班蛙','Clock-Out Frog','准点开溜','临时开会','Clocking out','Last-minute calls',
  '我扛走了工位上唯一的绿植。现在，办公室里连个活物都没了，快跑！','祝你刚合上电脑，老板就失去语言功能，明天九点自动恢复。','我把拖堂和加班一起栽进花盆了。放心，没浇水。',
  'I took the office plant. Last living thing out, turn off the lights!','May your boss go silent the moment you close your laptop. Until nine, at least.','I planted overrun classes and overtime in my pot. Relax. I won’t water them.'],
 ['punch','出拳蛙','Punch Frog','勇敢说不','反复内耗','Saying no','Overthinking',
  '这一掌把你的待办拍成了已办。问就是我办的。','谁又给你画大饼？我一拳给它打成肉夹馍，趁热。','我把所有的“在吗”都打回去了。今天只收“钱已到账”。',
  'One palm strike and your to-do list is done. If anyone asks, I did it.','Someone offered you empty promises? I punched them into a hot sandwich.','I knocked every “Got a sec?” out of your inbox. Only deposits get through.'],
 ['eat','干饭蛙','Rice Bowl Frog','再添一碗','饭后称重','Seconds','The scale',
  '祝你夹到的每一块姜，咬下去都是鸡腿肉。这是我能给的最高祝福。','你只管加饭，长出来的小肚子寄给我，我这儿还能塞。','我替你的减肥计划请了年假。鸡腿说它现在就来上班。',
  'May every suspicious bit of ginger turn out to be chicken. My highest blessing.','Have seconds. Mail me the extra belly. I still have room.','I gave your diet the day off. The chicken drumstick is clocking in.'],
 ['drink','吨吨蛙','Big Gulp Frog','吨吨补水','硬咽委屈','Hydration','Swallowing stress',
  '坏情绪已兑水稀释，吨吨两口，明早全给它冲走。','这桶装的是好运。别客气，你拿杯子来，我直接给你换个桶。','今天谁再让你多喝热水，我就把这桶水派去跟他谈谈。',
  'Bad feelings diluted. Two big gulps and they’ll be gone by morning.','This jug is full of luck. Keep your little cup. You get the whole barrel.','Next person who says “just drink water” gets a visit from this jug.'],
 ['lie','躺平蛙','Horizontal Frog','原地躺平','自我检讨','Lying flat','Self-criticism',
  '什么都没干？你明明在用身体阻止床单飞走，辛苦了。','躺平申请已通过。请继续保持这个角度，地球会带着你往前转。','今天先不振作了，我把你那份力气存成定期，睡醒连本带息还你。',
  'Did nothing? You kept the sheets from flying away. Great work.','Permission to lie flat granted. The planet will keep you moving.','I put your energy in a savings account. Wake up with interest.'],
 ['peek','惊鸿一瞥蛙','Side-Eye Frog','偷偷观察','脑补剧情','A quick peek','Inventing drama',
  '我替你往明天瞥了一眼。好消息在门口，还害羞，不敢敲门。','刚才路过你钱包，里面有张大钞正在招手。我没敢惊动它。','你以为好运没看见你？它刚刚偷偷回了三次头。',
  'I peeked into tomorrow. Good news is at your door, too shy to knock.','A crisp bill waved from your wallet. I tiptoed past so I wouldn’t scare it.','Think luck walked right past? It looked back at you three times.'],
 ['shy','社恐蛙','Shy Frog','安静独处','被迫团建','Quiet time','Forced small talk',
  '我戳了两下手指，替你取消了不想去的局。想见的人倒是刚好有空。','祝你和喜欢的人一起发呆，半小时没话说，也不觉得尴尬。','那句打了又删的话，我帮你保管。就等对方先发来一句“想你啦”。',
  'Two finger taps. Awkward plans canceled—and your favorite person happens to be free.','May you share a whole half hour of silence with your crush and love every second.','I saved the text you kept deleting. Let them be the first to say “I miss you.”'],
 ['party','显眼包蛙','Photobomb Frog','闪亮登场','偷偷隐身','Stealing the show','Hiding away',
  '借过借过！我把你的脸挤进了对方的梦里，还是超清特写。','今天你负责出镜，我负责让全场的闪光灯都对准你。','对方说想要一点私人空间。我看了下，刚好够放一张你的大头照。',
  'Scoot over! I slipped your face into their dream. Full HD close-up.','You handle the pose. I’ll point every spotlight in town your way.','They asked for personal space. Perfect size for your giant portrait.'],
 ['late','熬夜蛙','Night Owl Frog','早点收工','再刷一条','Logging off','One more scroll',
  '我把你的黑眼圈做成了降噪耳机。现在，全世界都不许吵你睡觉。','你先睡，我替你盯着屏幕。万一它自己把活干完了呢？','月亮托我转告你，它有夜班补贴，你有吗？快去睡！',
  'Your dark circles are noise-canceling headphones now. Sleep in peace.','Go to bed. I’ll stare at your screen in case the work finishes itself.','The moon gets a night-shift bonus. Do you? Off to bed!'],
 ['bed','赖床蛙','Snooze Frog','回笼觉','连环闹钟','Five more minutes','Multiple alarms',
  '我跟闹钟谈好了。它负责响，我负责装没听见，你负责接着梦。','被窝刚刚点名，你满勤。奖励一次没有时限的“再睡五分钟”。','今天的早起名额我替你用掉了，你安心睡到自然饿。',
  'The alarm rings, I ignore it, you keep dreaming. Deal?','Perfect attendance in bed. Your reward is five more minutes with no deadline.','I used up your early start for you. Sleep until your stomach wakes you.'],
 ['laugh','狂笑蛙','Cackle Frog','放声大笑','强装正经','Cackling','A straight face',
  '你的疯，我懂。快帮我扶一下脑袋，刚才笑得差点滚到明年。','祝你的快乐跟我肚子一样鼓，一戳就漏一地哈哈哈哈哈！','我笑到双手抱头，烦恼以为我要发功，连夜搬走了。',
  'I get your chaos. Hold my head. I nearly laughed it into next year.','May your joy swell like my belly. One poke and laughter spills everywhere!','I laughed so hard your worries thought I was casting a spell. They moved out.'],
 ['stuck','卡住蛙','Stuck Frog','用力吸气','硬挤进去','A deep breath','Forcing a fit',
  '我卡在花环里没关系。祝你卡里的钱也卡住，只进不出。','倒霉事都卡在这圈里了。你先走，我再吸口气就能出来。','今年的破事到我肚子这儿就堵死了。前方畅通，请放心撒欢！',
  'I’m stuck in a wreath. May your money get stuck in your account too. Deposits only.','I trapped your bad luck in this wreath. Go on, I just need one more deep breath.','My belly blocked the whole traffic jam of bad luck. All clear up ahead!'],
 ['santa','圣诞奶蛙','Santa Frog','拆礼物','掏烟囱','Opening gifts','Chimney sweeping',
  '圣诞老人堵在路上了，奶蛙代班钻烟囱——然后卡住了。礼物已经先掉进你袜子里啦，快拉它一把！','我翻过礼物清单了。你想要的那栏，圣诞老人写了个“全选”。','今晚烟囱堵了别慌，是我背着你的愿望，卡在幸福的入口。',
  'Santa’s stuck in traffic. I took his shift and got stuck in the chimney! Your gift made it into your stocking. Give me a tug!','I checked Santa’s list. Next to your wishes he wrote “Select all.”','Chimney clogged? That’s me, stuck under the weight of your wishes.'],
 ['money','来财蛙','Cash Frog','查收进账','冲动清仓','Checking deposits','Impulse buys',
  '听见没？那是你的余额在偷偷练习，怎么把小数点往右挪两位。','我冲着取款机喊了声你的名字。它激动得开始撒钱了。','祝你钱包胖到扣不上，体重秤从此只用来称钱。',
  'Hear that? Your balance is practicing moving the decimal two places right.','I shouted your name at the ATM. It got excited and started throwing money.','May your wallet burst open and your scales only ever weigh cash.'],
 ['god','奶神','Angel Frog','许个小愿','委屈自己','Making a wish','Selling yourself short',
  '今天可以什么都不做。云朵我铺软了，光环借你当枕头。','我在云上给你开了个小灶。掉下来的每颗星星，都是偏心你的证据。','愿望收到了。我把它夹在翅膀里，绕过排队的人悄悄送去实现。',
  'You can do nothing today. I fluffed the cloud. Use my halo as a pillow.','I pulled a few strings upstairs. Every falling star is proof I play favorites.','Your wish is tucked under my wing. I’m sneaking it to the front of the line.'],
 ['relax','放空蛙','Sea Breeze Frog','吹吹海风','想太多','A sea breeze','Spiraling',
  '脑袋先清空一会儿，海风来过了，没用的烦恼它都顺走了。','我跟海浪说好了，它拍岸就行，你今天不用拍板。','这块石头还坐得下一个你。我们比比谁先把烦恼忘干净。',
  'Take a brain break. The sea breeze just ran off with all your junk thoughts.','The waves can do all the crashing today. You don’t have to.','There’s room for two on this rock. First one to forget their worries wins.']
]
/* ===== v2 玩法数据：三蛙签阵角色标签 / 合签搭档词 / 天选 CP / 小剧场事件 / 印章 ===== */
const roles = {
 work:{zh:['准点开溜','再撑五分钟','连盆端走绿植'],en:['I’m clocking out on time','just five more minutes','take the office plant home']},
 punch:{zh:['勇敢说不','反复内耗','一拳打飞大饼'],en:['just say no','overthink it five times','punch the empty promises away']},
 eat:{zh:['再添一碗','饭后称重','连姜都吃光'],en:['one more bowl','please hide the scale','eat every last bit']},
 drink:{zh:['吨吨补水','硬咽委屈','把坏情绪冲走'],en:['just hydrate','swallow it down','flush the bad mood away']},
 lie:{zh:['原地躺平','自我检讨','用身体压住床单'],en:['I’m lying flat','am I being lazy?','hold the sheets down with your body']},
 peek:{zh:['只是路过','脑补八十集','偷偷回头三次'],en:['just passing by','imagining episode eighty','glance back three times']},
 shy:{zh:['我都行','想躲回被窝','低头猛戳手指'],en:['I’m fine with anything','please let me hide at home','poke your fingers and say nothing']},
 party:{zh:['低调低调','快看我！','挤进镜头比耶'],en:['oh, I’m blending in','LOOK AT ME!','squeeze into the frame with a peace sign']},
 late:{zh:['马上睡觉','再刷一条','顶着黑眼圈守夜'],en:['going to bed now','one more scroll','guard the night with dark circles']},
 bed:{zh:['这就起床','再睡五分钟','一巴掌拍停闹钟'],en:['I’m getting up','five more minutes','smack the alarm off']},
 laugh:{zh:['我受过专业训练','憋不住了','笑得滚到明年'],en:['I won’t laugh, trust me','I’m about to crack','laugh all the way into next year']},
 stuck:{zh:['我进得去','吸气收肚子','卡在花环里晃脚'],en:['I can fit','suck it in, belly','get wedged in the wreath, feet wiggling']},
 santa:{zh:['圣诞老人堵车了','这一单必须送到','卡在烟囱里晃脚'],en:['Santa’s stuck in traffic','this delivery must go through','get stuck in the chimney, feet wiggling']},
 money:{zh:['钱乃身外之物','快查收进账','对着 ATM 大喊让它撒钱'],en:['money is just a number','check that deposit RIGHT NOW','yell at the ATM until it rains cash']},
 god:{zh:['一切随缘','偷偷许愿','把愿望加急送达'],en:['whatever will be, will be','make a silent wish','fast-track it to the front of the line']},
 relax:{zh:['没想什么','其实想太多','灵魂已飞去海边'],en:['nothing on my mind','actually overthinking everything','mentally moved to the seaside']}
}
const comboTag = {
 work:{zh:'准点开溜',en:'sneaks out on time'}, punch:{zh:'一拳打飞大饼',en:'punches empty promises'},
 eat:{zh:'狂炫两大碗',en:'inhales two big bowls'}, drink:{zh:'吨吨灌奶茶',en:'chugs milk tea'},
 lie:{zh:'原地躺平',en:'lies completely flat'}, peek:{zh:'偷偷瞥一眼',en:'takes a sneaky peek'},
 shy:{zh:'低头戳手指',en:'pokes their fingers quietly'}, party:{zh:'抢镜比耶',en:'photobombs with a peace sign'},
 late:{zh:'熬夜守月亮',en:'stays up with the moon'}, bed:{zh:'拍停闹钟',en:'smacks the alarm off'},
 laugh:{zh:'笑到打鸣',en:'laughs till they wheeze'}, stuck:{zh:'卡在花环里',en:'gets wedged in a wreath'},
 santa:{zh:'钻烟囱送礼',en:'delivers via chimney'}, money:{zh:'喊 ATM 撒钱',en:'makes the ATM rain cash'},
 god:{zh:'头顶光环许愿',en:'wishes with a halo'}, relax:{zh:'去海边吹风',en:'chills by the sea'}
}
const specialCP = [
 {a:'shy',b:'party',title:{zh:'一个敢闪，一个敢躲',en:'Shine & Hide'},line:{zh:'你负责发光，我负责躲在你身后。',en:'You shine; I’ll hide right behind you.'}},
 {a:'money',b:'lie',title:{zh:'躺赢',en:'Lazy Rich'},line:{zh:'一个负责暴富，一个负责躺好。',en:'One gets rich; the other lies flat.'}},
 {a:'late',b:'bed',title:{zh:'昼夜颠倒二人组',en:'Day & Night Duo'},line:{zh:'一个舍不得睡，一个起不来床。',en:'One won’t sleep; one can’t get up.'}},
 {a:'punch',b:'stuck',title:{zh:'能动手就别卡着',en:'Punch It Loose'},line:{zh:'卡住了？让出拳蛙一拳打通。',en:'Stuck? One punch clears the way.'}},
 {a:'eat',b:'drink',title:{zh:'干湿分离',en:'Meal & Milk Tea'},line:{zh:'一个负责吃，一个负责吨吨灌下肚。',en:'One eats; the other washes it down.'}},
 {a:'laugh',b:'shy',title:{zh:'你一笑，TA 就找地缝',en:'Laugh & Blush'},line:{zh:'你一笑，TA 就想找地缝；可你偏偏只对着 TA 笑。',en:'Your laugh makes them want to hide—yet you only laugh for them.'}},
 {a:'peek',b:'party',title:{zh:'暗中观察 × 高调出场',en:'Spotlight & Side-Eye'},line:{zh:'一个在角落看穿一切，一个在聚光灯下抢走所有镜头。',en:'One sees everything from the corner; one steals every spotlight.'}},
 {a:'santa',b:'stuck',title:{zh:'烟囱难兄难弟',en:'Stuck Bros'},line:{zh:'一个卡在烟囱，一个卡在花环，谁也别笑谁。',en:'One’s stuck in the chimney, one in the wreath. Nobody laughs.'}},
 {a:'god',b:'relax',title:{zh:'云上躺平',en:'Cloud Nine'},line:{zh:'一个负责显灵，一个负责放空，愿望自己会实现。',en:'One blesses, one zones out; wishes sort themselves out.'}},
 {a:'work',b:'late',title:{zh:'一个想下班，一个不想睡',en:'Clock-Out vs. Night Owl'},line:{zh:'下班蛙已经抱走绿植，熬夜蛙还在给月亮交房租。',en:'Clock-Out Frog took the plant; Night Owl is still paying rent to the moon.'}},
 {a:'eat',b:'lie',title:{zh:'吃饱躺平',en:'Full & Flat'},line:{zh:'一个负责填满，一个负责躺好。',en:'One fills you up; one keeps you horizontal.'}},
 {a:'god',b:'money',title:{zh:'财神显灵',en:'Wish & Wire'},line:{zh:'一个许愿，一个打款，到账声音请查收。',en:'One takes the wish; one sends the transfer.'}}
]
const stamps = {
 bestie:{zh:'最佳损友',en:'Best Bud'}, quiet:{zh:'安静是福',en:'Quiet Is Bliss'},
 brave:{zh:'今日勇气可嘉',en:'Certificate of Courage'}, rich:{zh:'财运亨通',en:'Money Magnet'},
 night:{zh:'守夜冠军',en:'Night Watch Champ'}, chill:{zh:'躺平认证',en:'Certified Horizontal'},
 lol:{zh:'蚌埠住了',en:'Can’t Hold It In'}
}
const luckGrades = {
 S:{title:{zh:'天选欧皇',en:'Chosen by Luck'},desc:{zh:'几乎没重复，这棵树是被幸运亲过的。',en:'Barely any dupes—luck clearly picked this tree.'}},
 A:{title:{zh:'欧气傍身',en:'Lucky Charm'},desc:{zh:'小欧一把，手气在线。',en:'A little lucky—and the odds were on your side.'}},
 B:{title:{zh:'正常人类',en:'Certified Human'},desc:{zh:'不欧不非，稳稳点亮。',en:'Not lucky, not cursed—just a steady, solid light-up.'}},
 C:{title:{zh:'非酋本酋',en:'Chief of the Unlucky'},desc:{zh:'糖比蛙多，但树还是亮了。',en:'More candy than frogs—but the tree still lit up!'}}
}
const events = [
 {id:'chimney',title:{zh:'烟囱救援',en:'Chimney Rescue'},
  scene:{zh:'{0}卡在烟囱里，只露出两只小脚，一蹬一蹬。',en:'{0} is wedged in the chimney. Only two little feet are kicking in the air.'},
  options:[
   {label:{zh:'抓住脚把它拔出来',en:'Grab the feet and pull'},hint:{zh:'奶糖 +2',en:'+2 milk candies'},effect:{sugar:2}},
   {label:{zh:'先拍照发推',en:'Take a photo first'},hint:{zh:'盖「最佳损友」章 · 下次摇一摇必出惊喜盒，且隐藏概率翻倍',en:'Stamp: Best Bud · next shake is a Surprise Box with double secret odds'},effect:{stamp:'bestie',hidden:true}},
   {label:{zh:'挠它脚心，让它把礼物全震下来',en:'Tickle its feet until goodies fall out'},hint:{zh:'免费多拆一盒',en:'One free extra box'},effect:{free:true}}
  ]},
 {id:'sing',title:{zh:'{0}被点名',en:'{0} Gets Called On'},
  scene:{zh:'{0}被拉去唱圣诞歌，话筒被塞进了你手里。',en:'{0} is dragged up to sing, and the mic lands in your hands.'},
  options:[
   {label:{zh:'把话筒塞给{1}',en:'Hand the mic to {1}'},hint:{zh:'下次摇一摇必出心愿盒，且必出未拥有（优先当前状态）',en:'Next shake is a Heart Box that guarantees a new frog (your mood first)'},effect:{heart:true}},
   {label:{zh:'拉{0}躲进礼物堆',en:'Pull {0} behind the gifts'},hint:{zh:'奶糖 +1 · 盖「安静是福」章',en:'+1 milk candy · Stamp: Quiet Is Bliss'},effect:{sugar:1,stamp:'quiet'}},
   {label:{zh:'替它上台吼一嗓子',en:'Take the stage yourself'},hint:{zh:'签阵幸运数字 +1 · 盖「今日勇气可嘉」章',en:'Pact lucky number +1 · Stamp: Certificate of Courage'},effect:{lucky:1,stamp:'brave'}}
  ]},
 {id:'moneyrain',title:{zh:'{0}在摇树',en:'{0} Shakes the Tree'},
  scene:{zh:'{0}抱着树猛摇：“我算过了，摇下来的都是钱！”',en:'{0} is shaking the tree: “I did the math—it’s raining money!”'},
  options:[
   {label:{zh:'跟着一起摇',en:'Shake it with them'},hint:{zh:'免费多拆一盒',en:'One free extra box'},effect:{free:true}},
   {label:{zh:'劝它冷静，先把钱存好',en:'Tell them to save it first'},hint:{zh:'奶糖 +2',en:'+2 milk candies'},effect:{sugar:2}},
   {label:{zh:'拍下它撒钱的名场面',en:'Film the money rain'},hint:{zh:'签阵幸运数字 +1 · 盖「财运亨通」章',en:'Pact lucky number +1 · Stamp: Money Magnet'},effect:{lucky:1,stamp:'rich'}}
  ]},
 {id:'latechat',title:{zh:'凌晨三点的群消息',en:'3 A.M. Group Chat'},
  scene:{zh:'{0}在群里连发十条：“有人吗？没有我待会儿再问。”',en:'{0} sends ten messages in a row: “Anyone up? I’ll ask again later.”'},
  options:[
   {label:{zh:'没收它的手机',en:'Confiscate the phone'},hint:{zh:'下次摇一摇必出心愿盒，且必出未拥有（优先当前状态）',en:'Next shake is a Heart Box that guarantees a new frog (your mood first)'},effect:{heart:true}},
   {label:{zh:'陪它聊到天亮',en:'Chat with them till dawn'},hint:{zh:'签阵幸运数字 +1 · 盖「守夜冠军」章',en:'Pact lucky number +1 · Stamp: Night Watch Champ'},effect:{lucky:1,stamp:'night'}},
   {label:{zh:'转发给{1}，让它明天再回',en:'Forward it all to {1}'},hint:{zh:'奶糖 +2',en:'+2 milk candies'},effect:{sugar:2}}
  ]},
 {id:'hammock',title:{zh:'花环吊床',en:'Wreath Hammock'},
  scene:{zh:'{0}把圣诞花环当成了吊床，{1}也想挤进去。',en:'{0} mistook the wreath for a hammock. {1} wants in too.'},
  options:[
   {label:{zh:'再塞一个抱枕进去',en:'Add another pillow'},hint:{zh:'奶糖 +2',en:'+2 milk candies'},effect:{sugar:2}},
   {label:{zh:'先把{1}救出来',en:'Rescue {1} first'},hint:{zh:'免费多拆一盒',en:'One free extra box'},effect:{free:true}},
   {label:{zh:'你也跟着躺进去',en:'Squeeze in yourself'},hint:{zh:'签阵幸运数字 +1 · 盖「躺平认证」章',en:'Pact lucky number +1 · Stamp: Certified Horizontal'},effect:{lucky:1,stamp:'chill'}}
  ]},
 {id:'list',title:{zh:'礼物清单',en:'The List'},
  scene:{zh:'{0}偷看了一眼礼物清单，发现你的名字后面被写了两个字。',en:'{0} peeked at the list. Next to your name, someone wrote two words.'},
  options:[
   {label:{zh:'凑近看写了什么',en:'Lean in to read it'},hint:{zh:'下次摇一摇必出惊喜盒，且隐藏概率翻倍',en:'Next shake is a Surprise Box with double secret odds'},effect:{hidden:true}},
   {label:{zh:'假装没看见',en:'Pretend you saw nothing'},hint:{zh:'奶糖 +1 · 签阵幸运数字 +1',en:'+1 milk candy · Pact lucky number +1'},effect:{sugar:1,lucky:1}},
   {label:{zh:'偷偷把自己的名字再描粗一遍',en:'Bold your name on the list'},hint:{zh:'下次摇一摇必出心愿盒，且必出未拥有（优先当前状态）',en:'Next shake is a Heart Box that guarantees a new frog (your mood first)'},effect:{heart:true}}
  ]},
 {id:'snowball',title:{zh:'雪球埋伏',en:'Snowball Ambush'},
  scene:{zh:'{0}躲在树后，举着一个雪球瞄准路过的你。',en:'{0} is hiding behind the tree, aiming a snowball at you.'},
  options:[
   {label:{zh:'先发制人，反手丢回去',en:'Return fire!'},hint:{zh:'免费多拆一盒',en:'One free extra box'},effect:{free:true}},
   {label:{zh:'蹲下躲开，顺手捡起雪球里的奶糖',en:'Duck and grab the candies inside'},hint:{zh:'奶糖 +2',en:'+2 milk candies'},effect:{sugar:2}},
   {label:{zh:'张开嘴把雪球吃掉',en:'Eat the snowball'},hint:{zh:'签阵幸运数字 +1 · 盖「今日勇气可嘉」章',en:'Pact lucky number +1 · Stamp: Certificate of Courage'},effect:{lucky:1,stamp:'brave'}}
  ]},
 {id:'quiz',title:{zh:'{0}的提问',en:'{0} Asks'},
  scene:{zh:'{0}清了清嗓子，认真地问：“回答我，今天你最想要什么？”',en:'{0} clears their throat and asks: “Answer me—what do you want most today?”'},
  options:[
   {label:{zh:'暴富',en:'Get rich'},hint:{zh:'签阵幸运数字 +2',en:'Pact lucky number +2'},effect:{lucky:2}},
   {label:{zh:'睡个好觉',en:'A good night’s sleep'},hint:{zh:'下次摇一摇必出心愿盒，且必出未拥有（优先当前状态）',en:'Next shake is a Heart Box that guarantees a new frog (your mood first)'},effect:{heart:true}},
   {label:{zh:'什么都不干',en:'Absolutely nothing'},hint:{zh:'免费多拆一盒',en:'One free extra box'},effect:{free:true}}
  ]},
 {id:'talent',special:true,showcase:true,art:'naidou',
  title:{zh:'只正经三秒的天鹅湖',en:'Swan Lake, Three Seconds of Grace'},
  caption:{zh:'《天鹅湖》 表演者：奶豆',en:'“Swan Lake” · Starring: Naidou'},
  options:[
   {fx:'clap',icon:'👏',effect:{sugar:2},
    label:{zh:'鼓掌',en:'Applause'},hint:{zh:'奶糖 +2',en:'+2 milk candies'},
    cheer:{zh:'掌声把奶糖震下来了！',en:'The applause shook two candies loose!'}},
   {fx:'photo',icon:'📸',effect:{lucky:1},
    label:{zh:'拍照',en:'Snapshot'},hint:{zh:'取景抓拍 · 幸运 +1',en:'Viewfinder · Lucky +1'},
    cheer:{zh:'咔嚓！看看拍到了什么。',en:'Click! Let’s see what you caught.'}},
   {fx:'encore',icon:'📣',effect:{free:true},
    label:{zh:'喊安可',en:'Encore!'},hint:{zh:'免费多拆一盒',en:'One free extra box'},
    cheer:{zh:'安可！返场再来一个！',en:'Encore! One more round!'}}
  ]}
]
