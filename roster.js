(() => {
  'use strict';
  const pre='precambrian', paleo='paleozoic', meso='mesozoic', ceno='cenozoic';
  const sea='海', land='陸', shore='水辺';
  const eras = {
    [pre]: {name:'先カンブリア時代', dates:'46億～5.4億年前'},
    [paleo]: {name:'古生代', dates:'5.4億～2.5億年前'},
    [meso]: {name:'中生代', dates:'2.5億～6600万年前'},
    [ceno]: {name:'新生代', dates:'6600万年前～現在'}
  };
  const cards = {};
  const originalArt = new Set(['trilobite','fusulina','ammonite','dino','vicarya','nummulite']);

  function add(id,name,eraKey,habitat,group,move,note,options={}) {
    const affinityEras = options.affinityEras || (eraKey ? [eraKey] : []);
    const aliases = [...new Set([group, ...(options.aliases || [])])];
    cards[id] = Object.freeze({id,name,eraKey,habitat,group,move,note,
      era:eras[eraKey]?.name || '', eraLabel:options.eraLabel || eras[eraKey]?.name || '時代をまたぐ',
      eras: options.eras || affinityEras, affinityEras, environments:options.environments || [habitat],
      kind:options.kind || '時代の生物', aliases, art:originalArt.has(id)?id:null, iconKey:id});
  }

  add('trilobite','三葉虫',paleo,sea,'節足動物','群れ突進','硬い殻をもつ海の節足動物。古生代を代表する示準化石。',{kind:'示準化石',aliases:['無脊椎動物','体化石','サンヨウチュウ']});
  add('fusulina','フズリナ',paleo,sea,'有孔虫','つむじ撃ち','米粒のような殻をもつ有孔虫。古生代の海で栄えた。',{eraLabel:'古生代に繁栄',kind:'示準化石',aliases:['紡錘虫','体化石']});
  add('ammonite','アンモナイト',meso,sea,'頭足類','渦巻き砲','中生代の海で栄えた、渦巻く殻をもつ生物。地層の時代を知る手がかりになる。',{eraLabel:'中生代に繁栄',kind:'示準化石',aliases:['軟体動物','体化石','置換化石','黄鉄鉱化したアンモナイト']});
  add('dino','ティラノサウルス',meso,land,'恐竜','爆走タックル','恐竜が陸上で栄えた中生代。ティラノサウルスは白亜紀の肉食恐竜。',{eraLabel:'中生代に恐竜が繁栄',kind:'示準化石',aliases:['ハ虫類','爬虫類','脊椎動物']});
  add('vicarya','ビカリア',ceno,sea,'巻貝','ドリル奇襲','突起のある細長い巻貝。新生代の浅い海や潮の出入りする水辺にすんでいた。',{eraLabel:'新生代に繁栄',kind:'示準化石',environments:[sea,shore],aliases:['貝','軟体動物','体化石']});
  add('nummulite','カヘイ石',ceno,sea,'有孔虫','円盤スピン','貨幣に似た丸く平たい殻をもつ有孔虫。新生代の浅い海で栄えた。',{eraLabel:'新生代に繁栄',kind:'示準化石',aliases:['貨幣石','ヌンムリテス','体化石']});

  add('cyanobacteria','シアノバクテリア',pre,sea,'細菌','酸素バブル','先カンブリア時代、光合成で酸素を放出した。海水中の鉄が酸化し、縞状鉄鉱層ができた。現在も生きている。',{eras:[pre,paleo,meso,ceno],eraLabel:'先カンブリア時代に酸素を放出',aliases:['光合成','酸素','縞状鉄鉱層']});
  add('dickinsonia','ディキンソニア',pre,sea,'エディアカラ生物群','だ円プレス','先カンブリア時代の海底にいた。平たいだ円形の体に、細かい筋が並ぶ。');
  add('tribrachidium','トリブラキディウム',pre,sea,'エディアカラ生物群','三つ腕うずまき','先カンブリア時代の海の生物。円形の体に、三方向へ曲がる筋がある。');
  add('charniodiscus','カルニオディスクス',pre,sea,'エディアカラ生物群','葉状スイング','先カンブリア時代の海の生物。復元図では、葉のような体が海底から立ち上がる。');
  add('ernietta','エルニエッタ',pre,sea,'エディアカラ生物群','海底ポケット','先カンブリア時代の海底にいた、袋のような形の生物。');
  add('spriggina','スプリギナ',pre,sea,'エディアカラ生物群','しましまダッシュ','先カンブリア時代の海底にいた。平たく細長い体に、いくつもの区切りが見える。');

  add('favosites','ハチノスサンゴ',paleo,sea,'サンゴ','蜂の巣ガード','ハチの巣のように小さな穴が並ぶ、古生代のサンゴ。骨格が体化石として残る。',{aliases:['体化石','無脊椎動物']});
  add('crinoid','ウミユリ',paleo,sea,'棘皮動物','羽うでスイング','ヒトデやウニの仲間。古生代の海で栄えた種類の化石が、地層の年代を知る手がかりになる。今も生きている仲間がいる。',{kind:'示準化石',eras:[paleo,meso,ceno],eraLabel:'古生代に繁栄',aliases:['無脊椎動物']});
  add('cooksonia','クックソニア',paleo,land,'初期の陸上植物','二またショット','古生代の早い時期に陸上に進出した植物。細い茎が二またに分かれる。',{eraLabel:'古生代に植物が上陸',aliases:['陸上植物','植物の上陸','胞子']});
  add('calamites','ロボク',paleo,land,'シダ植物','節だらけの一撃','石炭紀の湿った陸地で繁栄した大型の植物。幹にいくつもの節がある。',{eraLabel:'石炭紀に繁栄',aliases:['大型のシダ植物','陸上植物','石炭','蘆木']});
  add('lepidodendron','リンボク',paleo,land,'シダ植物','うろこアタック','石炭紀の森林をつくった大型の植物。幹の表面に、うろこのような葉の跡が残る。',{eraLabel:'石炭紀に繁栄',aliases:['大型のシダ植物','陸上植物','石炭','鱗木']});
  add('sigillaria','フウインボク',paleo,land,'シダ植物','封印スタンプ','石炭紀に栄えた大型の植物。ロボクやリンボクとともに森林をつくり、のちの石炭のもとになった。',{eraLabel:'石炭紀に繁栄',aliases:['大型のシダ植物','陸上植物','石炭','封印木']});
  add('eusthenopteron','ユーステノプテロン',paleo,shore,'魚類','ひれボーン','デボン紀の魚。ひれの内部に、のちの四肢の骨と対応する骨があった。',{eraLabel:'デボン紀に生息',aliases:['脊椎動物','肉鰭類']});
  add('tiktaalik','ティクターリク',paleo,shore,'魚類','浅瀬プッシュ','デボン紀の浅い水辺にいた魚。平たい頭と、体を支えられるひれをもっていた。',{eraLabel:'デボン紀に生息',aliases:['脊椎動物','ティクターリク・ロゼアエ','肉鰭類']});
  add('ichthyostega','イクチオステガ',paleo,shore,'両生類','四肢ふんばり','デボン紀の水辺でくらした初期の四肢動物。発達した四肢は、脊椎動物の上陸を考える手がかり。',{eraLabel:'古生代に脊椎動物が上陸',aliases:['脊椎動物','四肢動物','脊椎動物の上陸']});

  add('inoceramus','イノセラムス',meso,sea,'二枚貝','殻波ブロック','中生代の海にすんでいた二枚貝。殻には成長にともなう線が並ぶ。',{eraLabel:'中生代に生息',aliases:['貝','軟体動物','体化石']});
  add('trigonia','トリゴニア',meso,sea,'二枚貝','ギザ殻パンチ','中生代の海にすんでいた二枚貝。殻の表面にくっきりした筋がある。',{eraLabel:'中生代に生息',aliases:['貝','軟体動物','体化石']});
  add('kamuy','カムイサウルス',meso,land,'恐竜','くちばしラッシュ','北海道の白亜紀の地層から全身骨格が見つかった植物食恐竜。恐竜の化石は中生代の地層を見分ける手がかりになる。',{eraLabel:'中生代に恐竜が繁栄',kind:'示準化石',aliases:['ハ虫類','爬虫類','脊椎動物','体化石']});
  add('ginkgo','イチョウ',meso,land,'裸子植物','扇の葉カッター','イチョウの仲間は中生代に栄えた。新第三紀の葉の化石と、今の扇形の葉を見比べられる。',{eras:[meso,ceno],eraLabel:'中生代に繁栄',aliases:['生きている化石','陸上植物','木','木の葉']});
  add('cycad','ソテツ',meso,land,'裸子植物','羽の葉スラッシュ','ソテツの仲間はイチョウとともに中生代の陸上で栄えた。今もなかまが見られる。',{eras:[meso,ceno],eraLabel:'中生代に繁栄',aliases:['陸上植物']});
  add('bird','鳥類',meso,land,'脊椎動物','つばさ返し','鳥類は中生代に恐竜の一部から進化した。現在も多くの種類がくらしている。',{eras:[meso,ceno],eraLabel:'中生代に出現',aliases:['鳥','恐竜から分化']});
  add('angiosperm','被子植物',ceno,land,'種子植物','花びらサイクロン','中生代末から広がり、新生代にさらに繁栄した。各地に森林ができた。',{eras:[meso,ceno],affinityEras:[meso,ceno],eraLabel:'中生代末から新生代に繁栄',aliases:['陸上植物','花の咲く植物']});

  add('desmostylus','デスモスチルス',ceno,sea,'哺乳類','束の歯クラッシュ','新生代の沿岸でくらした哺乳類。柱を束ねたような歯をもち、新第三紀の地層から化石が見つかる。',{eraLabel:'新生代に繁栄',kind:'示準化石',environments:[sea,shore],aliases:['脊椎動物','束柱類']});
  add('metasequoia','メタセコイア',ceno,land,'裸子植物','針の葉シャワー','新生代の森林にも生えていた針葉樹。古第三紀の葉の化石が残り、今も生きている。',{eras:[meso,ceno],eraLabel:'新生代の森林',aliases:['陸上植物','針葉樹','木','木の葉']});
  add('human','ホモ・サピエンス',ceno,land,'哺乳類','チームプレイ','新生代の第四紀にアフリカで誕生した現生人類。私たちもこの種に属する。',{eraLabel:'新生代に誕生',aliases:['現生人類','人類','脊椎動物']});
  add('mammoth','マンモス',ceno,land,'哺乳類','氷河の突進','新生代のゾウの仲間。氷づけのマンモスには、皮膚などの軟らかい部分も残る。',{aliases:['脊椎動物','軟体部の化石','氷づけのマンモス']});

  add('reefcoral','造礁サンゴ',null,sea,'サンゴ','サンゴ礁ガード','澄んだ暖かい浅い海で育つ。その場に残った化石は、海の環境を知る手がかりになる。',{kind:'示相化石',eraLabel:'環境の手がかり',aliases:['澄んだ暖かい浅い海','無脊椎動物']});
  add('shijimi','シジミ',null,shore,'二枚貝','汽水シールド','淡水から汽水にすむ。その場に残った化石から、川・湖や河口の環境を推定できる。',{kind:'示相化石',eraLabel:'環境の手がかり',aliases:['淡水','汽水','貝','軟体動物']});
  add('horseshoe','カブトガニ',null,sea,'節足動物','かぶとガード','ジュラ紀の化石と現生の姿がよく似た「生きている化石」。かたい甲羅をもつ。',{eraLabel:'ジュラ紀の化石と現生',kind:'生きている化石',eras:[paleo,meso,ceno],environments:[sea,shore],aliases:['無脊椎動物']});
  add('coelacanth','シーラカンス',null,sea,'魚類','ひれの舞','デボン紀の化石と現在の姿を比べられる魚。「生きている化石」の例。',{eraLabel:'デボン紀の化石と現生',kind:'生きている化石',eras:[paleo,meso,ceno],aliases:['脊椎動物','肉鰭類']});
  add('insect','こはく',null,land,'樹脂の化石','こはくトラップ','木から出た樹脂が化石になったもの。樹脂に閉じ込められた昆虫は、軟らかい部分まで残ることがある。',{kind:'樹脂の化石',eraLabel:'樹脂に閉じ込められた昆虫',aliases:['こはく中の昆虫','昆虫','琥珀','軟体部の化石']});
  add('spider','クモ',null,land,'節足動物','糸しばり','三葉虫やカブトガニと同じく、節のある脚をもつ節足動物。',{eraLabel:'古生代から現在まで',kind:'なかま',eras:[paleo,meso,ceno],aliases:['無脊椎動物']});
  add('starfish','ヒトデ',null,sea,'棘皮動物','星うでアタック','ウミユリやウニの仲間。海でくらす棘皮動物の一員。',{eraLabel:'古生代から現在まで',kind:'なかま',eras:[paleo,meso,ceno],aliases:['無脊椎動物']});
  add('urchin','ウニ',null,sea,'棘皮動物','とげスピン','体をとげでおおわれた海の動物。ウミユリやヒトデの仲間。',{eraLabel:'古生代から現在まで',kind:'なかま',eras:[paleo,meso,ceno],aliases:['無脊椎動物']});
  add('lungfish','ハイギョ',null,shore,'魚類','ひと息ジャンプ','肺で空気を取り込める魚。肉厚なひれをもつ魚の仲間で、今も淡水でくらす種類がいる。',{eraLabel:'古生代から現在まで',kind:'なかま',eras:[paleo,meso,ceno],aliases:['肺魚','肉鰭類','脊椎動物']});

  // Keep the impression card’s original ID for saved teams and rooms.
  add('shellmold','木の葉の跡',null,land,'植物の葉','','泥に埋もれた葉がくさっても、葉の輪郭や葉脈が地層に写って残ることがある。これが印象化石の一例。',{kind:'印象化石',aliases:['木の葉のあと','葉の化石','葉脈','鋳型','いんしょうかせき']});
  add('petrifiedwood','珪化木',null,land,'樹木','', '珪化木（けいかぼく）。この標本では木の成分が二酸化ケイ素に置き換わり、石の中に木目が残った。置換化石の一例。',{kind:'置換化石',aliases:['けいかぼく','木の化石','二酸化ケイ素','ちかんかせき']});

  function field(key,name,eraKey,habitat,art,clue,habitatClue) {
    return {key,name,eraKey,era:eras[eraKey].name,habitat,art,dates:eras[eraKey].dates,clue,eraHint:clue,habitatHint:habitatClue};
  }
  const fields={
    precambrianSea:field('precambrianSea','先カンブリア時代の海',pre,sea,'arena-pre-sea','エディアカラ生物群','海底の生物群'),
    paleoSea:field('paleoSea','古生代の海',paleo,sea,'arena-paleo-sea','三葉虫','海底のウミユリ'),
    paleoLand:field('paleoLand','古生代の森',paleo,land,'arena-paleo-land','フウインボク','地面に張った木の根'),
    paleoShore:field('paleoShore','古生代の水辺',paleo,shore,'arena-paleo-shore','イクチオステガ','川岸の地層'),
    mesoSea:field('mesoSea','中生代の海',meso,sea,'arena-meso-sea','アンモナイト','造礁サンゴ'),
    mesoLand:field('mesoLand','中生代の陸',meso,land,'arena-meso-land','恐竜の骨','地面に張った木の根'),
    cenoSea:field('cenoSea','新生代の浅い海',ceno,sea,'arena-ceno-sea','カヘイ石','造礁サンゴ'),
    cenoLand:field('cenoLand','新生代の陸',ceno,land,'arena-ceno-land','マンモス','地面に張った木の根'),
    cenoShore:field('cenoShore','新生代の河口',ceno,shore,'arena-ceno-sea','ビカリア','淡水と海水が混じる河口')
  };
  const timeline = [
    {"id":"hadean","name":"冥王代","eraKey":"precambrian","clue":"地球が誕生。マグマにおおわれた地表が冷え始める。","order":0,"rank":"累代"},
    {"id":"archean","name":"始生代","eraKey":"precambrian","clue":"太古の海に微生物の集まりが層状の岩をつくる。","order":1,"rank":"累代"},
    {"id":"proterozoic","name":"原生代","eraKey":"precambrian","clue":"酸素が増え、末期の海にはエディアカラ生物群が現れる。","order":2,"rank":"累代"},
    {"id":"cambrian","name":"カンブリア紀","eraKey":"paleozoic","clue":"硬い殻や外骨格をもつ動物が急速に多様化。三葉虫が現れる。","order":3,"rank":"紀"},
    {"id":"ordovician","name":"オルドビス紀","eraKey":"paleozoic","clue":"海の生物が大きく多様化。ウミユリの仲間が現れる。","order":4,"rank":"紀"},
    {"id":"silurian","name":"シルル紀","eraKey":"paleozoic","clue":"陸地に二またの茎を伸ばす初期のクックソニア。","order":5,"rank":"紀"},
    {"id":"devonian","name":"デボン紀","eraKey":"paleozoic","clue":"魚が栄え、水辺にティクターリクやイクチオステガが現れる。","order":6,"rank":"紀"},
    {"id":"carboniferous","name":"石炭紀","eraKey":"paleozoic","clue":"湿地の森林でロボクやリンボクが繁栄。厚い石炭層のもとになる。","order":7,"rank":"紀"},
    {"id":"permian","name":"ペルム紀","eraKey":"paleozoic","clue":"フズリナが栄える。末期の大量絶滅で三葉虫が姿を消す。","order":8,"rank":"紀"},
    {"id":"triassic","name":"三畳紀","eraKey":"mesozoic","clue":"大絶滅の後、陸上に最初期の恐竜が現れる。","order":9,"rank":"紀"},
    {"id":"jurassic","name":"ジュラ紀","eraKey":"mesozoic","clue":"始祖鳥が現れ、巨大な竜脚類が栄える。","order":10,"rank":"紀"},
    {"id":"cretaceous","name":"白亜紀","eraKey":"mesozoic","clue":"花をつける植物が広がり、末期にはティラノサウルスがくらす。","order":11,"rank":"紀"},
    {"id":"paleogene","name":"古第三紀","eraKey":"cenozoic","clue":"恐竜の大量絶滅後に哺乳類が多様化。暖かい海にはカヘイ石。","order":12,"rank":"紀"},
    {"id":"neogene","name":"新第三紀","eraKey":"cenozoic","clue":"日本の暖かい海辺にビカリアとデスモスチルスの化石。","order":13,"rank":"紀"},
    {"id":"quaternary","name":"第四紀","eraKey":"cenozoic","clue":"氷期と間氷期をくり返す地球に、ホモ・サピエンスが現れる。","order":14,"rank":"紀"},
  ];
  const periods = Object.fromEntries(timeline.map(p => [p.id,p]));
  const verified = [
    {
      id:"shellmold", size:"small", periods:[], taxonScope:"陸上植物の葉の印象",
      evidence:"葉の形や葉脈が堆積物に写り、葉が失われたあとも残る。",
      sources:[{title:"米国国立公園局・化石の鋳型",url:"https://www.nps.gov/articles/000/mold-casts-and-steinkerns.htm"}],
      peakPeriods:[], peakEras:[]
    },
    {
      id:"petrifiedwood", size:"medium", periods:[], taxonScope:"木の組織がシリカに置換された標本",
      evidence:"木の組織が二酸化ケイ素に置き換わった珪化木では、木目が石の中に残る。",
      sources:[{title:"米国国立公園局・鉱物による置換",url:"https://www.nps.gov/articles/000/permineralization-and-replacement.htm"}],
      peakPeriods:[], peakEras:[]
    },
    {
      id: "trilobite",
      size: "small",
      periods: ["cambrian","ordovician","silurian","devonian","carboniferous","permian"],
      taxonScope: "三葉虫綱",
      evidence: "古生代6紀にそれぞれ産出記録がある。3葉に分かれる姿はこの綱の共通点。",
      caution: "種により時代と体長が異なる。小型の個体を代表にした。",
      sources: [{"title":"PBDB・Trilobitaの産出記録","url":"https://paleobiodb.org/data1.2/occs/quickdiv.json?base_name=Trilobita&reso=period"}],
      peakEras: ["paleozoic"],
      peakPeriods: []
    },
    {
      id: "fusulina",
      size: "small",
      periods: ["carboniferous","permian"],
      taxonScope: "紡錘虫類",
      evidence: "石炭紀とペルム紀の紡錘虫類。殻は肉眼で見えるほどの大きさ。",
      caution: "フズリナ類には、Fusulina属を含む多くの属がある。",
      sources: [{"title":"九州大学総合研究博物館・フズリナ","url":"https://www.museum.kyushu-u.ac.jp/publications/annual_exhibitions/MUSCOLLECTION2005/041-fossil01%20.html"},{"title":"PBDB・Fusulinoideaの産出記録","url":"https://paleobiodb.org/data1.2/occs/quickdiv.json?base_name=Fusulinoidea&reso=period"}],
      peakEras: ["paleozoic"],
      peakPeriods: ["carboniferous","permian"]
    },
    {
      id: "ammonite",
      size: "medium",
      periods: ["devonian","carboniferous","permian","triassic","jurassic","cretaceous","paleogene"],
      taxonScope: "アンモナイト類（アンモノイド）",
      evidence: "デボン紀に出現し中生代に繁栄。デンマークでは一部の系統が古第三紀のごく初めまで生きた化石記録がある。",
      caution: "古第三紀のごく短い例外的な生残を含む。個々の種の生息期間は短く、示準化石として使える。",
      sources: [{"title":"Machalskiほか・古第三紀初頭の生残化石","url":"https://pmc.ncbi.nlm.nih.gov/articles/PMC12756250/"},{"title":"PBDB・Ammonoideaの産出記録","url":"https://paleobiodb.org/data1.2/occs/quickdiv.json?base_name=Ammonoidea&reso=period"}],
      peakEras: ["mesozoic"],
      peakPeriods: []
    },
    {
      id: "dino",
      size: "large",
      periods: ["cretaceous"],
      taxonScope: "Tyrannosaurus rex",
      evidence: "種まで特定し、白亜紀後期の化石を採用。",
      caution: "恐竜全体は三畳紀からいる。カードの範囲はティラノサウルスに限る。",
      sources: [{"title":"PBDB・Tyrannosaurus rexの産出記録","url":"https://paleobiodb.org/data1.2/occs/list.json?base_name=Tyrannosaurus+rex&show=time&limit=all"}],
      peakEras: [],
      peakPeriods: []
    },
    {
      id: "vicarya",
      size: "small",
      periods: ["paleogene","neogene"],
      taxonScope: "Vicarya属",
      evidence: "始新世から中新世に生息。日本各地では新第三紀の中新世の地層に多い。",
      caution: "潮が出入りする熱帯～亜熱帯の河口や干潟を、海・水辺の両方で表す。",
      sources: [{"title":"徳島県立博物館・ビカリア標本","url":"https://museum.bunmori.tokushima.jp/bb/chigaku/fossils/Vicacarya.html"},{"title":"PBDB・Vicaryaの産出記録","url":"https://paleobiodb.org/data1.2/occs/list.json?base_name=Vicarya&show=time&limit=all"}],
      peakEras: ["cenozoic"],
      peakPeriods: ["neogene"]
    },
    {
      id: "nummulite",
      size: "small",
      periods: ["paleogene"],
      taxonScope: "ヌンムリテス属の大型有孔虫",
      evidence: "古第三紀の海に栄えた。始新世の石灰岩には、硬貨のような形の殻が多く残る。",
      caution: "ヌンムリテス科全体や、別の時代に旧属名で記録された標本は対象外。",
      sources: [{"title":"熊本県博物館ネットワークセンター・ヌンムリテス標本","url":"https://jmapps.ne.jp/kmnc/det.html?data_id=38004"}],
      peakEras: ["cenozoic"],
      peakPeriods: ["paleogene"]
    },
    {
      id: "cyanobacteria",
      size: "small",
      periods: ["proterozoic","cambrian","ordovician","silurian","devonian","carboniferous","permian","triassic","jurassic","cretaceous","paleogene","neogene","quaternary"],
      taxonScope: "シアノバクテリアの仲間",
      evidence: "原生代の微化石、顕生代の各紀の産出記録と現生個体がある。先カンブリア時代の海で酸素を放出した。",
      caution: "始生代の酸素発生型光合成の開始時期は研究中。地球化学的推定を直接の微化石と同じ扱いにしない。小型は細胞の区分。",
      sources: [{"title":"Demoulinほか・酸素発生型光合成の直接証拠","url":"https://www.nature.com/articles/s41586-023-06896-7"},{"title":"PBDB・Cyanobacteriaの産出記録","url":"https://paleobiodb.org/data1.2/occs/quickdiv.json?base_name=Cyanobacteria&reso=period"}],
      peakEras: [],
      peakPeriods: []
    },
    {
      id: "dickinsonia",
      size: "medium",
      periods: ["proterozoic"],
      taxonScope: "Dickinsonia属",
      evidence: "原生代末のエディアカラ紀に、平たいだ円形の化石を残した。",
      caution: "種と成長段階で大きさに幅があり、代表的な復元像で体格を決めた。",
      sources: [{"title":"PBDB・Dickinsoniaの産出記録","url":"https://paleobiodb.org/data1.2/occs/list.json?base_name=Dickinsonia&show=time&limit=all"}],
      peakEras: [],
      peakPeriods: []
    },
    {
      id: "tribrachidium",
      size: "small",
      periods: ["proterozoic"],
      taxonScope: "Tribrachidium属",
      evidence: "三方向にのびる筋をもつ化石が原生代末の海底に残る。",
      caution: "現生の分類群との対応は未確定。体格は化石に残る円盤を基準とした。",
      sources: [{"title":"PBDB・Tribrachidiumの産出記録","url":"https://paleobiodb.org/data1.2/occs/list.json?base_name=Tribrachidium&show=time&limit=all"}],
      peakEras: [],
      peakPeriods: []
    },
    {
      id: "charniodiscus",
      size: "medium",
      periods: ["proterozoic"],
      taxonScope: "Charniodiscus属",
      evidence: "葉に似た姿のエディアカラ生物群。原生代末の海底で生活した。",
      caution: "葉のような外見から植物とは判定しない。類似化石の属の帰属には改訂がある。",
      sources: [{"title":"PBDB・Charniodiscusの産出記録","url":"https://paleobiodb.org/data1.2/occs/list.json?base_name=Charniodiscus&show=time&limit=all"}],
      peakEras: [],
      peakPeriods: []
    },
    {
      id: "ernietta",
      size: "small",
      periods: ["proterozoic"],
      taxonScope: "Ernietta属",
      evidence: "原生代末の海底にいた袋状の生物。化石産出記録はエディアカラ紀に属する。",
      caution: "堆積物に埋まった部分を含むため復元体長には幅がある。",
      sources: [{"title":"PBDB・Erniettaの産出記録","url":"https://paleobiodb.org/data1.2/occs/list.json?base_name=Ernietta&show=time&limit=all"}],
      peakEras: [],
      peakPeriods: []
    },
    {
      id: "spriggina",
      size: "small",
      periods: ["proterozoic"],
      taxonScope: "Spriggina属",
      evidence: "原生代末の細長い生物。浅い海のエディアカラ生物群から知られる。",
      caution: "体の区切りは三葉虫に似るが、系統上の位置を断定しない。",
      sources: [{"title":"PBDB・Sprigginaの産出記録","url":"https://paleobiodb.org/data1.2/occs/list.json?base_name=Spriggina&show=time&limit=all"}],
      peakEras: [],
      peakPeriods: []
    },
    {
      id: "favosites",
      size: "medium",
      periods: ["ordovician","silurian","devonian"],
      taxonScope: "Favosites属",
      evidence: "オルドビス紀、シルル紀、デボン紀に標本がある群体性サンゴ。",
      caution: "石炭紀・ペルム紀に同属とされた標本は、似た形の別系統との見解があるため保留。体格は群体単位。",
      sources: [{"title":"Zapalskiほか・分類の再検討","url":"https://doi.org/10.1371/journal.pone.0149767"},{"title":"PBDB・Favositesの産出記録","url":"https://paleobiodb.org/data1.2/occs/list.json?base_name=Favosites&show=time&limit=all"}],
      peakEras: [],
      peakPeriods: []
    },
    {
      id: "crinoid",
      size: "medium",
      periods: ["ordovician","silurian","devonian","carboniferous","permian","triassic","jurassic","cretaceous","paleogene","neogene","quaternary"],
      taxonScope: "ウミユリ綱",
      evidence: "オルドビス紀以降の各紀に産出記録がある。古生代に栄え、現在も生きている。",
      caution: "茎をもつ代表像で体格を設定。ウミユリ綱が古生代に絶滅したという意味ではない。",
      sources: [{"title":"PBDB・Crinoideaの産出記録","url":"https://paleobiodb.org/data1.2/occs/quickdiv.json?base_name=Crinoidea&reso=period"}],
      peakEras: ["paleozoic"],
      peakPeriods: []
    },
    {
      id: "cooksonia",
      size: "small",
      periods: ["silurian","devonian"],
      taxonScope: "Cooksonia属",
      evidence: "小さな枝分かれした陸上植物。シルル紀とデボン紀の標本がある。",
      caution: "属の分類は胞子のうなどの保存状態に左右される。現生のシダ類そのものとはしない。",
      sources: [{"title":"PBDB・Cooksoniaの産出記録","url":"https://paleobiodb.org/data1.2/occs/list.json?base_name=Cooksonia&show=time&limit=all"}],
      peakEras: [],
      peakPeriods: []
    },
    {
      id: "calamites",
      size: "large",
      periods: ["carboniferous","permian"],
      taxonScope: "Calamites属を中心とするロボク類",
      evidence: "石炭紀の湿地林に栄えた。石炭紀とペルム紀の地層に幹の化石が多い。",
      caution: "幹の化石に付いた名。三畳紀以後に旧名で記載された標本は分類を再確認するまで保留。",
      sources: [{"title":"PBDB・Calamitesの産出記録","url":"https://paleobiodb.org/data1.2/occs/list.json?base_name=Calamites&show=time&limit=all"}],
      peakEras: ["paleozoic"],
      peakPeriods: ["carboniferous"]
    },
    {
      id: "lepidodendron",
      size: "large",
      periods: ["carboniferous","permian"],
      taxonScope: "Lepidodendron属を中心とするリンボク類",
      evidence: "石炭紀・ペルム紀に幹や樹皮の産出記録が多い。石炭紀の森林を代表する。",
      caution: "古い文献のデボン紀などの記録は再同定が必要。樹形の体格は成長した復元像を採用。",
      sources: [{"title":"PBDB・Lepidodendronの産出記録","url":"https://paleobiodb.org/data1.2/occs/list.json?base_name=Lepidodendron&show=time&limit=all"}],
      peakEras: ["paleozoic"],
      peakPeriods: ["carboniferous"]
    },
    {
      id: "sigillaria",
      size: "large",
      periods: ["carboniferous","permian"],
      taxonScope: "Sigillaria属",
      evidence: "石炭紀とペルム紀の幹に特徴的な葉の跡が残る。石炭紀の湿地林で栄えた。",
      caution: "デボン紀の少数の記録は属の再確認を保留する。樹皮の標本と復元樹高を区別した。",
      sources: [{"title":"PBDB・Sigillariaの産出記録","url":"https://paleobiodb.org/data1.2/occs/list.json?base_name=Sigillaria&show=time&limit=all"}],
      peakEras: ["paleozoic"],
      peakPeriods: ["carboniferous"]
    },
    {
      id: "eusthenopteron",
      size: "medium",
      periods: ["devonian"],
      taxonScope: "Eusthenopteron属",
      evidence: "デボン紀の水域の肉鰭類。化石には、肉厚なひれを支えた骨が残る。",
      caution: "直接の祖先・子孫の関係を特定しない。水辺は水中を含む。",
      sources: [{"title":"PBDB・Eusthenopteronの産出記録","url":"https://paleobiodb.org/data1.2/occs/list.json?base_name=Eusthenopteron&show=time&limit=all"}],
      peakEras: [],
      peakPeriods: []
    },
    {
      id: "tiktaalik",
      size: "large",
      periods: ["devonian"],
      taxonScope: "Tiktaalik属",
      evidence: "デボン紀の浅い水域で生活した。ひれの骨が体を支える構造をもつ。",
      caution: "水辺は陸上を自由に歩いたという意味ではない。成体の復元像を大型とした。",
      sources: [{"title":"PBDB・Tiktaalikの産出記録","url":"https://paleobiodb.org/data1.2/occs/list.json?base_name=Tiktaalik&show=time&limit=all"}],
      peakEras: [],
      peakPeriods: []
    },
    {
      id: "ichthyostega",
      size: "medium",
      periods: ["devonian"],
      taxonScope: "Ichthyostega属",
      evidence: "デボン紀の初期四肢動物。水と陸の境での体の支え方を考える化石。",
      caution: "頑丈な四肢と、水中で泳ぐのに適した尾をもっていた。",
      sources: [{"title":"PBDB・Ichthyostegaの産出記録","url":"https://paleobiodb.org/data1.2/occs/list.json?base_name=Ichthyostega&show=time&limit=all"}],
      peakEras: [],
      peakPeriods: []
    },
    {
      id: "inoceramus",
      size: "medium",
      periods: ["jurassic","cretaceous"],
      taxonScope: "Inoceramus属を中心とするイノセラムス",
      evidence: "ジュラ紀と白亜紀の産出記録が多い。白亜紀の地層の対比に使われる。",
      caution: "三畳紀とされた旧同定、イノセラムス科全体の範囲は区別。代表的な片殻の大きさで中型。",
      sources: [{"title":"ケンブリッジ大学地球科学科・標本図鑑","url":"https://p1acollections.esc.cam.ac.uk/p1acollections/items/browse%3Fpage%3D9%26sort_field%3Dadded.html"},{"title":"PBDB・Inoceramusの産出記録","url":"https://paleobiodb.org/data1.2/occs/list.json?base_name=Inoceramus&show=time&limit=all"}],
      peakEras: [],
      peakPeriods: []
    },
    {
      id: "trigonia",
      size: "small",
      periods: ["triassic","jurassic","cretaceous"],
      taxonScope: "Trigonia属",
      evidence: "三畳紀から白亜紀の3紀に記録がある海の二枚貝。中生代の海で栄えた。",
      caution: "現生のネオトリゴニアは別属。形の似た二枚貝をすべて含めない。",
      sources: [{"title":"PBDB・Trigoniaの産出記録","url":"https://paleobiodb.org/data1.2/occs/list.json?base_name=Trigonia&show=time&limit=all"}],
      peakEras: [],
      peakPeriods: []
    },
    {
      id: "kamuy",
      size: "large",
      periods: ["cretaceous"],
      taxonScope: "Kamuysaurus japonicus",
      evidence: "北海道から全身に近い骨格が見つかった、白亜紀の植物食恐竜。",
      caution: "海成層で見つかることと、陸生恐竜が生活した環境を区別。",
      sources: [{"title":"PBDB・Kamuysaurusの産出記録","url":"https://paleobiodb.org/data1.2/occs/list.json?base_name=Kamuysaurus&show=time&limit=all"}],
      peakEras: [],
      peakPeriods: []
    },
    {
      id: "ginkgo",
      size: "large",
      periods: ["jurassic","cretaceous","paleogene","neogene","quaternary"],
      taxonScope: "Ginkgo属",
      evidence: "ジュラ紀の生殖器官、白亜紀以降の化石、現生のイチョウを含む。",
      caution: "ペルム紀・三畳紀のイチョウ類に似た化石を、現生種または確実な本属とは扱わない。",
      sources: [{"title":"Zhou・Zhengによる生殖器官標本","url":"https://www.nature.com/articles/423821a"},{"title":"PBDB・Ginkgoの産出記録","url":"https://paleobiodb.org/data1.2/occs/list.json?base_name=Ginkgo&show=time&limit=all"}],
      peakEras: ["mesozoic"],
      peakPeriods: []
    },
    {
      id: "cycad",
      size: "medium",
      periods: ["carboniferous","permian","triassic","jurassic","cretaceous","paleogene","neogene","quaternary"],
      taxonScope: "ソテツ目",
      evidence: "ソテツの仲間は中生代の陸上で栄えた。石炭紀以降の化石があり、現在も生きている。",
      caution: "現生のソテツ1種の存続期間ではない。葉が似た他群との識別、現生属の初出に注意。",
      sources: [{"title":"サム・ノーブル自然史博物館・ソテツ目","url":"https://samnoblemuseum.ou.edu/common-fossils-of-oklahoma/plant-fossils/green-plants/land-plants/seed-plants/cycads/"},{"title":"PBDB・Cycadalesの産出記録","url":"https://paleobiodb.org/data1.2/occs/quickdiv.json?base_name=Cycadales&reso=period"}],
      peakEras: ["mesozoic"],
      peakPeriods: []
    },
    {
      id: "bird",
      size: "medium",
      periods: ["jurassic","cretaceous","paleogene","neogene","quaternary"],
      taxonScope: "始祖鳥などを含む広義の鳥類",
      evidence: "ジュラ紀の始祖鳥から白亜紀以後の鳥、現在の鳥までを含む。",
      caution: "現生鳥類の共通祖先を起点とする狭義の鳥類は別。カードは代表する陸鳥の体格と環境。",
      sources: [{"title":"PBDB・Avialaeの産出記録","url":"https://paleobiodb.org/data1.2/occs/quickdiv.json?base_name=Avialae&reso=period"}],
      peakEras: [],
      peakPeriods: []
    },
    {
      id: "angiosperm",
      size: "medium",
      periods: ["cretaceous","paleogene","neogene","quaternary"],
      taxonScope: "被子植物の仲間",
      evidence: "白亜紀の花・花粉等の確実な記録から現代まで。中生代末から新生代に広く繁栄した。",
      caution: "白亜紀より前の報告は同定に議論があるため保留。絵の大きさは花と葉の付いた枝が基準。",
      sources: [{"title":"Friisほか・白亜紀の花化石","url":"https://www.nature.com/articles/35066557"},{"title":"PBDB・Angiospermaeの産出記録","url":"https://paleobiodb.org/data1.2/occs/quickdiv.json?base_name=Angiospermae&reso=period"}],
      peakEras: ["mesozoic","cenozoic"],
      peakPeriods: ["cretaceous"]
    },
    {
      id: "desmostylus",
      size: "large",
      periods: ["neogene"],
      taxonScope: "Desmostylus属",
      evidence: "新第三紀中新世の沿岸性哺乳類。骨や歯とその同位体の研究がある。",
      caution: "北太平洋の沿岸で生活した。",
      sources: [{"title":"国立科学博物館・デスモスチルスの生態","url":"https://www.kahaku.go.jp/researcher/nid00000237.html"},{"title":"PBDB・Desmostylusの産出記録","url":"https://paleobiodb.org/data1.2/occs/list.json?base_name=Desmostylus&show=time&limit=all"}],
      peakEras: [],
      peakPeriods: []
    },
    {
      id: "metasequoia",
      size: "large",
      periods: ["cretaceous","paleogene","neogene","quaternary"],
      taxonScope: "Metasequoia属",
      evidence: "白亜紀、古第三紀、新第三紀に産出記録があり、現在も生きている。",
      caution: "メタセコイアは被子植物と同じ森林に生える裸子植物。",
      sources: [{"title":"PBDB・Metasequoiaの産出記録","url":"https://paleobiodb.org/data1.2/occs/list.json?base_name=Metasequoia&show=time&limit=all"}],
      peakEras: [],
      peakPeriods: []
    },
    {
      id: "human",
      size: "medium",
      periods: ["quaternary"],
      taxonScope: "Homo sapiens",
      evidence: "第四紀にアフリカで出現した現生人類。現在もこの紀の中にいる。",
      caution: "年代の数字は個々の標本の再評価で変わるため、カードは紀で表す。",
      sources: [{"title":"PBDB・Homo sapiensの産出記録","url":"https://paleobiodb.org/data1.2/occs/list.json?base_name=Homo+sapiens&show=time&limit=all"}],
      peakEras: [],
      peakPeriods: []
    },
    {
      id: "mammoth",
      size: "large",
      periods: ["neogene","quaternary"],
      taxonScope: "Mammuthus属",
      evidence: "マンモス属は新第三紀の鮮新世と第四紀から知られる。",
      caution: "氷づけの例は第四紀の毛の長いマンモス。属全体の開始と特定種の時代を区別。",
      sources: [{"title":"PBDB・Mammuthusの産出記録","url":"https://paleobiodb.org/data1.2/occs/list.json?base_name=Mammuthus&show=time&limit=all"}],
      peakEras: [],
      peakPeriods: []
    },
    {
      id: "reefcoral",
      size: "medium",
      periods: [],
      taxonScope: "環境を示す造礁サンゴの総称",
      evidence: "その場に残る造礁サンゴは、澄んだ暖かい浅い海の手がかり。",
      caution: "生態による集合で属や種が未指定。地層の年代を決定しない。群体の一部を中型として扱う。",
      sources: [{"title":"米国海洋大気庁・造礁サンゴの環境","url":"https://oceanservice.noaa.gov/education/tutorial_corals/coral05_distribution.html"}],
      peakEras: [],
      peakPeriods: []
    },
    {
      id: "shijimi",
      size: "small",
      periods: [],
      taxonScope: "環境を示すシジミの仲間",
      evidence: "ヤマトシジミは汽水、マシジミなどは淡水の手がかり。",
      caution: "種や層準が未指定の示相化石。海水と淡水の双方が混じる場所を水辺に含める。",
      sources: [{"title":"国土交通省・筑後川のヤマトシジミ","url":"https://www.qsr.mlit.go.jp/chikugo/siryo/02-kawa/01_chikugo/teisei/yamatosijimi.html"}],
      peakEras: [],
      peakPeriods: []
    },
    {
      id: "horseshoe",
      size: "medium",
      periods: ["ordovician","silurian","devonian","carboniferous","permian","triassic","jurassic","cretaceous","paleogene","quaternary"],
      taxonScope: "カブトガニの仲間（Xiphosura）",
      evidence: "オルドビス紀以降、各地の地層から化石が見つかる。ジュラ紀には現生のカブトガニによく似た仲間がいた。",
      caution: "古生代のカブトガニと現生種は、同じ仲間の異なる種。",
      sources: [{"title":"スミソニアン国立動物園・カブトガニ","url":"https://nationalzoo.si.edu/animals/news/10-incredible-horseshoe-crab-facts"},{"title":"PBDB・Xiphosuraの産出記録","url":"https://paleobiodb.org/data1.2/occs/quickdiv.json?base_name=Xiphosura&reso=period"}],
      peakEras: [],
      peakPeriods: []
    },
    {
      id: "coelacanth",
      size: "large",
      periods: ["devonian","carboniferous","permian","triassic","jurassic","cretaceous","quaternary"],
      taxonScope: "シーラカンス類（Actinistia）",
      evidence: "デボン紀から白亜紀の記録と現生の仲間がある。",
      caution: "新生代の長い化石記録の空白は絶滅の証明ではない。古第三紀・新第三紀は確認済みの紀の抽選外。",
      sources: [{"title":"ロンドン自然史博物館・シーラカンス","url":"https://www.nhm.ac.uk/discover/coelacanths-the-fish-that-outdid-the-loch-ness-monster.html"},{"title":"PBDB・Actinistiaの産出記録","url":"https://paleobiodb.org/data1.2/occs/quickdiv.json?base_name=Actinistia&reso=period"}],
      peakEras: [],
      peakPeriods: []
    },
    {
      id: "insect",
      size: "small",
      periods: [],
      taxonScope: "昆虫を閉じ込めた樹脂の化石",
      evidence: "樹脂に閉じ込められた昆虫は、こはくの中に体の細部まで残ることがある。",
      caution: "こはくはさまざまな時代の地層から見つかる。",
      sources: [{"title":"米国自然史博物館・こはく標本群","url":"https://www.amnh.org/research/invertebrate-zoology/collections/amber"}],
      peakEras: [],
      peakPeriods: []
    },
    {
      id: "spider",
      size: "small",
      periods: ["carboniferous","permian","triassic","jurassic","cretaceous","paleogene","neogene","quaternary"],
      taxonScope: "クモ目",
      evidence: "石炭紀以降の各紀にクモ目の化石記録がある。三葉虫と同じく、節のある脚をもつ。",
      caution: "現生の特定種を全期間に広げない。小型のクモを代表にした。",
      sources: [{"title":"PBDB・Araneaeの産出記録","url":"https://paleobiodb.org/data1.2/occs/quickdiv.json?base_name=Araneae&reso=period"}],
      peakEras: [],
      peakPeriods: []
    },
    {
      id: "starfish",
      size: "medium",
      periods: ["ordovician","silurian","devonian","carboniferous","permian","triassic","jurassic","cretaceous","paleogene","neogene","quaternary"],
      taxonScope: "ヒトデ綱",
      evidence: "オルドビス紀からの各紀に産出記録があり、現代の海にもすむ。",
      caution: "種による腕の長さの幅が大きい。カードは中型の成体を想定。",
      sources: [{"title":"PBDB・Asteroideaの産出記録","url":"https://paleobiodb.org/data1.2/occs/quickdiv.json?base_name=Asteroidea&reso=period"}],
      peakEras: [],
      peakPeriods: []
    },
    {
      id: "urchin",
      size: "small",
      periods: ["ordovician","silurian","devonian","carboniferous","permian","triassic","jurassic","cretaceous","paleogene","neogene","quaternary"],
      taxonScope: "ウニ綱",
      evidence: "オルドビス紀以降の各紀にウニ綱の記録がある。現在も海でくらす。",
      caution: "ウニ綱全体の記録で、現在の種が最初からいたという意味ではない。",
      sources: [{"title":"PBDB・Echinoideaの産出記録","url":"https://paleobiodb.org/data1.2/occs/quickdiv.json?base_name=Echinoidea&reso=period"}],
      peakEras: [],
      peakPeriods: []
    },
    {
      id: "lungfish",
      size: "medium",
      periods: ["devonian","carboniferous","permian","triassic","jurassic","cretaceous","paleogene","neogene","quaternary"],
      taxonScope: "肺魚類（Dipnoi）",
      evidence: "デボン紀以降の各紀の化石があり、現在も肺魚の仲間が生きている。",
      caution: "現在の肺魚は淡水にすみ、肺で空気を取り込む。",
      sources: [{"title":"PBDB・Dipnoiの産出記録","url":"https://paleobiodb.org/data1.2/occs/quickdiv.json?base_name=Dipnoi&reso=period"}],
      peakEras: [],
      peakPeriods: []
    },
  ];
  const representativeFields = {
    trilobite: ["cambrian","カンブリア紀の三葉虫の標本を代表にした。"],
    fusulina: ["permian","後期古生代に栄えた大型フズリナ類。ペルム紀の石灰岩の標本を代表にした。"],
    ammonite: ["jurassic","中生代を代表する示準化石。海のジュラ紀の記録が数多い。"],
    dino: ["cretaceous","ティラノサウルス・レックスの化石は白亜紀末の地層から見つかる。"],
    vicarya: ["neogene","日本の中新世に多産するビカリアを代表にした。"],
    nummulite: ["paleogene","古第三紀の暖かい浅い海に、カヘイ石の仲間が栄えた。"],
    cyanobacteria: ["proterozoic","原生代の確実な微化石と酸素放出に着目した。"],
    dickinsonia: ["proterozoic","原生代末のエディアカラ紀の海底にいた。"],
    tribrachidium: ["proterozoic","原生代末のエディアカラ生物群に属する。"],
    charniodiscus: ["proterozoic","葉の形に似た化石が原生代末の海底に残る。"],
    ernietta: ["proterozoic","原生代末のエディアカラ紀の海底にいた。"],
    spriggina: ["proterozoic","原生代末のエディアカラ紀の海底にいた。"],
    favosites: ["silurian","シルル紀によく見つかるハチノスサンゴの群体を代表にした。"],
    crinoid: ["carboniferous","石炭紀前半の海にはウミユリが多く、その化石を含む石灰岩が残る。"],
    cooksonia: ["silurian","陸上に進出した初期の植物として、シルル紀の化石を代表にした。"],
    calamites: ["carboniferous","石炭紀の湿った森林に生えた大型のロボクを代表にした。"],
    lepidodendron: ["carboniferous","リンボクが大きな森林をつくった石炭紀を代表にした。"],
    sigillaria: ["carboniferous","フウインボクが森林で栄えた石炭紀を代表にした。"],
    eusthenopteron: ["devonian","ミグアシャのフラニアンの魚を代表にした。F-F境界より前の水域にいた。"],
    tiktaalik: ["devonian","原記載の標本は後期デボン紀フラニアン。F-F境界より前の水辺にいた。"],
    ichthyostega: ["devonian-post","グリーンランドの標本は後期デボン紀ファメニアン。F-F境界より後の水辺にいた。"],
    inoceramus: ["cretaceous","白亜紀の海から多く見つかるイノセラムスを代表にした。"],
    trigonia: ["jurassic","明瞭な放射状の筋をもつ、中生代ジュラ紀の二枚貝を代表にした。"],
    kamuy: ["cretaceous","北海道から見つかったカムイサウルスの全身骨格は白亜紀のもの。"],
    ginkgo: ["jurassic","生殖器官が保存されたジュラ紀のイチョウ属の化石を代表にした。"],
    cycad: ["jurassic","ソテツの仲間が中生代に栄えた時期のうち、標本が多いジュラ紀を代表にした。"],
    bird: ["jurassic","初期の鳥類が現れたジュラ紀の始祖鳥を代表にした。"],
    angiosperm: ["paleogene","広く栄えた新生代の陸上植物を代表に、花・種実・葉が多く残る古第三紀を選んだ。"],
    desmostylus: ["neogene","新第三紀中新世の北太平洋沿岸にいた海生哺乳類を代表にした。"],
    metasequoia: ["paleogene","古第三紀の地層から、メタセコイアの葉の化石が見つかる。"],
    human: ["quaternary","現生人類がアフリカに出現した第四紀を代表にした。"],
    mammoth: ["quaternary","第四紀の寒冷な陸地にいたマンモスは、氷づけの化石でも知られる。"],
    reefcoral: [null,"造礁サンゴは暖かく澄んだ浅い海を示す。環境だけを海に変える。"],
    shijimi: [null,"シジミからわかるのは淡水・汽水の環境。水辺に変え、今の年代を保つ。"],
    horseshoe: ["jurassic","ジュラ紀の化石に、現在のカブトガニとよく似た甲羅が残る。"],
    coelacanth: ["devonian","デボン紀の海には、F-F境界より前からシーラカンスの仲間がいた。"],
    insect: [null,"こはく中の昆虫は化石の残り方の例。特定の紀に結び付けず陸へ移る。"],
    shellmold: [null,"陸に生えていた木の葉の跡。今の年代の陸へ移る。"],
    petrifiedwood: [null,"陸に生えていた木の幹の一部。今の年代の陸へ移る。"],
    spider: [null,"クモは石炭紀から現在まで続く陸の節足動物。地層を陸に変え、今の年代を保つ。"],
    starfish: [null,"ヒトデはウミユリと同じ棘皮動物。地層を海に変え、今の年代を保つ。"],
    urchin: [null,"ウニはウミユリと同じ棘皮動物。地層を海に変え、今の年代を保つ。"],
    lungfish: [null,"今も淡水にすむ肺魚の仲間がいる。地層を水辺に変え、今の年代を保つ。"]
  };
  const v3Cards = {};
  const sizeNames = {micro:'微小',small:'小型',medium:'中型',large:'大型',giant:'巨大'};
  // Portrait scale describes the pictured organism, shell or colony. It does not modify HP or damage.
  const displayTier = {
    cyanobacteria:'micro', fusulina:'micro',
    dino:'giant', kamuy:'giant', calamites:'giant', lepidodendron:'giant',
    sigillaria:'giant', metasequoia:'giant',
    ginkgo:'small', angiosperm:'small'
  };
  const sizeDetails = {
    cyanobacteria:'顕微鏡で見える細胞が糸状につながっている。', fusulina:'米粒に似た小さな殻。', nummulite:'硬貨に似た平たい殻。',
    dino:'成長したティラノサウルスの全身。', kamuy:'全身骨格から復元した恐竜の姿。',
    calamites:'節のある幹をもつ、成長したロボク。', lepidodendron:'森林にそびえたリンボクの全体。',
    sigillaria:'石炭紀の森林に育った木の全体。', ginkgo:'成木の一部。扇形の葉の付いた枝を描いている。',
    metasequoia:'成長した針葉樹の全体。', angiosperm:'花と葉の付いた枝を描いている。',
    favosites:'蜂の巣のように集まったサンゴの群体。', reefcoral:'サンゴが集まった群体の一部。',
    bird:'初期の鳥類の一羽を代表にした。', mammoth:'氷づけの化石で知られるゾウの仲間。',
    trilobite:'種類や成長段階で大きさが異なる。小型の個体を代表にした。'
  };
  for (const data of verified) {
    const livedEras = [...new Set(data.periods.map(id => periods[id].eraKey))];
    const tier = displayTier[data.id] || data.size;
    const detail = sizeDetails[data.id];
    const displaySize = Object.freeze(detail ? {tier, label:sizeNames[tier], detail} : {tier, label:sizeNames[tier]});
    const sizeNote = detail || displaySize.label;
    const [periodKey, reason] = representativeFields[data.id];
    const shiftTarget = Object.freeze({periodKey, habitat:cards[data.id].habitat, reason});
    v3Cards[data.id] = Object.freeze({...cards[data.id], ...data, livedEras, sizeNote, displaySize, shiftTarget});
  }
  window.BrawlRoster=Object.freeze({cards:Object.freeze(v3Cards), fields:Object.freeze(fields), eras:Object.freeze(eras),
    periods:Object.freeze(periods),timeline:Object.freeze(timeline),environments:Object.freeze([sea,land,shore])});
})();
