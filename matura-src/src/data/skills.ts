// Umiejętności z matematyki: drobniejszy podział działów z taxonomy.ts.
// Dział mówi „Równania i nierówności 60%”, umiejętność mówi, co dokładnie nie wychodzi
// („nierówność kwadratowa”). Podział według wymagań podstawy programowej (CKE)
// i lekcji matemaks.pl; umiejętności z obu poziomów (levels 'PR') są wspólne dla
// matematyki podstawowej i rozszerzonej, więc wynik z jednej części liczy się w drugiej.
//
// `rx`: wzorce (bez wielkości liter, na tekście po normalizacji NFKC) do automatycznego
// przypisania zadań CKE (dział zadania z arkusza tylko pomaga: stare działy mają błędy).
// Działy 'funkcje' i 'statystyka' są nowe (w taxonomy.ts były w innych działach). Wynik przypisania jest
// w data/umiejetnosci-zadan.json (scripts/umiejetnosci.mjs), ręczne poprawki w
// data/umiejetnosci-recznie.json.
//
// Plik bez składni TypeScript, której Node nie umie pominąć (skrypty importują go wprost).

export type SkillLevels = 'P' | 'R' | 'PR';

export interface Skill {
  id: string;
  /** dział z taxonomy.ts */
  topic: string;
  name: string;
  /** P: tylko podstawa, R: tylko rozszerzenie, PR: oba poziomy */
  levels: SkillLevels;
  rx: string[];
  /** wzorzec konieczny: bez niego umiejętność nie jest brana pod uwagę */
  need?: string;
}

export const MATH_SKILLS: Skill[] = [
  // ---------- potęgi, pierwiastki, funkcja wykładnicza ----------
  { id: 'potegi-dzialania', topic: 'potegi', name: 'Działania na potęgach', levels: 'PR', rx: ['\\^', 'potęg', '\\d\\s*[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]'] },
  { id: 'pierwiastki', topic: 'potegi', name: 'Pierwiastki i usuwanie niewymierności', levels: 'P', rx: ['√', 'pierwiast', 'niewymierno'] },
  { id: 'przyblizenia', topic: 'potegi', name: 'Przybliżenia, błąd i notacja wykładnicza', levels: 'P', rx: ['przybliż', 'błąd (względny|bezwzględny)', '10\\s*\\^?\\s*-?\\d+\\s*$', 'zaokrągl'] },
  { id: 'funkcja-wykladnicza', topic: 'potegi', name: 'Funkcja wykładnicza i jej zastosowania', levels: 'PR', rx: ['wykładnicz', 'populac', 'rozpad', 'bakteri', 'połowicz', 'ładun', 'kondensator', 'zależnością'] },

  // ---------- logarytmy ----------
  { id: 'logarytm-obliczanie', topic: 'logarytmy', name: 'Obliczanie logarytmów i ich własności', levels: 'PR', rx: ['log'] },
  { id: 'rownania-logarytmiczne', topic: 'logarytmy', name: 'Równania i nierówności z logarytmem', levels: 'R', rx: ['(równanie|nierówno).{0,40}log', 'log.{0,40}(równani|nierówno)'] },

  // ---------- procenty ----------
  { id: 'procenty-obliczenia', topic: 'procenty', name: 'Procenty i punkty procentowe', levels: 'P', rx: ['%', 'procent', 'cen[aęy]', 'obniż', 'podwyż'] },
  { id: 'procent-skladany', topic: 'procenty', name: 'Lokaty i procent składany', levels: 'PR', rx: ['lokat', 'kapitaliz', 'oprocentowan', 'kredyt'] },

  // ---------- wyrażenia, wielomiany ----------
  { id: 'wzory-skroconego-mnozenia', topic: 'wielomiany', name: 'Wzory skróconego mnożenia', levels: 'P', rx: ['\\)\\s*[²³2]', 'skrócon', '\\(\\s*\\d?\\s*[a-z]\\s*[−+-]\\s*\\d+\\s*\\)\\s*[−+-]\\s*\\('] },
  { id: 'wyrazenia-algebraiczne', topic: 'wielomiany', name: 'Przekształcanie wyrażeń algebraicznych', levels: 'P', rx: ['wyrażeni', 'dla każdej liczby rzeczywistej'] },
  { id: 'wielomian-rownania', topic: 'wielomiany', name: 'Wielomiany: rozkład i równania wielomianowe', levels: 'PR', rx: ['wielomian', 'x\\s*[³3]', 'stopnia'], need: 'wielomian|stopnia|x\\s*[³3]|rozkład' },
  { id: 'wielomian-reszta', topic: 'wielomiany', name: 'Dzielenie wielomianów, twierdzenie Bézouta', levels: 'R', rx: ['reszt', 'podziel.{0,30}wielomian', 'dwumian', 'bézout|bezout'] },
  { id: 'wielomian-parametr', topic: 'wielomiany', name: 'Wielomiany z parametrem', levels: 'R', rx: ['parametr', '\\bm\\b'] },

  // ---------- równania, nierówności, funkcje ----------
  { id: 'przedzialy-zbiory', topic: 'rownania', name: 'Przedziały i zbiory na osi liczbowej', levels: 'P', rx: ['przedział', 'osi liczbowej', 'zbi[oó]r'] },
  { id: 'rownania-liniowe', topic: 'rownania', name: 'Równania i nierówności liniowe', levels: 'P', rx: ['nierówno', 'równani'] },
  { id: 'uklad-rownan', topic: 'rownania', name: 'Układy równań', levels: 'P', rx: ['układ'] },
  { id: 'rownanie-iloczynowe', topic: 'rownania', name: 'Równania iloczynowe i rozkład na czynniki', levels: 'P', rx: ['\\)\\s*\\(', '\\)\\s*⋅\\s*\\(', 'iloczyn'] },
  { id: 'nierownosc-kwadratowa', topic: 'rownania', name: 'Równania i nierówności kwadratowe', levels: 'PR', rx: ['[x]\\s*[²2]', 'kwadratow'] },
  { id: 'zadanie-z-trescia', topic: 'rownania', name: 'Zadania z treścią (układanie równań)', levels: 'PR', rx: ['zł', 'km', 'godzin', 'kupi', 'uczni', 'prędko', 'ile (było|jest|kosztu)'] },
  { id: 'funkcja-wlasnosci', topic: 'funkcje', name: 'Funkcje: wykres, dziedzina, zbiór wartości, monotoniczność', levels: 'PR', rx: ['wykres', 'dziedzin', 'zbiór wartości', 'rosnąc', 'malejąc', 'monoton', 'miejsc.{0,5}zerow'] },
  { id: 'przeksztalcenia-wykresow', topic: 'funkcje', name: 'Przesunięcia i przekształcenia wykresów', levels: 'PR', rx: ['przesun', 'symetri.{0,30}(oś|osi|względem)', 'wektor', 'g\\(x\\)\\s*=\\s*f\\('] },
  { id: 'funkcja-liniowa', topic: 'funkcje', name: 'Funkcja liniowa', levels: 'P', rx: ['liniow', 'f\(x\)\s*=\s*-?\d*[,.]?\d*\s*x\s*([+−-]\s*\d|\.|$)', 'współczynnik kierunkow'] },

  // ---------- wartość bezwzględna ----------
  { id: 'wartosc-definicja', topic: 'wartosc-bezwzgledna', name: 'Wartość bezwzględna i odległość na osi', levels: 'P', rx: ['\\|', 'bezwzględn', 'odległo'] },
  { id: 'wartosc-rownania', topic: 'wartosc-bezwzgledna', name: 'Równania i nierówności z wartością bezwzględną', levels: 'PR', rx: ['(równani|nierówno).{0,60}\\|', '\\|.{0,60}(<|>|≤|≥|=)'] },

  // ---------- funkcja kwadratowa ----------
  { id: 'kwadratowa-postacie', topic: 'kwadratowa-parametr', name: 'Funkcja kwadratowa: postacie, wierzchołek, wykres', levels: 'P', rx: ['wierzchoł', 'parabol', 'kanoniczn', 'kwadratow', 'oś symetrii'] },
  { id: 'kwadratowa-optymalizacja', topic: 'kwadratowa-parametr', name: 'Funkcja kwadratowa: wartość największa i najmniejsza', levels: 'PR', rx: ['największ', 'najmniejsz', 'maksymaln', 'minimaln'] },
  { id: 'viete', topic: 'kwadratowa-parametr', name: 'Wzory Viète’a', levels: 'R', rx: ['vi[eè]t', 'x\\s*₁|x1', 'pierwiastk.{0,40}(sum|iloczyn|kwadrat)'] },
  { id: 'kwadratowa-parametr', topic: 'kwadratowa-parametr', name: 'Równanie kwadratowe z parametrem', levels: 'R', rx: ['parametr', '\\bm\\b'] },

  // ---------- funkcje wymierne ----------
  { id: 'wyrazenia-wymierne', topic: 'wymierne', name: 'Wyrażenia wymierne', levels: 'P', rx: ['wyrażeni', 'ułam'] },
  { id: 'rownania-wymierne', topic: 'wymierne', name: 'Równania wymierne', levels: 'PR', rx: ['równani', '≠'] },
  { id: 'funkcja-homograficzna', topic: 'wymierne', name: 'Funkcja odwrotnie proporcjonalna i homograficzna', levels: 'PR', rx: ['odwrotnie', 'asymptot', 'hiperbol', 'homograf', 'f\\(x\\)\\s*=\\s*-?\\d+\\s*/\\s*x'] },
  { id: 'nierownosci-wymierne', topic: 'wymierne', name: 'Nierówności wymierne', levels: 'R', rx: ['nierówno'] },

  // ---------- ciągi ----------
  { id: 'ciag-wzor-ogolny', topic: 'ciagi', name: 'Ciąg określony wzorem ogólnym', levels: 'P', rx: ['ciąg.{0,40}wzorem', 'wyraz(em|ów)? ogóln', 'dla każdej liczby naturalnej n', 'wyraz ciągu'], need: 'ciąg|wyraz' },
  { id: 'ciag-arytmetyczny', topic: 'ciagi', name: 'Ciąg arytmetyczny', levels: 'PR', rx: ['arytmetyczn', 'różnic'], need: 'ciąg|wyraz' },
  { id: 'ciag-geometryczny', topic: 'ciagi', name: 'Ciąg geometryczny', levels: 'PR', rx: ['geometryczn', 'iloraz'], need: 'ciąg|wyraz' },
  { id: 'szereg-geometryczny', topic: 'ciagi', name: 'Szereg geometryczny', levels: 'R', rx: ['szereg', 'zbieżn', 'suma wszystkich wyrazów', '…\\s*=', '\\+\\s*\\.\\.\\.'] },

  // ---------- granice ----------
  { id: 'granica-ciagu', topic: 'granice-ciagow', name: 'Granica ciągu', levels: 'R', rx: ['lim', 'granic', 'zbieżn'], need: 'lim|granic|zbieżn' },
  { id: 'granica-funkcji', topic: 'granice-ciagow', name: 'Granica i ciągłość funkcji', levels: 'R', rx: ['ciągł', 'x\\s*→', 'granica funkcji'], need: 'ciągł|granic|lim' },

  // ---------- trygonometria ----------
  { id: 'tryg-trojkat-prostokatny', topic: 'trygonometria', name: 'Trygonometria w trójkącie prostokątnym', levels: 'P', rx: ['prostokątn', 'przyprostokątn', 'przeciwprostokątn'] },
  { id: 'tryg-tozsamosci', topic: 'trygonometria', name: 'Tożsamości trygonometryczne (jedynka, tangens)', levels: 'PR', rx: ['sin.{0,30}cos|cos.{0,30}sin', 'tg', 'jedynk', 'ostry'] },
  { id: 'tryg-dowolny-kat', topic: 'trygonometria', name: 'Funkcje trygonometryczne dowolnego kąta i ich wykresy', levels: 'PR', rx: ['\d{3}\s*°', '1[2-7]\d\s*°', 'rozwart', 'π', 'okres', 'ramion.{0,40}kąt|kąt.{0,60}układzie współrzędnych|układzie współrzędnych.{0,80}kąt'] },
  { id: 'tryg-wzory-redukcyjne', topic: 'trygonometria', name: 'Wzory na sumę kątów i kąt podwojony', levels: 'R', rx: ['2\\s*x\\)|\\(\\s*2\\s*[xα]', 'sin\\s*\\(\\s*[xα]\\s*[+−-]', 'cos\\s*\\(\\s*[xα]\\s*[+−-]', 'podwojon'] },
  { id: 'tryg-rownania', topic: 'trygonometria', name: 'Równania i nierówności trygonometryczne', levels: 'R', rx: ['(równani|nierówno).{0,60}(sin|cos|tg)', '(sin|cos|tg).{0,60}w przedziale'] },

  // ---------- planimetria ----------
  { id: 'trojkaty-pitagoras', topic: 'planimetria', name: 'Trójkąty, twierdzenie Pitagorasa', levels: 'P', rx: ['trójkąt', 'pitagor', 'przeciwprostokątn', 'równoboczn', 'równoramienn'] },
  { id: 'czworokaty-pola', topic: 'planimetria', name: 'Czworokąty i pola figur', levels: 'P', rx: ['trapez', 'równoległobok', 'romb', 'prostokąt[^n]', 'kwadrat[^o]', 'pole'] },
  { id: 'katy-wielokaty', topic: 'planimetria', name: 'Kąty w wielokątach i proste równoległe', levels: 'P', rx: ['miar[aęy] kąt', 'kąt', 'wielokąt', 'sześciokąt', 'przekątn'] },
  { id: 'sinusy-cosinusy', topic: 'planimetria', name: 'Twierdzenie sinusów i cosinusów', levels: 'PR', rx: ['sinusów', 'cosinusów', 'cos\\s*\\d+\\s*°', 'sin\\s*\\d+\\s*°', 'cosinus kąta', 'sinus kąta'] },
  { id: 'planimetria-obliczenia', topic: 'planimetria', name: 'Złożone obliczenia w figurach płaskich', levels: 'R', rx: ['stosun', 'oblicz'], need: 'oblicz' },

  // ---------- podobieństwo ----------
  { id: 'podobienstwo-trojkatow', topic: 'podobienstwo', name: 'Podobieństwo figur i skala', levels: 'PR', rx: ['podobn', 'skal', 'stosun'] },
  { id: 'tales', topic: 'podobienstwo', name: 'Twierdzenie Talesa i dwusieczna', levels: 'PR', rx: ['tales', 'dwusieczn', 'równoległ.{0,50}(ramion|bok|przecin)'] },

  // ---------- okrąg ----------
  { id: 'katy-srodkowe-wpisane', topic: 'okrag', name: 'Kąty środkowe i wpisane', levels: 'P', rx: ['środkow', 'wpisan', 'kąt', 'łuk'] },
  { id: 'styczna-okrag', topic: 'okrag', name: 'Styczna do okręgu', levels: 'PR', rx: ['styczn'] },
  { id: 'okrag-wpisany-opisany', topic: 'okrag', name: 'Okrąg wpisany i opisany na wielokącie', levels: 'PR', rx: ['wpisan.{0,10}w (trójkąt|czworokąt|trapez|romb|kwadrat)', 'opisan', 'promie'] },

  // ---------- geometria analityczna ----------
  { id: 'odcinek-srodek-dlugosc', topic: 'geometria-analityczna', name: 'Odcinek: środek i długość', levels: 'P', rx: ['środek', 'środkiem', 'długość odcinka', 'odcin', 'odległo'] },
  { id: 'prosta-rownanie', topic: 'geometria-analityczna', name: 'Równanie prostej', levels: 'P', rx: ['prost[aąe]', 'y\\s*=\\s*-?\\d*\\s*x'] },
  { id: 'proste-rownolegle-prostopadle', topic: 'geometria-analityczna', name: 'Proste równoległe i prostopadłe', levels: 'PR', rx: ['równoległ', 'prostopadł'] },
  { id: 'okrag-rownanie', topic: 'geometria-analityczna', name: 'Równanie okręgu', levels: 'PR', rx: ['okrąg', 'okręg', '\\(x\\s*[−+-]\\s*\\d+\\)\\s*[²2]\\s*\\+\\s*\\(y'] },
  { id: 'odleglosc-punktu-od-prostej', topic: 'geometria-analityczna', name: 'Odległość punktu od prostej', levels: 'R', rx: ['odległość punktu', 'odległość.{0,40}od prostej'] },
  { id: 'geometria-analityczna-zlozone', topic: 'geometria-analityczna', name: 'Wielokąty w układzie współrzędnych', levels: 'PR', rx: ['wierzchołk', 'trójkąt', 'czworokąt', 'pole', 'równoległobok', 'kwadrat'] },

  // ---------- stereometria ----------
  { id: 'graniastoslupy', topic: 'stereometria', name: 'Graniastosłupy i sześcian', levels: 'P', rx: ['graniastosłup', 'sześcian', 'prostopadłościan'] },
  { id: 'ostroslupy', topic: 'stereometria', name: 'Ostrosłupy', levels: 'PR', rx: ['ostrosłup', 'czworościan'] },
  { id: 'bryly-obrotowe', topic: 'stereometria', name: 'Walec, stożek i kula', levels: 'PR', rx: ['walc', 'walec', 'stoż', 'kul[aię]', 'sfer'] },
  { id: 'katy-w-brylach', topic: 'stereometria', name: 'Kąty w bryłach', levels: 'PR', rx: ['kąt', 'nachyl'] },
  { id: 'przekroje', topic: 'stereometria', name: 'Przekroje brył', levels: 'R', rx: ['przekr', 'płaszczyzn'] },

  // ---------- kombinatoryka ----------
  { id: 'regula-mnozenia', topic: 'kombinatoryka', name: 'Reguła mnożenia i dodawania', levels: 'P', rx: ['ile', 'liczb.{0,30}(cyfr|czterocyfr|trzycyfr|pięciocyfr|dwucyfr)'], need: 'ile jest|ilu|ile (różnych|wszystkich)|sposob|cyfr|kod' },
  { id: 'permutacje-kombinacje', topic: 'kombinatoryka', name: 'Permutacje, wariacje i kombinacje', levels: 'R', rx: ['ustawi', 'wybra', 'kombinac', 'permutac', 'symbol newtona', '\\(\\s*\\d+\\s*\\d+\\s*\\)'], need: 'ile jest|ilu|ile (różnych|wszystkich)|sposob|cyfr|kod|newton' },

  // ---------- statystyka i prawdopodobieństwo ----------
  { id: 'statystyka-srednia-mediana', topic: 'statystyka', name: 'Średnia, mediana i dominanta', levels: 'P', rx: ['średni[aąe]j? (arytmetyczn|ocen|wynik|liczb|płac|wieku)', '\bśrednia\b', 'median', 'dominant'] },
  { id: 'statystyka-dane', topic: 'statystyka', name: 'Odchylenie standardowe i odczyt danych', levels: 'P', rx: ['odchyleni', 'wariancj', 'diagram', 'tabel.{0,60}(uczni|ocen|wynik|liczb)', 'zestawiono'] },
  { id: 'prob-klasyczne', topic: 'prawdopodobienstwo', name: 'Prawdopodobieństwo klasyczne', levels: 'PR', rx: ['prawdopodob', 'losuj', 'kostk', 'monet', 'rzucamy', 'zdarzeni'], need: 'prawdopodob|losuj|kostk|monet|zdarzeni' },
  { id: 'prob-warunkowe', topic: 'prawdopodobienstwo', name: 'Prawdopodobieństwo warunkowe i całkowite', levels: 'R', rx: ['warunkow', 'pod warunkiem', 'całkowit', 'urn', 'najpierw', 'następnie', 'bayes'], need: 'prawdopodob|losuj|zdarzeni' },
  { id: 'bernoulli', topic: 'prawdopodobienstwo', name: 'Schemat Bernoulliego', levels: 'R', rx: ['bernoull', 'sukces', '(czterokrotn|pięciokrotn|sześciokrotn|trzykrotn|dziesięciokrotn|n-krotn)'], need: 'prawdopodob|losuj|kostk|monet|sukces' },

  // ---------- pochodne ----------
  { id: 'pochodna-obliczanie', topic: 'pochodne', name: 'Obliczanie pochodnej', levels: 'R', rx: ['pochodn', "f\\s*['′]"], need: 'pochodn|f\\s*[\'′]' },
  { id: 'styczna-wykres', topic: 'pochodne', name: 'Styczna do wykresu funkcji', levels: 'R', rx: ['styczn'], need: 'styczn.{0,40}(wykres|funkcj)|(wykres|funkcj).{0,40}styczn' },
  { id: 'monotonicznosc-ekstrema', topic: 'pochodne', name: 'Monotoniczność i ekstrema funkcji', levels: 'R', rx: ['ekstrem', 'monoton', 'rosnąc', 'malejąc', 'przedział'], need: 'pochodn|ekstrem|f\\s*[\'′]' },
  { id: 'optymalizacja', topic: 'pochodne', name: 'Zadania optymalizacyjne', levels: 'R', rx: ['największ', 'najmniejsz', 'maksymaln', 'minimaln', 'objęto'], need: 'pochodn|największ|najmniejsz|maksymaln|minimaln' },

  // ---------- dowody ----------
  { id: 'dowod-algebraiczny', topic: 'dowody', name: 'Dowody algebraiczne (nierówności, tożsamości)', levels: 'PR', rx: ['nierówno', 'prawdziw', 'rzeczywist'], need: 'wykaż|udowodnij|uzasadnij|dowód|dowodz' },
  { id: 'dowod-podzielnosc', topic: 'dowody', name: 'Dowody z podzielnością i resztą', levels: 'PR', rx: ['podzieln', 'reszt', 'całkowit', 'naturaln', 'parzyst', 'nieparzyst'], need: 'wykaż|udowodnij|uzasadnij|dowód|dowodz' },
  { id: 'dowod-geometryczny', topic: 'dowody', name: 'Dowody geometryczne', levels: 'PR', rx: ['trójkąt', 'czworokąt', 'okrąg', 'okręg', 'trapez', 'kąt', 'odcin', 'punkt'], need: 'wykaż|udowodnij|uzasadnij|dowód|dowodz' },
];

export const SKILL_BY_ID: Record<string, Skill> = Object.fromEntries(MATH_SKILLS.map((s) => [s.id, s]));

export function skillsOfTopic(topic: string, level?: 'podstawowy' | 'rozszerzony'): Skill[] {
  return MATH_SKILLS.filter((s) => s.topic === topic && (!level || s.levels === 'PR' || s.levels === (level === 'podstawowy' ? 'P' : 'R')));
}

/** Zadania wygenerowane (logic/variants.ts): id generatora → umiejętność. */
export const GENERATOR_SKILL: Record<string, string> = {
  'potegi-iloraz': 'potegi-dzialania',
  'pierwiastki-iloczyn': 'pierwiastki',
  'logarytmy-suma': 'logarytm-obliczanie',
  'wartosc-rownanie': 'wartosc-rownania',
  'nierownosc-liniowa': 'rownania-liniowe',
  'nierownosc-kwadratowa': 'nierownosc-kwadratowa',
  'rownanie-iloczynowe': 'rownanie-iloczynowe',
  'funkcja-liniowa-zero': 'funkcja-liniowa',
  'rownanie-wymierne': 'rownania-wymierne',
  'ciag-arytmetyczny': 'ciag-arytmetyczny',
  'ciag-arytmetyczny-suma': 'ciag-arytmetyczny',
  'ciag-geometryczny': 'ciag-geometryczny',
  'odcinek-srodek': 'odcinek-srodek-dlugosc',
  'odcinek-dlugosc': 'odcinek-srodek-dlugosc',
  'prosta-rownolegla': 'proste-rownolegle-prostopadle',
  'rownanie-okregu': 'okrag-rownanie',
  'wierzcholek-paraboli': 'kwadratowa-postacie',
  'statystyka-srednia': 'statystyka-srednia-mediana',
  'r-logarytm-podstawa': 'logarytm-obliczanie',
  'r-szereg-geometryczny': 'szereg-geometryczny',
  'r-viete': 'viete',
  'r-granica': 'granica-ciagu',
  'r-pochodna-wartosc': 'pochodna-obliczanie',
  'procenty-dwie-zmiany': 'procenty-obliczenia',
  'procenty-cena-poczatkowa': 'procenty-obliczenia',
  'wielomian-reszta': 'wielomian-reszta',
  'wielomian-pierwiastki': 'wielomian-rownania',
  'tryg-sinus': 'tryg-trojkat-prostokatny',
  'tryg-jedynka': 'tryg-tozsamosci',
  pitagoras: 'trojkaty-pitagoras',
  'pole-trapezu': 'czworokaty-pola',
  'podobienstwo-pole': 'podobienstwo-trojkatow',
  'okrag-kat-wpisany': 'katy-srodkowe-wpisane',
  'prostopadloscian-przekatna': 'graniastoslupy',
  'ostroslup-objetosc': 'ostroslupy',
  'kombinatoryka-liczby': 'regula-mnozenia',
  'kombinatoryka-pary': 'regula-mnozenia',
  'kostki-suma': 'prob-klasyczne',
  'wartosc-nierownosc-calkowite': 'wartosc-rownania',
  'r-styczna': 'styczna-wykres',
  'r-ekstremum': 'monotonicznosc-ekstrema',
  'r-pochodna-ilorazu': 'pochodna-obliczanie',
  'r-optymalizacja-plot': 'optymalizacja',
  'r-granica-sprzezenie': 'granica-ciagu',
  'r-granica-potegi': 'granica-ciagu',
  'r-dwie-wartosci': 'wartosc-rownania',
  'r-wielomian-parametr': 'wielomian-parametr',
  'r-tryg-rownanie': 'tryg-rownania',
  'r-bernoulli': 'bernoulli',
  'r-warunkowe': 'prob-warunkowe',
  'r-odleglosc-punktu': 'odleglosc-punktu-od-prostej',
  'r-cosinusy-120': 'sinusy-cosinusy',
  'r-rownanie-logarytmiczne': 'rownania-logarytmiczne',
  'przyblizenie-blad': 'przyblizenia',
  'funkcja-wykladnicza-wartosc': 'funkcja-wykladnicza',
  'lokata-kapitalizacja': 'procent-skladany',
  'wyrazenie-wartosc': 'wyrazenia-algebraiczne',
  'przesuniecie-wykresu': 'przeksztalcenia-wykresow',
  'wartosc-pierwiastek': 'wartosc-definicja',
  'homograficzna-punkt': 'funkcja-homograficzna',
  'r-nierownosc-wymierna': 'nierownosci-wymierne',
  'r-granica-funkcji': 'granica-funkcji',
  'r-kat-podwojony': 'tryg-wzory-redukcyjne',
  'katy-wielokat-foremny': 'katy-wielokaty',
  'r-promien-wpisany': 'planimetria-obliczenia',
  'tales-odcinek': 'tales',
  'styczna-odcinek': 'styczna-okrag',
  'r-przekroj-osiowy': 'przekroje',
  'r-kombinacje-wybor': 'permutacje-kombinacje',
};
