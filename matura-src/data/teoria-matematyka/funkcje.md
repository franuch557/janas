# Funkcje

Funkcja przypisuje każdemu argumentowi $x$ dokładnie jedną wartość $f(x)$. Na maturze trzeba czytać własności z wykresu, liczyć wartości i miejsca zerowe, przesuwać wykresy i pracować z funkcją liniową.

## Własności funkcji z wykresu
Umiejętność: funkcja-wlasnosci
- **dziedzina:** wszystkie $x$, dla których funkcja jest określona (na wykresie: rzut na oś $Ox$),
- **zbiór wartości:** wszystkie wartości $f(x)$ (rzut wykresu na oś $Oy$),
- **miejsce zerowe:** $x$, dla którego $f(x) = 0$ (wykres przecina oś $Ox$),
- **monotoniczność:** funkcja rośnie, gdy idąc w prawo wykres idzie w górę, maleje, gdy idzie w dół.

> Metoda: odczyt z wykresu
> 1. Dziedzinę i przedziały monotoniczności czytaj na osi $Ox$.
> 2. Zbiór wartości, największą i najmniejszą wartość czytaj na osi $Oy$.
> 3. Sprawdź końce przedziałów: pełna kropka to „należy”, pusta to „nie należy”.

> Uwaga: przedziały monotoniczności podajemy jako zbiory argumentów $x$, a nie wartości $y$.

### Przykład: wartość funkcji
Dana jest funkcja $f(x) = x^2 - 3x + 1$. Oblicz $f(-2)$.
1. Wstawiamy $x = -2$: $f(-2) = (-2)^2 - 3 \cdot (-2) + 1$.
2. $= 4 + 6 + 1 = 11$.
Odpowiedź: $f(-2) = 11$

### Przykład: dziedzina wzoru
Wyznacz dziedzinę funkcji $f(x) = \dfrac{5}{x - 3}$.
1. Mianownik nie może być zerem: $x - 3 \neq 0$.
2. $x \neq 3$.
Odpowiedź: $D = \mathbb{R} \setminus \{3\}$

### Sprawdź się: miejsce zerowe
Wyznacz miejsce zerowe funkcji $f(x) = \dfrac{x - 4}{2}$.
1. $f(x) = 0$, gdy licznik jest zerem: $x - 4 = 0$.
2. $x = 4$.
Odpowiedź: $4$
Wynik: 4

## Funkcja liniowa
Umiejętność: funkcja-liniowa
Funkcja liniowa ma wzór $f(x) = ax + b$. Jej wykres to prosta.
- $a$ – **współczynnik kierunkowy**: $a > 0$ funkcja rośnie, $a < 0$ maleje, $a = 0$ stała,
- $b$ – wyraz wolny: wykres przecina oś $Oy$ w punkcie $(0, b)$,
- miejsce zerowe (dla $a \neq 0$): $x_0 = -\frac{b}{a}$.

> Metoda: wzór prostej przez dwa punkty
> 1. Wstaw oba punkty do $y = ax + b$ i dostaniesz układ dwóch równań.
> 2. Odejmij równania, żeby wyliczyć $a$.
> 3. Wstaw $a$ do jednego z równań i wylicz $b$.

> Uwaga: miejsce zerowe to $x_0 = -\frac{b}{a}$, a punkt przecięcia z osią $Oy$ to $(0, b)$. Łatwo je pomylić: miejsce zerowe leży na osi $Ox$.

### Przykład: prosta przez dwa punkty
Wyznacz wzór funkcji liniowej, której wykres przechodzi przez punkty $A = (1, 3)$ i $B = (3, 7)$.
1. $a = \frac{7 - 3}{3 - 1} = \frac{4}{2} = 2$.
2. Wstawiamy $A$: $3 = 2 \cdot 1 + b$, więc $b = 1$.
Odpowiedź: $f(x) = 2x + 1$

### Przykład: monotoniczność z parametrem
Dla jakich $m$ funkcja $f(x) = (2m - 6)x + 1$ jest malejąca?
1. Funkcja liniowa maleje, gdy współczynnik kierunkowy jest ujemny: $2m - 6 < 0$.
2. $2m < 6$, czyli $m < 3$.
Odpowiedź: $m \in (-\infty, 3)$

### Sprawdź się: miejsce zerowe funkcji liniowej
Wyznacz miejsce zerowe funkcji $f(x) = -3x + 12$.
1. $-3x + 12 = 0$.
2. $-3x = -12$, więc $x = 4$.
Odpowiedź: $4$
Wynik: 4

## Przesunięcia i przekształcenia wykresów
Umiejętność: przeksztalcenia-wykresow
- $y = f(x - p)$ – wykres przesunięty o $p$ w **prawo** (dla $p < 0$ w lewo),
- $y = f(x) + q$ – wykres przesunięty o $q$ w **górę** (dla $q < 0$ w dół),
- $y = -f(x)$ – odbicie względem osi $Ox$,
- $y = f(-x)$ – odbicie względem osi $Oy$.

> Uwaga: przy $f(x - p)$ kierunek jest „odwrotny”: $f(x - 2)$ to przesunięcie o $2$ w **prawo**, a nie w lewo.

### Przykład: przesunięcie paraboli
Wykres funkcji $f(x) = x^2$ przesunięto o $3$ jednostki w prawo i o $2$ w dół. Podaj wzór nowej funkcji.
1. W prawo o $3$: $x^2 \to (x - 3)^2$.
2. W dół o $2$: odejmujemy $2$.
Odpowiedź: $g(x) = (x - 3)^2 - 2$

### Przykład: zbiór wartości po przesunięciu
Zbiór wartości funkcji $f$ to $[-1, 5]$. Podaj zbiór wartości funkcji $g(x) = f(x) + 3$.
1. Przesunięcie o $3$ w górę dodaje $3$ do każdej wartości.
2. $[-1 + 3, 5 + 3] = [2, 8]$.
Odpowiedź: $[2, 8]$

### Sprawdź się: wierzchołek po przesunięciu
Wykres $y = x^2$ przesunięto tak, że powstał wykres $y = (x + 4)^2 + 1$. Podaj pierwszą współrzędną wierzchołka nowej paraboli.
1. $(x + 4)^2 = (x - (-4))^2$, czyli przesunięcie o $4$ w lewo.
2. Wierzchołek: $(-4, 1)$.
Odpowiedź: $-4$
Wynik: -4
