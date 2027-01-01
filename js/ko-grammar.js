/* Корейская грамматика внутри слов: разбор фразы на части под примером и «конструкция дня» в занятии.
   Знакомые конструкции хранятся в ko_grammar: {id:{l,d,n}} — ступень, день повторения, день знакомства.
   Подключать после ko-words.js и ko-forms.js, до dict-folders.js и dict-day.js. */
(function(){
  if(!window.EW||window.DICT_LANG!=='ko'||!window.KO_JAMO)return;
  var jamo=window.KO_JAMO,KEY='ko_grammar',GAPS=[1,3,7,14,30];
  /* порядок = порядок знакомства: от частого к редкому. t — как выглядит, m — что значит, h — что запомнить */
  var G=[
    ['obj','을 / 를','що? кого? — на це спрямована дія','Після приголосного 을 (물을), після голосного 를 (커피를).'],
    ['subj','이 / 가','хто? що? — той, хто робить, або те, про що повідомляють','Після приголосного 이 (물이), після голосного 가 (커피가).'],
    ['have','있어요 / 없어요','є / немає','Одна пара на все: «є час», «немає грошей», «вдома», «не вдома».'],
    ['yo','-아요 / -어요','ввічливе закінчення: роблю, робиш, робить','Дієслово не змінюється за особами: хто робить, зрозуміло з розмови. 하다 перетворюється на 해요.'],
    ['cop','이에요 / 예요','це …, є …','Ставиться одразу після іменника: 학생이에요, 친구예요.'],
    ['loc','에','де (перебуває)? куди? коли?','Місце, де щось є, мета шляху і час: 집에 (вдома, додому), 아침에 (вранці).'],
    ['past','-았어요 / -었어요','минулий час','Шукай ㅆ унизу складу: 가요 (іду) → 갔어요 (пішов).'],
    ['topic','은 / 는','«щодо…» — тема розмови, іноді протиставлення','Після приголосного 은, після голосного 는: 저는 … = «щодо мене, то …».'],
    ['pls','-세요','ввічливе прохання або повага до співрозмовника','앉으세요 — «сідайте». У запитанні: 어디 가세요? — «куди ви йдете?»'],
    ['locv','에서','де (роблять)? звідки?','에 — де перебуває, 에서 — де щось роблять: 집에 있어요, але 집에서 먹어요.'],
    ['neg','안','не','Ставиться перед дієсловом: 가요 (іду) → 안 가요 (не йду).'],
    ['mod','-는 / -ㄴ / -ㄹ','який? котрий? — опис перед іменником','Опис стоїть попереду: 예쁜 꽃 — гарна квітка, 자는 아이 — дитина, яка спить.'],
    ['want','-고 싶어요','хочу (зробити)','Дія + 고 싶어요: 먹다 → 먹고 싶어요, хочу їсти.'],
    ['ban','-아 / -어','дружнє закінчення, на «ти»','Це те саме, що -아요/-어요, тільки без 요: для друзів і молодших.'],
    ['dont','-지 마세요','не роби, не робіть','Дія + 지 마세요: 가다 → 가지 마세요, не йдіть. Другові: 가지 마.'],
    ['and','하고 / 와 / 과 / 랑','і, разом із','З’єднує іменники: 빵하고 우유 — хліб і молоко.'],
    ['to','로 / 으로','чим? у який бік?','Засіб або напрямок: 버스로 — автобусом, 오른쪽으로 — праворуч.'],
    ['also','도','теж, навіть','Стає на місце 이/가, 은/는 і 을/를: 저는 → 저도 (я теж).'],
    ['so','-아서 / -어서','тому що; зробивши це, потім…','Спочатку причина, потім результат: 추워서 — бо холодно.'],
    ['go','-고','і (з’єднує дії)','Склеює дві дії: 먹고 자요 — їм і сплю.'],
    ['give','-아 / -어 주세요','зроби, зробіть для мене','Прохання про послугу: 도와주세요 — допоможіть мені.'],
    ['dat','에게 / 한테 / 께','кому?','한테 — у розмові, 에게 — частіше на письмі, 께 — з повагою.'],
    ['prog','-고 있어요','роблю просто зараз','Дія триває цієї миті або в цей період: 자고 있어요 — зараз спить.'],
    ['will','-ㄹ게요','обіцяю, я зроблю','Так кажуть про себе: 전화할게요 — я зателефоную.'],
    ['if','-면','якщо, коли','Після приголосного -으면: 먹으면, після голосного -면: 가면.'],
    ['cant','못','не можу, не виходить','Порівняй: 안 가요 — не йду, 못 가요 — не можу піти.'],
    ['gen','의','чий? (чогось, когось)','Той, чиє це, стоїть попереду: 친구의 책 — книжка друга. У розмові 의 часто пропускають.'],
    ['can','-ㄹ 수 있어요 / 없어요','можу / не можу, можна / неможливо','Дослівно «є спосіб»: 할 수 있어요 — можу зробити.'],
    ['fut','-ㄹ 거예요','буду, збираюся (майбутнє)','План або припущення: 갈 거예요 — я піду.'],
    ['must','-아야 / -어야 해요','треба, мушу','Дія + 야 해요: 가야 해요 — треба йти.'],
    ['only','만','тільки','Ставиться після слова: 물만 — тільки вода.'],
    ['but','-지만','але, хоча','Чіпляється до першої частини: 작지만 좋아요 — маленький, але гарний.'],
    ['nde','-는데 / -ㄴ데','але; а от… (підводить до головного)','Спочатку обставини, потім головне: 비가 오는데… — дощ іде, а…'],
    ['from','부터','від, з (початок)','Початок у часі: 아침부터 — зранку. Часто в парі з 까지.'],
    ['till','까지','до (кінець)','До якого місця чи часу: 저녁까지 — до вечора.'],
    ['try','-아 / -어 보다','спробувати зробити; доводилося','먹어 보세요 — скуштуйте. У минулому часто «доводилося»: 가 봤어요 — я там бував.'],
    ['shall','-ㄹ까요?','може, зробимо…? цікаво, чи…?','Пропозиція або сумнів: 갈까요? — підемо?'],
    ['noneg','-지 않아요','не (повна форма)','Те саме, що 안, тільки довше й частіше на письмі: 가지 않아요 = 안 가요.'],
    ['cannot','-면 안 돼요','не можна','Дослівно «якщо зробити, не годиться»: 가면 안 돼요 — не можна йти.'],
    ['for','-러','щоб (іду, їду по це)','Стоїть разом з «іти» або «приходити»: 먹으러 가요 — іду поїсти.'],
    ['intend','-려고','збираючись, щоб','Намір: 공부하려고 — щоб учитися.'],
    ['than','보다','ніж (порівняння)','Ставиться після того, з чим порівнюють: 어제보다 — ніж учора.'],
    ['like','처럼 / 같이','як, подібно до','별처럼 — як зірка.'],
    ['formal','-습니다 / -ㅂ니다','офіційне ввічливе закінчення','У новинах, оголошеннях, на роботі. Запитання: -습니까?'],
    ['react','-네요 / -죠','ого, треба ж / правда ж?','네요 — подив: 예쁘네요! 죠 — чекаєш на згоду: 춥죠?'],
    ['nmz','-기','дія як іменник','읽다 (читати) → 읽기 (читання).']
  ].map(function(a){return {id:a[0],t:a[1],m:a[2],h:a[3]}});
  var ID={};G.forEach(function(g){ID[g.id]=g});

  /* ── словарь ── */
  var BY=new Map();window.EW.forEach(function(w){if(!w.ru)return;
    [w.en].concat(w.en.replace(/\([^)]*\)/g,'').split(/[\/,]/)).forEach(function(x){x=x.trim();if(x&&!BY.has(x))BY.set(x,w)})});
  /* местоимения и частые короткие слова, которые легко принять за глагол */
  var FIX={'저는':['저','는'],'나는':['나','는'],'난':['나','ㄴ'],'전':0,'너는':['너','는'],'넌':['너','ㄴ'],'우리는':['우리','는'],'제가':['저','가'],'내가':['나','가'],'네가':['너','가'],'누가':['누구','가'],'이건':['이것','ㄴ'],'그건':['그것','ㄴ'],'이게':['이것','이'],'그게':['그것','이'],'날':0,'널':0,'저를':['저','를'],'나를':['나','를'],'너를':['너','를'],'저도':['저','도'],'나도':['나','도'],'너도':['너','도'],'그는':['그','는'],'그를':['그','를'],'그가':['그','가'],'내':['나','의'],'그것은':['그것','은'],'여기서':['여기','에서'],'거기서':['거기','에서'],'저기서':['저기','에서'],'어디서':['어디','에서'],'게':['것','이'],'건':['것','은'],'걸':['것','을'],'건데':['것','인데'],'뭘':['뭐','를'],'그걸':['그것','을'],'이걸':['이것','을'],'그땐':['그때','는'],'이젠':['이제','는']};
  var FIXV={'따라':'따르다','마':'말다','아니에요':'아니다','아니야':'아니다','아닙니다':'아니다','계세요':'계시다','계십니다':'계시다'};
  var PID={'을':'obj','를':'obj','ㄹ':'obj','이':'subj','가':'subj','께서':'subj','은':'topic','는':'topic','ㄴ':'topic','에':'loc','에서':'locv','하고':'and','와':'and','과':'and','랑':'and','이랑':'and','로':'to','으로':'to','도':'also','에게':'dat','한테':'dat','께':'dat','의':'gen','만':'only','부터':'from','까지':'till','보다':'than','처럼':'like','같이':'like',
    '이에요':'cop','예요':'cop','이예요':'cop','입니다':'cop','입니까':'cop','이었어요':'cop','였어요':'cop','이야':'cop','이네요':'cop react','이죠':'cop react','죠':'cop react','이지만':'cop but','지만':'cop but','인데':'cop nde','인데요':'cop nde','이라서':'cop so','라서':'cop so','마다':'','이나':'','밖에':''};
  var PL=Object.keys(PID).concat('들').sort(function(a,b){return b.length-a.length});
  /* «에서는» → 에서 + 는; не разложилось целиком — null */
  function split(rest){if(!rest)return [];for(var i=0;i<PL.length;i++)if(rest.indexOf(PL[i])===0){if(PL[i].length<rest.length&&!/^(들|에|에서|에게|에게서|한테|까지|부터|로|으로|하고|만|보다|처럼|마다|께)$/.test(PL[i]))continue;var r=split(rest.slice(PL[i].length));if(r)return [PL[i]].concat(r)}return null}

  var V='[ㅏㅓㅐㅔㅕㅘㅝㅙ]',VE=new RegExp(V+'$');
  var MORE={ /* что несёт сам глагольный токен, когда следующих слов не нужно */
    shall:/ㄹㄲㅏ(ㅇㅛ)?$/,will:/ㄹㄱㅔ(ㅇㅛ)?$/,formal:/ㅂㄴㅣ(ㄷㅏ|ㄲㅏ)$/,intend:/ㄹㅕㄱㅗ$/,but:/ㅈㅣㅁㅏㄴ$/,nde:/ㄴㄷㅔ(ㅇㅛ)?$/,react:/(ㄴㅔㅇㅛ|ㅈㅛ|ㅈㅣㅇㅛ)$/,so:new RegExp(V+'ㅅㅓ(ㅇㅛ)?$')};


  /* ── какое слово стоит за формой: {base, tail (частицы) | verb, inf} ── */
  var REG_B=/^(입|잡|집|씹|뽑|좁|접|꼽|업|굽히|붙잡|손꼽|헤집|꼬집|사로잡)$/,IRR_D=/(듣|걷|묻|싣|깨닫|긷|붇|일컫)$/,IRR_S=/(짓|잇|낫|붓|긋|젓)$/,REG_H=/(놓|좋|넣|낳|쌓|닿|땋|찧|끊|않|많|잃|싫|옳|앓|뚫|끓|꿇)$/;
  /* полные окончания после основы (в буквах, без вставного 으) */
  var END=/^(ㄱㅗ.{0,3}|ㅈㅣ(ㅁㅏㄴ|ㅇㅛ|ㄴㅡㄴ|ㄷㅗ|ㄹㅡㄹ)?|ㅈㅛ|ㄴㅡㄴ(ㄷㅔ(ㅇㅛ)?|ㄷㅏ.{0,4}|ㅈㅣ|ㄱㅏ)?|ㄴ(ㄷㅔ(ㅇㅛ)?|ㄷㅏ.{0,4}|ㅈㅣ|ㄱㅏ(ㅇㅛ)?)?|ㄴㅣ(ㄲㅏ)?(ㅇㅛ)?|ㄴㅔ(ㅇㅛ)?|ㄴㅑ|ㄴㅏ(ㅇㅛ)?|ㄹ(ㄲㅏ(ㅇㅛ)?|ㄱㅔ(ㅇㅛ)?|ㄹㅐ(ㅇㅛ)?|ㅈㅣ(ㄷㅗ)?|ㅅㅜㄹㅗㄱ)?|ㄹㅓ|ㄹㅕ(ㄱㅗ|ㅁㅕㄴ)|ㅁㅕㄴ(ㅅㅓ)?|ㅁㅕ|ㅁ|ㄱㅔ|ㄱㅣ(ㄱㅏ|ㄴㅡㄴ|ㄷㅗ|ㄹㅡㄹ|ㅇㅔ|ㅁㅏㄴ|ㄹㅗ)?|ㄷㅏ(ㄱㅏ|ㄱㅗ|ㄴㅡㄴ)?|ㄷㅓㄴ|ㄷㅓㄹㅏ.{0,2}|ㄷㅗㄹㅗㄱ|ㄷㅡㅅ.{0,2}|ㄷㅡㄴㅈㅣ|ㅈㅏ(ㅁㅏㅈㅏ)?|ㄱㅓㄴㅏ|ㄱㅜ(ㄴㅏ|ㄴㅇㅛ)|ㅂㄴㅣ(ㄷㅏ|ㄲㅏ)|ㅅㅡㅂㄴㅣ(ㄷㅏ|ㄲㅏ)|ㅂㅅㅣㄷㅏ|ㅅㅔㅇㅛ|ㅅㅣ(ㅂㅅㅣㅇㅗ|ㅂㄴㅣ(ㄷㅏ|ㄲㅏ)|ㄱㅗ|ㅁㅕㄴ|ㄴ|ㄹ|ㅈㅛ|ㄴㅡㄴ)|ㅅㅕㅆ.+|ㅅㅕ(ㅇㅛ|ㅅㅓ)|ㄱㅔㅆ.+|ㅇㅗ)$/,
    TAIL=/^(|ㅇㅛ|ㅆ(ㅇㅓ(ㅇㅛ)?|ㅇㅡ.{1,6}|ㄷㅏ.{0,5}|ㄷㅓ.{1,5}|ㅅㅡㅂ.{3}.?|ㄴ.{1,6}|ㅈ.{1,4}|ㄱ.{1,4}|ㄷㅐ(ㅇㅛ)?)|ㅅㅓ(ㅇㅛ|ㄴㅡㄴ|ㄷㅗ)?|ㄷㅗ|ㅇㅑ(ㄱㅔㅆ.+|ㅈㅛ|ㅈㅣ)?|ㄹㅏ(ㅇㅛ|ㄱㅗ)?|ㅈㅝ.*|ㅈㅜ.+|ㅂㅘ.*|ㅂㅗㄴ.*)$/;
  /* редкие и книжные окончания: смотрим их, только когда обычный разбор ничего не нашёл */
  var END2=/^(ㄴㄷㅐ(ㅇㅛ)?|ㄴㅡㄴㄷㅐ(ㅇㅛ)?|ㄷㅐ(ㅇㅛ)?|ㄹㅕㄱㅗ.*|ㄹㅕㄴㅡㄴ|ㄹㅕㅁ|ㅁㅇㅡㄹㅗㅆㅓ|ㅁㅇㅔ.*|ㄱㅣㅂㅗㄷㅏ.*|ㄱㅣㅇㅔㄷㅗ|ㄷㅓㄴㅣ|ㅅㅣㄱㅣㄹ|ㅂㅅㅣㅇㅗ|ㅅㅣㅈㅣ|ㅅㅣㄴㅔㅇㅛ|ㅅㅣㄱㅔㅆ.*|ㄹㅈㅣㄹㅏㄷㅗ|ㄹㄱㅓㄹ|ㄷㅏㄱㅗㄷㅡㄹ|ㄴㄷㅏㄱㅗㄷㅡㄹ|ㅈㅏㄴㅎㅇㅏ(ㅇㅛ)?|ㅈㅏㄱㅗ|ㄴㄷㅏㄴㄷㅏ|ㄴㅡㄴㄷㅔㄷㅗ|ㄴㄷㅔㄷㅗ|ㄹㅏㄱㅗ|ㄹㅏㄴㅡㄴ|ㄱㅜㄴ|ㄴㅡㄴㄱㅜㄴ|ㄷㅏㄴㅣ|ㄴㄷㅏㄴㅣ|ㅁㅕㄴㅇㅛ|ㄱㅗㅅㅓㄹㅏㄷㅗ|ㄴㄷㅏㄴㄷㅏ|ㄹㅕ)$/,
    TAIL2=/^(ㅈㅕ.*|ㅈㅣㄴ.*|ㅈㅣ(ㄱㅗ|ㄹ|ㅁ).*|ㅇㅑㅈㅣㅇㅛ|ㄷㅏ|ㅆㄷㅏㄱㅗ.*)$/;
  /* слова-связки, которых нет отдельной карточкой */
  var GLOSS={'테니까':['터','бо, оскільки (намір або здогад)'],'텐데':['터','мало б бути; а то'],'텐데요':['터','мало б бути; а то'],'테야':['터','збираюся, хочу (намір)'],'리가요':['리','не може бути, щоб…'],'리가':['리','не може бути, щоб…'],'뿐이에요':['뿐','тільки, лише'],'마련이에요':['마련','зазвичай так і буває (-기 마련이다)'],'만한':['만하다','вартий; приблизно такий'],'곤드래':['곤드레만드레','п’яний як чіп'],'만드래':['곤드레만드레','п’яний як чіп'],'아':['아','ах, о'],'아니라':['아니다','не …, а'],'데서나':['데','будь-де'],'군데서':['군데','місце (у двох, трьох місцях)'],'것이라고':['것','що це…, що так буде'],'것이라면':['것','якщо це…'],'것인지':['것','чи, чи то'],'어딨냐':['어디','де (є)?'],'어딘지':['어디','де саме'],'가져다':['가져다주다','приносити'],'달라고':['달라고','(просити) дати, зробити'],'그렇단다':['그렇다','бути таким'],'직업’이':['직업','професія, робота'],'겉으로는':['겉','зовні, зовнішній бік'],'결혼했어요에':['결혼하다','одружуватися (тут: назва шоу)'],'깊어만':['깊어지다','глибшати'],'코스닥':['코스닥','KOSDAQ (корейська біржа)'],'베스킨라빈스':['베스킨라빈스','Baskin Robbins (морозиво)'],'하얘요':['하얗다','білий'],'마른걸':['마르다','сохнути, пересихати'],'펐어요':['푸다','черпати'],'주무세요':['주무시다','спати (шанобливо)']};
  /* имена и места */
  var NAMES={'민수':'Мінсу (ім’я)','미샤':'Міша (ім’я)','마샤':'Маша (ім’я)','영진이':'Йонджін (ім’я)','윤아':'Юна (ім’я)','안나':'Анна (ім’я)','리사':'Ліса (ім’я)','박찬욱':'Пак Чханук (режисер)','금자씨':'пані Кимджа (ім’я)','노벨':'Нобель (прізвище)','로마':'Рим','강남역':'станція Каннам','시청역':'станція «Мерія»','전주시':'місто Чонджу','태백산':'гора Тхебексан','지리산':'гора Чірісан'};
  var PL2={'이라고':'cop','라고':'cop','이라는':'cop','라는':'cop','이라':'cop so','라':'cop so','인지':'cop','인지가':'cop','이면':'cop if','이네':'cop react','네':'cop react','이네요':'cop react','이었기에':'cop past','일지라도':'cop','일':'cop','이야말로':'topic','야말로':'topic','이래요':'cop','래요':'cop','셨어요':'cop past','이세요':'cop','세요':'cop','이셨어요':'cop past','이었습니다':'cop past','뿐이에요':'only cop','뿐이었습니다':'only cop past','씩':'','쯤':'','째':'','째예요':'cop','끼리':'','년간':'','이면서도':'cop','일수록':'cop','대로예요':'cop','구나':'cop react','엔':'loc topic','와는':'and topic','과의':'and gen','와의':'and gen','이요':'','요':'','하에':'loc','간':'','에도':'loc also','야':'cop'};
  var REAL={'사다':/^(куп|прид)/,'살다':/^(жи[втло]|прожи|меш)/,'듣다':/^(слух|послух|чу|почу|дослух)/,'들다':/^(трим|подоб|сподоб|нес|підні|взя|узя)/,'걷다':/^(ход|йд|йт|йш|іт|ід|іш|пішк|гул|прой|проход|дибає)/,'걸다':/^(віша|повіс|телеф|дзвон|зателеф)/,'묻다':/^(пита|запит|спит|похов)/,'물다':/^(куса|вкус|укус)/,'쓰다':/^(пис|напис|корист|викор|гірк|витрач|носи)/,'타다':/^(їха|їзд|сіда|сів|сіл|горі|ката)/,'지다':/^(програ|захо|сіда)/,'차다':/^(холод|повн|наповн|копа)/};
  function toWords(tr){return String(tr||'').toLowerCase().replace(/[’']/g,'').split(/[^а-яіїєґ]+/).filter(Boolean)}
  /* насколько перевод слова подходит к переводу всей фразы */
  function score(base,x){var ws=x.tr||[],w=BY.get(base);if(!ws.length||!w)return 0;
    if(REAL[base]&&ws.some(function(y){return REAL[base].test(y)}))return 3;
    var best=0;toWords(w.ru).forEach(function(u){if(u.length<4)return;var st=u.replace(/(ся|сь)$/,'').replace(/(ювати|увати|ати|яти|ити|іти|нути|ти|ий|ій|а|я|о|у|и|ь)$/,'');if(st.length<3)return;
      ws.forEach(function(y){if(y.indexOf(st)===0||st.length>3&&y.replace(/^(за|по|на|ви|при|про|роз|до|з|с)/,'').indexOf(st)===0)best=Math.max(best,st.length>3?3:2)})});
    return best}
  /* соседние слова: что обычно стоит рядом */
  function near1(base,x,n1){var p=x.prev||'';
    if(base==='사다')return /[을를]$|^(밥|커피|술|옷|점심|저녁|책|선물)$/.test(p)?1:0;
    if(base==='살다')return /(에|에서|같이|함께|혼자|오래|잘)$/.test(p)?1:0;
    if(base==='듣다')return /(노래|음악|말|말씀|수업|소식|소리|라디오|이야기|얘기|잘)[을를은이]?$/.test(p)?1:0;
    if(base==='들다')return /(마음에|맘에|손에|감기|잠이|병이|기분이|느낌이|생각이|비용이|많이|돈이|힘이)$/.test(p)||/^있/.test(n1)?2:0;
    if(base==='묻다')return /(대답|이름|값|길|질문|이유)[을를]?$/.test(p)||/^(다그쳐|캐)/.test(p)?2:0;
    if(base==='걷다')return .5;if(base==='나다')return /^(화|열|땀|눈물|짜증|겁|생각|소리|냄새|불|병)[이가]?$/.test(p)?5:0;
    if(base==='걸다')return /(전화|말|벽|옷|시동|목|외투)[가-힣]?$/.test(p)?2:0;
    return 0}
  function pick(list,x,n1){if(list.length<2)return list;
    var a=list.map(function(b,i){return {b:b,i:i,s:score(b,x)*2+near1(b,x,n1)+(list.some(function(o){return o!==b&&b.length>o.length})&&b.length>3&&x.t.indexOf(b.slice(0,-2))===0?2.5:0)}}).sort(function(p,q){return q.s-p.s||p.i-q.i});
    var out=a.map(function(y){return y.b});
    if(a[0].s-a[1].s<1&&REAL[a[0].b]&&REAL[a[1].b])out.alt=a[1].b;
    return out}
  function j0(t){return jamo(t).slice(2)}
  /* подходит ли форма t глаголу v по всей длине; 'inf' — форма на -아/-어, 'end' — основа с окончанием */
  function fits(t,v,wide){var st=v.slice(0,-1),last=st.slice(-1),s=jamo(st),j=jamo(t),vs=window.KO_VARIANTS(st),r='';
    if(v==='되다'&&/^돼/.test(t)&&TAIL.test(j0(t)))return t==='돼'?'inf':'inf+';
    if(t==='지어'||/^지었/.test(t))return v==='짓다'?'inf':'';
    for(var i=0;i<vs.length&&!r;i++){var x=vs[i][0],inf=vs[i][1].test('')&&vs[i][1].test('ㅇㅛ');if(j.indexOf(x)!==0)continue;var rest=j.slice(x.length);
      if(x.indexOf(s)!==0){var e=s.slice(-1);
        if(e==='ㅂ'&&REG_B.test(st)||e==='ㄷ'&&!IRR_D.test(st)||e==='ㅅ'&&!IRR_S.test(st)||e==='ㅎ'&&REG_H.test(st))continue;
        if(e==='ㄷ'&&!inf&&!/^ㅇ/.test(rest))continue; /* 들고 — только 들다, у 듣다 было бы 듣고 */
        if(e==='ㄹ'&&x===s.slice(0,-1)&&!(/^(ㄴ|ㅂ|ㅅㅔ|ㅅㅣ|ㅅㅕ|ㅇㅗ)/.test(rest)||/^ㄹ($|ㄲ|ㄱ|ㄹ|ㅈ|ㅅ)/.test(rest)))continue}
      if(!inf&&s.slice(-1)==='ㄹ'&&/^ㅇㅡ/.test(rest)&&x===s)continue;
      if(inf?TAIL.test(rest):END.test(rest.replace(/^ㅇㅡ(?=[ㄴㄹㅁㅅㅂ])/,'')))r=inf?(rest?'inf+':'inf'):'end';
      else if(wide&&(inf?TAIL2.test(rest):END2.test(rest.replace(/^ㅇㅡ(?=[ㄹㅁㅅㅂ])/,''))))r=inf?'inf+':'end'}
    if(wide&&!r&&j.indexOf(s)===0){var z=j.slice(s.length);if(/[ㅐㅔ]$/.test(s)&&/^ㅇㅓ/.test(z)&&TAIL.test(z.slice(2)))r=z.length>2?'inf+':'inf';else if(/르$/.test(st)&&/^ㄹㅓ/.test(z)&&TAIL.test(z.slice(2)))r='inf+'}
    return r}
  var LN={A1:1,A2:2,B1:3,B2:4,C1:5,C2:6};
  function lev(k){return LN[(window.LEVELS||{})[k]]||7}
  function verbs(t){return Array.from(window.SF_LEMMAS(t)).filter(function(v){return /.다$/.test(v)&&v!==t&&v!=='마다'&&BY.has(v)&&fits(t,v)}).sort(function(a,b){return lev(a)-lev(b)})}
  /* последняя попытка: редкие окончания, имена, «받다» после существительного, детское -용/-염 */
  function rare(t,x){
    if(/[용염]$/.test(t)&&t.length>1){var c=word(t.slice(0,-1)+'요',[],x,'');if(c)return c}
    var i,k,q,f;
    for(i=t.length;i>1;i--){k=t.slice(0,i);if(NAMES[k]&&(i===t.length||split(t.slice(i))||t.slice(i) in PL2||/^(예요|입니다)$/.test(t.slice(i))))return {base:k,own:NAMES[k],tail:i===t.length?[]:split(t.slice(i))||[t.slice(i)]}}
    for(i=t.length-1;i>0;i--){k=t.slice(0,i);q=t.slice(i);if(BY.has(k)&&!/.다$/.test(k)&&q in PL2)return {base:k,tail:[q]}}
    for(i=t.length-1;i>1;i--){k=t.slice(0,i);q=t.slice(i);if(!BY.has(k)&&!BY.has(k+'하다'))continue;
      var w2=/^[되돼된될됩됐됨]/.test(q)?'되다':/^[하해할한합했함]/.test(q)?'하다':/^받/.test(q)?'받다':'';
      if(w2&&(f=fits(q,w2,1)))return {base:BY.has(k)?k:k+'하다',verb:f,do:w2}}
    var c0=jamo(t).charAt(0),L=[];BY.forEach(function(w,v){if(/^[가-힣]+다$/.test(v)&&v.length>1&&jamo(v).charAt(0)===c0&&v.length<=t.length+2&&(f=fits(t,v,1)))L.push(v)});
    if(L.length){L.sort(function(a,b){return b.length-a.length||lev(a)-lev(b)});L=pick(L,x,'');return {base:L[0],verb:fits(t,L[0],1)}}
    return null}
  function word(t,foc,x,n1){
    if(GLOSS[t]&&!(t.length<2&&x.prev))return {base:GLOSS[t][0],own:GLOSS[t][1],tail:[]};
    var bare=t.replace(/^\d+/,'');if(bare!==t&&bare)return word(bare,foc,x,n1);
    if(FIX[t])return {base:FIX[t][0],tail:[FIX[t][1]]};
    if(FIXV[t]&&BY.has(FIXV[t]))return {base:FIXV[t],verb:/^(따라|마|아니)/.test(t)?'inf':'end'};
    if(t==='드세요'&&BY.has('드시다'))return {base:'드시다',verb:1};
    var ns=[],i,r,V=verbs(t),inFoc=function(k){return foc.indexOf(k)>=0};
    for(i=t.length;i>0;i--){var k=t.slice(0,i);if(BY.has(k)&&(i===t.length||!/.다$/.test(k)||/^(바다|사이다|판다|캐나다|수다|소다)$/.test(k))&&(r=split(t.slice(i))))ns.push({base:k,tail:r})}
    if(ns[1]&&/에$/.test(ns[0].base)&&ns[1].base===ns[0].base.slice(0,-1))ns.shift(); /* «주말에» — это 주말 + 에 */
    V=pick(V,x,n1);
    if(t==='들어'&&/^(보|봐|봤)/.test(n1)&&V.indexOf('듣다')>=0)V=['듣다'];
    var n=ns.filter(function(a){return inFoc(a.base)})[0],v=V.filter(inFoc)[0];
    if(n&&!v&&!(n.tail[0]==='하고'&&/^(싶|있)/.test(n1)))return n;
    if(v&&!n)return {base:v,verb:fits(t,v)};
    n=ns[0];v=V[0];
    if(n&&v&&x.tr.length&&!(n.base===t&&/요$/.test(t))&&n.tail[0]!=='하고'){var sn=score(n.base,x),sv=score(v,x);if(sn>=3&&!sv)return n;if(sv>=3&&!sn&&BY.get(n.base).ru!==BY.get(v).ru)return {base:v,verb:fits(t,v)}}
    /* 예약했어요 = 예약 + 했어요, 반품하고 싶어요 = 반품 + 하고 싶어요 */
    if(!v&&(!n||n.tail[0]==='하고'&&/^(싶|있)/.test(n1)))for(i=t.length-1;i>0;i--){var h=t.slice(0,i),q=t.slice(i);
      if(i>1&&BY.has(h)&&/^[하해할한합했되돼된될됩됐]/.test(q)){var w2=/^[되돼된될됩됐]/.test(q)?'되다':'하다',fx=fits(q,w2);if(fx)return {base:h,verb:fx,do:w2}}}
    if(!n&&!v){var c=Array.from(window.SF_LEMMAS(t)).filter(function(y){return BY.has(y)&&(!/.다$/.test(y)||y===t)})[0];return c&&t.indexOf(c)===0&&c.length>1?{base:c,tail:[]}:null}
    var verb=v&&{base:v,verb:fits(t,v),alt:V.alt};
    if(!verb)return n;if(!n)return verb;
    var tl=n.tail,z=tl[tl.length-1];
    if(!tl.length)return t==='해'||t!=='아니요'&&/요$/.test(t)&&t.length<4||/ㄹ$/.test(jamo(t))&&/^(거예요|거야|거에요|겁니다|수)$/.test(n1)||/고$/.test(t)&&/^(싶|있)/.test(n1)||/지$/.test(t)&&/^(마|않|말)/.test(n1)||verb.verb==='inf'&&/^(주세|줘|줬|주었|드리|드려|보세|봐|봤)/.test(n1)?verb:n;
    if(z==='는')return !x.end&&lev(n.base)>=lev(v)?verb:n;
    if(z==='은')return !x.end&&lev(n.base)>lev(v)?verb:n;
    if(z==='하고'||z==='도')return verb;
    if((z==='와'||z==='가')&&x.end)return verb;
    return n}

  /* фраза → части: {text, from, to, w (слово словаря), base, g:[id]}; focus — слово карточки */
  function parse(text,focus,tr){
    tr=toWords(tr);
    var toks=String(text).split(/\s+/).filter(Boolean).map(function(x){return {raw:x,t:x.replace(/^[^가-힣\w]+|[^가-힣\w]+$/g,''),end:/[.!?…]["'”’)]*$/.test(x),tr:tr}});
    var foc=String(focus||'').replace(/\([^)]*\)/g,'').split(/[\s\/,]+/);
    function lemma(t,i){return word(t,foc,toks[i],(toks[i+1]||{}).t||'')||rare(t,toks[i])}
    toks.forEach(function(x,i){x.prev=i?toks[i-1].t:''});
    var out=[];
    for(var i=0;i<toks.length;i++){
      var x=toks[i],t=x.t,n1=(toks[i+1]||{}).t||'',n2=(toks[i+2]||{}).t||'',p={from:i,to:i,g:[],end:x.end};out.push(p);
      if(x.end)n1=n2='';else if((toks[i+1]||{}).end)n2='';
      if(!/[가-힣]/.test(t)){p.text=x.raw;continue}
      if((t==='안'||t==='못')&&n1){var nx=lemma(n1,i+1);
        if(nx&&nx.verb&&!/^(에|쪽)/.test(n1)){p.text=t;p.g=[t==='안'?'neg':'cant'];p.only=1;continue}}
      var l=lemma(t,i);p.text=t;
      if(!l&&/^\d+[^\d]/.test(t)){var dg=split(t.replace(/^\d+(년간)?/,''));if(dg){dg.forEach(function(s){if(PID[s])p.g.push(PID[s])});continue}}
      if(!l){ /* слова нет в словаре, но явную частицу всё равно видно */
        p.un=1;var u=t.length>2&&t.match(/(에서|에게|한테|을|를)$/);if(u)p.g=[PID[u[1]]];continue}
      p.w=l.own?{en:l.base,ru:l.own}:BY.get(l.base);p.base=l.base;if(l.alt)p.alt=BY.get(l.alt);if(l.own&&!NAMES[l.base])continue;
      if(!l.verb&&l.base!==t||l.base===t&&!/.다$/.test(t)){ /* существительное и частицы */
        p.tail=l.tail||[];p.tail.forEach(function(s){var id=PID[s]||PL2[s];if(id)id.split(' ').forEach(function(k){p.g.push(k)})});
        if(/^(이었|였)어요$/.test(t.slice(l.base.length)))p.g.push('past');
        continue}
      if(l.base===t)continue;
      var j=jamo(t),g=p.g,eat=0,ae=l.verb==='inf';
      if(/고$/.test(t)&&/^싶/.test(n1)){g.push('want');eat=1}
      else if(/고$/.test(t)&&/^(있|계)/.test(n1)){g.push('prog');eat=1}
      else if(/지$/.test(t)&&/^(마|말)($|세|십|아|고|라|요)/.test(n1)){g.push('dont');eat=1}
      else if(/지$/.test(t)&&/^않/.test(n1)){g.push('noneg');eat=1}
      else if(/지$/.test(t)&&/^못/.test(n1)){g.push('cant');eat=1}
      else if(/ㄹ$/.test(j)&&/^수(가|도|는)?$/.test(n1)&&/^(있|없)/.test(n2)){g.push('can');eat=2}
      else if(/ㄹ$/.test(j)&&/^(거예요|거야|겁니다|거에요|것이다|거다|거니|거죠|거지)/.test(n1)){g.push('fut');eat=1}
      else if(/야$/.test(t)&&VE.test(jamo(t.slice(0,-1)))&&/^(하|해|했|합|할|한|돼|되|됐|됩|된)/.test(n1)){g.push('must');eat=1}
      else if(/면$/.test(t)&&n1==='안'&&/^(되|돼|됩|된)/.test(n2)){g.push('cannot');eat=2}
      else if(ae&&/^(주|줘|줬|줄|준|드려|드리|드릴)/.test(n1)&&!/^(주[가-힣]*[을를은이]|준비|드리워)$/.test(n1)){g.push('give');eat=1}
      else if(ae&&/^(보세요|보고|봐|봤|볼|본|보다|보자|보면|봅)/.test(n1)){g.push('try');eat=1}
      if(eat){p.to=i+eat;p.end=toks[i+eat].end;p.text=toks.slice(i,i+eat+1).map(function(y){return y.t}).join(' ');
        var last=toks[i+eat].t,lj=jamo(last);
        if(new RegExp(V+'ㅆ').test(lj.replace(/ㄱㅔㅆ/g,'')))g.push('past');
        if(g[0]==='try'||g[0]==='prog'||g[0]==='want'||g[0]==='can'){if(/면$/.test(last))g.push('if');else if(/지만$/.test(last))g.push('but')}
        i+=eat;continue}
      if(l.base==='있다'||l.base==='없다')g.push('have');
      if(new RegExp(V+'ㅆ').test(j.replace(/ㄱㅔㅆ/g,'')))g.push('past');
      var hit=false;Object.keys(MORE).forEach(function(k){if(!hit&&MORE[k].test(j)){hit=true;g.push(k)}});
      if(hit){/* «길게» = 길다 + 게, обещания здесь нет */
        var st=l.base.slice(0,-1);if(g[g.length-1]==='will'&&t===st+'게')g.pop();continue}
      if(/세요$|십시오$/.test(t))g.push(/(주|어|아|해)?주세요$/.test(t)&&l.base!=='주다'&&!/주다$/.test(l.base)?'give':'pls');
      else if(/면$/.test(t)&&!/려면$/.test(t))g.push('if');
      else if(/고$/.test(t)&&!/[다라자냐]고$/.test(t)||t===l.base.slice(0,-1)+'고')g.push('go');
      else if(/러$/.test(t)&&/^(가|간|갈|갔|갑|오|와|왔|올|온|옵|다녀|나가|나왔)/.test(n1))g.push('for');
      else if(/기(가|는|도|를|에|만)?$/.test(t)&&l.base.slice(0,-1)!==t&&!/기다$/.test(l.base))g.push('nmz');
      else if(!p.end&&n1&&!/(보다는|다고들|시길|을걸)$/.test(t)&&(/ㄴㅡㄴ$/.test(j)||/[ㄴㄹ]$/.test(j)))g.push('mod');
      else if(/요$/.test(t)&&/^inf/.test(l.verb)){if(g.indexOf('have')<0&&g.indexOf('past')<0)g.push('yo')}
      else if(ae&&(p.end||i===toks.length-1))g.push('ban');
    }
    out.toks=toks;return out}

  /* ── что уже знакомо ── */
  function today(){var d=new Date();return Math.floor((d.getTime()-d.getTimezoneOffset()*6e4)/864e5)}
  function read(k){try{return JSON.parse(localStorage.getItem(k))||{}}catch(e){return {}}}
  function save(s){try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}

  /* ── показ ── */
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;if(t==='button')e.type='button';return e}
  function short(w){return String(w.ru).split(/[;]/)[0]}
  /* как из словарной формы получилось слово: шаги пишем, только если собранная форма совпала с той, что в фразе */
  function jong(c){return (c.charCodeAt(0)-44032)%28}
  function withJong(c,n){return String.fromCharCode(c.charCodeAt(0)-jong(c)+n)}
  function modForm(base,text){var st=base.slice(0,-1),last=st.slice(-1),head=st.slice(0,-1),J=jong(last),out=[],bare=head+withJong(last,0);
    function add(f,kind,how){out.push({f:f,kind:kind,how:how})}
    if(J===8)add(bare+'는','는','ㄹ перед ㄴ випадає: '+bare+' + 는');else add(st+'는','는',st+' + 는');
    add(st+'던','던',st+' + 던');
    [['ㄴ',4,'은','운'],['ㄹ',8,'을','울']].forEach(function(k){var n=k[0],code=k[1],full=k[2],u=k[3];
      if(J===0)add(head+withJong(last,code),n,'основа на голосний: '+n+' пишеться знизу складу '+last);
      else if(J===8)add(head+withJong(last,code),n,(code===4?'ㄹ випадає: '+bare+' + ㄴ':'основа вже на ㄹ, нічого не додається'));
      else{add(st+full,n,'основа на приголосний: '+st+' + '+full);
        if(J===17)add(bare+u,n,'ㅂ перед голосним перетворюється на 우: '+bare+'우, потім + '+n);
        if(J===7)add(head+withJong(last,8)+full,n,'ㄷ перед голосним стає ㄹ: '+head+withJong(last,8)+' + '+full);
        if(J===19)add(bare+full,n,'ㅅ перед голосним випадає: '+bare+' + '+full);
        if(J===27)add(head+withJong(last,code),n,'ㅎ випадає: '+bare+' + '+n)}});
    return out.filter(function(x){return x.f===text})[0]||null}
  /* объяснение для любой формы: что взяли, что прибавили и почему именно так */
  var VOW='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
  function isHan(c){var n=(c||'').charCodeAt(0)-44032;return n>=0&&n<=11171}
  function vow(c){return VOW[((c.charCodeAt(0)-44032)%588)/28|0]}
  function withVow(c,v){var n=c.charCodeAt(0)-44032;return String.fromCharCode(44032+(n/588|0)*588+VOW.indexOf(v)*28+n%28)}
  function bright(v){return 'ㅏㅗㅑ'.indexOf(v)>=0}
  /* основа + 아/어: все возможные результаты с объяснением */
  function infForms(st){
    var last=st.slice(-1),head=st.slice(0,-1),J=jong(last),v=vow(last),out=[];
    function add(f,how){out.push({f:f,how:how})}
    if(last==='하'){add(head+'해','하 + 여 завжди стає 해');return out}
    if(last==='르'&&head){var p=head.slice(-1),a=bright(vow(p))?'라':'러';add(head.slice(0,-1)+withJong(p,8)+a,'особливе 르: ㅡ випадає, а ㄹ подвоюється')}
    var A=bright(v)?'아':'어',why=bright(v)?'(бо в основі голосний '+v+')':'(бо в основі не ㅏ і не ㅗ)';
    if(J===0){
      if(v==='ㅏ'||v==='ㅓ'||v==='ㅕ'||v==='ㅐ'||v==='ㅔ')add(st,st+' + '+A+' '+why+': два голосні зливаються в один');
      var fuse={'ㅗ':'ㅘ','ㅜ':'ㅝ','ㅣ':'ㅕ','ㅚ':'ㅙ'}[v];
      if(fuse)add(head+withVow(last,fuse),st+' + '+A+' '+why+': '+v+' + '+(bright(v)?'ㅏ':'ㅓ')+' = '+fuse);
      if(v==='ㅡ'){var pv=head?vow(head.slice(-1)):'ㅓ',nv=bright(pv)?'ㅏ':'ㅓ';add(head+withVow(last,nv),'ㅡ перед 아/어 випадає, замість нього '+nv)}
      add(st+A,st+' + '+A+' '+why);
    }else{
      add(st+A,st+' + '+A+' '+why);
      var bare=head+withJong(last,0);
      if(J===17){var wa=st==='돕'||st==='곱'?'와':'워';add(bare+wa,'ㅂ перед голосним стає 우: '+bare+'우 + 어')}
      if(J===7)add(head+withJong(last,8)+A,'ㄷ перед голосним стає ㄹ, потім + '+A);
      if(J===19)add(bare+A,'ㅅ перед голосним випадає, потім + '+A);
      if(J===27){var e=withVow(withJong(last,0),v==='ㅑ'?'ㅒ':'ㅐ');add(head+e,'ㅎ випадає, а голосний з 아/어 зливається в ㅐ')}
    }
    return out}
  function verbSteps(st,text){
    var i,F=infForms(st),x,f,h,past,rest;
    var from=st+'다 → прибери 다 → '+st+' → ';
    for(i=0;i<F.length;i++){x=F[i];f=x.f;h=f.slice(0,-1);past=h+withJong(f.slice(-1),20);
      if(jong(f.slice(-1))===0&&text.indexOf(past)===0){rest=text.slice(past.length);return from+x.how+' = '+f+' → знизу ㅆ (минулий час): '+past+(rest?' → + '+rest+' = '+text:'')}}
    for(i=0;i<F.length;i++){x=F[i];f=x.f;
      if(text.indexOf(f)===0&&(f!==st||/^($|요|서|도|야|라)/.test(text.slice(f.length)))){rest=text.slice(f.length);return from+x.how+' = '+f+(rest?' → + '+rest+' = '+text:'')}}
    var last=st.slice(-1),head=st.slice(0,-1),J=jong(last);
    if(text.indexOf(st)===0){rest=text.slice(st.length);if(!rest)return '';
      return from+'+ '+rest+' = '+text+(/^[으을은음]/.test(rest)&&J?' (після приголосного потрібна сполучна ㅡ)':' (основа не змінюється)')}
    var c=text.charAt(head.length);
    if(text.indexOf(head)!==0||!isHan(c))return '';
    var base=head+c,tail=text.slice(base.length),n=jong(c),bare=head+withJong(last,0),end={4:'ㄴ',8:'ㄹ',16:'ㅁ',17:'ㅂ'}[n];
    if(end&&withJong(c,0)===withJong(last,0)&&(J===0||J===8||J===27))
      return from+(J===8?'ㄹ випадає: '+bare+' → ':J===27?'ㅎ випадає: '+bare+' → ':'')+end+' пишеться знизу складу: '+base+(tail?' → + '+tail+' = '+text:'');
    if(J===8&&c===withJong(last,0))return from+'ㄹ випадає: '+bare+' → + '+tail+' = '+text;
    if(J===17&&c===withJong(last,0)&&tail){var u=tail.charAt(0);if(isHan(u)&&(vow(u)==='ㅜ'))return from+'ㅂ перед голосним стає 우: '+bare+'우 → + закінчення = '+text}
    return ''}
  var PAIR={obj:['을','를'],subj:['이','가'],topic:['은','는'],and:['과','와','이랑','랑'],to:['으로','로'],cop:['이에요','예요','이야','야','입니다']};
  function partSteps(base,tail){
    var out=[],cur=base;
    tail.forEach(function(s){var c=cur.slice(-1),why='';
      if(isHan(c)){var J=jong(c),cons='після приголосного (унизу складу '+c+' є буква)',vo='після голосного (унизу складу '+c+' порожньо)';
        if(/^(을|이|은|과|이랑|이에요|이야)$/.test(s))why=cons+' ставиться '+s;
        else if(/^(를|가|는|와|랑|예요|야)$/.test(s))why=vo+' ставиться '+s;
        else if(s==='으로')why=cons+' ставиться 으로';
        else if(s==='로')why=(J===8?'після ㄹ':vo)+' ставиться 로';
        else why=s+' приєднується без змін'}
      out.push(cur+' + '+s+' = '+(cur+s)+(why?': '+why:''));cur+=s});
    return out}
  function explain(p){
    var t=p.text.split(' ')[0],b=p.base;if(!p.w||!b)return [];
    if(/다$/.test(b)){if(b===t)return [];var r=verbSteps(b.slice(0,-1),t);return r?[r]:[]}
    if(b===t)return [];
    var q=t.slice(b.length);
    if(t.indexOf(b)===0&&/^[하해할한합했]/.test(q)){var r2=verbSteps(b+'하',t);return r2?[b+' + 하다 = '+b+'하다',r2]:[]}
    if(p.tail&&p.tail.length&&t===b+p.tail.join(''))return partSteps(b,p.tail);
    return []}
  /* фраза с подсвеченной конструкцией */
  function marked(text,focus,id,tr){var d=el('span');d.lang='ko';var ps=parse(text,focus,tr),hit={};
    ps.forEach(function(p){if(p.g.indexOf(id)>=0)for(var i=p.from;i<=p.to;i++)hit[i]=1});
    ps.toks.forEach(function(t,i){if(i)d.append(' ');d.appendChild(el(hit[i]?'mark':'span',hit[i]?'kg-m':'',t.raw))});return d}
  function breakdown(w,day){var box=el('div','kg'),S=read(KEY),ps=parse(w.ex,w.en,w.exr),first=null;
    ps.forEach(function(p,n){if(!p.w&&!p.g.length&&!p.un)return;
      var r=el('div','kg-r'),a=el('b','',p.text),b=el('div');a.lang='ko';r.appendChild(a);r.appendChild(b);
      if(p.w&&!p.only){var l=el('div');if(p.base!==p.text){var s=el('span','kg-b',p.base);s.lang='ko';l.appendChild(s);l.append(' ')}l.append(short(p.w)+(p.alt?' — або '+p.alt.en+': '+short(p.alt):''));b.appendChild(l)}
      if(p.un)b.appendChild(el('div','kg-n','цього слова у словнику поки немає'));
      var verb=p.w&&/다$/.test(p.base||'')&&p.base!==p.text,one=p.text.indexOf(' ')<0,done=false;
      p.g.forEach(function(id){var g=ID[id],c=el('div','kg-g'),m=id==='mod'&&verb&&one?modForm(p.base,p.text):null,t=g.t,mean=g.m;
        if(m){done=true;t='-'+m.kind;
          var adj=/(ий|ій)($|[,;( ])/.test(short(p.w));
          mean=m.kind==='던'?'те, що робили раніше (і, можливо, не закінчили): «котрий робив…»':m.kind==='ㄹ'?'те, що ще буде або треба зробити: «котрий буде…»':m.kind==='는'?'дія відбувається зараз чи зазвичай: «котрий робить…»':adj?'яка ознака? («який?») — стоїть перед іменником':'дія вже відбулася: «котрий зробив…»'}
        var k=el('span','kg-k',t);k.lang='ko';c.appendChild(k);c.append(' '+mean+(S[id]?' ✓':''));b.appendChild(c);
        if(m){var nx=ps[n+1];
          b.appendChild(el('div','kg-n',p.base+' → прибери 다 → '+p.base.slice(0,-1)+' → '+m.how+' → '+p.text));
          if(nx&&nx.w&&!p.end)b.appendChild(el('div','kg-n','описує наступне слово: '+nx.text+' — '+short(nx.w)))}
        if(id===day||(first!==day&&(!first||S[first]&&!S[id])))first=id});
      if(!done)explain(p).forEach(function(x){b.appendChild(el('div','kg-n',x))});
      box.appendChild(r)});
    box.onclick=function(e){e.stopPropagation()}; /* нажатие внутри разбора не закрывает карточку */
    if(first)box.appendChild(el('div','kg-h','💡 '+ID[first].h));
    return box}
  /* кнопка «Разбор фразы» под примером */
  function button(parent,w){if(!w||!w.ex||w.ex==='—')return;
    var b=el('button','kg-open','🧩 Розбір фрази'),box=null;b.setAttribute('aria-expanded','false');
    b.onclick=function(e){e.stopPropagation();
      if(box){box.remove();box=null}else{box=breakdown(w);b.after(box)}
      b.setAttribute('aria-expanded',String(!!box));b.textContent=box?'🧩 Сховати розбір':'🧩 Розбір фрази'};
    parent.appendChild(b);return b}

  /* ── конструкция дня ── */
  var INDEX;
  function index(){if(INDEX)return INDEX;INDEX={};G.forEach(function(g){INDEX[g.id]=[]});
    window.EW.forEach(function(w){if(!w.ex||w.ex==='—'||!w.exr)return;var n=w.ex.split(/\s+/).length;if(n<2||n>6||w.ex.length>32)return;
      var s={};parse(w.ex,w.en,w.exr).forEach(function(p){p.g.forEach(function(id){s[id]=1})});Object.keys(s).forEach(function(id){INDEX[id].push(w)})});
    return INDEX}
  function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.random()*(i+1)|0,t=a[i];a[i]=a[j];a[j]=t}return a}
  /* примеры: сегодняшние слова, потом уже знакомые, потом самые простые */
  function examples(id,words){var I=index()[id],mine=read('ko_day'),f=read('ko_folders'),L=window.LEVELS||{};Object.keys(f).forEach(function(n){f[n].forEach(function(k){mine[k]=1})});
    function rank(w){return words.indexOf(w)>=0?0:mine[w.en]?1:L[w.en]==='A1'?2:L[w.en]==='A2'?3:4}
    return shuffle(I.slice()).map(function(w){return [rank(w),w]}).sort(function(a,b){return a[0]-b[0]}).map(function(a){return a[1]})}
  /* близкие по смыслу: вместе в одном вопросе не стоят */
  var NEAR=[['loc','locv','to'],['subj','topic','obj'],['pls','give','formal','yo','ban'],['will','fut','intend','shall'],['neg','noneg','cant','dont','cannot'],['and','go'],['but','nde'],['so','go','if'],['for','intend'],['can','cant'],['have','prog'],['from','so'],['also','like'],['try','past'],['nde','but','react']];
  function near(a,b){return a===b||NEAR.some(function(n){return n.indexOf(a)>=0&&n.indexOf(b)>=0})}
  function plan(words){var S=read(KEY),t=today(),I=index();
    var due=G.filter(function(g){return S[g.id]&&S[g.id].d<=t&&I[g.id].length}).sort(function(a,b){return S[a.id].d-S[b.id].d}).slice(0,2);
    var fresh=null;if(!Object.keys(S).some(function(k){return S[k].n===t})){
      var next=G.filter(function(g){return !S[g.id]&&I[g.id].length>3}).slice(0,4),best=-1;
      next.forEach(function(g){var n=words.filter(function(w){return I[g.id].indexOf(w)>=0}).length;if(n>best){best=n;fresh=g}})}
    return {due:due,fresh:fresh}}

  /* шаг занятия; done — что показать дальше */
  function step(api,words,done){var P=plan(words),tasks=[],res={},shown=[];
    if(!P.fresh&&!P.due.length)return done();
    P.due.forEach(function(g,i){tasks.push([g,i%2?'find':'mean'])});
    if(P.fresh){tasks.push([P.fresh,'mean'],[P.fresh,'find'])}
    function mark(g,right){if(res[g.id]===false)return;res[g.id]=right;var S=read(KEY),s=S[g.id]||{l:0},t=today();
      if(g===P.fresh){s={l:0,d:t+1,n:t}}
      else if(right){s.l=Math.min(s.l+1,GAPS.length-1);s.d=t+GAPS[s.l]}else{s.l=0;s.d=t+1}
      S[g.id]=s;save(S)}
    function phrase(w,id){var d=api.line('x','');d.appendChild(marked(w.ex,w.en,id,w.exr));return d}
    function intro(){var g=P.fresh,ex=examples(g.id,words).slice(0,3);shown=ex;
      api.screen('Конструкція дня');api.line('b',g.t,'ko');api.line('x',g.m);api.line('u','💡 '+g.h);
      ex.forEach(function(w){phrase(w,g.id);api.line('u',w.exr)});
      api.button('Зрозуміло, перевірити →',function(){next()}).focus()}
    var i=0;
    function next(){if(i>=tasks.length)return done();var g=tasks[i][0],kind=tasks[i][1];i++;
      var pool=examples(g.id,words),w=pool.filter(function(x){return shown.indexOf(x)<0})[0]||pool[0];shown.push(w);
      api.screen(g===P.fresh?'Конструкція дня · перевірка':'Граматика · повторення');
      var opts,bank=el('div','kg-o'),answered=false;
      if(kind==='mean'){api.line('u','Що тут означає виділене?');phrase(w,g.id);
        var inside={};parse(w.ex,w.en,w.exr).forEach(function(p){p.g.forEach(function(k){inside[k]=1})});
        opts=[g].concat(shuffle(G.slice(0,Math.max(12,G.indexOf(g)+4)).filter(function(x){return !near(x.id,g.id)&&!inside[x.id]})).slice(0,2)).map(function(x){return {t:x.m,ok:x===g}})}
      else{api.line('u','У якій фразі є це?');api.line('b',g.m);
        var I=index(),wrong=shuffle(window.EW.filter(function(x){return (window.LEVELS||{})[x.en]==='A1'&&x!==w&&x.exr&&x.ex&&I.__any.has(x)&&I[g.id].indexOf(x)<0
          &&!NEAR.some(function(n){return n.indexOf(g.id)>=0&&n.some(function(k){return k!==g.id&&I[k].indexOf(x)>=0})})
          &&!(g.id==='yo'&&/요/.test(x.ex))&&!(g.id==='ban'&&!/[요다까][.?!]*$/.test(x.ex))})).slice(0,2);
        opts=[w].concat(wrong).map(function(x){return {t:x.ex,ok:x===w,ko:1}})}
      api.box.appendChild(bank);
      shuffle(opts).forEach(function(o){var b=api.button(o.t,function(){if(answered)return;answered=true;
          [].forEach.call(bank.children,function(c){c.disabled=true;if(c.dataset.r)c.classList.add('ok')});if(!o.ok)b.classList.add('no');
          mark(g,o.ok);
          var r=api.line('x','');r.appendChild(marked(w.ex,w.en,g.id,w.exr));api.line('u',w.exr);
          api.line('u',(o.ok?'✅ ':'Правильно: ')+g.t+' — '+g.m+(o.ok?'':'. Повернеться завтра.'));
          api.button('Далі →',next).focus()},bank);
        if(o.ko)b.lang='ko';if(o.ok)b.dataset.r=1})}
    if(P.fresh&&!P.due.length)intro();
    else if(P.fresh){var all=tasks;tasks=all.slice(0,P.due.length);var end=done;done=function(){done=end;tasks=all;i=P.due.length;intro()};next()}
    else next()}
  var index0=index;index=function(){var I=index0();if(!I.__any){var s=new Set();G.forEach(function(g){I[g.id].forEach(function(w){s.add(w)})});I.__any=s}return I};
  function known(){var S=read(KEY);return G.filter(function(g){return S[g.id]}).length}

  window.KOG={G:G,parse:parse,index:index,plan:plan,near:near,breakdown:breakdown,button:button,step:step,known:known};

  if(typeof document==='undefined')return;
  var st=el('style');st.textContent='.kg-open{margin:.45rem 0 .2rem;padding:.4rem .85rem;border-radius:999px;border:1px solid rgba(196,181,253,.4);background:rgba(196,181,253,.1);color:#ddd6fe;font:inherit;font-size:.85rem;cursor:pointer}'
    +'.kg{margin:.5rem 0;padding:.3rem .9rem .7rem;border-radius:14px;background:rgba(255,255,255,.05);text-align:left;font-size:1rem;color:#e2e8f0}'
    +'.kg-r{display:grid;grid-template-columns:minmax(5.5rem,auto) 1fr;gap:.2rem 1rem;padding:.55rem 0;border-bottom:1px solid rgba(255,255,255,.08)}.kg-r>b{font-size:1.08rem;max-width:11rem}.kg-b{color:#c4b5fd}.kg-g{margin-top:.2rem;font-size:.9rem;color:rgba(226,232,240,.8)}'
    +'.kg-n{opacity:.55;font-size:.9rem}.kg-k{display:inline-block;padding:.05rem .5rem;margin-right:.2rem;border-radius:8px;background:rgba(121,184,255,.16);color:#bfdbfe;font-weight:600}.kg-h{margin-top:.6rem;color:#f9d58b;font-size:.92rem}'
    +'.kg-m{background:rgba(253,224,138,.2);color:inherit;border-radius:6px;padding:.05rem .25rem}.kg-o{display:grid;gap:.5rem;margin-top:.9rem}.dd .kg-o button{margin:0;padding:.75rem 1rem}';
  document.head.appendChild(st);
  /* в карточках словаря: кнопка появляется вместе с примером */
  var list=document.getElementById('list');if(!list)return;
  var EX=new Map();window.EW.forEach(function(w){if(w.ex&&!EX.has(w.en+'|'+w.ex))EX.set(w.en+'|'+w.ex,w)});
  function add(c){if(c.querySelector(':scope>.kg-c'))return;var e=c.querySelector(':scope>.ex[lang=ko]'),f=c.querySelector('.fd');if(!e||!f)return;
    var w=EX.get(f.dataset.k+'|'+e.textContent);if(!w)return;
    var all=c.querySelectorAll(':scope>.ex'),d=el('div','ex kg-c');d.style.color='inherit';button(d,w);(all[1]&&all[1].textContent===w.exr?all[1]:e).after(d)}
  function scan(n){if(n.matches&&n.matches('.wd'))add(n);if(n.querySelectorAll)[].forEach.call(n.querySelectorAll('.wd'),add)}
  new MutationObserver(function(m){m.forEach(function(x){scan(x.target.closest&&x.target.closest('.wd')||x.target)})}).observe(list,{childList:true,subtree:true});
})();
