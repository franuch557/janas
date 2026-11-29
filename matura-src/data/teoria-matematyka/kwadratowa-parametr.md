# Funkcja kwadratowa i parametr

Funkcja kwadratowa to jeden z najważniejszych działów: postacie wzoru, wierzchołek, monotoniczność, największa i najmniejsza wartość, a na rozszerzeniu – zadania z parametrem i wzory Viète'a.

## Funkcja i jej własności
Funkcja przyporządkowuje każdemu argumentowi $x$ z dziedziny **dokładnie jedną** wartość $f(x)$. Z wykresu odczytujesz:
- **dziedzinę** – zbiór argumentów (rzut wykresu na oś $Ox$),
- **zbiór wartości** – rzut wykresu na oś $Oy$,
- **miejsca zerowe** – argumenty, dla których $f(x) = 0$ (punkty przecięcia z osią $Ox$),
- **monotoniczność** – przedziały, na których funkcja rośnie albo maleje,
- **wartość największą i najmniejszą**.

> $y = f(x - a)$ – wykres przesunięty o $a$ w **prawo** (dla $a < 0$ w lewo)
> $y = f(x) + b$ – wykres przesunięty o $b$ w **górę**
> $y = -f(x)$ – odbicie względem osi $Ox$, $y = f(-x)$ – względem osi $Oy$

> Uwaga: przesunięcie w poziomie działa „odwrotnie”: $f(x - 3)$ to przesunięcie o $3$ w prawo, a $f(x + 3)$ o $3$ w lewo.

### Przykład: dziedzina wzoru
Wyznacz dziedzinę funkcji $f(x) = \frac{2}{x - 4} + \sqrt{x}$.
1. Mianownik nie może być zerem: $x \neq 4$.
2. Pod pierwiastkiem kwadratowym liczba nieujemna: $x \geq 0$.
3. Łączymy warunki.
Odpowiedź: $D = \langle 0, 4) \cup (4, +\infty)$

### Przykład: przesunięcie paraboli
Wykres $y = x^2$ przesunięto o $2$ w prawo i o $3$ w dół. Podaj wzór nowej funkcji i jej wierzchołek.
1. O $2$ w prawo: zamieniamy $x$ na $x - 2$.
2. O $3$ w dół: odejmujemy $3$.
3. $y = (x - 2)^2 - 3$, wierzchołek $(2, -3)$.
Odpowiedź: $y = (x - 2)^2 - 3$, $W = (2, -3)$

### Sprawdź się: wartość funkcji
Dla $f(x) = 3x^2 - 5x + 1$ oblicz $f(2)$.
1. $f(2) = 3 \cdot 4 - 5 \cdot 2 + 1$.
2. $12 - 10 + 1 = 3$.
Odpowiedź: $3$
Wynik: 3

## Trzy postacie funkcji kwadratowej

> **ogólna:** $f(x) = ax^2 + bx + c$
> **kanoniczna:** $f(x) = a(x - p)^2 + q$, gdzie $W = (p, q)$ to wierzchołek
> **iloczynowa:** $f(x) = a(x - x_1)(x - x_2)$, gdzie $x_1, x_2$ to miejsca zerowe (gdy $\Delta \ge 0$).

Wierzchołek: $p = \dfrac{-b}{2a}$, $q = \dfrac{-\Delta}{4a}$ (albo po prostu $q = f(p)$).

Wartość $a$ decyduje o ramionach: $a > 0$ – w górę, $a < 0$ – w dół.

> Uwaga: w postaci kanonicznej $a(x - p)^2 + q$ wierzchołek to $(p, q)$. Z $(x + 3)^2$ wynika $p = -3$, a nie $3$.

### Przykład: postać kanoniczna
Zapisz $f(x) = 2x^2 - 8x + 3$ w postaci kanonicznej.
1. $p = \frac{-(-8)}{2 \cdot 2} = 2$.
2. $q = f(2) = 2 \cdot 4 - 16 + 3 = -5$.
3. $f(x) = 2(x - 2)^2 - 5$.
Odpowiedź: $f(x) = 2(x - 2)^2 - 5$

### Przykład: wzór z miejsc zerowych
Funkcja kwadratowa ma miejsca zerowe $-1$ i $3$, a jej wykres przechodzi przez punkt $(0, 6)$. Wyznacz wzór.
1. Postać iloczynowa: $f(x) = a(x + 1)(x - 3)$.
2. Podstawiamy $(0, 6)$: $6 = a \cdot 1 \cdot (-3)$, więc $a = -2$.
3. $f(x) = -2(x + 1)(x - 3)$.
Odpowiedź: $f(x) = -2(x + 1)(x - 3)$

### Sprawdź się: wierzchołek paraboli
Podaj pierwszą współrzędną wierzchołka paraboli $y = x^2 - 6x + 5$.
1. $p = -\frac{b}{2a} = -\frac{-6}{2} = 3$.
2. $q = f(3) = 9 - 18 + 5 = -4$.
Odpowiedź: $W = (3, -4)$, więc $p = 3$
Wynik: 3

## Monotoniczność i wartość największa / najmniejsza
Dla $a > 0$ funkcja maleje na $(-\infty, p]$ i rośnie na $[p, +\infty)$, a najmniejsza wartość to $q$. Dla $a < 0$ odwrotnie, a $q$ jest wartością największą.

**W przedziale domkniętym** $[m, n]$ wartości największej i najmniejszej szukamy wśród: $f(m)$, $f(n)$ i $f(p)$ – ale $f(p)$ tylko wtedy, gdy $p \in [m, n]$.

> Metoda:
> 1. Oblicz $p$ – pierwszą współrzędną wierzchołka.
> 2. Sprawdź, czy $p$ należy do przedziału z zadania.
> 3. Porównaj wartości w $p$ (jeśli należy) i na końcach przedziału.

### Przykład: przedział domknięty
Wyznacz najmniejszą i największą wartość $f(x) = x^2 - 4x + 1$ w przedziale $[0, 5]$.
1. $p = \frac{4}{2} = 2$ – należy do przedziału.
2. $f(2) = 4 - 8 + 1 = -3$, $f(0) = 1$, $f(5) = 25 - 20 + 1 = 6$.
3. Najmniejsza: $-3$, największa: $6$.
Odpowiedź: $f_{\min} = -3$, $f_{\max} = 6$

### Przykład: zadanie optymalizacyjne
Suma dwóch liczb wynosi $10$. Dla jakich liczb ich iloczyn jest największy?
1. Liczby: $x$ i $10 - x$, iloczyn $P(x) = x(10 - x) = -x^2 + 10x$.
2. $a = -1 < 0$, więc największa wartość w wierzchołku: $p = \frac{-10}{-2} = 5$.
3. Liczby to $5$ i $5$, iloczyn $25$.
Odpowiedź: $5$ i $5$ (iloczyn $25$)

### Sprawdź się: najmniejsza wartość w przedziale
Wyznacz najmniejszą wartość funkcji $f(x) = x^2 - 4x + 1$ w przedziale $[0, 5]$.
1. $p = 2 \in [0, 5]$, $f(2) = 4 - 8 + 1 = -3$.
2. Na końcach: $f(0) = 1$, $f(5) = 6$.
3. Najmniejsza z tych wartości to $-3$.
Odpowiedź: $-3$
Wynik: -3

## Wzory Viète'a i parametr
Gdy $\Delta \ge 0$:

> $$x_1 + x_2 = \frac{-b}{a}, \qquad x_1 \cdot x_2 = \frac{c}{a}$$

Typowe wyrażenia: $x_1^2 + x_2^2 = (x_1 + x_2)^2 - 2x_1x_2$, $\dfrac{1}{x_1} + \dfrac{1}{x_2} = \dfrac{x_1 + x_2}{x_1 x_2}$.

**Zadanie z parametrem** – schemat:
1. Warunek istnienia rozwiązań (np. $a \neq 0$, $\Delta > 0$ albo $\Delta \ge 0$).
2. Warunek z treści zapisany wzorami Viète'a.
3. Część wspólna warunków.

> $x_1 + x_2 = -\frac{b}{a}$, $x_1 \cdot x_2 = \frac{c}{a}$
> $x_1^2 + x_2^2 = (x_1 + x_2)^2 - 2x_1x_2$

> Uwaga: wzory Viète'a stosuj dopiero wtedy, gdy równanie ma pierwiastki – najpierw warunek $\Delta \ge 0$ (albo $\Delta > 0$ dla dwóch różnych).

### Przykład: dwa różne pierwiastki dodatnie
Dla jakich $m$ równanie $x^2 - 2mx + m + 6 = 0$ ma dwa różne pierwiastki dodatnie?
1. $\Delta > 0$: $4m^2 - 4(m + 6) > 0$, czyli $m^2 - m - 6 > 0$, $(m - 3)(m + 2) > 0$, więc $m \in (-\infty, -2) \cup (3, +\infty)$.
2. Suma dodatnia: $x_1 + x_2 = 2m > 0$, więc $m > 0$.
3. Iloczyn dodatni: $x_1 x_2 = m + 6 > 0$, więc $m > -6$.
4. Część wspólna: $m > 3$.
Odpowiedź: $m \in (3, +\infty)$

### Przykład: suma kwadratów pierwiastków
Równanie $x^2 - 4x + m = 0$ ma dwa pierwiastki. Dla jakiego $m$ zachodzi $x_1^2 + x_2^2 = 10$?
1. Warunek $\Delta \ge 0$: $16 - 4m \ge 0$, czyli $m \le 4$.
2. Viète: $x_1 + x_2 = 4$, $x_1 x_2 = m$.
3. $x_1^2 + x_2^2 = 16 - 2m = 10$, więc $m = 3$.
4. $3 \le 4$ – warunek spełniony.
Odpowiedź: $m = 3$

### Sprawdź się: suma kwadratów pierwiastków
Równanie $x^2 - 5x + 3 = 0$ ma dwa pierwiastki. Oblicz $x_1^2 + x_2^2$.
1. $\Delta = 25 - 12 = 13 > 0$. $x_1 + x_2 = 5$, $x_1 x_2 = 3$.
2. $x_1^2 + x_2^2 = 5^2 - 2 \cdot 3 = 19$.
Odpowiedź: $19$
Wynik: 19
