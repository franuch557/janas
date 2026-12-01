# Prawdopodobieństwo

Prawdopodobieństwo klasyczne to iloraz liczby zdarzeń sprzyjających przez liczbę wszystkich możliwych.

## Prawdopodobieństwo klasyczne
Umiejętność: prob-klasyczne

> $$P(A) = \frac{|A|}{|\Omega|}$$

gdzie $|\Omega|$ – liczba wszystkich zdarzeń elementarnych, $|A|$ – liczba zdarzeń sprzyjających.

Zawsze $0 \le P(A) \le 1$, a zdarzenie przeciwne: $P(A') = 1 - P(A)$.

> Metoda:
> 1. Policz wszystkie wyniki $|\Omega|$ (często regułą mnożenia).
> 2. Policz wyniki sprzyjające $|A|$ – wypisz je, jeśli jest ich mało.
> 3. Podziel i skróć ułamek.

> Uwaga: przy rzucie dwiema kostkami $(2, 5)$ i $(5, 2)$ to **dwa różne** wyniki.

### Przykład: dwie kostki
Rzucamy dwa razy kostką. Oblicz prawdopodobieństwo, że suma oczek wynosi $8$.
1. $|\Omega| = 6 \cdot 6 = 36$.
2. Sumę $8$ dają pary: $(2,6), (3,5), (4,4), (5,3), (6,2)$ – $5$ par.
3. $P = \frac{5}{36}$.
Odpowiedź: $\frac{5}{36}$

### Przykład: zdarzenie przeciwne
Rzucamy trzy razy monetą. Oblicz prawdopodobieństwo, że wypadnie co najmniej jeden orzeł.
1. „Co najmniej jeden” – łatwiej policzyć zdarzenie przeciwne: same reszki.
2. $|\Omega| = 2^3 = 8$, same reszki: $1$ wynik, $P(A') = \frac18$.
3. $P(A) = 1 - \frac18 = \frac78$.
Odpowiedź: $\frac{7}{8}$

### Sprawdź się: suma oczek
Rzucamy dwa razy kostką. Oblicz prawdopodobieństwo, że suma oczek wynosi $7$.
1. $|\Omega| = 36$. Sumę $7$ dają: $(1,6), (2,5), (3,4), (4,3), (5,2), (6,1)$ – $6$ wyników.
2. $P = \frac{6}{36} = \frac16$.
Odpowiedź: $\frac{1}{6}$
Wynik: 1/6

## Losowanie bez zwracania i drzewko
Przy losowaniu kilku elementów naraz liczymy kombinacjami. Gdy losujemy po kolei i warunki się zmieniają, rysujemy **drzewko**: prawdopodobieństwa na gałęziach mnożymy, a wyniki różnych gałęzi dodajemy.

> Uwaga: bez zwracania w drugim losowaniu zmienia się liczba wszystkich kul (w mianowniku jest o $1$ mniej).

### Przykład: kule z urny
W urnie są $5$ białych i $3$ czarne kule. Losujemy jednocześnie dwie. Oblicz prawdopodobieństwo, że obie są białe.
1. $|\Omega| = \binom{8}{2} = 28$.
2. $|A| = \binom{5}{2} = 10$.
3. $P = \frac{10}{28} = \frac{5}{14}$.
Odpowiedź: $\frac{5}{14}$

### Przykład: drzewko
Z tej samej urny losujemy kolejno dwie kule bez zwracania. Oblicz prawdopodobieństwo, że będą różnych kolorów.
1. Biała, potem czarna: $\frac58 \cdot \frac37 = \frac{15}{56}$.
2. Czarna, potem biała: $\frac38 \cdot \frac57 = \frac{15}{56}$.
3. Dodajemy gałęzie: $\frac{30}{56} = \frac{15}{28}$.
Odpowiedź: $\frac{15}{28}$

### Sprawdź się: dwie czerwone
W urnie są $4$ kule czerwone i $6$ niebieskich. Losujemy dwie bez zwracania. Oblicz prawdopodobieństwo, że obie są czerwone.
1. $\frac{4}{10} \cdot \frac{3}{9} = \frac{12}{90}$.
2. $\frac{12}{90} = \frac{2}{15}$.
Odpowiedź: $\frac{2}{15}$
Wynik: 2/15

## Prawdopodobieństwo warunkowe i całkowite (rozszerzenie)
Umiejętność: prob-warunkowe
Prawdopodobieństwo warunkowe odpowiada na pytanie: jaka jest szansa zdarzenia $A$, jeśli **wiemy**, że zaszło $B$? Zbiór wszystkich możliwości zawęża się wtedy do $B$.

> $P(A|B) = \dfrac{P(A \cap B)}{P(B)}$, a przy wynikach jednakowo prawdopodobnych $P(A|B) = \dfrac{|A \cap B|}{|B|}$
> Prawdopodobieństwo całkowite: $P(A) = P(A|B_1)P(B_1) + P(A|B_2)P(B_2) + \dots$

> Metoda:
> 1. Ustal, co jest warunkiem ($B$), a co pytaniem ($A$).
> 2. Policz $|B|$ i $|A \cap B|$ – wyniki spełniające **oba** warunki.
> 3. Podziel; przy kilku etapach losowania narysuj drzewko.

> Uwaga: $P(A|B)$ to nie to samo co $P(B|A)$. W mianowniku zawsze jest zdarzenie, które **wiemy, że zaszło**.

### Przykład: warunek na kostce
Rzucamy dwa razy kostką. Oblicz prawdopodobieństwo, że suma oczek jest równa $8$, jeśli wiadomo, że w pierwszym rzucie wypadła liczba nieparzysta.
1. $B$: pierwsza liczba nieparzysta, $|B| = 3 \cdot 6 = 18$.
2. $A \cap B$: suma $8$ i pierwsza nieparzysta: $(3,5)$, $(5,3)$ – $2$ wyniki.
3. $P(A|B) = \frac{2}{18} = \frac19$.
Odpowiedź: $\frac{1}{9}$

### Przykład: prawdopodobieństwo całkowite
W pierwszej urnie są $2$ kule białe i $3$ czarne, w drugiej $4$ białe i $1$ czarna. Rzucamy monetą: orzeł oznacza losowanie z pierwszej urny, reszka z drugiej. Oblicz prawdopodobieństwo wylosowania kuli białej.
1. Każdą urnę wybieramy z prawdopodobieństwem $\frac12$.
2. $P(\text{biała}) = \frac12 \cdot \frac25 + \frac12 \cdot \frac45$.
3. $P = \frac15 + \frac25 = \frac35$.
Odpowiedź: $\frac{3}{5}$

### Sprawdź się: warunek na kostce
Rzucamy raz kostką. Wiadomo, że wypadła liczba parzysta. Oblicz prawdopodobieństwo, że wypadła liczba większa od $3$.
1. $B = \{2, 4, 6\}$, $|B| = 3$.
2. $A \cap B = \{4, 6\}$, $|A \cap B| = 2$.
3. $P(A|B) = \frac23$.
Odpowiedź: $\frac{2}{3}$
Wynik: 2/3

## Schemat Bernoulliego (rozszerzenie)
Umiejętność: bernoulli
Schemat Bernoulliego to $n$ jednakowych, niezależnych prób. Każda kończy się sukcesem (z prawdopodobieństwem $p$) albo porażką (z prawdopodobieństwem $1 - p$). Przykłady: kolejne rzuty monetą, seria rzutów do kosza.

> $P(\text{dokładnie } k \text{ sukcesów w } n \text{ próbach}) = \dbinom{n}{k} p^k (1-p)^{n-k}$
> $P(\text{co najmniej jeden sukces}) = 1 - (1-p)^n$

> Uwaga: nie zapominaj o $\binom{n}{k}$. Liczy on, na ilu miejscach w serii mogą stać sukcesy. Bez niego dostajesz prawdopodobieństwo jednej konkretnej kolejności.

> Metoda:
> 1. Wypisz $n$, $k$, $p$ i $1 - p$.
> 2. „Dokładnie $k$” licz ze wzoru, „co najmniej jeden” przez zdarzenie przeciwne.
> 3. „Co najmniej $k$” to suma wyników dla $k, k+1, \dots, n$.

### Przykład: dokładnie trzy trafienia
Prawdopodobieństwo trafienia do kosza w jednym rzucie wynosi $\frac23$. Oblicz prawdopodobieństwo, że w $4$ rzutach zawodnik trafi dokładnie $3$ razy.
1. $n = 4$, $k = 3$, $p = \frac23$, $1 - p = \frac13$.
2. $P = \binom{4}{3} \cdot \left(\frac23\right)^3 \cdot \frac13 = 4 \cdot \frac{8}{27} \cdot \frac13$.
3. $P = \frac{32}{81}$.
Odpowiedź: $\frac{32}{81}$

### Przykład: co najmniej jedno trafienie
Strzelec trafia w cel z prawdopodobieństwem $0{,}4$. Oddaje $3$ strzały. Oblicz prawdopodobieństwo, że trafi co najmniej raz.
1. Zdarzenie przeciwne: ani jednego trafienia, $P = 0{,}6^3 = 0{,}216$.
2. $P = 1 - 0{,}216 = 0{,}784$.
Odpowiedź: $0{,}784$

### Sprawdź się: rzuty monetą
Rzucamy $6$ razy symetryczną monetą. Oblicz prawdopodobieństwo, że orzeł wypadnie dokładnie $2$ razy.
1. $\binom{6}{2} = 15$, a $p^k(1-p)^{n-k} = \left(\frac12\right)^6 = \frac{1}{64}$.
2. $P = \frac{15}{64}$.
Odpowiedź: $\frac{15}{64}$
Wynik: 15/64
