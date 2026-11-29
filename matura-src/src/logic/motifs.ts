// Mapa motywów: z sekcji „Motywy literackie” (i podobnych) w opracowaniach lektur buduję
// indeks motyw → lektury z opisem, jak motyw wykorzystać. Etykiety w opracowaniach są różne
// („Miłość”, „Rodzina i miłość”, „Kobieta fatalna”), więc grupuję je w ok. 30 motywów maturalnych.

export interface MotifUse {
  bookId: string;
  title: string;
  author: string;
  epoch: string;
  label: string;
  text: string;
}

export interface Motif {
  id: string;
  name: string;
  uses: MotifUse[];
}

/** Motywy maturalne i słowa, po których je rozpoznaję (etykieta + opis, bez polskich znaków). */
export const MOTIFS: { id: string; name: string; re: RegExp; topic?: RegExp }[] = [
  { id: 'milosc', name: 'Miłość', re: /milos|zakoch|kobieta fatal|uczuci|kochank|romans/ },
  { id: 'smierc', name: 'Śmierć', re: /smierc|umiera|memento|pochow|danse|zgon|ars moriendi|ars bene/ },
  { id: 'cierpienie', name: 'Cierpienie', re: /cierpi|bol\b|hiob|meczen|niezawinion/ },
  { id: 'wojna', name: 'Wojna', re: /wojn|bitw|zaglad|okupac|powstan/ },
  { id: 'ojczyzna', name: 'Ojczyzna i naród', re: /ojczyz|narod|patriot|emigrac|tozsamos|polsk/ },
  { id: 'wladza', name: 'Władza', re: /wladz|tyran|krol|rzadz|despot/ },
  { id: 'bunt', name: 'Bunt', re: /bunt|prometej|sprzeciw|rewolt|rewoluc/ },
  { id: 'wina-kara', name: 'Wina i kara', re: /win[ay]\b|kara|kary|zbrodn|sumien|odpowiedzialnos/ },
  { id: 'przemijanie', name: 'Przemijanie i czas', re: /przemij|vanitas|marnos|czas\b|uplyw|nietrwal|niestalos/ },
  { id: 'natura', name: 'Natura i przyroda', re: /natur|przyrod|ziemi|por rok|arkadi|pejzaz|wies\b/ },
  { id: 'miasto', name: 'Miasto', re: /miast|metropol|ulic/ },
  { id: 'rodzina', name: 'Rodzina', re: /rodzin|ojciec|matk|syn\b|corka|pokoleni|brat/ },
  { id: 'wiara', name: 'Wiara i Bóg', re: /wiar|\bbog|religi|deesis|maryjn|modlit|swiet|sacrum|chrystus/ },
  { id: 'los', name: 'Los i przeznaczenie', re: /fatum|przeznacz|\blos\b|fortun/ },
  { id: 'samotnosc', name: 'Samotność i wyobcowanie', re: /samotn|wyobcow|outsider|odrzuc/ },
  { id: 'praca', name: 'Praca', re: /\bprac|pozytywist|praca u podstaw/ },
  { id: 'podroz', name: 'Podróż i wędrówka', re: /podroz|wypraw|wedrow|tulacz|homo viator/ },
  { id: 'mlodosc', name: 'Młodość i dojrzewanie', re: /mlodos|dojrzew|inicjac|dziecinst/ },
  { id: 'sen', name: 'Sen i marzenie', re: /\bsen\b|snu|marzen|wizj|ulud/ },
  { id: 'zemsta', name: 'Zemsta', re: /zemst|odwet/ },
  { id: 'ofiara', name: 'Poświęcenie i ofiara', re: /ofiar|poswiec|kozio/ },
  { id: 'apokalipsa', name: 'Koniec świata', re: /apokalip|koniec swiata|katastrof/ },
  { id: 'pamiec', name: 'Pamięć i historia', re: /pamiec|histori|przeszlos|tradycj/ },
  { id: 'rozum', name: 'Rozum i nauka', re: /rozum|\bnauk|\bwiedz|\boswiec/ },
  { id: 'szalenstwo', name: 'Szaleństwo', re: /szalen|oblęd|obled|choroba psych/ },
  { id: 'dom', name: 'Dom', re: /\bdom\b|domu|dwor|gniazd/ },
  { id: 'honor', name: 'Honor i godność', re: /honor|godnos|dum[ay]/ },
  { id: 'przyjazn', name: 'Przyjaźń', re: /przyjaz/ },
  { id: 'totalitaryzm', name: 'Totalitaryzm i zniewolenie', re: /totalitar|lagr|oboz|zniewol|terror|komunizm/ },
  { id: 'zlo', name: 'Zło', re: /\bzlo|diab|szatan|demon|piekl/ },
  { id: 'szczescie', name: 'Szczęście', re: /szczesc|carpe diem|zloty srodek|radosc/ },
  { id: 'odwaga', name: 'Bohaterstwo i odwaga', re: /heroi|odwag|bohatersk|mestw|postawa wobec/, topic: /bohater|heroi|odwag|mestw/ },
  { id: 'sztuka', name: 'Sztuka i artysta', re: /sztuk|artyst|poet|tworz|non omnis/ },
];

export const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ł/g, 'l')
    .replace(/\*/g, '');

const MOTIF_SECTION = /motyw|toposy|problematyk/i;

type BookLike = { id: string; sekcje: { tytul: string; bloki: { typ: string; etykieta?: string; tekst?: string }[] }[] };
type EntryLike = { id: string; tytul: string; autor: string; epoka: string };

/** Indeks motywów; motywy bez lektur pomijam, lektury w kolejności chronologicznej (jak na liście). */
export function buildMotifs(entries: EntryLike[], book: (id: string) => BookLike | null): Motif[] {
  const out = new Map<string, MotifUse[]>();
  for (const e of entries) {
    const b = book(e.id);
    if (!b) continue;
    for (const s of b.sekcje.filter((x) => MOTIF_SECTION.test(x.tytul))) {
      for (const bl of s.bloki) {
        if (bl.typ !== 'punkt' || !bl.tekst) continue;
        const label = bl.etykieta ?? '';
        // etykieta decyduje; gdy żaden motyw nie pasuje do etykiety, szukam w opisie (bez części „Wykorzystanie”)
        const lab = norm(label);
        let hits = MOTIFS.filter((m) => m.re.test(lab));
        if (!hits.length) hits = MOTIFS.filter((m) => m.re.test(norm(bl.tekst!.split(/wykorzystanie:/i)[0]))).slice(0, 2);
        for (const m of hits) {
          const list = out.get(m.id) ?? [];
          if (!list.some((u) => u.bookId === e.id && u.label === label)) list.push({ bookId: e.id, title: e.tytul, author: e.autor, epoch: e.epoka, label, text: bl.tekst });
          out.set(m.id, list);
        }
      }
    }
  }
  return MOTIFS.filter((m) => out.has(m.id)).map((m) => ({ id: m.id, name: m.name, uses: out.get(m.id)! }));
}

// Pojęcia z tematów wypracowań CKE, które nie są nazwą motywu, a kierują do kilku motywów naraz.
const TOPIC_MAP: [RegExp, string[]][] = [
  [/relacj|drugiej osob|drugiego czlowiek|miedzyludzk/, ['milosc', 'przyjazn', 'rodzina', 'samotnosc']],
  [/nadziej|czasach trudnych/, ['wiara', 'cierpienie', 'wojna']],
  [/bledn|ocena sytuacji|pomyl|zludzen/, ['wina-kara', 'los', 'szalenstwo']],
  [/postrzega|inni\b|opini/, ['honor', 'samotnosc']],
  [/postaw|celu|\bcel\b|zaangazow|zmian[ay] rzeczywist/, ['bunt', 'praca', 'ofiara', 'odwaga']],
  [/autentycz|udawan|mask/, ['honor', 'milosc']],
  [/wolnos|niewol/, ['bunt', 'totalitaryzm', 'wladza']],
  [/przestrzen|otoczen/, ['miasto', 'dom', 'natura']],
  [/przemian|wewnetrzn/, ['wina-kara', 'wiara', 'mlodosc']],
  [/prawd/, ['rozum', 'wiara']],
  [/problem|trudnosc|mierzyc sie/, ['cierpienie', 'przyjazn', 'wiara']],
  [/sprzecznos|natura ludzk|istota/, ['zlo', 'wina-kara', 'milosc']],
  [/odpowiedzialnos|obowiaz/, ['wina-kara', 'ofiara', 'wladza']],
  [/spelnien|sens zycia/, ['szczescie', 'praca', 'milosc']],
];

/** Motywy pasujące do tematu wypracowania albo pytania (np. „Czy miłość może być siłą niszczącą?”). */
export function motifsForTopic(topic: string, motifs: Motif[]): Motif[] {
  const t = norm(topic);
  const extra = new Set(TOPIC_MAP.filter(([re]) => re.test(t)).flatMap(([, ids]) => ids));
  return motifs.filter((m) => {
    const d = MOTIFS.find((x) => x.id === m.id)!;
    return d.re.test(t) || !!d.topic?.test(t) || extra.has(m.id);
  });
}
