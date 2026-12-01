// Matura ustna z angielskiego: zadania w układzie egzaminu CKE (rozmowa wstępna, rozmowa
// z odgrywaniem roli, opis ilustracji z pytaniami, wypowiedź na podstawie materiału).
// Treści własne. Ilustracje są opisane słowami (aplikacja nie ma zdjęć z egzaminu):
// uczeń wyobraża sobie zdjęcie i opisuje je jak na egzaminie.

export interface WarmUp {
  topic: string;
  questions: string[];
}

export interface RolePlay {
  id: string;
  situation: string;
  /** cztery kwestie do omówienia (po polsku, jak w poleceniu CKE) */
  points: string[];
  /** co mówi egzaminujący na początek i w trakcie */
  examiner: string[];
}

export interface Picture {
  id: string;
  topic: string;
  scene: string;
  questions: string[];
}

export interface Stimulus {
  id: string;
  task: string;
  options: string[];
  questions: string[];
}

export const WARM_UP: WarmUp[] = [
  { topic: 'Człowiek', questions: ['What kind of person are you?', 'Who do you admire most and why?', 'How have you changed in the last few years?'] },
  { topic: 'Miejsce zamieszkania', questions: ['What do you like about the place where you live?', 'Would you prefer to live in a city or in the country? Why?', 'What would you change in your neighbourhood?'] },
  { topic: 'Edukacja', questions: ['What is your favourite school subject and why?', 'How do you usually prepare for important tests?', 'What would you change about your school?'] },
  { topic: 'Praca', questions: ['What job would you like to do in the future?', 'Have you ever had a part-time job?', 'Is it better to earn a lot or to enjoy your job? Why?'] },
  { topic: 'Życie prywatne', questions: ['How do you usually spend your weekends?', 'What is the best way to celebrate a birthday?', 'Who do you spend most of your free time with?'] },
  { topic: 'Żywienie', questions: ['What did you eat for breakfast today?', 'Do you prefer eating at home or in restaurants? Why?', 'What dish can you cook?'] },
  { topic: 'Zakupy i usługi', questions: ['Do you prefer shopping online or in shops? Why?', 'What was the last thing you bought?', 'Have you ever returned something to a shop?'] },
  { topic: 'Podróżowanie i turystyka', questions: ['Where did you go on your last holiday?', 'What place would you like to visit and why?', 'Do you prefer travelling alone or with friends?'] },
  { topic: 'Kultura', questions: ['What kind of films do you like?', 'Tell me about a book you have read recently.', 'Have you ever been to a concert? What was it like?'] },
  { topic: 'Sport', questions: ['What sports do you do?', 'Why do you think sport is important for young people?', 'Would you like to watch the Olympic Games live? Why?'] },
  { topic: 'Zdrowie', questions: ['What do you do to stay healthy?', 'How do you deal with stress?', 'Do you think young people sleep enough?'] },
  { topic: 'Nauka i technika', questions: ['How much time do you spend online every day?', 'Which invention is the most important for you?', 'Could you live without your phone for a week?'] },
  { topic: 'Świat przyrody', questions: ['What do you do to protect the environment?', 'What is the weather like in your region in winter?', 'Would you like to have a pet? Why?'] },
  { topic: 'Życie społeczne', questions: ['Have you ever done any volunteering?', 'What problems does your town have?', 'Why do some people not vote in elections?'] },
];

export const ROLE_PLAYS: RolePlay[] = [
  {
    id: 'hotel',
    situation: 'Jesteś na wakacjach w Anglii. W hotelu masz problem z pokojem. Egzaminujący jest recepcjonistą.',
    points: ['Problem z pokojem', 'Twoje oczekiwania', 'Propozycja hotelu', 'Rekompensata'],
    examiner: ['Good evening. How can I help you?', 'I see. What would you like us to do about it?', 'We can offer you a smaller room on the ground floor. Is that OK?', 'Is there anything else we can do for you?'],
  },
  {
    id: 'urodziny',
    situation: 'Organizujesz przyjęcie urodzinowe dla przyjaciela z Anglii. Rozmawiasz z jego bratem (egzaminujący).',
    points: ['Miejsce przyjęcia', 'Goście', 'Prezent', 'Jedzenie'],
    examiner: ['Hi! So, where do you want to have the party?', 'Who are you going to invite?', 'What should we buy him as a present?', 'And what about food?'],
  },
  {
    id: 'sklep',
    situation: 'Słuchawki kupione w sklepie internetowym nie działają. Dzwonisz do sklepu (egzaminujący jest pracownikiem).',
    points: ['Opis problemu', 'Data i sposób zakupu', 'Oczekiwane rozwiązanie', 'Termin'],
    examiner: ['Good morning, customer service. How can I help?', 'When did you buy them?', 'What would you like us to do?', 'We can send new ones in two weeks. Is that all right?'],
  },
  {
    id: 'wymiana',
    situation: 'Uczeń z Wielkiej Brytanii przyjeżdża do twojej szkoły na wymianę. Rozmawiasz z nim przez telefon (egzaminujący).',
    points: ['Plan pierwszego dnia', 'Zajęcia w szkole', 'Czas wolny', 'Co zabrać'],
    examiner: ['Hi! What are we going to do on my first day?', 'What lessons will I have?', 'What can we do in the afternoon?', 'What should I take with me?'],
  },
  {
    id: 'wycieczka',
    situation: 'Planujesz z kolegą z Irlandii (egzaminujący) weekendową wycieczkę.',
    points: ['Cel wycieczki', 'Środek transportu', 'Nocleg', 'Koszty'],
    examiner: ['So, where shall we go this weekend?', 'How are we going to get there?', 'Where will we stay?', "How much will it cost? I don't have much money."],
  },
  {
    id: 'praca',
    situation: 'Ubiegasz się o pracę wakacyjną w kawiarni w Londynie. Egzaminujący jest właścicielem.',
    points: ['Doświadczenie', 'Godziny pracy', 'Umiejętności', 'Pytanie o wynagrodzenie'],
    examiner: ['Hello, so you are interested in the job. Have you ever worked before?', 'When can you work?', 'Why should I give you this job?', 'Do you have any questions?'],
  },
  {
    id: 'lekarz',
    situation: 'Podczas pobytu za granicą źle się czujesz. Rozmawiasz z lekarzem (egzaminujący).',
    points: ['Objawy', 'Od kiedy', 'Leki i alergie', 'Zalecenia'],
    examiner: ['Good morning. What seems to be the problem?', 'How long have you felt like this?', 'Are you taking any medicine? Any allergies?', 'Do you have any questions about the treatment?'],
  },
  {
    id: 'kino',
    situation: 'Umawiasz się z kolegą z Anglii (egzaminujący) na wspólne wyjście w sobotę.',
    points: ['Rodzaj rozrywki', 'Godzina i miejsce spotkania', 'Inne osoby', 'Co potem'],
    examiner: ['What do you want to do on Saturday?', 'When and where shall we meet?', 'Can my sister come with us?', 'What shall we do afterwards?'],
  },
];

export const PICTURES: Picture[] = [
  {
    id: 'rodzina-obiad',
    topic: 'Życie prywatne',
    scene: 'Zdjęcie: rodzina (dwoje dorosłych, dwoje nastolatków i babcia) je razem obiad przy stole w kuchni. Jeden nastolatek patrzy w telefon.',
    questions: ['Why do you think the boy is looking at his phone?', 'How often does your family eat meals together?', 'Tell me about a family celebration you remember well.'],
  },
  {
    id: 'trening',
    topic: 'Sport',
    scene: 'Zdjęcie: grupa młodzieży biega w parku jesienią, obok stoi trener ze stoperem.',
    questions: ['How do you think the people feel?', 'Why do some teenagers not do any sport?', 'Tell me about a time when you did something physically difficult.'],
  },
  {
    id: 'egzamin',
    topic: 'Edukacja',
    scene: 'Zdjęcie: sala gimnastyczna, uczniowie piszą egzamin przy pojedynczych stolikach, nauczyciel stoi z przodu.',
    questions: ['How do you think the students are feeling?', 'What is the best way to deal with exam stress?', 'Tell me about an exam that went better than you expected.'],
  },
  {
    id: 'targ',
    topic: 'Zakupy i usługi',
    scene: 'Zdjęcie: kobieta kupuje warzywa na targu, sprzedawca podaje jej torbę, w tle dużo straganów.',
    questions: ['Why do some people prefer markets to supermarkets?', 'Where does your family usually do the shopping?', 'Tell me about something you bought and later regretted.'],
  },
  {
    id: 'lotnisko',
    topic: 'Podróżowanie i turystyka',
    scene: 'Zdjęcie: zatłoczone lotnisko, tablica z opóźnionymi lotami, młoda para siedzi na walizkach.',
    questions: ['How do you think the couple feel and why?', 'What are the advantages of travelling by plane?', 'Tell me about a journey when something went wrong.'],
  },
  {
    id: 'wolontariat',
    topic: 'Życie społeczne',
    scene: 'Zdjęcie: nastolatki sprzątają śmieci nad rzeką, mają rękawice i worki, jeden chłopak się śmieje.',
    questions: ['Why do you think these young people are doing this?', 'What can schools do to protect the environment?', 'Tell me about a time when you helped other people.'],
  },
  {
    id: 'koncert',
    topic: 'Kultura',
    scene: 'Zdjęcie: koncert na świeżym powietrzu nocą, tłum młodych ludzi, wiele osób nagrywa scenę telefonami.',
    questions: ['Why do people film concerts on their phones?', 'Do you prefer live music or recordings? Why?', 'Tell me about the best event you have ever been to.'],
  },
  {
    id: 'lekcja-online',
    topic: 'Nauka i technika',
    scene: 'Zdjęcie: dziewczyna w słuchawkach siedzi przy laptopie w swoim pokoju, na ekranie widać nauczyciela.',
    questions: ['What are the advantages and disadvantages of online lessons?', 'How do you use technology when you study?', 'Tell me about a situation when technology let you down.'],
  },
];

export const STIMULI: Stimulus[] = [
  {
    id: 'prezent',
    task: 'Chcesz kupić prezent na urodziny dla przyjaciela. Wybierz jedną z propozycji i uzasadnij wybór. Wyjaśnij, dlaczego odrzucasz pozostałe.',
    options: ['A: bilet na koncert jego ulubionego zespołu', 'B: książka o podróżach', 'C: bon do sklepu sportowego'],
    questions: ['Is it better to give practical presents or surprising ones? Why?', 'Tell me about the best present you have ever received.'],
  },
  {
    id: 'wakacje',
    task: 'Planujesz wakacje z rodziną. Wybierz jedną z propozycji i uzasadnij wybór. Wyjaśnij, dlaczego odrzucasz pozostałe.',
    options: ['A: tydzień w górach pod namiotem', 'B: zwiedzanie europejskiej stolicy', 'C: wypoczynek w hotelu nad morzem'],
    questions: ['Why do some people prefer active holidays?', 'Is it a good idea for teenagers to go on holiday without their parents? Why?'],
  },
  {
    id: 'szkola',
    task: 'Szkoła chce wydać pieniądze na jedną rzecz dla uczniów. Wybierz jedną z propozycji i uzasadnij wybór. Wyjaśnij, dlaczego odrzucasz pozostałe.',
    options: ['A: nowa siłownia', 'B: pokój do nauki z komputerami', 'C: wycieczka dla całej szkoły'],
    questions: ['What else should schools spend money on?', 'Should students decide how school money is spent? Why?'],
  },
  {
    id: 'zdrowie',
    task: 'Chcesz zmienić coś w swoim stylu życia na zdrowsze. Wybierz jedną z propozycji i uzasadnij wybór. Wyjaśnij, dlaczego odrzucasz pozostałe.',
    options: ['A: codzienny trening', 'B: zdrowsza dieta', 'C: mniej czasu przed ekranem'],
    questions: ['Why is it difficult to change bad habits?', 'Do young people today live more healthily than their parents did? Why?'],
  },
  {
    id: 'praca-wakacje',
    task: 'Szukasz pracy na wakacje. Wybierz jedną z ofert i uzasadnij wybór. Wyjaśnij, dlaczego odrzucasz pozostałe.',
    options: ['A: kelner w kawiarni nad morzem', 'B: opiekun na obozie dla dzieci', 'C: praca biurowa w firmie wujka'],
    questions: ['Should teenagers work during the holidays? Why?', 'What is more important in a job: money or experience?'],
  },
  {
    id: 'czas-wolny',
    task: 'Organizujesz sobotnie popołudnie z klasą. Wybierz jedną z propozycji i uzasadnij wybór. Wyjaśnij, dlaczego odrzucasz pozostałe.',
    options: ['A: escape room', 'B: kręgle', 'C: piknik w parku'],
    questions: ['Why is it important to spend time together as a class?', 'Do young people meet face to face less often than before? Why?'],
  },
];

export const EN_ORAL_CRITERIA = [
  'Odnoszę się do wszystkich pytań i kwestii z poleceń i każdą rozwijam.',
  'Odpowiadam pełnymi zdaniami, nie tylko „yes/no”.',
  'Używam różnorodnego słownictwa z tematu, bez powtarzania tych samych słów.',
  'Używam różnych czasów i konstrukcji (np. Present Perfect, conditionals).',
  'Błędy nie przeszkadzają w zrozumieniu wypowiedzi.',
  'Mówię płynnie, bez długich przerw, i poprawiam się, gdy trzeba.',
  'Wymowa jest zrozumiała.',
];
