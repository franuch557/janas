# Równania i nierówności

Równania i nierówności liniowe, kwadratowe i układy równań pojawiają się w każdym arkuszu, także jako część większych zadań.

## Przedziały i działania na zbiorach
Umiejętność: przedzialy-zbiory
Przedział to zbiór wszystkich liczb między dwoma końcami na osi liczbowej.
- $(a, b)$ – przedział otwarty, końce **nie należą**: $a < x < b$,
- $\langle a, b \rangle$ – przedział domknięty, końce **należą**: $a \le x \le b$,
- $(-\infty, a)$, $\langle a, +\infty)$ – przedziały nieograniczone; przy nieskończoności zawsze stoi nawias okrągły.

> $A \cup B$ – suma: liczby, które należą do $A$ **lub** do $B$
> $A \cap B$ – część wspólna: liczby, które należą do $A$ **i** do $B$
> $A \setminus B$ – różnica: liczby z $A$, których nie ma w $B$
> Na osi: puste kółko – koniec nie należy, zamalowane kółko – należy

> Uwaga: przy różnicy uważaj na końce. $\langle 1, 5 \rangle \setminus \langle 3, 7 \rangle = \langle 1, 3)$: liczba $3$ należy do odejmowanego zbioru, więc wypada z wyniku i nawias zmienia się na okrągły.

> Metoda:
> 1. Narysuj oba zbiory na jednej osi, jeden nad drugim.
> 2. Zaznacz fragment, który spełnia warunek (suma, część wspólna, różnica).
> 3. Odczytaj końce i przy każdym osobno sprawdź, czy należy do wyniku.

### Przykład: część wspólna i suma
Dane są $A = (-2, 4\rangle$ i $B = \langle 1, 6)$. Wyznacz $A \cap B$ oraz $A \cup B$.
1. Oba zbiory zawierają liczby od $1$ do $4$; liczba $1$ należy do $B$ i do $A$, liczba $4$ też należy do obu.
2. $A \cap B = \langle 1, 4 \rangle$.
3. Razem pokrywają wszystko od $-2$ (bez $-2$) do $6$ (bez $6$): $A \cup B = (-2, 6)$.
Odpowiedź: $A \cap B = \langle 1, 4 \rangle$, $A \cup B = (-2, 6)$

### Przykład: nierówność podwójna jako przedział
Zapisz w postaci przedziału zbiór liczb spełniających $-3 \le 2x + 1 < 7$.
1. Odejmujemy $1$ we wszystkich trzech częściach: $-4 \le 2x < 6$.
2. Dzielimy przez $2$: $-2 \le x < 3$.
Odpowiedź: $\langle -2, 3)$

### Sprawdź się: liczby całkowite w przedziale
Ile liczb całkowitych należy do przedziału $(-3, 4\rangle$?
1. $-3$ nie należy, $4$ należy.
2. Liczby: $-2, -1, 0, 1, 2, 3, 4$.
Odpowiedź: $7$
Wynik: 7

## Równania i nierówności liniowe
Umiejętność: rownania-liniowe
Równanie liniowe $ax + b = 0$ rozwiązujemy, przenosząc wyrazy: $x = -\frac{b}{a}$ (dla $a \neq 0$).

W nierównościach pamiętaj o jednej zasadzie: **mnożąc lub dzieląc przez liczbę ujemną, zmieniamy znak nierówności** na przeciwny.

> Uwaga: mnożąc albo dzieląc nierówność przez liczbę **ujemną**, zmieniamy zwrot nierówności.

### Przykład: nierówność z ułamkami
Rozwiąż nierówność $\dfrac{x - 1}{2} - \dfrac{x}{3} \ge 1$.
1. Mnożymy obie strony przez $6$ (liczba dodatnia, znak się nie zmienia): $3(x - 1) - 2x \ge 6$.
2. $3x - 3 - 2x \ge 6$, czyli $x - 3 \ge 6$.
3. $x \ge 9$.
Odpowiedź: $x \in [9, +\infty)$

### Przykład: dzielenie przez liczbę ujemną
Rozwiąż $5 - 2x > 11$.
1. $-2x > 6$.
2. Dzielimy przez $-2$, więc zmieniamy znak: $x < -3$.
Odpowiedź: $x \in (-\infty, -3)$

### Sprawdź się: nierówność liniowa
Rozwiąż nierówność $5 - 2x > 11$. Podaj największą liczbę całkowitą, która ją spełnia.
1. $-2x > 6$, dzielimy przez $-2$ i zmieniamy zwrot: $x < -3$.
2. Największa liczba całkowita mniejsza od $-3$ to $-4$.
Odpowiedź: $x < -3$, największa całkowita: $-4$
Wynik: -4

## Układy równań
Umiejętność: uklad-rownan
Najczęściej stosujemy **metodę podstawiania** (z jednego równania wyznaczamy niewiadomą i wstawiamy do drugiego) albo **metodę przeciwnych współczynników** (dodajemy równania tak, by jedna niewiadoma zniknęła).

Interpretacja: rozwiązanie układu to punkt przecięcia dwóch prostych. Układ może mieć jedno rozwiązanie, nie mieć rozwiązań (proste równoległe) albo mieć ich nieskończenie wiele (ta sama prosta).

> Metoda:
> 1. Wybierz metodę: podstawianie (gdy łatwo wyznaczyć jedną niewiadomą) albo przeciwne współczynniki.
> 2. Wyznacz jedną niewiadomą, potem drugą.
> 3. Sprawdź wynik w obu równaniach.

> Uwaga: mnożąc równanie przez liczbę, mnóż **każdy** wyraz po obu stronach. Częsty błąd to pominięcie wyrazu po prawej stronie albo zgubiony minus przy mnożeniu przez liczbę ujemną.

### Przykład: przeciwne współczynniki
Rozwiąż układ $\begin{cases} 2x + 3y = 7 \\ 4x - 3y = 5 \end{cases}$
1. Dodajemy równania stronami – $y$ się redukuje: $6x = 12$.
2. $x = 2$.
3. Wstawiamy do pierwszego: $4 + 3y = 7$, więc $y = 1$.
Odpowiedź: $x = 2$, $y = 1$

### Przykład: podstawianie
Rozwiąż układ $\begin{cases} y = 2x - 1 \\ 3x + y = 9 \end{cases}$
1. Wstawiamy $y$ do drugiego równania: $3x + 2x - 1 = 9$.
2. $5x = 10$, $x = 2$.
3. $y = 2 \cdot 2 - 1 = 3$.
Odpowiedź: $x = 2$, $y = 3$

### Sprawdź się: układ równań
Rozwiąż układ $x + y = 10$, $x - y = 4$. Podaj $x$.
1. Dodajemy równania: $2x = 14$, więc $x = 7$.
2. $y = 10 - 7 = 3$.
Odpowiedź: $x = 7$, $y = 3$
Wynik: 7

## Równanie kwadratowe
Równanie $ax^2 + bx + c = 0$ ($a \neq 0$) rozwiązujemy przez wyróżnik:

> $$\Delta = b^2 - 4ac$$

> $\Delta > 0$: dwa rozwiązania $x_1 = \dfrac{-b - \sqrt{\Delta}}{2a}$, $x_2 = \dfrac{-b + \sqrt{\Delta}}{2a}$
> $\Delta = 0$: jedno rozwiązanie $x_0 = \dfrac{-b}{2a}$
> $\Delta < 0$: brak rozwiązań.

Gdy brakuje $b$ lub $c$, licz szybciej: $x^2 - 9 = 0 \Rightarrow x = \pm 3$, a $x^2 - 5x = 0 \Rightarrow x(x - 5) = 0$.

> $\Delta = b^2 - 4ac$
> $x_{1,2} = \dfrac{-b \pm \sqrt{\Delta}}{2a}$ (dla $\Delta \ge 0$)
> $\Delta < 0$ – brak pierwiastków, $\Delta = 0$ – jeden, $\Delta > 0$ – dwa

> Uwaga: równania bez wyrazu wolnego ($x^2 - 5x = 0$) rozwiązuj przez wyłączenie $x$ przed nawias – szybciej i bez błędów.

### Przykład: z deltą
Rozwiąż $2x^2 - 3x - 2 = 0$.
1. $a = 2$, $b = -3$, $c = -2$.
2. $\Delta = 9 - 4 \cdot 2 \cdot (-2) = 9 + 16 = 25$, $\sqrt{\Delta} = 5$.
3. $x_1 = \frac{3 - 5}{4} = -\frac12$, $x_2 = \frac{3 + 5}{4} = 2$.
Odpowiedź: $x \in \left\{-\frac{1}{2}, 2\right\}$

### Sprawdź się: większy pierwiastek
Rozwiąż równanie $x^2 - 2x - 15 = 0$. Podaj większy pierwiastek.
1. $\Delta = 4 + 60 = 64$, $\sqrt\Delta = 8$.
2. $x_1 = \frac{2 - 8}{2} = -3$, $x_2 = \frac{2 + 8}{2} = 5$.
Odpowiedź: $x = -3$ lub $x = 5$
Wynik: 5

## Równania iloczynowe i rozkład na czynniki
Umiejętność: rownanie-iloczynowe
Iloczyn jest równy zero wtedy i tylko wtedy, gdy co najmniej jeden czynnik jest równy zero. Dlatego równanie wyższego stopnia warto rozłożyć na czynniki.

> $a \cdot b = 0 \iff a = 0 \ \text{lub} \ b = 0$
> Wyłączanie wspólnego czynnika: $x^3 - 4x = x(x^2 - 4)$
> Wzory skróconego mnożenia: $x^2 - 4 = (x - 2)(x + 2)$
> Grupowanie: $x^3 + 2x^2 - 9x - 18 = x^2(x + 2) - 9(x + 2) = (x + 2)(x^2 - 9)$

> Uwaga: nie dziel obu stron równania przez wyrażenie z niewiadomą. Z $x^2 = 3x$ po podzieleniu przez $x$ zostaje tylko $x = 3$, a gubisz rozwiązanie $x = 0$. Przenieś wszystko na jedną stronę i wyłącz $x$ przed nawias.

> Metoda:
> 1. Przenieś wszystko na jedną stronę, żeby po drugiej było $0$.
> 2. Rozłóż wyrażenie na czynniki.
> 3. Przyrównaj każdy czynnik do zera i zbierz wszystkie rozwiązania.

### Przykład: gotowy iloczyn
Rozwiąż równanie $(2x - 6)(x + 5) = 0$.
1. $2x - 6 = 0$, więc $x = 3$.
2. $x + 5 = 0$, więc $x = -5$.
Odpowiedź: $x \in \{-5, 3\}$

### Przykład: wyłączanie przed nawias
Rozwiąż równanie $x^3 - 4x = 0$.
1. $x(x^2 - 4) = 0$.
2. $x(x - 2)(x + 2) = 0$.
3. $x = 0$ lub $x = 2$ lub $x = -2$.
Odpowiedź: $x \in \{-2, 0, 2\}$

### Przykład: grupowanie wyrazów
Rozwiąż równanie $x^3 + 2x^2 - 9x - 18 = 0$.
1. Grupujemy: $x^2(x + 2) - 9(x + 2) = 0$.
2. $(x + 2)(x^2 - 9) = 0$, czyli $(x + 2)(x - 3)(x + 3) = 0$.
3. $x = -2$ lub $x = 3$ lub $x = -3$.
Odpowiedź: $x \in \{-3, -2, 3\}$

### Sprawdź się: liczba rozwiązań
Ile rozwiązań ma równanie $x(x - 1)(x^2 + 4) = 0$?
1. $x = 0$ albo $x = 1$.
2. $x^2 + 4 = 0$ nie ma rozwiązań, bo $x^2 + 4 > 0$.
Odpowiedź: $2$
Wynik: 2

## Nierówność kwadratowa
Umiejętność: nierownosc-kwadratowa
Kroki:
1. Liczymy miejsca zerowe (jak w równaniu).
2. Rysujemy parabolę: ramiona w górę, gdy $a > 0$, w dół, gdy $a < 0$.
3. Odczytujemy, gdzie wykres jest nad osią ($> 0$) albo pod osią ($< 0$).

> Metoda:
> 1. Znajdź miejsca zerowe (deltą albo z postaci iloczynowej).
> 2. Naszkicuj parabolę: ramiona w górę dla $a > 0$, w dół dla $a < 0$.
> 3. Odczytaj, gdzie wykres jest nad osią (znak $>$) albo pod nią (znak $<$).

> Uwaga: przy nierówności nieostrej ($\ge$, $\le$) miejsca zerowe należą do rozwiązania, więc stawiamy nawias domknięty. Przy $a < 0$ ramiona idą w dół i przedziały odwracają się względem przypadku $a > 0$.

### Przykład: ramiona w górę
Rozwiąż nierówność $x^2 - x - 6 \le 0$.
1. $\Delta = 1 + 24 = 25$, miejsca zerowe: $x_1 = \frac{1 - 5}{2} = -2$, $x_2 = \frac{1 + 5}{2} = 3$.
2. $a = 1 > 0$ – ramiona w górę, więc parabola jest pod osią między miejscami zerowymi.
3. Znak $\le$ – końce należą do rozwiązania.
Odpowiedź: $x \in [-2, 3]$

### Przykład: ramiona w dół
Rozwiąż $-x^2 + 4x > 0$.
1. $-x(x - 4) = 0$, miejsca zerowe: $0$ i $4$.
2. $a = -1 < 0$ – ramiona w dół, parabola jest nad osią między miejscami zerowymi.
3. Nierówność ostra – końce nie należą.
Odpowiedź: $x \in (0, 4)$

### Sprawdź się: liczby całkowite w rozwiązaniu
Ile liczb całkowitych spełnia nierówność $x^2 - 4x - 5 \le 0$?
1. Miejsca zerowe: $x = -1$ i $x = 5$; ramiona w górę, więc $x \in [-1, 5]$.
2. Liczby całkowite: $-1, 0, 1, 2, 3, 4, 5$ – jest ich $7$.
Odpowiedź: $7$
Wynik: 7

## Zadania z treścią
Umiejętność: zadanie-z-trescia
Zadanie tekstowe to równanie ukryte w zdaniach. Najważniejszy krok to dobre oznaczenie niewiadomej.

> Oznacz niewiadomą i zapisz, co oznacza, razem z jednostką
> Droga, prędkość i czas: $s = v \cdot t$, więc $t = \dfrac{s}{v}$
> Praca razem: kto robi całą pracę w $a$ godzin, w godzinę robi $\frac1a$ pracy
> Na końcu sprawdź wynik w treści zadania, a nie tylko w równaniu

> Uwaga: odpowiedz na pytanie z treści. Często wyliczasz $x$, a pytanie dotyczy innej wielkości, np. $x + 5$ albo sumy obu liczb. Odrzuć też wyniki bez sensu, np. ujemną prędkość albo ułamek osoby.

> Metoda:
> 1. Oznacz niewiadomą (czasem dwie).
> 2. Każde zdanie z liczbą przepisz jako równanie.
> 3. Rozwiąż, sprawdź w treści i odpowiedz pełnym zdaniem.

### Przykład: wiek
Ojciec jest $3$ razy starszy od syna. Za $10$ lat będzie od niego $2$ razy starszy. Ile lat ma teraz syn?
1. Syn ma $x$ lat, ojciec $3x$.
2. Za $10$ lat: $3x + 10 = 2(x + 10)$.
3. $3x + 10 = 2x + 20$, więc $x = 10$.
4. Sprawdzenie: teraz $10$ i $30$ lat, za $10$ lat $20$ i $40$, a $40 = 2 \cdot 20$.
Odpowiedź: syn ma $10$ lat

### Przykład: prędkość (równanie kwadratowe)
Rowerzysta przejechał $60$ km. Gdyby jechał o $5$ km/h szybciej, pokonałby tę trasę o $1$ godzinę krócej. Oblicz jego prędkość.
1. Prędkość $v$ km/h, czas $\frac{60}{v}$ h. Szybciej: czas $\frac{60}{v + 5}$ h.
2. $\frac{60}{v} - \frac{60}{v + 5} = 1$. Mnożymy przez $v(v + 5)$: $60(v + 5) - 60v = v(v + 5)$.
3. $300 = v^2 + 5v$, czyli $v^2 + 5v - 300 = 0$, $\Delta = 25 + 1200 = 1225$, $\sqrt{\Delta} = 35$.
4. $v = \frac{-5 + 35}{2} = 15$ (drugi pierwiastek jest ujemny, odrzucamy go).
5. Sprawdzenie: $\frac{60}{15} = 4$ h, $\frac{60}{20} = 3$ h, różnica $1$ h.
Odpowiedź: $15$ km/h

### Sprawdź się: dwie liczby
Suma dwóch liczb wynosi $30$, a jedna jest o $6$ większa od drugiej. Podaj większą z tych liczb.
1. Mniejsza to $x$, większa $x + 6$: $x + x + 6 = 30$.
2. $2x = 24$, $x = 12$, większa $12 + 6 = 18$.
Odpowiedź: $18$
Wynik: 18
