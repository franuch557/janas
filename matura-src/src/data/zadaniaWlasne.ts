// Zadania własne z matematyki rozszerzonej: treść w stylu matury od 2023 roku, napisana od nowa.
// Uzupełniają umiejętności, do których jest mało zadań CKE. W aplikacji działają jak zbiór zadań,
// ale z treścią jako tekstem ($…$ dla wzorów) zamiast obrazu i z podpisem „Zadanie własne”.
// Wyniki są liczone niezależnie w tests/zadania-wlasne.test.ts.

import type { MathKey } from '../logic/mathGrade';

export const OWN_EXAM_ID = 'WLASNE-MMAP-R0';

export interface OwnTask {
  nr: string;
  points: number;
  /** umiejętności z skills.ts, pierwsza jest główna */
  skills: string[];
  text: string;
  /** punktacja od najwyższego poziomu (bez 0 pkt) */
  levels: [number, string][];
  /** wynik końcowy; w dowodach null */
  result: string | null;
  /** rozwiązanie krok po kroku */
  steps: string[];
  /** fakty do automatycznego sprawdzania: [punkty, …warianty]; brak w dowodach */
  key?: [number, ...string[]][];
}

const t = String.raw;

export const OWN_TASKS: OwnTask[] = [
  {
    nr: '1', points: 2, skills: ['rownania-logarytmiczne', 'logarytm-obliczanie'],
    text: t`Rozwiąż równanie $\log_2 x + \log_4 x + \log_{16} x = 7$. Zapisz obliczenia.`,
    levels: [[2, 'poprawna metoda i poprawny wynik: x = 16'], [1, 'zapisanie wszystkich logarytmów przy tej samej podstawie, np. log₂x + ½log₂x + ¼log₂x = 7']],
    result: 'x = 16',
    steps: [
      'Założenie: x > 0.',
      'Zamieniamy podstawy na 2. Z definicji log₄x = log₂x / log₂4 = ½ · log₂x, a log₁₆x = log₂x / log₂16 = ¼ · log₂x.',
      'Równanie: (1 + 1/2 + 1/4) · log₂x = 7, czyli 7/4 · log₂x = 7, więc log₂x = 4.',
      'Z definicji logarytmu\nx = 2^4\nx = 16\nLiczba 16 spełnia założenie.',
    ],
    key: [[2, 'wynik: x = 16']],
  },
  {
    nr: '2', points: 3, skills: ['wielomian-reszta', 'wielomian-rownania'],
    text: t`Wielomian $W(x) = x^3 + ax^2 + bx - 6$ jest podzielny przez dwumian $(x - 2)$, a reszta z dzielenia tego wielomianu przez dwumian $(x + 1)$ jest równa $-12$. Oblicz $a$ i $b$, a następnie wyznacz wszystkie pierwiastki rzeczywiste wielomianu $W$.`,
    levels: [[3, 'poprawna metoda i poprawne wyniki: a = −2, b = 3, jedyny pierwiastek x = 2'], [2, 'obliczenie a = −2 i b = 3'], [1, 'zapisanie warunków W(2) = 0 oraz W(−1) = −12']],
    result: 'a = −2, b = 3, x = 2',
    steps: [
      'Wielomian jest podzielny przez (x − 2), więc W(2) = 0. Reszta z dzielenia przez (x + 1) to W(−1), więc W(−1) = −12.',
      'W(2): 8 + 4a + 2b − 6 = 0, czyli\n2a + b = −1',
      'W(−1): −1 + a − b − 6 = −12, czyli\na − b = −5',
      'Dodajemy równania: 3a = −6, więc\na = −2\nb = 3',
      'W(x) = x³ − 2x² + 3x − 6 = x²(x − 2) + 3(x − 2) = (x − 2)(x² + 3). Wyrażenie x² + 3 jest zawsze dodatnie, więc jedyny pierwiastek to\nx = 2',
    ],
    key: [[3, 'wynik: a = −2; b = 3; x = 2'], [2, 'obliczenie: a = −2; b = 3'], [1, 'warunki: 2a + b = −1; a − b = −5']],
  },
  {
    nr: '3', points: 3, skills: ['rownania-wymierne'],
    text: t`Rozwiąż równanie $\dfrac{x}{x-2} + \dfrac{3}{x+2} = \dfrac{8}{x^2-4}$.`,
    levels: [[3, 'poprawna metoda z uwzględnieniem dziedziny i poprawny wynik: x = −7'], [2, 'zapisanie równania kwadratowego x² + 5x − 14 = 0'], [1, 'zapisanie założenia: x ≠ 2 i x ≠ −2']],
    result: 'x = −7',
    steps: [
      'Założenie: x ≠ 2 i x ≠ −2, bo mianowniki nie mogą być zerami (x² − 4 = (x − 2)(x + 2)).',
      'Mnożymy obie strony przez (x − 2)(x + 2): x(x + 2) + 3(x − 2) = 8.',
      'Po uporządkowaniu:\nx² + 5x − 14 = 0\nΔ = 25 + 56 = 81, √Δ = 9',
      'x₁ = (−5 − 9)/2 = −7, x₂ = (−5 + 9)/2 = 2. Liczba 2 nie należy do dziedziny, więc jedynym rozwiązaniem jest\nx = −7',
    ],
    key: [[3, 'wynik: x = −7'], [2, 'równanie: x^2 + 5x − 14 = 0']],
  },
  {
    nr: '4', points: 3, skills: ['nierownosci-wymierne'],
    text: t`Rozwiąż nierówność $\dfrac{x+3}{x-1} \le x$.`,
    levels: [[3, 'poprawna metoda i poprawny wynik: x ∈ [−1, 1) ∪ [3, +∞)'], [2, 'zapisanie nierówności w postaci iloczynowej i wyznaczenie liczb −1, 1, 3'], [1, 'przeniesienie na jedną stronę i sprowadzenie do wspólnego mianownika, np. (x² − 2x − 3)/(x − 1) ≥ 0']],
    result: '[−1, 1) ∪ [3, +∞)',
    steps: [
      'Założenie: x ≠ 1. Nie mnożymy przez (x − 1), bo nie znamy znaku tego wyrażenia.',
      'Przenosimy wszystko na jedną stronę: (x + 3)/(x − 1) − x ≤ 0, czyli (x + 3 − x² + x)/(x − 1) ≤ 0. Mnożymy przez −1: (x² − 2x − 3)/(x − 1) ≥ 0.',
      'x² − 2x − 3 = (x − 3)(x + 1), więc (x − 3)(x + 1)(x − 1) ≥ 0 przy x ≠ 1.',
      'Miejsca zerowe: −1, 1, 3. Iloczyn jest nieujemny dla x od −1 do 1 oraz od 3 w górę. Wykluczamy 1:\nx ∈ [−1, 1) ∪ [3, +∞)',
    ],
    key: [[3, 'wynik: [−1, 1) ∪ [3, +∞)']],
  },
  {
    nr: '5', points: 3, skills: ['przeksztalcenia-wykresow', 'funkcja-wlasnosci'],
    text: t`Wykres funkcji $f(x) = x^2 - 4x - 1$ przesunięto o wektor $[-1, 3]$ i otrzymano wykres funkcji $g$. Wyznacz wszystkie wartości parametru $m$, dla których równanie $|g(x)| = m$ ma dokładnie cztery różne rozwiązania rzeczywiste.`,
    levels: [[3, 'poprawna metoda i poprawny wynik: m ∈ (0, 2)'], [2, 'wyznaczenie g(x) = (x − 1)² − 2 oraz opisanie wykresu |g|, w tym lokalnego maksimum równego 2'], [1, 'wyznaczenie wzoru g(x) = (x − 1)² − 2']],
    result: '(0, 2)',
    steps: [
      'Postać kanoniczna: f(x) = (x − 2)² − 5, więc wierzchołek to (2, −5).',
      'Po przesunięciu o [−1, 3] wierzchołek to (1, −2), a\ny = (x − 1)^2 − 2\njest wzorem funkcji g.',
      'Wykres |g| powstaje przez odbicie części pod osią Ox. Wierzchołek (1, −2) przechodzi na (1, 2), a miejsca zerowe to 1 − √2 i 1 + √2.',
      'Prosta y = m przecina wykres |g| w czterech punktach, gdy leży nad osią Ox i poniżej wierzchołka (1, 2):\nm ∈ (0, 2)',
    ],
    key: [[3, 'wynik: m ∈ (0, 2)'], [1, 'wzór: y = (x − 1)^2 − 2']],
  },
  {
    nr: '6', points: 3, skills: ['funkcja-homograficzna', 'nierownosci-wymierne'],
    text: t`Wykres funkcji $f(x) = \dfrac{a}{x-p} + q$ ma asymptoty o równaniach $x = 2$ oraz $y = -3$ i przechodzi przez punkt $(4, 0)$. Wyznacz $a$, $p$ i $q$, a następnie rozwiąż nierówność $f(x) \ge -1$.`,
    levels: [[3, 'poprawna metoda i poprawne wyniki: a = 6, p = 2, q = −3, x ∈ (2, 5]'], [2, 'wyznaczenie a = 6 i zapisanie nierówności 6/(x − 2) ≥ 2'], [1, 'odczytanie p = 2 i q = −3']],
    result: 'a = 6, p = 2, q = −3, (2, 5]',
    steps: [
      'Asymptota pionowa x = p i pozioma y = q, więc p = 2 i q = −3.',
      'Punkt (4, 0) należy do wykresu: a/(4 − 2) − 3 = 0, więc\na = 6',
      'f(x) ≥ −1 oznacza 6/(x − 2) − 3 ≥ −1, czyli 6/(x − 2) ≥ 2.',
      'Dla x < 2 lewa strona jest ujemna, więc nierówność nie zachodzi. Dla x > 2 mnożymy przez dodatnie (x − 2): 6 ≥ 2x − 4, czyli x ≤ 5.\nx ∈ (2, 5]',
    ],
    key: [[3, 'wynik: a = 6; (2, 5]'], [2, 'obliczenie: a = 6']],
  },
  {
    nr: '7', points: 3, skills: ['tryg-dowolny-kat', 'tryg-tozsamosci'],
    text: t`Kąt $\alpha$ spełnia warunki $\alpha \in \left(\dfrac{\pi}{2}, \pi\right)$ oraz $\sin\alpha + \cos\alpha = \dfrac{1}{3}$. Oblicz $\cos\alpha - \sin\alpha$.`,
    levels: [[3, 'poprawna metoda z uwzględnieniem znaku i poprawny wynik: −√17/3'], [2, 'obliczenie (cos α − sin α)² = 17/9'], [1, 'obliczenie 2 sin α cos α = −8/9']],
    result: '−√17/3',
    steps: [
      'Podnosimy do kwadratu: sin²α + 2 sin α cos α + cos²α = 1/9. Z jedynki trygonometrycznej\n2sin α cos α = 1/9 − 1 = −8/9',
      'Obliczamy (cos α − sin α)² = 1 − 2 sin α cos α:\n1 − (−8/9) = 17/9',
      'Kąt α jest w drugiej ćwiartce, więc cos α < 0 i sin α > 0. Różnica cos α − sin α jest ujemna.',
      'cos α − sin α to pierwiastek ujemny:\n−√(17)/3',
    ],
    key: [[3, 'wynik: −√17/3'], [2, 'wynik: 17/9'], [1, 'wynik: −8/9']],
  },
  {
    nr: '8', points: 3, skills: ['tryg-wzory-redukcyjne', 'tryg-tozsamosci'],
    text: t`W trójkącie kąty ostre $\alpha$ i $\beta$ spełniają warunki $\sin\alpha = \dfrac{3}{5}$ oraz $\cos\beta = \dfrac{5}{13}$. Oblicz cosinus trzeciego kąta tego trójkąta.`,
    levels: [[3, 'poprawna metoda i poprawny wynik: 16/65'], [2, 'obliczenie cos(α + β) = −16/65'], [1, 'obliczenie cos α = 4/5 oraz sin β = 12/13']],
    result: '16/65',
    steps: [
      'Kąty α i β są ostre, więc z jedynki trygonometrycznej cos α i sin β są dodatnie:\n√(1 − 9/25) = 4/5\n√(1 − 25/169) = 12/13',
      'Wzór na cosinus sumy: cos(α + β) = cos α cos β − sin α sin β:\n(4/5) ⋅ (5/13) − (3/5) ⋅ (12/13) = 20/65 − 36/65 = −16/65',
      'Trzeci kąt to γ = 180° − (α + β), więc cos γ = −cos(α + β):\n16/65',
    ],
    key: [[3, 'wynik: 16/65'], [2, 'wynik: −16/65'], [1, 'wynik: 4/5; 12/13']],
  },
  {
    nr: '9', points: 3, skills: ['okrag-wpisany-opisany', 'sinusy-cosinusy', 'planimetria-obliczenia'],
    text: t`W trójkącie $ABC$ dane są: $|AB| = 14$, $|BC| = 13$, $|AC| = 15$. Oblicz promień $R$ okręgu opisanego na tym trójkącie oraz promień $r$ okręgu wpisanego w ten trójkąt.`,
    levels: [[3, 'poprawna metoda i poprawne wyniki: R = 65/8, r = 4'], [2, 'obliczenie jednego z promieni'], [1, 'obliczenie pola trójkąta: P = 84 albo cosinusa jednego z kątów, np. cos A = 3/5']],
    result: 'R = 65/8, r = 4',
    steps: [
      'Z twierdzenia cosinusów dla kąta przy wierzchołku A:\n(14^2 + 15^2 − 13^2)/(2 ⋅ 14 ⋅ 15) = 252/420 = 3/5',
      'Kąt A jest ostry, więc sin A = 4/5. Pole trójkąta to ½ · 14 · 15 · 4/5:\nP = 84',
      'Z twierdzenia sinusów 2R = |BC| / sin A = 13 : (4/5) = 65/4, więc\nR = 65/8',
      'Połowa obwodu: (13 + 14 + 15)/2 = 21. Ze wzoru P = p · r mamy r = 84/21:\nr = 4',
    ],
    key: [[3, 'wynik: R = 65/8; r = 4'], [2, 'wynik: R = 65/8', 'wynik: r = 4'], [1, 'wynik: P = 84', 'wynik: 3/5']],
  },
  {
    nr: '10', points: 4, skills: ['tales', 'sinusy-cosinusy'],
    text: t`W trójkącie $ABC$ dane są: $|AB| = 10$, $|AC| = 6$ oraz $|\sphericalangle BAC| = 60^\circ$. Dwusieczna kąta $BAC$ przecina bok $BC$ w punkcie $D$. Oblicz długości odcinków $BD$ i $AD$.`,
    levels: [[4, 'poprawna metoda i poprawne wyniki: |BD| = 5√19/4, |AD| = 15√3/4'], [3, 'obliczenie |AD| = 15√3/4 albo obliczenie |BD| = 5√19/4 i zapisanie równania do obliczenia |AD|'], [2, 'obliczenie |BD| = 5√19/4'], [1, 'obliczenie |BC| = 2√19']],
    result: '|BD| = 5√19/4, |AD| = 15√3/4',
    steps: [
      'Z twierdzenia cosinusów |BC|² = 10² + 6² − 2 · 10 · 6 · cos 60° = 100 + 36 − 60 = 76, więc\n|BC| = 2√19',
      'Z twierdzenia o dwusiecznej |BD| : |DC| = |AB| : |AC| = 10 : 6, więc odcinek BD to 10/16 boku BC:\n|BD| = 5√19/4',
      'Pole trójkąta ABC to suma pól trójkątów ABD i ADC, a dwusieczna dzieli kąt na dwa kąty po 30°: ½ · 10 · 6 · sin 60° = ½ · 10 · |AD| · sin 30° + ½ · 6 · |AD| · sin 30°.',
      'Lewa strona: 15√3. Prawa strona: 4 · |AD|. Zatem\n|AD| = 15√3/4',
    ],
    key: [[4, 'wynik: |BD| = 5√19/4; |AD| = 15√3/4'], [3, 'wynik: |AD| = 15√3/4'], [2, 'wynik: |BD| = 5√19/4'], [1, 'wynik: |BC| = 2√19']],
  },
  {
    nr: '11', points: 4, skills: ['odleglosc-punktu-od-prostej', 'styczna-okrag', 'okrag-rownanie'],
    text: t`Dany jest okrąg o równaniu $x^2 + y^2 - 4x + 2y - 5 = 0$ oraz punkt $P = (6, 1)$. Wyznacz równania stycznych do tego okręgu przechodzących przez punkt $P$.`,
    levels: [[4, 'poprawna metoda i poprawne wyniki: y = 3x − 17 oraz y = −x/3 + 3'], [3, 'obliczenie współczynników kierunkowych: 3 oraz −1/3'], [2, 'zapisanie równania |2 − 4m| / √(m² + 1) = √10'], [1, 'wyznaczenie środka (2, −1) i promienia √10']],
    result: 'y = 3x − 17, y = −x/3 + 3',
    steps: [
      'Uzupełniamy do kwadratów: (x − 2)² + (y + 1)² = 10. Środek okręgu i promień:\n(2, −1)\nr = √10',
      'Prosta pionowa x = 6 nie jest styczna (odległość od środka to 4, a 4 ≠ √10). Szukamy prostych y = m(x − 6) + 1, czyli mx − y − 6m + 1 = 0.',
      'Odległość środka od stycznej jest równa promieniowi: |2m + 1 − 6m + 1| / √(m² + 1) = √10, czyli (2 − 4m)² = 10(m² + 1).',
      'Po uporządkowaniu:\n3m² − 8m − 3 = 0\nm = 3 lub m = −1/3',
      'Podstawiamy oba współczynniki do y = m(x − 6) + 1:\ny = 3x − 17\ny = −x/3 + 3',
    ],
    key: [[4, 'wynik: y = 3x − 17; y = −x/3 + 3'], [3, 'wynik: m = 3; m = −1/3'], [2, 'równanie: 3m^2 − 8m − 3 = 0'], [1, 'wynik: (2, −1)']],
  },
  {
    nr: '12', points: 4, skills: ['przekroje', 'ostroslupy', 'katy-w-brylach'],
    text: t`W ostrosłupie prawidłowym czworokątnym $ABCDS$ krawędź podstawy ma długość $6\sqrt{2}$, a krawędź boczna ma długość $10$. Punkt $M$ jest środkiem krawędzi $SC$. Ostrosłup przecięto płaszczyzną przechodzącą przez punkty $B$, $D$ i $M$. Oblicz pole otrzymanego przekroju oraz cosinus kąta nachylenia płaszczyzny przekroju do płaszczyzny podstawy.`,
    levels: [[4, 'poprawna metoda i poprawne wyniki: pole 30, cosinus 3/5'], [3, 'obliczenie pola przekroju: 30'], [2, 'obliczenie |OM| = 5, gdzie O jest środkiem podstawy'], [1, 'obliczenie |BD| = 12']],
    result: '30, 3/5',
    steps: [
      'Przekrojem jest trójkąt BDM. Niech O będzie środkiem podstawy. Przekątna kwadratu o boku 6√2:\n|BD| = 12',
      'O jest środkiem AC, a M środkiem SC, więc OM łączy środki boków trójkąta ASC i jest równoległy do AS. Jego długość to połowa |AS|:\n|OM| = 5',
      'Trójkąt BDM jest równoramienny (|BM| = |DM|), więc OM jest jego wysokością. Pole to ½ · 12 · 5:\nP = 30',
      'Odcinki OM i OC są prostopadłe do BD, więc kąt nachylenia to kąt MOC. OM jest równoległy do AS, więc kąt MOC jest równy kątowi SAO. W trójkącie prostokątnym SAO: |AO| = 6, |AS| = 10, więc cosinus to 6/10:\n3/5',
    ],
    key: [[4, 'wynik: P = 30; 3/5'], [3, 'wynik: P = 30'], [2, 'wynik: |OM| = 5'], [1, 'wynik: |BD| = 12']],
  },
  {
    nr: '13', points: 4, skills: ['prob-warunkowe'],
    text: t`W pierwszej urnie są 3 kule białe i 2 czarne, a w drugiej 1 kula biała i 4 czarne. Rzucamy symetryczną sześcienną kostką. Jeśli wypadnie mniej niż 3 oczka, losujemy dwie kule bez zwracania z pierwszej urny, a w przeciwnym przypadku z drugiej. Oblicz prawdopodobieństwo, że kule losowano z pierwszej urny, jeżeli wiadomo, że wylosowano dokładnie jedną kulę białą.`,
    levels: [[4, 'poprawna metoda i poprawny wynik: 3/7'], [3, 'obliczenie prawdopodobieństwa wylosowania dokładnie jednej kuli białej: 7/15'], [2, 'obliczenie prawdopodobieństw wylosowania dokładnie jednej białej z każdej z urn: 3/5 i 2/5'], [1, 'zapisanie prawdopodobieństw wyboru urn: 1/3 i 2/3']],
    result: '3/7',
    steps: [
      'Wyniki 1 i 2 oznaczają pierwszą urnę, więc prawdopodobieństwa wyboru urn to\n1/3\n2/3',
      'Dwie kule z pięciu można wybrać na 10 sposobów. Dokładnie jedna biała: z pierwszej urny 3 · 2 = 6 sposobów, z drugiej 1 · 4 = 4 sposoby. Prawdopodobieństwa:\n6/10 = 3/5\n4/10 = 2/5',
      'Ze wzoru na prawdopodobieństwo całkowite:\n(1/3) ⋅ (3/5) + (2/3) ⋅ (2/5) = 3/15 + 4/15 = 7/15',
      'Ze wzoru Bayesa dzielimy część z pierwszej urny przez całość:\n(1/5)/(7/15) = 3/7',
    ],
    key: [[4, 'wynik: 3/7'], [3, 'wynik: 7/15'], [2, 'wynik: 3/5; 2/5'], [1, 'wynik: 1/3; 2/3']],
  },
  {
    nr: '14', points: 3, skills: ['permutacje-kombinacje', 'regula-mnozenia'],
    text: t`Oblicz, ile jest wszystkich liczb naturalnych sześciocyfrowych, w których zapisie dziesiętnym cyfra 7 występuje dokładnie dwa razy.`,
    levels: [[3, 'poprawna metoda i poprawny wynik: 91 125'], [2, 'obliczenie liczby takich liczb w jednym z przypadków (32 805 albo 58 320) i zapisanie drugiego'], [1, 'rozważenie dwóch przypadków: pierwszą cyfrą jest 7 albo inna cyfra różna od 0']],
    result: '91125',
    steps: [
      'Pierwsza cyfra nie może być zerem, więc rozważamy dwa przypadki.',
      'Pierwszą cyfrą jest 7. Drugą siódemkę ustawiamy na jednym z 5 miejsc, a na pozostałych 4 miejscach może być każda z 9 cyfr różnych od 7:\n5 ⋅ 9^4 = 32805',
      'Pierwsza cyfra jest różna od 7 i 0, więc ma 8 możliwości. Dwie siódemki ustawiamy na 2 z 5 miejsc, czyli na 10 sposobów, a na pozostałych 3 miejscach może być każda z 9 cyfr:\n8 ⋅ 10 ⋅ 9^3 = 58320',
      'Dodajemy przypadki:\n32805 + 58320 = 91125',
    ],
    key: [[3, 'wynik: 91125'], [2, 'wynik: 32805', 'wynik: 58320']],
  },
  {
    nr: '15', points: 4, skills: ['kwadratowa-parametr', 'viete'],
    text: t`Wyznacz wszystkie wartości parametru $m$, dla których równanie $x^2 - 2(m-1)x + m^2 - 5 = 0$ ma dwa różne rozwiązania rzeczywiste $x_1$, $x_2$ spełniające warunek $x_1^2 + x_2^2 < 24$.`,
    levels: [[4, 'poprawna metoda i poprawny wynik: m ∈ (−1, 3)'], [3, 'rozwiązanie obu nierówności: m < 3 oraz m ∈ (−1, 5)'], [2, 'rozwiązanie warunku Δ > 0 (m < 3) i zapisanie drugiego warunku w postaci 2m² − 8m + 14 < 24'], [1, 'rozwiązanie warunku Δ > 0: m < 3 albo zapisanie x₁² + x₂² = 2m² − 8m + 14']],
    result: '(−1, 3)',
    steps: [
      'Dwa różne rozwiązania oznaczają Δ > 0. Δ = 4(m − 1)² − 4(m² − 5) = −8m + 24, więc m < 3, czyli\nm ∈ (−∞, 3)',
      'Ze wzorów Viète’a: x₁ + x₂ = 2(m − 1) oraz x₁x₂ = m² − 5.',
      'x₁² + x₂² = (x₁ + x₂)² − 2x₁x₂ = 4(m − 1)² − 2(m² − 5) = 2m² − 8m + 14.',
      'Warunek 2m² − 8m + 14 < 24 daje m² − 4m − 5 < 0, czyli (m − 5)(m + 1) < 0:\nm ∈ (−1, 5)',
      'Część wspólna obu warunków:\nm ∈ (−1, 3)',
    ],
    key: [[4, 'wynik: m ∈ (−1, 3)'], [3, 'wynik: (−∞, 3); m ∈ (−1, 5)'], [1, 'wynik: (−∞, 3)']],
  },
  {
    nr: '16', points: 4, skills: ['wielomian-parametr', 'kwadratowa-parametr'],
    text: t`Wyznacz wszystkie wartości parametru $m$, dla których równanie $(x - 1)(x^2 - 2mx + m + 6) = 0$ ma trzy różne rozwiązania rzeczywiste.`,
    levels: [[4, 'poprawna metoda i poprawny wynik: m ∈ (−∞, −2) ∪ (3, 7) ∪ (7, +∞)'], [3, 'rozwiązanie warunku Δ > 0 i obliczenie m = 7 z warunku, że 1 jest pierwiastkiem trójmianu'], [2, 'rozwiązanie warunku Δ > 0: m < −2 lub m > 3'], [1, 'zapisanie warunków: Δ > 0 oraz 1 nie jest pierwiastkiem trójmianu']],
    result: '(−∞, −2) ∪ (3, 7) ∪ (7, +∞)',
    steps: [
      'Jednym rozwiązaniem jest x = 1. Trójmian x² − 2mx + m + 6 musi mieć dwa różne pierwiastki, oba różne od 1.',
      'Δ = 4m² − 4(m + 6) > 0, czyli m² − m − 6 > 0, (m − 3)(m + 2) > 0:\nm ∈ (−∞, −2) ∪ (3, +∞)',
      'Liczba 1 nie może być pierwiastkiem trójmianu: 1 − 2m + m + 6 ≠ 0, czyli 7 − m ≠ 0, więc m ≠ 7.',
      'Z przedziału (3, +∞) usuwamy 7:\nm ∈ (−∞, −2) ∪ (3, 7) ∪ (7, +∞)',
    ],
    key: [[4, 'wynik: m ∈ (−∞, −2) ∪ (3, 7) ∪ (7, +∞)'], [2, 'wynik: (−∞, −2) ∪ (3, +∞)']],
  },
  {
    nr: '17', points: 3, skills: ['dowod-geometryczny'],
    text: t`Przekątne trapezu $ABCD$ o podstawach $AB$ i $CD$ przecinają się w punkcie $P$. Wykaż, że pola trójkątów $APD$ i $BPC$ są równe.`,
    levels: [[3, 'przeprowadzenie pełnego dowodu'], [2, 'uzasadnienie, że trójkąty ABD i ABC mają równe pola, i zapisanie, że trójkąt ABP jest częścią każdego z nich'], [1, 'zauważenie, że trójkąty ABD i ABC mają wspólną podstawę AB i równe wysokości']],
    result: null,
    steps: [
      'Punkty C i D leżą na prostej równoległej do AB, więc ich odległości od prostej AB są równe. Oznaczmy tę odległość przez h.',
      'Trójkąty ABD i ABC mają wspólną podstawę AB i tę samą wysokość h, więc ich pola są równe: ½ · |AB| · h.',
      'Punkt P leży na przekątnej BD, więc pole ABD = pole ABP + pole APD. Punkt P leży na przekątnej AC, więc pole ABC = pole ABP + pole BPC.',
      'Pola ABD i ABC są równe, a składnik „pole ABP” jest taki sam, więc pole APD = pole BPC, co należało wykazać.',
    ],
  },
  {
    nr: '18', points: 3, skills: ['dowod-algebraiczny'],
    text: t`Wykaż, że dla dowolnych liczb dodatnich $a$ i $b$ prawdziwa jest nierówność $\dfrac{a}{b^2} + \dfrac{b}{a^2} \ge \dfrac{1}{a} + \dfrac{1}{b}$.`,
    levels: [[3, 'przeprowadzenie pełnego dowodu'], [2, 'przekształcenie nierówności do postaci (a + b)(a − b)² ≥ 0 bez pełnego uzasadnienia albo z brakiem powołania się na założenia'], [1, 'pomnożenie obu stron przez a²b² i zapisanie nierówności a³ + b³ ≥ ab² + a²b']],
    result: null,
    steps: [
      'Liczby a i b są dodatnie, więc a²b² > 0. Mnożymy obie strony przez a²b² i otrzymujemy równoważną nierówność a³ + b³ ≥ ab² + a²b.',
      'Przenosimy na jedną stronę i grupujemy: a³ − a²b + b³ − ab² ≥ 0, czyli a²(a − b) − b²(a − b) ≥ 0, więc (a − b)(a² − b²) ≥ 0.',
      'Ze wzoru na różnicę kwadratów: (a − b)(a − b)(a + b) ≥ 0, czyli (a + b)(a − b)² ≥ 0.',
      'Suma a + b jest dodatnia, a kwadrat (a − b)² jest nieujemny, więc ostatnia nierówność jest prawdziwa. Przekształcenia były równoważne, zatem wyjściowa nierówność też jest prawdziwa, co należało wykazać.',
    ],
  },
  {
    nr: '19', points: 4, skills: ['bryly-obrotowe'],
    text: t`Promień podstawy stożka ma długość $6$, a tworząca tego stożka ma długość $10$. W stożek wpisano kulę. Oblicz promień tej kuli oraz stosunek objętości kuli do objętości stożka.`,
    levels: [[4, 'poprawna metoda i poprawne wyniki: promień 3, stosunek 3/8'], [3, 'obliczenie promienia kuli: 3 oraz objętości jednej z brył (36π albo 96π)'], [2, 'obliczenie promienia kuli: 3'], [1, 'obliczenie wysokości stożka: 8']],
    result: 'r = 3, 3/8',
    steps: [
      'Wysokość stożka z twierdzenia Pitagorasa:\nh = √(100 − 36) = 8',
      'Przekrój osiowy stożka to trójkąt równoramienny o bokach 12, 10, 10. Promień kuli jest promieniem okręgu wpisanego w ten trójkąt.',
      'Pole trójkąta to ½ · 12 · 8 = 48, a połowa obwodu to (12 + 10 + 10)/2 = 16, więc r = 48/16:\nr = 3',
      'Objętość kuli: (4/3) · π · 3³ = 36π. Objętość stożka: (1/3) · π · 6² · 8 = 96π. Stosunek:\n36/96 = 3/8',
    ],
    key: [[4, 'wynik: r = 3; 3/8'], [2, 'wynik: r = 3'], [1, 'wynik: h = 8']],
  },
  {
    nr: '20', points: 6, skills: ['optymalizacja', 'monotonicznosc-ekstrema'],
    text: t`Rozważamy wszystkie otwarte (bez pokrywy) pudełka w kształcie prostopadłościanu o podstawie kwadratowej, których łączne pole dna i ścian bocznych jest równe $48$. Niech $x$ oznacza długość krawędzi podstawy pudełka. Wyznacz objętość pudełka jako funkcję zmiennej $x$ wraz z dziedziną. Oblicz długość krawędzi podstawy tego z pudełek, którego objętość jest największa, oraz tę największą objętość.`,
    levels: [
      [6, 'poprawna metoda z uzasadnieniem i poprawne wyniki: x = 4, największa objętość 32'],
      [5, 'obliczenie x = 4 z uzasadnieniem, że dla tego x objętość jest największa'],
      [4, 'obliczenie miejsca zerowego pochodnej należącego do dziedziny: x = 4'],
      [3, 'wyznaczenie pochodnej, np. 12 − (3/4)x²'],
      [2, 'zapisanie objętości jako funkcji x: V(x) = (48x − x³)/4 z dziedziną (0, 4√3)'],
      [1, 'wyznaczenie wysokości: h = (48 − x²)/(4x)'],
    ],
    result: 'x = 4, V = 32',
    steps: [
      'Niech h oznacza wysokość pudełka. Pole dna i czterech ścian: x² + 4xh = 48, więc h = (48 − x²)/(4x).',
      'Objętość: V(x) = x² · h = x² · (48 − x²)/(4x) = (48x − x³)/4 = 12x − x³/4.',
      'Musi być x > 0 i h > 0, czyli x² < 48, więc dziedziną jest\nx ∈ (0, 4√3)',
      'Pochodna: V′(x) = 12 − (3/4)x². Przyrównujemy do zera: x² = 16. W dziedzinie leży tylko\nx = 4',
      'Dla x z (0, 4) pochodna jest dodatnia, więc V rośnie. Dla x z (4, 4√3) pochodna jest ujemna, więc V maleje. Zatem dla x = 4 funkcja V ma wartość największą.',
      'Największa objętość: V(4) = 12 · 4 − 64/4 = 48 − 16\nV = 32',
    ],
    key: [[6, 'wynik: x = 4; V = 32'], [4, 'wynik: x = 4'], [2, 'wynik: x ∈ (0, 4√3)']],
  },
];

/** Arkusz w postaci z data/exams.json (normalizeExams). */
export const OWN_EXAM = {
  id: OWN_EXAM_ID, family: 'matematyka', level: 'rozszerzony', year: 2026, session: 'zbiór', formula: '2023',
  maxPoints: null, minutes: null, audio: null,
  tasks: OWN_TASKS.map((x) => ({
    nr: x.nr, maxPoints: x.points, type: 'otwarte', topics: [] as string[], summary: null, text: x.text,
    rubric: { levels: [...x.levels.map(([points, text]) => ({ points, text })), { points: 0, text: 'rozwiązanie niespełniające żadnego z powyższych kryteriów albo brak rozwiązania' }], result: x.result },
  })),
};

export const OWN_SKILLS: Record<string, Record<string, string[]>> = { [OWN_EXAM_ID]: Object.fromEntries(OWN_TASKS.map((x) => [x.nr, x.skills])) };

const byId = <T>(f: (x: OwnTask) => T | null): Record<string, T> =>
  Object.fromEntries(OWN_TASKS.flatMap((x) => { const v = f(x); return v == null ? [] : [[`${OWN_EXAM_ID}-n${x.nr}`, v]]; }));

export const OWN_STEPS: Record<string, string[]> = byId((x) => x.steps);
export const OWN_KEYS: Record<string, MathKey> = byId((x) =>
  x.key ? { strict: true, levels: x.key.map(([points, ...alts]) => ({ points, alts })) } : null);
