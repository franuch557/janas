// Źródła do porównania przy teorii z matematyki: działy na matemaks.pl.
// Teoria w aplikacji jest napisana własnymi słowami, a link prowadzi do pełniejszego
// omówienia z filmami i zadaniami.

const M = 'https://www.matemaks.pl/';

export const MATH_SOURCES: Record<string, { label: string; url: string }[]> = {
  potegi: [
    { label: 'Potęgowanie i pierwiastkowanie', url: `${M}potegowanie-i-pierwiastkowanie` },
    { label: 'Funkcja wykładnicza', url: `${M}funkcja-wykladnicza` },
  ],
  logarytmy: [
    { label: 'Logarytmy', url: `${M}logarytmy` },
    { label: 'Funkcja logarytmiczna', url: `${M}funkcja-logarytmiczna` },
  ],
  procenty: [{ label: 'Procenty', url: `${M}procenty` }],
  wielomiany: [
    { label: 'Wzory skróconego mnożenia', url: `${M}wzory-skroconego-mnozenia` },
    { label: 'Wielomiany', url: `${M}wielomiany` },
  ],
  rownania: [
    { label: 'Równania i nierówności', url: `${M}rownania-i-nierownosci` },
    { label: 'Układy równań', url: `${M}uklady-rownan` },
  ],
  funkcje: [
    { label: 'Funkcje', url: `${M}funkcje` },
    { label: 'Funkcja liniowa', url: `${M}funkcja-liniowa` },
  ],
  'wartosc-bezwzgledna': [{ label: 'Wartość bezwzględna', url: `${M}wartosc-bezwzgledna` }],
  'kwadratowa-parametr': [
    { label: 'Funkcje', url: `${M}funkcje` },
    { label: 'Funkcja kwadratowa', url: `${M}funkcja-kwadratowa` },
  ],
  wymierne: [{ label: 'Funkcja wymierna', url: `${M}funkcja-wymierna` }],
  ciagi: [{ label: 'Ciągi', url: `${M}ciagi-liczbowe` }],
  'granice-ciagow': [{ label: 'Granica ciągu', url: `${M}granica-ciagu` }],
  trygonometria: [{ label: 'Trygonometria', url: `${M}trygonometria` }],
  planimetria: [{ label: 'Geometria płaska', url: `${M}geometria-plaska` }],
  podobienstwo: [{ label: 'Geometria płaska', url: `${M}geometria-plaska` }],
  okrag: [{ label: 'Geometria płaska', url: `${M}geometria-plaska` }],
  'geometria-analityczna': [
    { label: 'Funkcja liniowa', url: `${M}funkcja-liniowa` },
    { label: 'Geometria analityczna', url: `${M}geometria-analityczna` },
  ],
  stereometria: [{ label: 'Geometria przestrzenna', url: `${M}geometria-przestrzenna` }],
  kombinatoryka: [{ label: 'Kombinatoryka', url: `${M}kombinatoryka` }],
  prawdopodobienstwo: [{ label: 'Rachunek prawdopodobieństwa', url: `${M}rachunek-prawdopodobienstwa` }],
  statystyka: [{ label: 'Statystyka', url: `${M}statystyka` }],
  pochodne: [{ label: 'Pochodne', url: `${M}pochodne` }],
  dowody: [{ label: 'Kurs do matury rozszerzonej', url: `${M}kurs-matura-rozszerzona` }],
};

/** Teoria z polskiego i angielskiego (data/teoria-polski, data/teoria-angielski). */
export interface HumanTopic {
  id: string;
  name: string;
  subject: 'pol-p' | 'ang-p';
  sources: { label: string; url: string }[];
}

const ZPE_PL = { label: 'ZPE (e-podręczniki MEN): język polski', url: 'https://zpe.gov.pl/podstawa-programowa/szkola-ponadpodstawowa/jezyk-polski' };
const CKE_INF = { label: 'Informatory CKE (formuła 2023)', url: 'https://www.gov.pl/web/nauka/informatory-o-egzaminie-maturalnym-w-formule-2023' };
const SWPS = { label: 'SWPS: wiedza z epok w pigułce', url: 'https://swps.pl/images/MATURA/notatki-2024-2025/Jezyk-polski-do-powtorki-wiedza-z-epok-w-pigulce-Uniwersytet-SWPS.pdf' };
const UWB = { label: 'UwB: Nowa matura ustna z języka polskiego', url: 'https://repozytorium.uwb.edu.pl/jspui/bitstream/11320/14662/1/Nowa%20matura%20ustna%20z%20j%c4%99zyka%20polskiego%202023%2c%20red.%20E.%20Jurkowska%2c%20E.%20Gorlewska.pdf' };
const BC = { label: 'British Council: B1–B2 grammar', url: 'https://learnenglish.britishcouncil.org/grammar/b1-b2-grammar' };
const BC_WRITE = { label: 'British Council: writing', url: 'https://learnenglish.britishcouncil.org/skills/writing' };
const BC_SKILLS = { label: 'British Council: listening', url: 'https://learnenglish.britishcouncil.org/skills/listening' };
const BC_VOCAB = { label: 'British Council: vocabulary', url: 'https://learnenglish.britishcouncil.org/vocabulary' };
const ZPE_EN = { label: 'ZPE (e-podręczniki MEN)', url: 'https://zpe.gov.pl/' };

export const HUMAN_TOPICS: HumanTopic[] = [
  { id: 'pl-epoki', name: 'Epoki literackie w pigułce', subject: 'pol-p', sources: [SWPS, ZPE_PL] },
  { id: 'pl-srodki', name: 'Środki stylistyczne', subject: 'pol-p', sources: [ZPE_PL, CKE_INF] },
  { id: 'pl-rodzaje', name: 'Rodzaje i gatunki literackie', subject: 'pol-p', sources: [ZPE_PL] },
  { id: 'pl-wypracowanie', name: 'Wypracowanie maturalne', subject: 'pol-p', sources: [CKE_INF, ZPE_PL] },
  { id: 'pl-jezyk', name: 'Język: funkcje, frazeologia, błędy', subject: 'pol-p', sources: [CKE_INF, ZPE_PL] },
  { id: 'pl-ustny', name: 'Matura ustna: jak budować wypowiedź', subject: 'pol-p', sources: [UWB, CKE_INF] },
  { id: 'en-czasy', name: 'Czasy (tenses)', subject: 'ang-p', sources: [BC, CKE_INF] },
  { id: 'en-strona-bierna', name: 'Strona bierna i mowa zależna', subject: 'ang-p', sources: [BC, CKE_INF] },
  { id: 'en-warunkowe', name: 'Zdania warunkowe i życzenia', subject: 'ang-p', sources: [BC, CKE_INF] },
  { id: 'en-modalne', name: 'Czasowniki modalne i stopniowanie', subject: 'ang-p', sources: [BC, ZPE_EN] },
  { id: 'en-email', name: 'Wypowiedź pisemna: e-mail', subject: 'ang-p', sources: [CKE_INF, ZPE_EN] },
  { id: 'en-wypowiedzi', name: 'Inne wypowiedzi: blog, forum, rozprawka', subject: 'ang-p', sources: [CKE_INF, BC_WRITE] },
  { id: 'en-gramatyka', name: 'Przedimki, -ing i to, phrasal verbs, słowotwórstwo', subject: 'ang-p', sources: [BC, ZPE_EN] },
  { id: 'en-strategie', name: 'Strategie: słuchanie, czytanie, środki językowe', subject: 'ang-p', sources: [CKE_INF, BC_SKILLS] },
  { id: 'en-slownictwo', name: 'Słownictwo z działów (talie fiszek)', subject: 'ang-p', sources: [BC_VOCAB, CKE_INF] },
];
