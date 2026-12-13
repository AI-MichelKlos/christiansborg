# Holmens Kirke

Hele kirken ligger i sit eget modul, [holmens-kirke.js](../holmens-kirke.js). `index.html` henter modulet og giver det
de byggeklodser, resten af byen også bruger. Modellen består af fire dele: selve korskirken, tagrytteren over
korsskæringen, hovedindgangen mod nordvest og Gravkapellet langs kanalen.

## Sådan ser den rigtige kirke ud
Kilder: lex.dk, opslaget Holmens Kirke, og fotografier af kirken og Gravkapellet.

- Kirken er en korskirke med fire lige lange arme. Den nuværende form er fra 1641-43 ved Leonhard Blasius og er bygget
  ud fra en ankersmedje fra 1563. Koret vender mod sydvest, ikke mod øst som i de fleste kirker.
- Murene er røde. Siden restaureringen i 1871-72 er de dog ikke blankt murværk, men rød cementpuds med imiterede hvide
  fuger. Detaljer som gesimser, vinduesindfatninger og gavlbånd er i sandsten.
- Gavlene er renæssancegavle med vandrette og lodrette led og en svungen kam. Gavlen på fløjen fra 1563 er den
  oprindelige, og gavlene fra 1641-43 følger samme skema.
- Hver langmur har fire høje fladbuede vinduer i sandstensindfatning. Vinduerne i vestgavlen blev muret til i 1871.
- Over korsskæringen sidder en kobberklædt tagrytter med lanterne, løgkuppel og spir.
- Hovedindgangen blev flyttet til den nordvestlige gavl i 1871 og fik en portal med dele fra Roskilde Domkirkes
  kongeportal fra 1635. Foran indgangen ligger den lille skriftemålsbygning fra samme restaurering.
- Gravkapellet er bygget 1705-08 ved J.C. Ernst og ligger som en lang fløj langs kanalen.

En bevidst afvigelse: armenes tage er i spillet kobbergrønne, mens de i virkeligheden er sorte glaserede tegl. Kirken
er grøn på spillets oversigtskort, og de grønne tage holder modellen og kortet sammen.

## Sådan er den bygget i spillet
- Murværket er en tegnet tekstur med røde flader og lyse fuger, så muren ikke bare er en flad farve.
- Kobbertagene har en tekstur med patina og lodrette ståsømsfalse.
- Hvert vindue har sålbænk, to sidesten og en fladbue af fem kilesten med slutsten. Alle sandstensdele samles til sidst
  i to InstancedMesh, så de koster to tegnekald i stedet for mange hundrede.
- Gavlene bygges af en profil med tre afsatser og bløde voluthjørner imellem, med sandstensbånd, blændniche, rund
  åbning, skuldrenes fialer og en guldkugle i toppen.
- Tagrytteren har ottekantet tambur, fire urskiver, en arkadelanterne med otte søjler, løgkuppel, spir, guldkugle og
  vejrhane.
- Indgangen er skriftemålsbygningen i to led med pyramidetage i kobber og foran den en sandstensportal med granittrin,
  to søjler, gesims, trekantgavl, våbenskjold med guldkrone og en egetræsdobbeltdør med jernbeslag.
- Modulet bruger sin egen talrække (`mulberry32(1619)` og `mulberry32(1708)`), så intet andet i byen flytter sig, selv
  om kirken bygges om.

## Årstider og højtider
Modulet bruger den fælles konfiguration `SCENEVISNING` fra `index.html` og har ikke sit eget system:

| Egenskab | Hvad den styrer i kirken |
| --- | --- |
| `detaljer` | De fineste, men dyreste bygningsdetaljer: urskiver, fialer på gavlskuldrene, dørbeslag og kronens takker. Alt andet murværk, vinduer, tage, gavle og portal bygges altid. |
| `julepynt` | Kun grangirlanden med røde bær over hoveddøren. |
| `sne` | Ingenting. Sneen lægges af spillets egen vejrkode oven på modellen, så modulet rører den ikke. |
| `aarstid` | Ingenting direkte. Den afgør, hvad de øvrige egenskaber står på. |

Belysningen er permanent og virker hele året: vinduerne i murene ud mod byen og kanalen får et varmt skær efter
mørkets frembrud, lanternen i tagrytteren lyser, og de to lygter ved hoveddøren er en del af bygningen, ikke julepynt.
Om dagen ses kirken på murværk, sandsten og patina.

Kirken kan derfor ses i alle fire udgaver med adressen:

- `?aarstid=sommer` giver sommer uden sne og uden julepynt
- `?aarstid=vinter` giver vinter med sne, men uden julepynt
- `?spor=jul` giver juleudgaven med sne og julepynt
- `?detaljer=nej` viser den lette udgave

## Ydeevne
Målt fra samme sted på Holmens Bro med 60 billeder kørt frem:

| Udgave | Tegnekald | Trekanter |
| --- | --- | --- |
| Jul, fuld detalje | 128 | 137.514 |
| Vinter uden julepynt | 128 | 136.866 |
| Sommer, fuld detalje | 111 | 136.836 |
| Mordgåden, let udgave | 107 | 103.154 |

Kirken koster omkring ni tegnekald mere end den gamle model i den fulde udgave og ét mere i den lette. Sandstenen er
samlet i to InstancedMesh, vinduesruderne lægges i spillets fælles vinduesbunker, og den lette udgave springer de
dyreste småting over, så modellen også kan være på en telefon.
