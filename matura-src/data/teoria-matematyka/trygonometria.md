# Trygonometria

Na poziomie podstawowym: funkcje trygonometryczne w trójkącie prostokątnym, wartości dla kątów $30°, 45°, 60°$ i podstawowe tożsamości. Na rozszerzeniu: radiany, wzory redukcyjne i równania trygonometryczne.

## Funkcje w trójkącie prostokątnym
Umiejętność: tryg-trojkat-prostokatny
Dla kąta ostrego $\alpha$ w trójkącie prostokątnym:

> $\sin\alpha = \dfrac{\text{przyprostokątna naprzeciw}}{\text{przeciwprostokątna}}$
> $\cos\alpha = \dfrac{\text{przyprostokątna przy kącie}}{\text{przeciwprostokątna}}$
> $\text{tg}\,\alpha = \dfrac{\text{przyprostokątna naprzeciw}}{\text{przyprostokątna przy kącie}}$.

Wartości do zapamiętania:

> $\sin 30° = \frac12$, $\cos 30° = \frac{\sqrt3}{2}$, $\text{tg}\,30° = \frac{\sqrt3}{3}$
> $\sin 45° = \cos 45° = \frac{\sqrt2}{2}$, $\text{tg}\,45° = 1$
> $\sin 60° = \frac{\sqrt3}{2}$, $\cos 60° = \frac12$, $\text{tg}\,60° = \sqrt3$.

> Uwaga: sinus i cosinus kąta ostrego są zawsze z przedziału $(0, 1)$ – jeśli wyszło więcej niż $1$, gdzieś jest błąd.

### Przykład: długość boku
W trójkącie prostokątnym przeciwprostokątna ma długość $10$, a kąt ostry $\alpha = 30°$. Oblicz przyprostokątną leżącą naprzeciw kąta $\alpha$.
1. $\sin 30° = \frac{a}{10}$.
2. $\frac12 = \frac{a}{10}$, więc $a = 5$.
Odpowiedź: $5$

### Przykład: tangens z boków
Przyprostokątne trójkąta mają długości $5$ i $12$. Oblicz $\sin\alpha$, gdzie $\alpha$ leży naprzeciw boku $5$.
1. Przeciwprostokątna z twierdzenia Pitagorasa: $\sqrt{25 + 144} = 13$.
2. $\sin\alpha = \frac{5}{13}$.
Odpowiedź: $\sin\alpha = \frac{5}{13}$

### Sprawdź się: sinus kąta
W trójkącie prostokątnym przyprostokątna leżąca naprzeciw kąta $\alpha$ ma długość $3$, a przeciwprostokątna $5$. Oblicz $\sin\alpha$.
1. $\sin\alpha = \frac{\text{przyprostokątna naprzeciw}}{\text{przeciwprostokątna}}$.
2. $\sin\alpha = \frac35$.
Odpowiedź: $\frac{3}{5}$
Wynik: 3/5

## Tożsamości trygonometryczne
Umiejętność: tryg-tozsamosci

> **jedynka trygonometryczna:** $\sin^2\alpha + \cos^2\alpha = 1$
> $\text{tg}\,\alpha = \dfrac{\sin\alpha}{\cos\alpha}$
> $\sin(90° - \alpha) = \cos\alpha$, $\cos(90° - \alpha) = \sin\alpha$.

Dla kąta ostrego wszystkie funkcje są dodatnie. Dla kąta rozwartego ($90° < \alpha < 180°$) sinus jest dodatni, a cosinus i tangens ujemne.

> Metoda:
> 1. Z jedynki trygonometrycznej $\sin^2\alpha + \cos^2\alpha = 1$ wyznacz brakującą funkcję.
> 2. Dla kąta ostrego wybierz wartość dodatnią.
> 3. Tangens: $\operatorname{tg}\alpha = \frac{\sin\alpha}{\cos\alpha}$.

> Uwaga: $\sin^2\alpha$ oznacza $(\sin\alpha)^2$, a nie $\sin(\alpha^2)$. Licząc $\cos\alpha$ z jedynki trygonometrycznej, wybierz znak według ćwiartki: dla kąta ostrego obie funkcje są dodatnie.

### Przykład: z jedynki
Kąt $\alpha$ jest ostry i $\sin\alpha = \frac{3}{5}$. Oblicz $\cos\alpha$ i $\text{tg}\,\alpha$.
1. $\cos^2\alpha = 1 - \frac{9}{25} = \frac{16}{25}$.
2. Kąt ostry, więc $\cos\alpha > 0$: $\cos\alpha = \frac45$.
3. $\text{tg}\,\alpha = \frac{3/5}{4/5} = \frac34$.
Odpowiedź: $\cos\alpha = \frac{4}{5}$, $\text{tg}\,\alpha = \frac{3}{4}$

### Przykład: z tangensa
Kąt $\alpha$ jest ostry i $\text{tg}\,\alpha = 2$. Oblicz $\sin\alpha$.
1. $\frac{\sin\alpha}{\cos\alpha} = 2$, więc $\sin\alpha = 2\cos\alpha$.
2. Jedynka: $4\cos^2\alpha + \cos^2\alpha = 1$, $\cos^2\alpha = \frac15$, $\cos\alpha = \frac{1}{\sqrt5}$.
3. $\sin\alpha = \frac{2}{\sqrt5} = \frac{2\sqrt5}{5}$.
Odpowiedź: $\sin\alpha = \frac{2\sqrt{5}}{5}$

### Sprawdź się: tangens z sinusa
Kąt $\alpha$ jest ostry i $\sin\alpha = \frac{3}{5}$. Oblicz $\operatorname{tg}\alpha$.
1. $\cos^2\alpha = 1 - \frac{9}{25} = \frac{16}{25}$, $\cos\alpha = \frac45$.
2. $\operatorname{tg}\alpha = \frac{3/5}{4/5} = \frac34$.
Odpowiedź: $\frac{3}{4}$
Wynik: 3/4

## Funkcje trygonometryczne dowolnego kąta (rozszerzenie)
Umiejętność: tryg-dowolny-kat
Kąt mierzymy także w **radianach**: $180° = \pi$, więc $90° = \frac{\pi}{2}$, $60° = \frac{\pi}{3}$.

Na okręgu jednostkowym punkt dla kąta $\alpha$ ma współrzędne $(\cos\alpha, \sin\alpha)$. Znaki: w I ćwiartce wszystkie dodatnie, w II tylko sinus, w III tangens i cotangens, w IV tylko cosinus.

> $\sin(180° - \alpha) = \sin\alpha$, $\cos(180° - \alpha) = -\cos\alpha$
> $\sin(-\alpha) = -\sin\alpha$, $\cos(-\alpha) = \cos\alpha$
> Okres: $\sin$ i $\cos$ – $2\pi$, $\operatorname{tg}$ – $\pi$; zbiór wartości $\sin$ i $\cos$: $\langle -1, 1\rangle$

> Uwaga: znak funkcji zależy od ćwiartki: w II ćwiartce dodatni jest tylko sinus, w III tylko tangens, w IV tylko cosinus. Sama wartość (bez znaku) zgadza się z wartością dla kąta ostrego.

### Przykład: wartość dla kąta rozwartego
Oblicz $\sin 150°$ i $\cos 150°$.
1. $150° = 180° - 30°$, kąt w II ćwiartce.
2. $\sin 150° = \sin 30° = \frac{1}{2}$.
3. $\cos 150° = -\cos 30° = -\frac{\sqrt{3}}{2}$.
Odpowiedź: $\sin 150° = \frac{1}{2}$, $\cos 150° = -\frac{\sqrt{3}}{2}$

### Przykład: zbiór wartości
Wyznacz zbiór wartości funkcji $f(x) = 3\sin x - 1$.
1. $-1 \leq \sin x \leq 1$.
2. Mnożymy przez $3$: $-3 \leq 3\sin x \leq 3$.
3. Odejmujemy $1$: $-4 \leq f(x) \leq 2$.
Odpowiedź: $\langle -4, 2\rangle$

### Sprawdź się: radiany
Ile stopni ma kąt $\frac{\pi}{6}$? Podaj samą liczbę.
1. $\pi = 180°$.
2. $\frac{180°}{6} = 30°$.
Odpowiedź: $30°$
Wynik: 30

## Wzory na sumę kątów i kąt podwojony (rozszerzenie)
Umiejętność: tryg-wzory-redukcyjne
Te wzory pozwalają liczyć wartości dla kątów takich jak $75^\circ$ albo $15^\circ$ i upraszczać wyrażenia z $2\alpha$.

> $\sin(\alpha \pm \beta) = \sin\alpha\cos\beta \pm \cos\alpha\sin\beta$
> $\cos(\alpha \pm \beta) = \cos\alpha\cos\beta \mp \sin\alpha\sin\beta$
> $\sin 2\alpha = 2\sin\alpha\cos\alpha$
> $\cos 2\alpha = \cos^2\alpha - \sin^2\alpha = 1 - 2\sin^2\alpha = 2\cos^2\alpha - 1$
> Wzory redukcyjne: $\sin(90^\circ - \alpha) = \cos\alpha$, $\sin(180^\circ - \alpha) = \sin\alpha$, $\cos(180^\circ - \alpha) = -\cos\alpha$

> Uwaga: $\sin(\alpha + \beta) \neq \sin\alpha + \sin\beta$. Na przykład $\sin(30^\circ + 60^\circ) = 1$, a $\sin 30^\circ + \sin 60^\circ = \frac{1 + \sqrt3}{2}$. W cosinusie sumy znak w środku jest **przeciwny**.

> Metoda:
> 1. Rozbij kąt na sumę albo różnicę kątów znanych ($30^\circ$, $45^\circ$, $60^\circ$).
> 2. Wstaw do wzoru i podstaw znane wartości.
> 3. Przy $2\alpha$ najpierw wylicz brakującą funkcję z jedynki trygonometrycznej.

### Przykład: sinus 75 stopni
Oblicz $\sin 75^\circ$.
1. $75^\circ = 45^\circ + 30^\circ$.
2. $\sin 75^\circ = \sin 45^\circ \cos 30^\circ + \cos 45^\circ \sin 30^\circ = \frac{\sqrt2}{2} \cdot \frac{\sqrt3}{2} + \frac{\sqrt2}{2} \cdot \frac12$.
3. $= \frac{\sqrt6 + \sqrt2}{4}$.
Odpowiedź: $\frac{\sqrt{6} + \sqrt{2}}{4}$

### Przykład: kąt podwojony
Kąt $\alpha$ jest ostry i $\sin\alpha = \frac35$. Oblicz $\sin 2\alpha$ i $\cos 2\alpha$.
1. $\cos\alpha = \sqrt{1 - \frac{9}{25}} = \frac45$ (kąt ostry, więc dodatni).
2. $\sin 2\alpha = 2 \cdot \frac35 \cdot \frac45 = \frac{24}{25}$.
3. $\cos 2\alpha = \frac{16}{25} - \frac{9}{25} = \frac{7}{25}$.
Odpowiedź: $\sin 2\alpha = \frac{24}{25}$, $\cos 2\alpha = \frac{7}{25}$

### Sprawdź się: cosinus kąta podwojonego
Wiadomo, że $\cos\alpha = \frac13$. Oblicz $\cos 2\alpha$.
1. $\cos 2\alpha = 2\cos^2\alpha - 1 = 2 \cdot \frac19 - 1$.
2. $= \frac29 - \frac99 = -\frac79$.
Odpowiedź: $-\frac{7}{9}$
Wynik: -7/9

## Równania trygonometryczne (rozszerzenie)
Umiejętność: tryg-rownania
Miara łukowa: $180° = \pi$ rad, więc $30° = \frac{\pi}{6}$, $45° = \frac{\pi}{4}$, $60° = \frac{\pi}{3}$, $90° = \frac{\pi}{2}$.

Funkcje są okresowe: $\sin$ i $\cos$ mają okres $2\pi$, $\text{tg}$ – okres $\pi$.

> $\sin x = a$: $x = x_0 + 2k\pi$ lub $x = \pi - x_0 + 2k\pi$
> $\cos x = a$: $x = x_0 + 2k\pi$ lub $x = -x_0 + 2k\pi$
> $\text{tg}\,x = a$: $x = x_0 + k\pi$, gdzie $k \in \mathbb{Z}$.

> Uwaga: równanie trygonometryczne ma zwykle nieskończenie wiele rozwiązań – dopisz okres ($+ 2k\pi$ albo $+ k\pi$) albo wybierz rozwiązania z przedziału z treści.

### Przykład: równanie z sinusem
Rozwiąż $\sin x = \frac{1}{2}$.
1. Podstawowe rozwiązanie: $x_0 = \frac{\pi}{6}$.
2. Drugie: $\pi - \frac{\pi}{6} = \frac{5\pi}{6}$.
3. Dodajemy okres $2k\pi$.
Odpowiedź: $x = \frac{\pi}{6} + 2k\pi$ lub $x = \frac{5\pi}{6} + 2k\pi$, $k \in \mathbb{Z}$

### Przykład: równanie kwadratowe z cosinusem
Rozwiąż $2\cos^2 x - \cos x = 0$ w przedziale $[0, 2\pi]$.
1. $\cos x(2\cos x - 1) = 0$, więc $\cos x = 0$ lub $\cos x = \frac12$.
2. $\cos x = 0$: $x = \frac{\pi}{2}$ lub $x = \frac{3\pi}{2}$.
3. $\cos x = \frac12$: $x = \frac{\pi}{3}$ lub $x = \frac{5\pi}{3}$.
Odpowiedź: $x \in \left\{\frac{\pi}{3}, \frac{\pi}{2}, \frac{3\pi}{2}, \frac{5\pi}{3}\right\}$

### Sprawdź się: liczba rozwiązań
Ile rozwiązań ma równanie $\sin x = \frac12$ w przedziale $[0, 2\pi]$?
1. $x = \frac{\pi}{6}$ lub $x = \frac{5\pi}{6}$ (plus wielokrotności $2\pi$).
2. W przedziale $[0, 2\pi]$ są tylko te dwa.
Odpowiedź: $2$
Wynik: 2
