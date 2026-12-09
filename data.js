/* Astrolia – burç, gezegen ve yorum verileri (özgün metinler) */
const SIGNS = [
  { n: 'Koç', g: '♈', el: 'Ateş', mod: 'Öncü', ruler: 'Mars', dates: '21 Mart – 19 Nisan', style: 'cesur, doğrudan ve hızlı',
    sun: 'Koç Güneşi doğuştan başlatıcıdır. Beklemeyi sevmez, ilk adımı atan sen olursun; enerjin yüksek, sabrın kısadır. Rekabet seni motive eder.',
    moon: 'Duygularını hızlı yaşar, hızlı ifade edersin. Öfken çabuk parlar ama çabuk söner; bağımsızlık hissi duygusal güvenliğin için şarttır.',
    asc: 'İlk bakışta atılgan, enerjik ve özgüvenli görünürsün. İnsanlar seni girişken ve net biri olarak algılar.',
    keys: ['inisiyatif', 'cesaret', 'bağımsızlık'] },
  { n: 'Boğa', g: '♉', el: 'Toprak', mod: 'Sabit', ruler: 'Venüs', dates: '20 Nisan – 20 Mayıs', style: 'sakin, kararlı ve zevk odaklı',
    sun: 'Boğa Güneşi istikrar ve güven arar. Sabırlı, sadık ve inatçısındır; güzelliğe, lezzete ve konfora değer verirsin. Bir şeye karar verdiğinde kolay vazgeçmezsin.',
    moon: 'Duygusal olarak huzur, rutin ve fiziksel yakınlıkla beslenirsin. Güvende hissettiğinde çok sadık ve şefkatlisindir.',
    asc: 'Sakin, güven veren ve sağlam bir duruşun var. İnsanlar seni güvenilir, estetik zevki olan biri olarak görür.',
    keys: ['sadakat', 'sabır', 'konfor'] },
  { n: 'İkizler', g: '♊', el: 'Hava', mod: 'Değişken', ruler: 'Merkür', dates: '21 Mayıs – 20 Haziran', style: 'meraklı, çevik ve konuşkan',
    sun: 'İkizler Güneşi merak ve iletişimle yaşar. Hızlı öğrenir, çabuk sıkılır; aynı anda birçok şeyle ilgilenebilirsin. Zekâ ve mizah en güçlü yanlarındır.',
    moon: 'Duygularını önce zihninle anlamaya çalışırsın. Konuşmak, yazmak ve paylaşmak seni rahatlatır; ruh halin çabuk değişebilir.',
    asc: 'Canlı, esprili ve sohbeti seven biri gibi görünürsün. Genç ve meraklı bir enerji yayarsın.',
    keys: ['merak', 'iletişim', 'uyum sağlama'] },
  { n: 'Yengeç', g: '♋', el: 'Su', mod: 'Öncü', ruler: 'Ay', dates: '21 Haziran – 22 Temmuz', style: 'duygusal, koruyucu ve sezgisel',
    sun: 'Yengeç Güneşi ailesine ve sevdiklerine derin bağlıdır. Koruyucu, sezgisel ve hafızası güçlüdür; dış kabuğu sert görünse de içi çok hassastır.',
    moon: 'Ay burcunda olduğu için duygusal dünyan çok güçlü. Ev, aile ve anılar sana güven verir; kırıldığında kabuğuna çekilebilirsin.',
    asc: 'Yumuşak, ilgili ve anaç bir izlenim bırakırsın. İnsanlar sana kolayca dertlerini açar.',
    keys: ['şefkat', 'sezgi', 'aidiyet'] },
  { n: 'Aslan', g: '♌', el: 'Ateş', mod: 'Sabit', ruler: 'Güneş', dates: '23 Temmuz – 22 Ağustos', style: 'cömert, gururlu ve yaratıcı',
    sun: 'Aslan Güneşi sahnenin ışığını sever. Cömert, sıcakkanlı ve yaratıcısın; takdir edilmek ve sevdiklerini parlatmak için yaşarsın. Gururun en büyük hassasiyetindir.',
    moon: 'Duygusal olarak ilgi, sevgi ve takdire ihtiyaç duyarsın. Sevdiklerine çok cömert davranır, karşılığında içten bir sadakat beklersin.',
    asc: 'Karizmatik, görkemli ve dikkat çeken bir duruşun var. Bir odaya girdiğinde fark edilirsin.',
    keys: ['liderlik', 'yaratıcılık', 'cömertlik'] },
  { n: 'Başak', g: '♍', el: 'Toprak', mod: 'Değişken', ruler: 'Merkür', dates: '23 Ağustos – 22 Eylül', style: 'analitik, titiz ve yardımsever',
    sun: 'Başak Güneşi ayrıntıyı görür ve düzeltmek ister. Çalışkan, pratik ve yardımseversin; kendine karşı en acımasız eleştirmen yine sensin.',
    moon: 'Duygularını düzen, iş ve faydalı olma yoluyla işlersin. Endişelenmeye eğilimlisin; rutinler seni sakinleştirir.',
    asc: 'Düzgün, temiz ve ölçülü bir görüntü verirsin. İnsanlar seni dikkatli ve güvenilir bulur.',
    keys: ['analiz', 'hizmet', 'düzen'] },
  { n: 'Terazi', g: '♎', el: 'Hava', mod: 'Öncü', ruler: 'Venüs', dates: '23 Eylül – 22 Ekim', style: 'dengeli, nazik ve uyum arayan',
    sun: 'Terazi Güneşi denge ve adalet arar. Diplomatik, zarif ve ilişki odaklısın; karar vermekte zorlanabilir, çatışmadan kaçınabilirsin.',
    moon: 'Duygusal huzurun ilişkilerinin uyumuna bağlı. Yalnız kalmak seni zorlar; güzel ve düzenli ortamlar ruhunu iyileştirir.',
    asc: 'Nazik, çekici ve uyumlu bir izlenim bırakırsın. Estetik ve sosyal zekân hemen fark edilir.',
    keys: ['uyum', 'adalet', 'estetik'] },
  { n: 'Akrep', g: '♏', el: 'Su', mod: 'Sabit', ruler: 'Plüton', dates: '23 Ekim – 21 Kasım', style: 'tutkulu, derin ve gizemli',
    sun: 'Akrep Güneşi yoğun yaşar. Tutkulu, kararlı ve gözlemcisin; yüzeysellikten hoşlanmaz, işin özüne inersin. Güven kazanması zordur ama kazandığında ömür boyu sadıktır.',
    moon: 'Duyguların derin ve sessizdir; kolay açılmazsın ama hissettiğin her şey çok yoğundur. Dönüşüm ve yeniden doğuş hayatının temasıdır.',
    asc: 'Manyetik, esrarengiz ve güçlü bir bakışın var. İnsanlar seni ilk anda ciddiye alır.',
    keys: ['tutku', 'dönüşüm', 'sadakat'] },
  { n: 'Yay', g: '♐', el: 'Ateş', mod: 'Değişken', ruler: 'Jüpiter', dates: '22 Kasım – 21 Aralık', style: 'özgür, iyimser ve maceracı',
    sun: 'Yay Güneşi özgürlük, keşif ve anlam arar. İyimser, dürüst ve mizahlısın; sınırlanmak seni en çok yoran şeydir. Büyük resmi görürsün.',
    moon: 'Duygusal olarak hareket, umut ve özgürlük ihtiyacı duyarsın. Karamsarlığa uzun süre dayanamaz, yeni ufuklarla toparlanırsın.',
    asc: 'Neşeli, açık sözlü ve enerjik görünürsün. Seyahat ve öğrenme tutkun dışarıdan belli olur.',
    keys: ['keşif', 'iyimserlik', 'özgürlük'] },
  { n: 'Oğlak', g: '♑', el: 'Toprak', mod: 'Öncü', ruler: 'Satürn', dates: '22 Aralık – 19 Ocak', style: 'disiplinli, hırslı ve sorumluluk sahibi',
    sun: 'Oğlak Güneşi uzun vadeli hedefler için çalışır. Disiplinli, sorumluluk sahibi ve sabırlısın; başarıya basamak basamak ulaşırsın. Zamanla daha da güçlenirsin.',
    moon: 'Duygularını kontrol altında tutmaya eğilimlisin. Güvenlik ve başarı hissi iç huzurunu belirler; sevgini sözle değil eylemle gösterirsin.',
    asc: 'Ciddi, olgun ve kendinden emin görünürsün. İnsanlar seni yetkin ve güvenilir bulur.',
    keys: ['disiplin', 'hırs', 'sorumluluk'] },
  { n: 'Kova', g: '♒', el: 'Hava', mod: 'Sabit', ruler: 'Uranüs', dates: '20 Ocak – 18 Şubat', style: 'özgün, bağımsız ve vizyoner',
    sun: 'Kova Güneşi farklı olmaktan çekinmez. Özgün, insancıl ve vizyonersin; kuralları sorgular, geleceğe dair fikirler üretirsin. Duygusal mesafe koymak bazen seni uzak gösterir.',
    moon: 'Duygusal alanın ve özgürlüğün senin için kutsaldır. Arkadaşlıklar ve ortak ideallerle beslenir, aşırı yakınlıkta nefes almak istersin.',
    asc: 'Biraz esrarengiz, özgün ve entelektüel bir görüntün var. Kalabalıkta bile farklı durursun.',
    keys: ['özgünlük', 'vizyon', 'dostluk'] },
  { n: 'Balık', g: '♓', el: 'Su', mod: 'Değişken', ruler: 'Neptün', dates: '19 Şubat – 20 Mart', style: 'hayalperest, şefkatli ve sezgisel',
    sun: 'Balık Güneşi hayal gücü ve empatiyle yaşar. Şefkatli, sanatsal ve sezgiselsin; başkalarının acısını kendi acın gibi hissedebilirsin. Sınır koymayı öğrenmek önemli.',
    moon: 'Duygusal dünyan okyanus gibi geniş. Çevrenin enerjisini sünger gibi çekersin; yalnız kalma ve yaratma zamanı sana şifa verir.',
    asc: 'Yumuşak bakışlı, hayalci ve ulaşılması kolay birisin. İnsanlar seni anlayışlı ve naif bulur.',
    keys: ['empati', 'hayal gücü', 'sezgi'] }
];

const SIGN_COLORS = { 'Ateş': '#ff8a65', 'Toprak': '#8bc98f', 'Hava': '#5ec8f2', 'Su': '#a58bf0' };

const PLANETS = {
  Sun:     { n: 'Güneş',  g: '☉', d: 'Özün ve kimliğin' },
  Moon:    { n: 'Ay',     g: '☽', d: 'Duygusal dünyan' },
  Mercury: { n: 'Merkür', g: '☿', d: 'Düşünme ve iletişim biçimin' },
  Venus:   { n: 'Venüs',  g: '♀', d: 'Aşk ve değer anlayışın' },
  Mars:    { n: 'Mars',   g: '♂', d: 'Enerjin ve harekete geçme tarzın' },
  Jupiter: { n: 'Jüpiter',g: '♃', d: 'Şansın ve büyüme alanın' },
  Saturn:  { n: 'Satürn', g: '♄', d: 'Sorumluluk ve sınav alanın' },
  Uranus:  { n: 'Uranüs', g: '♅', d: 'Değişim ve özgürlük arayışın' },
  Neptune: { n: 'Neptün', g: '♆', d: 'Hayal gücün ve sezgin' },
  Pluto:   { n: 'Plüton', g: '♇', d: 'Dönüşüm gücün' },
  Node:    { n: 'Kuzey Düğüm', g: '☊', d: 'Ruhsal gelişim yönün' }
};

const HOUSES = [
  'kimlik ve dış görünüş', 'para ve değerler', 'iletişim ve çevre', 'ev ve aile', 'aşk, eğlence ve yaratıcılık', 'iş rutini ve sağlık',
  'ortaklıklar ve evlilik', 'ortak kaynaklar ve dönüşüm', 'inançlar, eğitim ve seyahat', 'kariyer ve toplumsal konum', 'arkadaşlar ve hedefler', 'bilinçaltı ve iç dünya'
];

const MOON_PHASES = [
  { max: 22.5, n: 'Yeni Ay', t: 'Yeni başlangıçlar ve niyet koyma zamanı.' },
  { max: 67.5, n: 'Hilal (Büyüyen)', t: 'Başlattığın işlere ilk adımları atma zamanı.' },
  { max: 112.5, n: 'İlk Dördün', t: 'Engeller çıkabilir; kararlılık göster.' },
  { max: 157.5, n: 'Şişkin Ay (Büyüyen)', t: 'İnce ayar yap, sabırla olgunlaşmasını bekle.' },
  { max: 202.5, n: 'Dolunay', t: 'Duygular yüksek, sonuçlar ortaya çıkar; fazla tepki vermemeye dikkat.' },
  { max: 247.5, n: 'Şişkin Ay (Küçülen)', t: 'Paylaşma, teşekkür etme ve öğrendiklerini aktarma zamanı.' },
  { max: 292.5, n: 'Son Dördün', t: 'Eskiyi bırakma, ayıklama ve af zamanı.' },
  { max: 337.5, n: 'Hilal (Küçülen)', t: 'Dinlen, toparlan, yeni döngüye hazırlan.' },
  { max: 360.1, n: 'Yeni Ay', t: 'Yeni başlangıçlar ve niyet koyma zamanı.' }
];

const DAILY = {
  love: [
    'Birine açılmak için bugün cesaretin yüksek; samimi bir mesaj iyi gelebilir.',
    'İlişkilerde küçük jestler büyük etki yapıyor. Karşındakini dinlemeye zaman ayır.',
    'Eski bir konu yeniden gündeme gelebilir; acele etmeden, sakin konuş.',
    'Yalnızsan sosyal ortamlarda ilginç biriyle karşılaşabilirsin.',
    'Beklentilerini net söylemen bir yanlış anlamayı çözebilir.',
    'Sevdiklerinle kaliteli zaman geçirmek ruhunu dinlendirecek.'
  ],
  career: [
    'İş tarafında bekleyen bir konuyu bugün bitirmek rahatlatacak.',
    'Yeni bir fikrini paylaşmak için uygun bir gün; ama önce hazırlığını yap.',
    'Takım çalışması bugün bireysel çalışmadan daha verimli olabilir.',
    'Finansal kararlarda acele etme; rakamları bir kez daha kontrol et.',
    'Bir teklif veya fırsat gelebilir. Şartları dikkatle oku.',
    'Planlarını yazıya dökmek seni hedefine yaklaştıracak.'
  ],
  health: [
    'Bol su iç ve kısa bir yürüyüş yap; enerjin toparlanır.',
    'Uykunu düzene sokmak bugün her şeyden önemli.',
    'Zihnini yoran şeyleri kısa bir nefes egzersiziyle yavaşlat.',
    'Ağır yemeklerden uzak durmak kendini hafif hissettirecek.',
    'Bedenin hareket istiyor; esneme ya da hafif spor iyi gelir.'
  ],
  tip: [
    'Bugün sezgilerine güven, ilk hissin doğru yolu gösteriyor.',
    'Küçük bir iyilik beklemediğin bir kapıyı açabilir.',
    'Telefondan biraz uzaklaşıp anı yaşamak sana iyi gelecek.',
    'Sabır bugünün anahtarı; her şey zamanında yerini bulacak.',
    'Bir şeyi bırakmak, yeni bir şeye yer açacak.'
  ]
};

const MOON_TRANSIT = [
  'Ay senin burcunda: duygusal farkındalığın yüksek, kendi ihtiyaçlarına odaklan.',
  'Ay yan burcunda: para, konfor ve sahip olduklarını gözden geçirme günü.',
  'Ay burcunla uyumlu bir açıda: iletişim ve sosyal bağlar akıcı ilerliyor.',
  'Ay burcunla gerilimli açıda: ev, aile ve duygusal konularda hassas olabilirsin.',
  'Ay burcunla ahenkli bir üçgende: şans ve yaratıcılık seni destekliyor.',
  'Ay burcunla uyumsuz bir açıda: rutinlerde aksama olabilir, esnek kal.',
  'Ay burcunun karşısında: ilişkilerde dengeyi kurma ve karşı tarafı anlama günü.',
  'Ay burcunla uyumsuz açıda: iş ve sağlık rutinlerinde ince ayar yap.',
  'Ay burcunla ahenkli bir üçgende: şans, seyahat ve öğrenme seni destekliyor.',
  'Ay burcunla gerilimli bir karede: kariyer ve sorumluluklar ön planda, sabırlı ol.',
  'Ay burcunla uyumlu açıda: arkadaşlar ve gelecek planları ön planda.',
  'Ay burcunun gerisinde: iç dünyana dönme, dinlenme ve bırakma zamanı.'
];

const COMPAT = [
  'Aynı burç: birbirinizi yansıtırsınız. Kolay anlaşır, ama aynı hataları da birlikte yapabilirsiniz.',
  'Yan burçlar: farklı değerler ve tarzlar var. Birbirinizden öğrenirseniz güçlü bir tamamlanma olur.',
  'Altmışlık uyum: aranızda doğal bir arkadaşlık ve işbirliği var. Rahat ve destekleyici bir bağ.',
  'Kare açı: sürtüşme ve çekim birlikte. Tutkulu ama zorlu; ikiniz de büyür.',
  'Üçgen uyum: aynı elementi paylaşırsınız. Çok kolay anlaşır, akıcı bir ilişki yaşarsınız.',
  'Uzak ilişki açısı: birbirinizi anlamak çaba ister. Merak ve sabırla köprü kurulur.',
  'Zıt burçlar: güçlü çekim ve tamamlanma. Dengeyi bulursanız harika bir ikili olursunuz.'
];

const LUCKY_COLORS = ['Mor', 'Altın', 'Turkuaz', 'Kırmızı', 'Lacivert', 'Yeşil', 'Pembe', 'Gümüş'];
const CITIES = [
  ['İstanbul', 41.01, 28.98, 'Europe/Istanbul'], ['Ankara', 39.93, 32.86, 'Europe/Istanbul'], ['İzmir', 38.42, 27.14, 'Europe/Istanbul'],
  ['Mersin', 36.81, 34.64, 'Europe/Istanbul'], ['Adana', 37.0, 35.32, 'Europe/Istanbul'], ['Antalya', 36.9, 30.69, 'Europe/Istanbul'],
  ['Bursa', 40.19, 29.06, 'Europe/Istanbul'], ['Konya', 37.87, 32.48, 'Europe/Istanbul'], ['Gaziantep', 37.07, 37.38, 'Europe/Istanbul'],
  ['Kayseri', 38.73, 35.49, 'Europe/Istanbul'], ['Eskişehir', 39.78, 30.52, 'Europe/Istanbul'], ['Diyarbakır', 37.91, 40.24, 'Europe/Istanbul'],
  ['Samsun', 41.29, 36.33, 'Europe/Istanbul'], ['Trabzon', 41.0, 39.72, 'Europe/Istanbul'], ['Denizli', 37.78, 29.09, 'Europe/Istanbul'],
  ['Erzurum', 39.9, 41.27, 'Europe/Istanbul'], ['Van', 38.49, 43.38, 'Europe/Istanbul'], ['Malatya', 38.35, 38.31, 'Europe/Istanbul'],
  ['Şanlıurfa', 37.16, 38.79, 'Europe/Istanbul'], ['Hatay', 36.2, 36.16, 'Europe/Istanbul'], ['Muğla', 37.22, 28.36, 'Europe/Istanbul'],
  ['Balıkesir', 39.65, 27.89, 'Europe/Istanbul'], ['Tekirdağ', 40.98, 27.51, 'Europe/Istanbul'], ['Sakarya', 40.78, 30.4, 'Europe/Istanbul'],
  ['Kocaeli', 40.77, 29.92, 'Europe/Istanbul'], ['Manisa', 38.61, 27.43, 'Europe/Istanbul'], ['Aydın', 37.85, 27.85, 'Europe/Istanbul'],
  ['Kahramanmaraş', 37.58, 36.94, 'Europe/Istanbul'], ['Sivas', 39.75, 37.02, 'Europe/Istanbul'], ['Edirne', 41.68, 26.56, 'Europe/Istanbul'],
  ['Zonguldak', 41.45, 31.8, 'Europe/Istanbul'], ['Lefkoşa', 35.19, 33.38, 'Asia/Nicosia'], ['Berlin', 52.52, 13.4, 'Europe/Berlin'],
  ['Londra', 51.51, -0.13, 'Europe/London'], ['Paris', 48.86, 2.35, 'Europe/Paris'], ['New York', 40.71, -74.01, 'America/New_York'],
  ['Bakü', 40.41, 49.87, 'Asia/Baku']
];
