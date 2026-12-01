# Planimetria

Geometria płaska: trójkąty, czworokąty, pola i kąty. Klucz do sukcesu to dobry rysunek i znajomość kilku wzorów.

## Kąty
Umiejętność: katy-wielokaty
- Suma kątów w trójkącie: $180°$, w czworokącie: $360°$, w $n$-kącie: $(n - 2) \cdot 180°$.
- Kąty przyległe sumują się do $180°$, kąty wierzchołkowe są równe.
- Przy dwóch prostych równoległych przeciętych trzecią: kąty odpowiadające i naprzemianległe są równe.

> Suma kątów w trójkącie: $180^\circ$, w czworokącie: $360^\circ$
> Kąty wierzchołkowe są równe, przyległe sumują się do $180^\circ$
> Przy prostych równoległych kąty odpowiadające i naprzemianległe są równe

> Uwaga: wzór $(n - 2) \cdot 180^\circ$ daje sumę **wszystkich** kątów wielokąta. Jeden kąt $n$-kąta foremnego to ta suma podzielona przez $n$, np. w sześciokącie foremnym $\frac{720^\circ}{6} = 120^\circ$.

### Przykład: trójkąt równoramienny
W trójkącie równoramiennym kąt między ramionami ma $40°$. Oblicz kąty przy podstawie.
1. Kąty przy podstawie są równe: oznaczmy je $\alpha$.
2. $40° + 2\alpha = 180°$, więc $2\alpha = 140°$.
3. $\alpha = 70°$.
Odpowiedź: $70°$ i $70°$

### Sprawdź się: trzeci kąt
Dwa kąty trójkąta mają miary $48^\circ$ i $67^\circ$. Oblicz trzeci kąt.
1. $180^\circ - 48^\circ - 67^\circ$.
2. $= 65^\circ$.
Odpowiedź: $65^\circ$
Wynik: 65

## Twierdzenie Pitagorasa i trójkąty szczególne
Umiejętność: trojkaty-pitagoras
W trójkącie prostokątnym: $a^2 + b^2 = c^2$, gdzie $c$ to przeciwprostokątna.

Trójkąty szczególne:
- trójkąt $45°, 45°, 90°$: boki $a$, $a$, $a\sqrt2$,
- trójkąt $30°, 60°, 90°$: boki $a$, $a\sqrt3$, $2a$ (najkrótszy bok leży naprzeciw $30°$),
- trójkąt równoboczny o boku $a$: wysokość $h = \frac{a\sqrt3}{2}$, pole $P = \frac{a^2\sqrt3}{4}$.

> $a^2 + b^2 = c^2$ ($c$ – przeciwprostokątna)
> Trójkąt $45^\circ, 45^\circ, 90^\circ$: przeciwprostokątna $a\sqrt2$
> Trójkąt $30^\circ, 60^\circ, 90^\circ$: boki $a$, $a\sqrt3$, $2a$

> Uwaga: przeciwprostokątna leży naprzeciw kąta prostego i jest najdłuższym bokiem – to ją zawsze wstawiamy po prawej stronie wzoru.

### Przykład: przekątna kwadratu
Przekątna kwadratu ma długość $6\sqrt2$. Oblicz pole kwadratu.
1. Przekątna kwadratu o boku $a$ to $a\sqrt2$, więc $a = 6$.
2. $P = a^2 = 36$.
Odpowiedź: $36$

### Przykład: wysokość trójkąta równobocznego
Wysokość trójkąta równobocznego wynosi $3\sqrt3$. Oblicz bok i pole.
1. $\frac{a\sqrt3}{2} = 3\sqrt3$, więc $a = 6$.
2. $P = \frac{36\sqrt3}{4} = 9\sqrt3$.
Odpowiedź: $a = 6$, $P = 9\sqrt{3}$

### Sprawdź się: przyprostokątna
Przeciwprostokątna ma długość $17$, a jedna przyprostokątna $8$. Oblicz drugą przyprostokątną.
1. $b^2 = 17^2 - 8^2 = 289 - 64 = 225$.
2. $b = 15$.
Odpowiedź: $15$
Wynik: 15

## Pola figur
Umiejętność: czworokaty-pola
- trójkąt: $P = \frac12 a h$, albo $P = \frac12 ab\sin\gamma$ (dwa boki i kąt między nimi),
- równoległobok: $P = a h$, romb: $P = \frac{e \cdot f}{2}$ (przekątne),
- trapez: $P = \frac{(a + b) \cdot h}{2}$,
- koło: $P = \pi r^2$, obwód $2\pi r$.

> Trójkąt: $P = \frac12 a h$, $P = \frac12 ab\sin\gamma$
> Trójkąt równoboczny: $P = \frac{a^2\sqrt3}{4}$
> Równoległobok: $P = a h$, trapez: $P = \frac{(a+b)h}{2}$, romb: $P = \frac{d_1 d_2}{2}$
> Koło: $P = \pi r^2$

> Uwaga: we wzorze $P = \frac12 a h$ wysokość musi być opuszczona **na bok $a$**, a nie na inny bok. W rombie wzór $\frac{d_1 d_2}{2}$ używa przekątnych, nie boków.

### Przykład: trapez
Trapez prostokątny ma podstawy $10$ i $4$, a dłuższe ramię $10$. Oblicz pole.
1. Różnica podstaw: $10 - 4 = 6$ – to rzut dłuższego ramienia na podstawę.
2. Wysokość z Pitagorasa: $h = \sqrt{10^2 - 6^2} = 8$.
3. $P = \frac{(10 + 4) \cdot 8}{2} = 56$.
Odpowiedź: $56$

### Przykład: pole z sinusem
Oblicz pole trójkąta o bokach $6$ i $8$ i kącie między nimi $30°$.
1. $P = \frac12 \cdot 6 \cdot 8 \cdot \sin 30°$.
2. $P = 24 \cdot \frac12 = 12$.
Odpowiedź: $12$

### Sprawdź się: pole trapezu
Trapez ma podstawy $7$ i $11$ oraz wysokość $4$. Oblicz jego pole.
1. $P = \frac{(7 + 11) \cdot 4}{2}$.
2. $= \frac{72}{2} = 36$.
Odpowiedź: $36$
Wynik: 36

## Czworokąty: własności
- **Równoległobok**: przeciwległe boki równe i równoległe, przekątne dzielą się na połowy, kąty przy jednym boku sumują się do $180°$.
- **Romb**: wszystkie boki równe, przekątne są prostopadłe i dzielą się na połowy; pole $P = \frac{d_1 \cdot d_2}{2}$.
- **Prostokąt**: przekątne równe; **kwadrat** ma przekątną $d = a\sqrt{2}$.
- **Trapez**: co najmniej jedna para boków równoległych; pole $P = \frac{(a + b) \cdot h}{2}$. W trapezie równoramiennym kąty przy podstawie są równe.

> Pole równoległoboku: $P = a \cdot h$ albo $P = a \cdot b \cdot \sin\alpha$
> Pole rombu: $P = \frac{d_1 \cdot d_2}{2}$
> Pole trapezu: $P = \frac{(a + b) \cdot h}{2}$

### Przykład: pole rombu
Przekątne rombu mają długości $6$ i $8$. Oblicz pole i długość boku.
1. $P = \frac{6 \cdot 8}{2} = 24$.
2. Przekątne dzielą się na połowy pod kątem prostym: połowy mają $3$ i $4$.
3. Bok z twierdzenia Pitagorasa: $\sqrt{3^2 + 4^2} = 5$.
Odpowiedź: $P = 24$, bok $5$

### Przykład: trapez równoramienny
Podstawy trapezu równoramiennego mają $10$ i $4$, a ramię $5$. Oblicz wysokość i pole.
1. Rzut ramienia na dłuższą podstawę: $\frac{10 - 4}{2} = 3$.
2. Wysokość: $h = \sqrt{5^2 - 3^2} = 4$.
3. $P = \frac{(10 + 4) \cdot 4}{2} = 28$.
Odpowiedź: $h = 4$, $P = 28$

### Sprawdź się: przekątna kwadratu
Bok kwadratu ma długość $5\sqrt{2}$. Oblicz długość przekątnej.
1. $d = a\sqrt{2} = 5\sqrt{2} \cdot \sqrt{2}$.
2. $5 \cdot 2 = 10$.
Odpowiedź: $10$
Wynik: 10

## Twierdzenie sinusów i cosinusów
Umiejętność: sinusy-cosinusy
**Twierdzenie sinusów:** $\dfrac{a}{\sin\alpha} = \dfrac{b}{\sin\beta} = \dfrac{c}{\sin\gamma} = 2R$, gdzie $R$ to promień okręgu opisanego.

**Twierdzenie cosinusów:** $c^2 = a^2 + b^2 - 2ab\cos\gamma$ – uogólnienie twierdzenia Pitagorasa.

Kiedy którego używać: znasz dwa boki i kąt między nimi → cosinusy; znasz bok i kąt naprzeciw → sinusy.

> $\dfrac{a}{\sin\alpha} = \dfrac{b}{\sin\beta} = \dfrac{c}{\sin\gamma} = 2R$
> $c^2 = a^2 + b^2 - 2ab\cos\gamma$

> Uwaga: w twierdzeniu cosinusów kąt $\gamma$ leży **między** bokami $a$ i $b$, naprzeciw boku $c$. Gdy z twierdzenia sinusów wyjdzie $\sin\alpha = \frac12$, kąt może mieć $30^\circ$ albo $150^\circ$: sprawdź, który pasuje do trójkąta.

### Przykład: twierdzenie cosinusów
W trójkącie boki $a = 5$ i $b = 8$ tworzą kąt $60°$. Oblicz trzeci bok.
1. $c^2 = 25 + 64 - 2 \cdot 5 \cdot 8 \cdot \cos 60°$.
2. $c^2 = 89 - 80 \cdot \frac12 = 49$.
3. $c = 7$.
Odpowiedź: $7$

### Przykład: promień okręgu opisanego
W trójkącie bok $a = 6$ leży naprzeciw kąta $30°$. Oblicz promień okręgu opisanego.
1. $\frac{a}{\sin\alpha} = 2R$: $\frac{6}{\frac12} = 2R$.
2. $12 = 2R$.
Odpowiedź: $R = 6$

### Sprawdź się: twierdzenie cosinusów
W trójkącie $a = 5$, $b = 8$, a kąt między nimi ma $60^\circ$. Oblicz $c$.
1. $c^2 = 25 + 64 - 2 \cdot 5 \cdot 8 \cdot \frac12 = 89 - 40 = 49$.
2. $c = 7$.
Odpowiedź: $c = 7$
Wynik: 7

## Złożone obliczenia w figurach (rozszerzenie)
Umiejętność: planimetria-obliczenia
Trudniejsze zadania z planimetrii łączą kilka narzędzi naraz: twierdzenie Pitagorasa, podobieństwo, trygonometrię i wzory na pole. Często ta sama wielkość (np. pole) da się policzyć na dwa sposoby, a z porównania wychodzi szukana długość.

> Wzór Herona: $P = \sqrt{p(p - a)(p - b)(p - c)}$, gdzie $p = \frac{a + b + c}{2}$
> Promień okręgu wpisanego: $r = \dfrac{P}{p}$, opisanego: $R = \dfrac{abc}{4P}$
> Wysokość z pola: $h_a = \dfrac{2P}{a}$

> Uwaga: we wzorze Herona i we wzorze $r = \frac{P}{p}$ jest **połowa** obwodu $p$, a nie cały obwód. Z całym obwodem wynik wychodzi zły.

> Metoda:
> 1. Narysuj figurę i wpisz wszystkie dane.
> 2. Szukaj trójkątów prostokątnych i podobnych, policz pole najprostszym sposobem.
> 3. Porównaj dwa wzory na tę samą wielkość i wyznacz z nich szukaną.

### Przykład: trójkąt o bokach 13, 14, 15
Oblicz pole trójkąta o bokach $13$, $14$, $15$ oraz promienie okręgów wpisanego i opisanego.
1. $p = \frac{13 + 14 + 15}{2} = 21$.
2. $P = \sqrt{21 \cdot 8 \cdot 7 \cdot 6} = \sqrt{7056} = 84$.
3. $r = \frac{84}{21} = 4$.
4. $R = \frac{13 \cdot 14 \cdot 15}{4 \cdot 84} = \frac{2730}{336} = \frac{65}{8}$.
Odpowiedź: $P = 84$, $r = 4$, $R = \frac{65}{8}$

### Przykład: wysokość na przeciwprostokątną
Przyprostokątne trójkąta prostokątnego mają $6$ i $8$. Oblicz wysokość opuszczoną na przeciwprostokątną.
1. Przeciwprostokątna: $\sqrt{36 + 64} = 10$.
2. Pole liczone z przyprostokątnych: $P = \frac12 \cdot 6 \cdot 8 = 24$.
3. To samo pole z przeciwprostokątnej: $24 = \frac12 \cdot 10 \cdot h$, więc $h = 4{,}8$.
Odpowiedź: $4{,}8$

### Sprawdź się: promień okręgu wpisanego
Trójkąt ma boki $5$, $5$, $6$. Oblicz promień okręgu wpisanego w ten trójkąt.
1. $p = \frac{5 + 5 + 6}{2} = 8$.
2. $P = \sqrt{8 \cdot 3 \cdot 3 \cdot 2} = \sqrt{144} = 12$.
3. $r = \frac{12}{8} = 1{,}5$.
Odpowiedź: $1{,}5$
Wynik: 1,5|3/2|1.5
