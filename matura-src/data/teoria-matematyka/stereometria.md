# Stereometria

Bryły w przestrzeni: graniastosłupy, ostrosłupy i bryły obrotowe. Prawie każde zadanie sprowadza się do znalezienia trójkąta prostokątnego w bryle.

## Graniastosłupy
Umiejętność: graniastoslupy
- objętość: $V = P_p \cdot H$ (pole podstawy razy wysokość),
- pole całkowite: $P_c = 2P_p + P_b$ (dwie podstawy i ściany boczne).

Prostopadłościan o krawędziach $a, b, c$: $V = abc$, przekątna $d = \sqrt{a^2 + b^2 + c^2}$. Sześcian o krawędzi $a$: przekątna $a\sqrt3$.

> $V = P_p \cdot H$, $P_c = 2P_p + P_b$
> Przekątna sześcianu: $a\sqrt3$, przekątna prostopadłościanu: $\sqrt{a^2 + b^2 + c^2}$

> Uwaga: przekątna graniastosłupa to nie przekątna podstawy. Przekątna sześcianu ma długość $a\sqrt3$, a przekątna ściany $a\sqrt2$.

### Przykład: przekątna sześcianu
Przekątna sześcianu ma długość $6\sqrt3$. Oblicz objętość.
1. Przekątna sześcianu: $a\sqrt3 = 6\sqrt3$, więc $a = 6$.
2. $V = 6^3 = 216$.
Odpowiedź: $216$

### Przykład: graniastosłup prawidłowy trójkątny
Graniastosłup prawidłowy trójkątny ma krawędź podstawy $4$ i wysokość $5$. Oblicz objętość.
1. Podstawa to trójkąt równoboczny: $P_p = \frac{16\sqrt3}{4} = 4\sqrt3$.
2. $V = 4\sqrt3 \cdot 5 = 20\sqrt3$.
Odpowiedź: $20\sqrt{3}$

### Sprawdź się: przekątna prostopadłościanu
Prostopadłościan ma krawędzie $2$, $3$ i $6$. Oblicz długość jego przekątnej.
1. $d = \sqrt{4 + 9 + 36} = \sqrt{49}$.
2. $d = 7$.
Odpowiedź: $7$
Wynik: 7

## Ostrosłupy
Umiejętność: ostroslupy
- objętość: $V = \frac13 P_p \cdot H$,
- pole całkowite: $P_c = P_p + P_b$.

W ostrosłupie prawidłowym spodek wysokości leży w środku podstawy. Ważne trójkąty prostokątne: wysokość–krawędź boczna–połowa przekątnej podstawy oraz wysokość–wysokość ściany–połowa boku podstawy (w czworokątnym).

> Uwaga: w ostrosłupie objętość ma $\frac13$ przed iloczynem: $V = \frac13 P_p H$. Bez tej trójki wynik jest trzy razy za duży.

### Przykład: ostrosłup prawidłowy czworokątny
Ostrosłup prawidłowy czworokątny ma krawędź podstawy $6$ i wysokość $4$. Oblicz wysokość ściany bocznej i pole powierzchni bocznej.
1. Trójkąt: wysokość $H = 4$, połowa boku podstawy $3$, wysokość ściany $h$: $h = \sqrt{16 + 9} = 5$.
2. Ściana boczna: $\frac12 \cdot 6 \cdot 5 = 15$.
3. Cztery ściany: $P_b = 60$.
Odpowiedź: $h = 5$, $P_b = 60$

### Przykład: objętość ostrosłupa
Oblicz objętość ostrosłupa z poprzedniego przykładu.
1. $P_p = 36$.
2. $V = \frac13 \cdot 36 \cdot 4 = 48$.
Odpowiedź: $48$

### Sprawdź się: objętość ostrosłupa
Ostrosłup ma podstawę kwadratową o boku $6$ i wysokość $5$. Oblicz objętość.
1. $P_p = 36$.
2. $V = \frac13 \cdot 36 \cdot 5 = 60$.
Odpowiedź: $60$
Wynik: 60

## Bryły obrotowe
Umiejętność: bryly-obrotowe

> **walec:** $V = \pi r^2 H$, $P_c = 2\pi r^2 + 2\pi r H$
> **stożek:** $V = \frac13 \pi r^2 H$, $P_c = \pi r^2 + \pi r l$, gdzie $l$ to tworząca, $l^2 = r^2 + H^2$
> **kula:** $V = \frac43 \pi r^3$, $P = 4\pi r^2$.

> Walec: $V = \pi r^2 H$, stożek: $V = \frac13 \pi r^2 H$, kula: $V = \frac43 \pi r^3$
> Stożek: $l^2 = r^2 + H^2$ ($l$ – tworząca)

> Uwaga: we wzorze na objętość stożka jest $\frac13$, a w kuli $\frac43$. Tworząca stożka $l$ to nie wysokość: $l^2 = r^2 + h^2$.

### Przykład: stożek
Stożek ma promień podstawy $3$ i tworzącą $5$. Oblicz objętość.
1. Wysokość: $H = \sqrt{25 - 9} = 4$.
2. $V = \frac13 \pi \cdot 9 \cdot 4 = 12\pi$.
Odpowiedź: $12\pi$

### Przykład: kula
Pole powierzchni kuli wynosi $36\pi$. Oblicz objętość.
1. $4\pi r^2 = 36\pi$, więc $r^2 = 9$, $r = 3$.
2. $V = \frac43 \pi \cdot 27 = 36\pi$.
Odpowiedź: $36\pi$

### Sprawdź się: tworząca stożka
Stożek ma promień podstawy $5$ i wysokość $12$. Oblicz długość tworzącej.
1. $l^2 = 25 + 144 = 169$.
2. $l = 13$.
Odpowiedź: $13$
Wynik: 13

## Kąty w bryłach
Umiejętność: katy-w-brylach
Kąt nachylenia odcinka albo ściany do podstawy zawsze odczytujemy z **trójkąta prostokątnego**. Jego pionowa przyprostokątna to wysokość bryły, a pozioma leży w podstawie.

> Kąt przekątnej graniastosłupa z podstawą: przyprostokątne to wysokość $H$ i przekątna podstawy
> Kąt krawędzi bocznej ostrosłupa z podstawą: $H$ i odcinek od środka podstawy do **wierzchołka** podstawy
> Kąt ściany bocznej z podstawą: $H$ i odcinek od środka podstawy do **środka krawędzi** podstawy
> $\operatorname{tg}\alpha = \frac{H}{\text{odcinek w podstawie}}$

> Uwaga: kąt ściany bocznej i kąt krawędzi bocznej to dwa różne kąty. Przy ścianie bocznej w ostrosłupie prawidłowym czworokątnym odcinek w podstawie ma długość połowy boku, a przy krawędzi połowy przekątnej.

> Metoda:
> 1. Narysuj bryłę i zaznacz wysokość.
> 2. Znajdź trójkąt prostokątny z szukanym kątem i podpisz jego boki.
> 3. Ułóż funkcję trygonometryczną z dwóch boków, które znasz albo których szukasz.

### Przykład: przekątna sześcianu
Oblicz tangens kąta między przekątną sześcianu o krawędzi $a$ a płaszczyzną podstawy.
1. Przekątna podstawy: $a\sqrt2$, wysokość: $a$.
2. $\operatorname{tg}\alpha = \frac{a}{a\sqrt2} = \frac{1}{\sqrt2} = \frac{\sqrt2}{2}$.
Odpowiedź: $\frac{\sqrt{2}}{2}$

### Przykład: ściana boczna ostrosłupa
Ostrosłup prawidłowy czworokątny ma krawędź podstawy $6$ i wysokość $4$. Oblicz cosinus kąta nachylenia ściany bocznej do podstawy.
1. Odcinek od środka podstawy do środka krawędzi: $\frac62 = 3$.
2. Wysokość ściany bocznej: $\sqrt{3^2 + 4^2} = 5$.
3. $\cos\alpha = \frac35$.
Odpowiedź: $\frac{3}{5}$

### Sprawdź się: przekątna graniastosłupa
Graniastosłup prawidłowy czworokątny ma wysokość $6$, a jego przekątna jest nachylona do podstawy pod kątem $45^\circ$. Oblicz długość przekątnej podstawy.
1. $\operatorname{tg}45^\circ = \frac{6}{d} = 1$.
2. $d = 6$.
Odpowiedź: $6$
Wynik: 6

## Przekroje brył (rozszerzenie)
Umiejętność: przekroje
Przekrój to figura, którą płaszczyzna wycina z bryły. Zadanie zwykle polega na rozpoznaniu, jaka to figura, i obliczeniu jej pola.

> Przekrój osiowy walca: prostokąt $2r \times H$
> Przekrój osiowy stożka: trójkąt równoramienny o podstawie $2r$ i wysokości $H$
> Przekrój sześcianu płaszczyzną przez przekątne dwóch przeciwległych ścian: prostokąt $a \times a\sqrt2$
> Przekrój ostrosłupa przez wierzchołek i przekątną podstawy: trójkąt o podstawie równej przekątnej i wysokości $H$

> Uwaga: przekrój sześcianu przez przekątną dolnej podstawy i równoległą do niej przekątną górnej podstawy to prostokąt $a \times a\sqrt2$, a nie kwadrat. Jeden bok to krawędź, drugi to przekątna ściany.

> Metoda:
> 1. Narysuj bryłę i zaznacz punkty, przez które przechodzi płaszczyzna.
> 2. Połącz je odcinkami leżącymi na ścianach bryły i nazwij powstałą figurę.
> 3. Wyznacz jej wymiary (często z twierdzenia Pitagorasa) i oblicz pole.

### Przykład: przekrój osiowy stożka
Stożek ma promień podstawy $3$ i wysokość $4$. Oblicz pole przekroju osiowego.
1. Przekrój to trójkąt o podstawie $2 \cdot 3 = 6$ i wysokości $4$.
2. $P = \frac12 \cdot 6 \cdot 4 = 12$.
Odpowiedź: $12$

### Przykład: przekrój ostrosłupa
Ostrosłup prawidłowy czworokątny ma krawędź podstawy $4$ i wysokość $6$. Oblicz pole przekroju płaszczyzną przechodzącą przez wierzchołek ostrosłupa i przekątną podstawy.
1. Przekrój to trójkąt o podstawie równej przekątnej: $4\sqrt2$.
2. Jego wysokość to wysokość ostrosłupa: $6$.
3. $P = \frac12 \cdot 4\sqrt2 \cdot 6 = 12\sqrt2$.
Odpowiedź: $12\sqrt{2}$

### Sprawdź się: przekrój walca
Walec ma promień podstawy $3$ i wysokość $5$. Oblicz pole jego przekroju osiowego.
1. Przekrój to prostokąt $6 \times 5$.
2. $P = 30$.
Odpowiedź: $30$
Wynik: 30
