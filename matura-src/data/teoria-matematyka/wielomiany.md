# Wielomiany i wzory skróconego mnożenia

Wzory skróconego mnożenia to narzędzie, które przydaje się w prawie każdym zadaniu algebraicznym. Wielomiany na maturze to głównie rozkładanie na czynniki i rozwiązywanie równań.

## Wzory skróconego mnożenia
Umiejętność: wzory-skroconego-mnozenia

> $(a + b)^2 = a^2 + 2ab + b^2$
> $(a - b)^2 = a^2 - 2ab + b^2$
> $a^2 - b^2 = (a - b)(a + b)$
> $(a + b)^3 = a^3 + 3a^2b + 3ab^2 + b^3$, $(a - b)^3 = a^3 - 3a^2b + 3ab^2 - b^3$
> $a^3 - b^3 = (a - b)(a^2 + ab + b^2)$, $a^3 + b^3 = (a + b)(a^2 - ab + b^2)$

> Uwaga: $(a + b)^2 \neq a^2 + b^2$. Środkowy wyraz $2ab$ jest najczęściej gubionym elementem na maturze.

### Przykład: kwadrat różnicy z pierwiastkiem
Oblicz $(3 - \sqrt{2})^2$.
1. Wzór $(a - b)^2 = a^2 - 2ab + b^2$ dla $a = 3$, $b = \sqrt2$.
2. $3^2 - 2 \cdot 3 \cdot \sqrt2 + (\sqrt2)^2 = 9 - 6\sqrt2 + 2$.
3. $= 11 - 6\sqrt2$.
Odpowiedź: $11 - 6\sqrt{2}$

### Przykład: usuwanie niewymierności
Usuń niewymierność z mianownika: $\dfrac{4}{\sqrt{5} - 1}$.
1. Mnożymy licznik i mianownik przez $\sqrt5 + 1$, żeby skorzystać z różnicy kwadratów.
2. Mianownik: $(\sqrt5 - 1)(\sqrt5 + 1) = 5 - 1 = 4$.
3. $\dfrac{4(\sqrt5 + 1)}{4} = \sqrt5 + 1$.
Odpowiedź: $\sqrt{5} + 1$

### Sprawdź się: wartość wyrażenia
Oblicz $(\sqrt5 + 2)(\sqrt5 - 2)$.
1. Różnica kwadratów: $(\sqrt5)^2 - 2^2$.
2. $5 - 4 = 1$.
Odpowiedź: $1$
Wynik: 1

## Przekształcanie wyrażeń algebraicznych
Umiejętność: wyrazenia-algebraiczne
Przekształcając wyrażenie, zmieniamy jego wygląd, ale nie wartość. Podstawowe ruchy to opuszczanie nawiasów, redukcja wyrazów podobnych i wyłączanie wspólnego czynnika przed nawias.

> Mnożenie nawiasu przez liczbę: $3(2x - 1) = 6x - 3$
> Minus przed nawiasem zmienia znak **każdego** wyrazu: $-(2x - 3) = -2x + 3$
> Wyrazy podobne mają tę samą część literową: $4x + 2x = 6x$, ale $4x + 2x^2$ już się nie łączą
> Wyznaczanie zmiennej ze wzoru: wykonuj na obu stronach te same działania

> Uwaga: najczęstszy błąd to minus przed nawiasem zmieniający tylko pierwszy wyraz: $-(x - 4) = -x + 4$, a nie $-x - 4$.

> Metoda:
> 1. Opuść nawiasy (uważaj na minusy przed nimi).
> 2. Zredukuj wyrazy podobne.
> 3. Jeśli trzeba obliczyć wartość, najpierw uprość, a dopiero potem podstaw liczbę.

### Przykład: upraszczanie
Uprość wyrażenie $3(2x - 1) - 2(x - 4)$.
1. $3(2x - 1) = 6x - 3$, a $-2(x - 4) = -2x + 8$.
2. $6x - 3 - 2x + 8 = 4x + 5$.
Odpowiedź: $4x + 5$

### Przykład: najpierw uprość, potem podstaw
Oblicz wartość wyrażenia $(x + 1)^2 - x(x + 2)$ dla $x = 2025$.
1. $(x + 1)^2 = x^2 + 2x + 1$, a $x(x + 2) = x^2 + 2x$.
2. Różnica: $x^2 + 2x + 1 - x^2 - 2x = 1$.
3. Wyrażenie jest równe $1$ dla każdego $x$, także dla $x = 2025$.
Odpowiedź: $1$

### Przykład: wyznaczanie zmiennej ze wzoru
Ze wzoru na pole trapezu $P = \frac{(a + b)h}{2}$ wyznacz $h$.
1. Mnożymy obie strony przez $2$: $2P = (a + b)h$.
2. Dzielimy przez $(a + b)$: $h = \frac{2P}{a + b}$.
Odpowiedź: $h = \frac{2P}{a + b}$

### Sprawdź się: wartość wyrażenia
Uprość wyrażenie $2(3a - 5) - (4a - 7)$ i oblicz jego wartość dla $a = 4$.
1. $6a - 10 - 4a + 7 = 2a - 3$.
2. Dla $a = 4$: $2 \cdot 4 - 3 = 5$.
Odpowiedź: $5$
Wynik: 5

## Rozkład wielomianu na czynniki
Umiejętność: wielomian-rownania
Sposoby, od najprostszego:
1. **wyłączenie wspólnego czynnika** przed nawias, np. $x^3 - 4x = x(x^2 - 4)$,
2. **wzory skróconego mnożenia**, np. $x^2 - 4 = (x - 2)(x + 2)$,
3. **grupowanie wyrazów**, np. $x^3 + 2x^2 - x - 2 = x^2(x + 2) - (x + 2) = (x + 2)(x^2 - 1)$.

Gdy wielomian jest rozłożony, łatwo znaleźć jego **pierwiastki**: iloczyn jest równy zero, gdy któryś czynnik jest zerem.

> Metoda:
> 1. Wyłącz wspólny czynnik przed nawias (np. $x$ albo $x^2$).
> 2. Spróbuj grupowania wyrazów parami.
> 3. Rozłóż trójmiany kwadratowe deltą i użyj wzorów skróconego mnożenia.

> Uwaga: wielomian rozkładaj do końca. $x^2 - 9$ rozkłada się dalej na $(x - 3)(x + 3)$, ale $x^2 + 9$ już nie, bo nie ma miejsc zerowych.

### Przykład: grupowanie
Rozwiąż równanie $x^3 - 3x^2 - 4x + 12 = 0$.
1. Grupujemy: $x^2(x - 3) - 4(x - 3) = 0$.
2. Wspólny czynnik: $(x - 3)(x^2 - 4) = 0$.
3. Różnica kwadratów: $(x - 3)(x - 2)(x + 2) = 0$.
4. Pierwiastki: $x = 3$, $x = 2$, $x = -2$.
Odpowiedź: $x \in \{-2, 2, 3\}$

### Przykład: wspólny czynnik
Rozwiąż równanie $2x^3 - 8x = 0$.
1. Wyłączamy $2x$: $2x(x^2 - 4) = 0$.
2. $2x(x - 2)(x + 2) = 0$.
3. $x = 0$ lub $x = 2$ lub $x = -2$.
Odpowiedź: $x \in \{-2, 0, 2\}$

### Sprawdź się: pierwiastki wielomianu
Rozłóż $W(x) = x^3 - 9x$ i podaj największy pierwiastek.
1. $W(x) = x(x^2 - 9) = x(x - 3)(x + 3)$.
2. Pierwiastki: $-3, 0, 3$; największy to $3$.
Odpowiedź: $3$
Wynik: 3

## Twierdzenie o pierwiastkach całkowitych i dzielenie
Umiejętność: wielomian-reszta
Jeśli wielomian o współczynnikach całkowitych ma pierwiastek całkowity, to jest on **dzielnikiem wyrazu wolnego**. Sprawdzamy dzielniki, a gdy znajdziemy pierwiastek $x_0$, dzielimy wielomian przez $(x - x_0)$, np. schematem Hornera.

**Twierdzenie Bézouta:** liczba $x_0$ jest pierwiastkiem wielomianu $W(x)$ wtedy i tylko wtedy, gdy $W(x)$ dzieli się przez $(x - x_0)$. Reszta z dzielenia $W(x)$ przez $(x - x_0)$ jest równa $W(x_0)$.

> Pierwiastki całkowite wielomianu o współczynnikach całkowitych są dzielnikami wyrazu wolnego
> $W(a) = 0 \iff$ wielomian dzieli się przez $(x - a)$
> Reszta z dzielenia $W(x)$ przez $(x - a)$ równa się $W(a)$

> Uwaga: pierwiastków całkowitych szukaj wśród dzielników **wyrazu wolnego**, i to razem z liczbami ujemnymi. Przy dzieleniu pisemnym wpisz zera w miejsce brakujących potęg, np. $x^3 + 0x^2 - 4x + 1$.

### Przykład: szukanie pierwiastka
Rozwiąż $x^3 - 2x^2 - 5x + 6 = 0$.
1. Dzielniki wyrazu wolnego $6$: $\pm1, \pm2, \pm3, \pm6$.
2. Sprawdzamy $x = 1$: $1 - 2 - 5 + 6 = 0$ – jest pierwiastkiem.
3. Dzielimy przez $(x - 1)$ (schemat Hornera, współczynniki $1, -2, -5, 6$): wynik $x^2 - x - 6$.
4. $x^2 - x - 6 = (x - 3)(x + 2)$.
5. Pierwiastki: $1$, $3$, $-2$.
Odpowiedź: $x \in \{-2, 1, 3\}$

### Przykład: reszta z dzielenia
Oblicz resztę z dzielenia $W(x) = x^4 - 3x + 5$ przez $(x - 2)$.
1. Z twierdzenia o reszcie: reszta $= W(2)$.
2. $W(2) = 16 - 6 + 5 = 15$.
Odpowiedź: $15$

### Sprawdź się: reszta z dzielenia
Oblicz resztę z dzielenia $W(x) = x^3 - 2x + 5$ przez $(x - 2)$.
1. Reszta to $W(2)$.
2. $W(2) = 8 - 4 + 5 = 9$.
Odpowiedź: $9$
Wynik: 9

## Wielomiany z parametrem (rozszerzenie)
Umiejętność: wielomian-parametr
W zadaniach z parametrem warunek z treści zamieniamy na równanie z niewiadomą parametrem. Najczęściej pomaga jedno z trzech narzędzi.

> Liczba $a$ jest pierwiastkiem wielomianu $W$, gdy $W(a) = 0$
> Twierdzenie o reszcie: reszta z dzielenia $W(x)$ przez $(x - a)$ jest równa $W(a)$
> Dwa wielomiany są równe, gdy mają równe współczynniki przy **każdej** potędze $x$

> Uwaga: reszta z dzielenia przez $(x + 1)$ to $W(-1)$, a nie $W(1)$. Dwumian $x + 1$ zapisz jako $x - (-1)$, zanim podstawisz.

> Metoda:
> 1. Przetłumacz warunek z treści na $W(a) = 0$, $W(a) = r$ albo równość współczynników.
> 2. Rozwiąż równanie (albo układ równań) z parametrem.
> 3. Sprawdź wynik, podstawiając go do wielomianu.

### Przykład: pierwiastek wielomianu
Dla jakiego $m$ liczba $2$ jest pierwiastkiem wielomianu $W(x) = x^3 - mx^2 + 4x - 4$?
1. $W(2) = 8 - 4m + 8 - 4 = 12 - 4m$.
2. $12 - 4m = 0$, więc $m = 3$.
Odpowiedź: $m = 3$

### Przykład: dwie reszty
Wielomian $W(x) = x^3 + ax + b$ przy dzieleniu przez $(x - 1)$ daje resztę $3$, a przy dzieleniu przez $(x + 1)$ resztę $5$. Wyznacz $a$ i $b$.
1. $W(1) = 1 + a + b = 3$, więc $a + b = 2$.
2. $W(-1) = -1 - a + b = 5$, więc $-a + b = 6$.
3. Dodajemy równania: $2b = 8$, $b = 4$, a stąd $a = -2$.
4. Sprawdzenie: $W(1) = 1 - 2 + 4 = 3$, $W(-1) = -1 + 2 + 4 = 5$.
Odpowiedź: $a = -2$, $b = 4$

### Przykład: równość wielomianów
Wyznacz $p$ i $q$ tak, żeby $(x - 2)(x^2 + px + q) = x^3 - 5x^2 + 8x - 4$.
1. Wymnażamy lewą stronę: $x^3 + (p - 2)x^2 + (q - 2p)x - 2q$.
2. Porównujemy współczynniki: $p - 2 = -5$, więc $p = -3$; $-2q = -4$, więc $q = 2$.
3. Sprawdzamy przy $x$: $q - 2p = 2 + 6 = 8$. Zgadza się.
Odpowiedź: $p = -3$, $q = 2$

### Sprawdź się: reszta z dzielenia
Dla jakiego $a$ reszta z dzielenia wielomianu $W(x) = x^3 + ax^2 - 5$ przez $(x - 2)$ jest równa $7$?
1. $W(2) = 8 + 4a - 5 = 3 + 4a$.
2. $3 + 4a = 7$, więc $a = 1$.
Odpowiedź: $a = 1$
Wynik: 1
