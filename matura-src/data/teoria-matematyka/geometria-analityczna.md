# Geometria analityczna

Punkty, odcinki, proste i okręgi w układzie współrzędnych. Większość zadań to zastosowanie kilku wzorów.

## Odcinek: długość i środek
Umiejętność: odcinek-srodek-dlugosc
Dla punktów $A = (x_A, y_A)$ i $B = (x_B, y_B)$:
- długość: $|AB| = \sqrt{(x_B - x_A)^2 + (y_B - y_A)^2}$,
- środek: $S = \left(\dfrac{x_A + x_B}{2}, \dfrac{y_A + y_B}{2}\right)$.

> Uwaga: przy długości odcinka różnice współrzędnych podnosimy do kwadratu, więc kolejność odejmowania nie ma znaczenia. Przy środku dodajemy współrzędne.

### Przykład: długość i środek
Oblicz długość odcinka i środek dla $A = (-1, 2)$, $B = (5, 10)$.
1. $|AB| = \sqrt{6^2 + 8^2} = \sqrt{100} = 10$.
2. $S = \left(\frac{-1 + 5}{2}, \frac{2 + 10}{2}\right) = (2, 6)$.
Odpowiedź: $|AB| = 10$, $S = (2, 6)$

### Przykład: brakujący koniec
Punkt $S = (3, -1)$ jest środkiem odcinka $AB$, $A = (1, 4)$. Wyznacz $B$.
1. $\frac{1 + x_B}{2} = 3$, więc $x_B = 5$.
2. $\frac{4 + y_B}{2} = -1$, więc $y_B = -6$.
Odpowiedź: $B = (5, -6)$

### Sprawdź się: długość odcinka
Oblicz długość odcinka o końcach $A = (1, 2)$ i $B = (7, 10)$.
1. $|AB| = \sqrt{(7-1)^2 + (10-2)^2} = \sqrt{36 + 64}$.
2. $\sqrt{100} = 10$.
Odpowiedź: $10$
Wynik: 10

## Równanie prostej
Umiejętność: prosta-rownanie
Prostą zapisujemy na dwa sposoby:
- **postać kierunkowa** $y = ax + b$: $a$ to współczynnik kierunkowy (o ile zmienia się $y$, gdy $x$ rośnie o $1$), $b$ to punkt przecięcia z osią $Oy$,
- **postać ogólna** $Ax + By + C = 0$: obejmuje też proste pionowe $x = c$, które nie mają postaci kierunkowej.

> Współczynnik kierunkowy prostej przez punkty $A$ i $B$: $a = \dfrac{y_B - y_A}{x_B - x_A}$
> $a = \operatorname{tg}\alpha$, gdzie $\alpha$ to kąt nachylenia prostej do osi $Ox$
> Punkt leży na prostej, gdy jego współrzędne spełniają równanie prostej

> Uwaga: w ilorazie $\frac{y_B - y_A}{x_B - x_A}$ odejmuj w tej samej kolejności na górze i na dole. Pomieszana kolejność zmienia znak $a$.

> Metoda:
> 1. Oblicz $a$ ze wzoru na współczynnik kierunkowy.
> 2. Żeby znaleźć $b$, wstaw do $y = ax + b$ współrzędne dowolnego punktu prostej.
> 3. Sprawdź drugim punktem, czy równanie się zgadza.

### Przykład: prosta przez dwa punkty
Wyznacz równanie prostej przez $A = (1, 3)$ i $B = (3, 7)$.
1. $a = \frac{7 - 3}{3 - 1} = 2$.
2. Wstawiamy $A$: $3 = 2 \cdot 1 + b$, więc $b = 1$.
3. Sprawdzenie punktem $B$: $2 \cdot 3 + 1 = 7$. Zgadza się.
Odpowiedź: $y = 2x + 1$

### Przykład: z postaci ogólnej do kierunkowej
Zapisz prostą $3x + 2y - 6 = 0$ w postaci kierunkowej i podaj punkt przecięcia z osią $Oy$.
1. Zostawiamy $2y$ po lewej: $2y = -3x + 6$.
2. Dzielimy przez $2$: $y = -\frac32 x + 3$.
3. $b = 3$, więc prosta przecina oś $Oy$ w punkcie $(0, 3)$.
Odpowiedź: $y = -\frac{3}{2}x + 3$, punkt $(0, 3)$

### Sprawdź się: prosta przez dwa punkty
Wyznacz współczynnik kierunkowy prostej przechodzącej przez punkty $(1, 3)$ i $(4, 12)$.
1. $a = \frac{12 - 3}{4 - 1} = \frac{9}{3}$.
2. $a = 3$.
Odpowiedź: $a = 3$
Wynik: 3

## Proste równoległe i prostopadłe
Umiejętność: proste-rownolegle-prostopadle
Dwie proste w postaci kierunkowej $y = a_1x + b_1$ i $y = a_2x + b_2$:

> **równoległe**, gdy $a_1 = a_2$
> **prostopadłe**, gdy $a_1 \cdot a_2 = -1$, czyli $a_2 = -\dfrac{1}{a_1}$
> w postaci ogólnej $A_1x + B_1y + C_1 = 0$ i $A_2x + B_2y + C_2 = 0$ są prostopadłe, gdy $A_1A_2 + B_1B_2 = 0$

> Uwaga: współczynnik prostej prostopadłej to odwrotność **ze zmienionym znakiem**. Dla $a = \frac23$ prostopadła ma $a = -\frac32$, a nie $\frac32$ ani $-\frac23$.

> Metoda:
> 1. Odczytaj $a$ danej prostej (jeśli trzeba, przekształć ją do postaci $y = ax + b$).
> 2. Równoległa ma to samo $a$, prostopadła ma $-\frac{1}{a}$.
> 3. Wstaw punkt do $y = ax + b$ i oblicz $b$.

### Przykład: prosta prostopadła
Wyznacz prostą prostopadłą do $y = 2x + 1$ przechodzącą przez $P = (4, 1)$.
1. $2 \cdot a = -1$, więc $a = -\frac12$.
2. $1 = -\frac12 \cdot 4 + b$, czyli $1 = -2 + b$, więc $b = 3$.
Odpowiedź: $y = -\frac{1}{2}x + 3$

### Przykład: równoległa do prostej w postaci ogólnej
Wyznacz prostą równoległą do $2x - 3y + 6 = 0$ przechodzącą przez $P = (3, 1)$.
1. $3y = 2x + 6$, więc $y = \frac23 x + 2$ i $a = \frac23$.
2. Równoległa ma $a = \frac23$: $1 = \frac23 \cdot 3 + b = 2 + b$, więc $b = -1$.
Odpowiedź: $y = \frac{2}{3}x - 1$

### Przykład: parametr
Dla jakiego $m$ proste $y = (m - 1)x + 3$ i $y = 2x - 4$ są prostopadłe?
1. Warunek prostopadłości: $(m - 1) \cdot 2 = -1$.
2. $m - 1 = -\frac12$.
3. $m = \frac12$.
Odpowiedź: $m = \frac{1}{2}$

### Sprawdź się: współczynnik prostopadłej
Prosta $k$ ma równanie $y = -4x + 7$. Podaj współczynnik kierunkowy prostej prostopadłej do $k$.
1. $-4 \cdot a = -1$.
2. $a = \frac14$.
Odpowiedź: $\frac{1}{4}$
Wynik: 1/4|0,25|0.25

## Okrąg
Umiejętność: okrag-rownanie
Okrąg o środku $S = (a, b)$ i promieniu $r$:

> $$(x - a)^2 + (y - b)^2 = r^2$$

Odległość punktu $P = (x_0, y_0)$ od prostej $Ax + By + C = 0$: $d = \dfrac{|Ax_0 + By_0 + C|}{\sqrt{A^2 + B^2}}$. Prosta jest styczna do okręgu, gdy $d = r$.

> Uwaga: w równaniu $(x-a)^2 + (y-b)^2 = r^2$ środek to $(a, b)$ – znaki są **przeciwne** niż w nawiasach. Z $(x+2)^2$ wynika $a = -2$.

### Przykład: odczytanie środka i promienia
Podaj środek i promień okręgu $(x - 2)^2 + (y + 3)^2 = 16$.
1. $(y + 3) = (y - (-3))$, więc $S = (2, -3)$.
2. $r^2 = 16$, $r = 4$.
Odpowiedź: $S = (2, -3)$, $r = 4$

### Przykład: równanie okręgu ze średnicy
Wyznacz równanie okręgu o średnicy $AB$, $A = (0, 0)$, $B = (6, 8)$.
1. Środek to środek odcinka: $S = (3, 4)$.
2. Promień to połowa $|AB| = \frac{10}{2} = 5$.
Odpowiedź: $(x - 3)^2 + (y - 4)^2 = 25$

### Sprawdź się: promień okręgu
Okrąg ma równanie $(x - 3)^2 + (y + 1)^2 = 49$. Podaj jego promień.
1. Po prawej stronie jest $r^2 = 49$.
2. $r = 7$.
Odpowiedź: $r = 7$, środek $(3, -1)$
Wynik: 7

## Wielokąty w układzie współrzędnych
Umiejętność: geometria-analityczna-zlozone
Zadania złożone łączą kilka wzorów: wierzchołki trójkąta albo równoległoboku, wysokość, pole, symetralna. Zawsze zaczynaj od rysunku w układzie, nawet odręcznego.

> Narzędzia: środek odcinka, długość odcinka, współczynnik kierunkowy, warunek prostopadłości
> Równoległobok $ABCD$: przekątne dzielą się na pół, więc $D = A + C - B$ (osobno dla $x$ i dla $y$)
> Symetralna odcinka $AB$: prosta przez środek $AB$, prostopadła do $AB$
> Pole trójkąta $ABC$: $P = \frac12 \left|(x_B - x_A)(y_C - y_A) - (y_B - y_A)(x_C - x_A)\right|$

> Uwaga: w równoległoboku $ABCD$ wierzchołki idą po kolei, więc przeciwległe są $A$ i $C$ oraz $B$ i $D$. Pomylona kolejność daje inny czworokąt.

> Metoda:
> 1. Narysuj punkty i zaznacz, czego szukasz.
> 2. Rozbij zadanie na małe kroki: środek, współczynnik, prosta, odległość.
> 3. Na końcu sprawdź na rysunku, czy wynik leży mniej więcej tam, gdzie powinien.

### Przykład: czwarty wierzchołek równoległoboku
Dane są $A = (1, 1)$, $B = (5, 2)$, $C = (6, 6)$. Wyznacz wierzchołek $D$ równoległoboku $ABCD$.
1. Środek przekątnej $AC$: $\left(\frac{1 + 6}{2}, \frac{1 + 6}{2}\right) = (3{,}5;\ 3{,}5)$.
2. To także środek przekątnej $BD$: $\frac{5 + x_D}{2} = 3{,}5$, więc $x_D = 2$.
3. $\frac{2 + y_D}{2} = 3{,}5$, więc $y_D = 5$.
Odpowiedź: $D = (2, 5)$

### Przykład: symetralna odcinka
Wyznacz równanie symetralnej odcinka $AB$, gdzie $A = (-2, 1)$, $B = (4, 5)$.
1. Środek: $S = \left(\frac{-2 + 4}{2}, \frac{1 + 5}{2}\right) = (1, 3)$.
2. $a_{AB} = \frac{5 - 1}{4 - (-2)} = \frac23$, więc symetralna ma $a = -\frac32$.
3. $3 = -\frac32 \cdot 1 + b$, więc $b = \frac92$.
Odpowiedź: $y = -\frac{3}{2}x + \frac{9}{2}$

### Przykład: pole trójkąta
Oblicz pole trójkąta o wierzchołkach $A = (0, 0)$, $B = (6, 0)$, $C = (2, 5)$.
1. Bok $AB$ leży na osi $Ox$, $|AB| = 6$.
2. Wysokość z $C$ to odległość $C$ od osi $Ox$, czyli $5$.
3. $P = \frac12 \cdot 6 \cdot 5 = 15$.
Odpowiedź: $15$

### Sprawdź się: pole trójkąta
Oblicz pole trójkąta o wierzchołkach $A = (1, 1)$, $B = (7, 1)$, $C = (3, 9)$.
1. Bok $AB$ jest poziomy, $|AB| = 7 - 1 = 6$.
2. Wysokość z $C$: $9 - 1 = 8$.
3. $P = \frac12 \cdot 6 \cdot 8 = 24$.
Odpowiedź: $24$
Wynik: 24

## Odległość punktu od prostej (rozszerzenie)
Umiejętność: odleglosc-punktu-od-prostej
Odległość punktu od prostej to długość odcinka prostopadłego poprowadzonego z punktu do prostej. Nie trzeba go wyznaczać – jest gotowy wzór.

> $d = \dfrac{|Ax_0 + By_0 + C|}{\sqrt{A^2 + B^2}}$ – odległość punktu $(x_0, y_0)$ od prostej $Ax + By + C = 0$
> Odległość prostych równoległych $Ax + By + C_1 = 0$ i $Ax + By + C_2 = 0$: $\dfrac{|C_1 - C_2|}{\sqrt{A^2 + B^2}}$

> Uwaga: wzór działa dla prostej w postaci **ogólnej**. Prostą $y = 2x + 3$ najpierw przepisz jako $2x - y + 3 = 0$.

> Metoda:
> 1. Zapisz prostą w postaci $Ax + By + C = 0$.
> 2. Wstaw współrzędne punktu do licznika i weź wartość bezwzględną.
> 3. Podziel przez $\sqrt{A^2 + B^2}$.

### Przykład: punkt i prosta
Oblicz odległość punktu $P = (2, 5)$ od prostej $y = \frac34 x - 1$.
1. Postać ogólna: mnożymy przez $4$: $4y = 3x - 4$, czyli $3x - 4y - 4 = 0$.
2. Licznik: $|3 \cdot 2 - 4 \cdot 5 - 4| = |-18| = 18$.
3. $\sqrt{9 + 16} = 5$, więc $d = \frac{18}{5}$.
Odpowiedź: $\frac{18}{5}$

### Przykład: wysokość trójkąta
Wierzchołki trójkąta to $A = (0, 0)$, $B = (8, 6)$, $C = (1, 7)$. Oblicz wysokość opuszczoną z $C$ na bok $AB$.
1. Prosta $AB$: $y = \frac34 x$, czyli $3x - 4y = 0$.
2. $d = \frac{|3 \cdot 1 - 4 \cdot 7|}{5} = \frac{25}{5} = 5$.
Odpowiedź: $h = 5$

### Sprawdź się: odległość
Oblicz odległość punktu $(1, 2)$ od prostej $6x + 8y + 8 = 0$.
1. Licznik: $|6 + 16 + 8| = 30$.
2. $\sqrt{36 + 64} = 10$, więc $d = 3$.
Odpowiedź: $3$
Wynik: 3
