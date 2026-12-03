# 2.36.0: fri självträning i kapitel 1–10

Granskad 2 december och releasekontrollerad 3 december 2026. Utgångspunkt: GitHubs huvudgren,
`a1f998b708631dd7ba535e15b3f662d1aebcbf08` (2.35.0).

**Publicering godkänd av Anders den 3 december 2026.** Utgåvan öppnar kapitel
1–10 i båda befintliga klasslänkarna. Instruktionen om alla kapitel styr åtkomsten;
manusets krav på att först klara sjuan för att öppna åttan används därför inte
som kapitelspärr i klassernas fria självträning.

## Kodändringar

| Fil | Ändring |
| --- | --- |
| `integration.js` | Båda klassernas befintliga versionsmarkörer ger fri tillgång till 1–10. Menyns `only=7`, `8`, `9` och `10` känns igen och behåller klassens sparutrymme. Den inre åtkomstkontrollen följer den yttre kontrollen även i senare kapitel. |
| `self-practice.js` | Sexans fortsättningskontroll och återupptagning efter omladdning omfattar nu de genererade kapitlen 6–10. |
| `index.html` | Förberett versionsnummer 2.36.0 samt nya cachemarkörer för integrationen och självträningen. |

En elevs uttryckliga jämförelse sparas fortfarande som
`assessment: "self-checked-practice"`, `ok: false`, `independent: false`,
`support: true` och `practised: true`. Den ger fortsatt träning i den separata
träningsomgången. Den skapar inget lärargodkännande eller självständigt rätt svar.
Tomma svar och upprepade klick skapar inga extra resultat. Bearbetning av ett
svar under jämförelsen kostar inget äpple.

## Frågor, länkar och sparningar

| Klass | Oförändrad elevadress |
| --- | --- |
| 6A | https://andersljungvik.github.io/uppdrag-1700/spel-test/?only=1&chapter=1&v=2.7.1 |
| 6B | https://andersljungvik.github.io/uppdrag-1700/spel-test/?only=1&chapter=1&v=2.9.0 |

Eleverna använder samma adresser efter publicering och behöver bara ladda om
den befintliga sidan för att hämta ändringen.

Inget frågepaket, facit, manus, rum eller världspaket ändras. Sjuans befintliga
36 uppgifter har sammanlagt **47 svarsfält**. Alla id:n enligt
`rc7-{ämne}-{0,1,2}` och alla fält behålls. De befintliga rättningsfixarna för
krigsfrågans negation och Marie Anne/Cecile ligger kvar i samma laddningsordning.

Sparnycklarna behålls, inklusive `uppdrag1700.ch7-real-world.20261026.v1`.
Klassernas ordinarie utrymme är fortfarande
`uppdrag1700.integrated.20261023.v1.lesson.1.play.` och självträningens utrymme
är `uppdrag1700.integrated.20261023.v1.self-practice.lesson.1.play.`.
Den befintliga engångskopieringen till självträningen behålls; inget nytt
migreringssteg införs. Äldre svar, sidoresultat, resurser och stämplar raderas
inte för att öppna kapitel. Ingen föregående klarflagga skrivs som genväg.

## Jämförelse med godkänt kapitelmanus

Underlag: [KAPITEL7_MANUS.md](KAPITEL7_MANUS.md) på samma bascommit.
Manuset anger uttryckligen byggkrav; dess acceptanskriterier är inte redan
genomförda speltester. Denna ändring gör den befintliga prototypen användbar
för självträning. Följande skillnader mot det större manusbygget kvarstår.

| Område och befintliga ämnesnycklar | Uppgifter / fält | Prototypens platser: lärling / gesäll / mästare | Manusets fasta plats |
| --- | --- | --- | --- |
| Frihamnen Marstrand: `trade`, `taxes`, `crafts` | 9 / 9 | Marstrands hamn / Tryckeriet / Kajen | Marstrands hamn |
| Sveriges koloni och handeln: `colony`, `company`, `triangle` | 9 / 12 | Gustavias hamn / Kajen / Riksdagshuset | Gustavias hamn |
| Slaveri och motstånd: `oppression`, `resistance`, `abolition` | 9 / 15 | Gustavia / Kaffehuset / Tryckeriet | Gustavias källrum |
| Kungens krig: `warMotive`, `warStart`, `warOutcome` | 9 / 11 | Kajen / Riksdagshuset / Kaffehuset | Riksdagshuset |

Återstående manusarbete:

- **Fyra valbara provområden:** prototypen har en bestämd kedja med fyra
  arbetsbesök per nivå. Valfri ordning inom nivån, fasta hemvister och separata
  områdesrader med tydliga stämpelstatusar behöver byggas samordnat med
  frågornas platskoppling och minnesboken.
- **Start och avslut:** prototypen börjar hos Maja och kräver en fysisk
  slutleverans till Kaffehuset. Manuset anger fri start och avslut efter sista
  områdesprovet. Slutleveransen har bevarats och testats i denna begränsade ändring.
- **Den första beställningen:** hantverkaren, arbetsbordspusslet, kundens
  engångshämtning, återbesöket och deras separata sparade status är fortfarande
  byggarbete. De fyra befintliga berättelsehändelserna ersätter inte detta uppdrag.
- **Berättelse och historisk tid:** scenerna är fortfarande knutna till fasta
  steg. Namngivna scenflaggor oberoende av provordning, tydligare tidskort för
  1784/1785/1789/1790/1847 och ett bestående rättat anslag behöver genomföras
  enligt manuset. Nya historiska uppgifter har inte införts här.
- **Repetition och gatuhändelser:** manusets fulla urval av tidigare frågor,
  begränsning till redan mött innehåll och skydd under känsliga scener behöver
  riktade tester. Den generiska vagnshändelsen är fortfarande tillåten i sjuan.
- **Bedömning och eventuell ny migration:** en framtida områdesmodell behöver
  skilja träningsstämplar, självständigt visade kunskaper och väntande granskning.
  Gamla jämförelser får inte omvandlas till självständiga mästarstämplar.

## Faktiskt genomförda kontroller

Kör den reproducerbara kontrollen från repositoryns rot:

```sh
node docs/spel-test/tests/run-classroom-regressions.cjs
```

**27 av 27 utvalda regressionsskript passerade med Node 24.22.3.** Köraren
avkodar kontrollsummeverifierade diagnoskällor utan att ersätta repositoryns
testfiler med äldre testkopior ur källpaketen. Inga extra paket behövs.

Den nya kontrollen `later-chapters-self-practice.cjs` använder den faktiska
`makePage`-sammansättningen, laddarna och rättningsfixarna mot lokala filer.
Den kompilerar sidornas JavaScript och kör fråge- och kapitelkontrollerna med
DOM-ersättningar. Den verifierar följande:

| Kapitel | Genomförda huvuduppgifter | Uttryckliga självjämförelser | Berättelseval som körts i samma flöde |
| --- | ---: | ---: | ---: |
| 6 | 36 | 8 | Kartstatusen simuleras |
| 7 | 36 | 8 | Alla 4 befintliga scenernas fortsättningsval |
| 8 | 18 | 6 | Scenmotorn körs i separat befintligt test |
| 9 | 24 | 12 | Berättelsekontroller ingår i separata befintliga tester |
| 10 | 24 | 16 | Berättelsekontroller ingår i separata befintliga tester |

Totalt körs 138 huvuduppgifter och 50 självjämförelser i detta flödestest.
Kontrollerna omfattar bland annat återupptaget utkast, kvarvarande jämförelsevy,
omladdning efter jämförda arbetsbesök, dubblettskydd, tomma svar, faktisk
slutleveransplats och oförändrad märkning av jämförda svar. Berättelsevalen i
sjuan skriver inga frågesvar. Båda klassbokmärkena och menyns `only=10` läser
samma befintliga sparutrymme. Den verkliga inre kapitelspärren körs både med
klassens åtkomstbeslut och utan det; inga tidigare kapitel markeras klara.

Befintliga regressioner verifierar dessutom fri åtkomst och sparbevarande i
båda klasslänkarna, självträningen i kapitel 1–5, nivåprogression, äldre
granskningsärenden, sexans 255 rättningsfall, sjuans 163 kontroller,
krigsfrågans positiva och negativa formuleringar, språk, händelsemotor,
världsplacering och rumsrenderingens källkod. Åttans och slutkapitlens
genererings- och innehållstester passerar också.

**Webbläsarkontroll 3 december:** alla tio kapitel syns i den befintliga
6A-länkens elevmeny. Kapitel 7, 8, 9 och 10 har startats utan föregående
klarflaggor. Sjuan återupptas efter omladdning. Nians uppdragsbok visar de
24 minnesövningarna och vägen till ett verkligt frågeförsök; själva försöket
kräver närvaro vid ett bord i Kaffehuset, Tryckeriet eller Arkivet.

Förhandsvisningen injicerar HTML i hämtade grundfiler. En separat testkopia
serverade därför exakt samma HTML-byte som textfiler; kontrollsummekontrollen
var kvar. Denna testanpassning ingår inte i repositoryt eller publiceringen.

**Verifieringsgräns:** ingen fullständig manuell genomspelning, fysisk mobil,
Safari eller samtliga gång-/seglingsvägar har testats. Testernas sparningar är
konstruerade testdata; elevdatorernas lokala sparningar har inte lästs.
Lärandeeffekt och självständigt kunnande kan inte utläsas ur genomförd självträning.

## Status för utgåvan

Kodändringen, 27 av 27 regressionsskript och ovanstående webbläsarkontroll är
klara. Publicering sker till det befintliga offentliga projektets GitHub Pages
efter Anders uttryckliga beslut den 3 december. Publiceringskörning och slutlig
kontroll av de riktiga elevlänkarna dokumenteras i utgåvans pull request.
Manusets större ombyggnad ovan är ett separat kvarstående utvecklingsarbete.
