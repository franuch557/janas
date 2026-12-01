# Statystyka

Statystyka na maturze to średnia, mediana, dominanta, odchylenie standardowe i odczytywanie danych z tabeli albo diagramu. Zadania są krótkie, ale łatwo o błąd w liczeniu.

## Średnia, mediana i dominanta
Umiejętność: statystyka-srednia-mediana
- **średnia arytmetyczna:** suma wartości podzielona przez ich liczbę,
- **mediana:** wartość środkowa po uporządkowaniu (przy parzystej liczbie danych – średnia dwóch środkowych),
- **dominanta:** wartość występująca najczęściej.

> Uwaga: medianę liczymy **po uporządkowaniu** danych. Bez sortowania wynik zwykle wychodzi zły.

> Metoda: średnia ważona z tabeli
> 1. Pomnóż każdą wartość przez liczbę jej wystąpień.
> 2. Dodaj iloczyny.
> 3. Podziel przez sumę wszystkich wystąpień, a nie przez liczbę wierszy tabeli.

### Przykład: średnia i mediana
Dane: $3, 7, 2, 9, 4, 5$. Oblicz średnią i medianę.
1. Średnia: $\frac{3 + 7 + 2 + 9 + 4 + 5}{6} = \frac{30}{6} = 5$.
2. Porządkujemy: $2, 3, 4, 5, 7, 9$. Środkowe: $4$ i $5$.
3. Mediana: $\frac{4 + 5}{2} = 4{,}5$.
Odpowiedź: średnia $5$, mediana $4{,}5$

### Przykład: brakująca liczba
Średnia liczb $4, 6, x, 10$ jest równa $7$. Oblicz $x$.
1. Suma czterech liczb musi wynosić $4 \cdot 7 = 28$.
2. $4 + 6 + x + 10 = 28$, czyli $20 + x = 28$.
3. $x = 8$.
Odpowiedź: $x = 8$

### Sprawdź się: mediana
Wyznacz medianę danych: $7, 2, 9, 4, 4, 10, 1$.
1. Porządkujemy: $1, 2, 4, 4, 7, 9, 10$.
2. Środkowa (czwarta) wartość: $4$.
Odpowiedź: $4$
Wynik: 4

## Odchylenie standardowe i dane z tabeli
Umiejętność: statystyka-dane
**Odchylenie standardowe** mówi, jak bardzo dane są rozrzucone wokół średniej:

> $$\sigma = \sqrt{\dfrac{(x_1 - \bar{x})^2 + \dots + (x_n - \bar{x})^2}{n}}$$

Wariancja to $\sigma^2$, czyli to samo bez pierwiastka. Gdy wszystkie dane są równe, $\sigma = 0$.

> Uwaga: w tabeli liczebności każdy kwadrat odchylenia mnożymy przez liczbę wystąpień danej wartości.

### Przykład: odchylenie standardowe
Oblicz odchylenie standardowe danych $2, 4, 4, 6$.
1. Średnia: $\frac{16}{4} = 4$.
2. Kwadraty odchyleń: $(2-4)^2 = 4$, $0$, $0$, $(6-4)^2 = 4$; suma $8$.
3. $\sigma = \sqrt{\frac{8}{4}} = \sqrt2$.
Odpowiedź: $\sqrt{2}$

### Przykład: średnia z tabeli
W klasie $5$ osób dostało ocenę $3$, $8$ osób ocenę $4$, a $2$ osoby ocenę $5$. Oblicz średnią ocen.
1. Suma ocen: $5 \cdot 3 + 8 \cdot 4 + 2 \cdot 5 = 15 + 32 + 10 = 57$.
2. Liczba osób: $5 + 8 + 2 = 15$.
3. Średnia: $\frac{57}{15} = 3{,}8$.
Odpowiedź: $3{,}8$

### Sprawdź się: wariancja
Oblicz wariancję danych $1, 3, 5, 7$.
1. Średnia: $\frac{16}{4} = 4$.
2. Kwadraty odchyleń: $9, 1, 1, 9$, suma $20$.
3. Wariancja: $\frac{20}{4} = 5$.
Odpowiedź: $5$
Wynik: 5
