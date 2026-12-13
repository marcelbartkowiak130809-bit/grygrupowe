// Each lead pairs a primary object with an independently collected reference.
// The verdict combines conclusions from the specific leads in that case.
export const soloCases = [
  {
    id:"latarnia", type:"Zabójstwo", title:"Zgaszona latarnia", scene:"docks", victim:"Emil Gajda",
    opening:"W kapitanacie znaleziono martwego inspektora Emila Gajdę. Na biurku została niedokończona notatka z nocnej kontroli.",
    topic:"Kontrola nocnych dostaw", rumor:"Inspektor od tygodnia porównywał kopie list przewozowych, chociaż oficjalnie zakończył kontrolę.",
    explanations:["ktoś próbował ukryć podmienione wykazy","doszło do pomyłki podczas nocnej zmiany","inspektor prowadził prywatną sprawę"],
    leads:[
      ["Godzina zdarzenia","docks",1,"Zegar dyżurnego","Zegar zgłoszeń zatrzymał się na ${time}.","workshop",0,"Karta serwisowa","Zegar miał osobne zasilanie. O tej godzinie odnotowano ręczne potwierdzenie alarmu."],
      ["Osoba na nabrzeżu","docks",0,"Nagranie z pomostu","Na nagraniu o ${time} widać osobę o wyglądzie: ${look}.","station",2,"Zapis odprawy","Niezależna odprawa z tej samej nocy pozwala rozpoznać tę osobę jako: ${who}."],
      ["Powód spotkania","houses",2,"Kopia wykazu","Kopia różni się od listy, którą inspektor dostał do podpisu.","archives",1,"Protokół kontroli","Sporną wersję wykazu wcześniej przekazała osoba: ${who}. Podmienione pozycje miały trafić do inspektora rano."],
    ],
  },
  {
    id:"teatr", type:"Zabójstwo", title:"Po ostatnim gongu", scene:"theater", victim:"Nadia Wierzbicka",
    opening:"Po zamknięciu teatru znaleziono martwą suflerkę Nadię Wierzbicką. Z garderoby zniknęła kaseta z nagraniem próby.",
    topic:"Nagranie bez montażu", rumor:"Suflerka wspomniała, że zamierza przekazać nagranie dyrekcji jeszcze przed premierą.",
    explanations:["zaginiona taśma mogła ujawnić szantaż","kaseta była przeznaczona do archiwizacji","pomylono kasety z dwóch spektakli"],
    leads:[
      ["Prawdziwy przebieg próby","theater",2,"Rejestr wyciszeń","W nagraniu publicznym jest wyrwa obejmująca godzinę ${time}.","cafe",2,"Prywatna kopia próby","W kopii zachował się głos osoby, którą suflerka poprosiła o pozostanie po spektaklu: ${who}."],
      ["Trasa po zamknięciu","theater",1,"Potwierdzenie zdania klucza","Na liście widnieje zwrot przed próbą, lecz pieczęć ma późniejszą datę.","hotel",0,"Dziennik nocnego portiera","Portier widział osobę: ${who}. Wychodziła z teatru już po ${time}."],
      ["Treść groźby","houses",1,"Kartka spod ramy","Ktoś grozi ujawnieniem prywatnej rozmowy, jeśli nagranie trafi do dyrekcji.","archives",0,"Kopia skargi","Suflerka zgłosiła tę groźbę. W protokole widnieje osoba: ${who}."],
    ],
  },
  {
    id:"szklarnia", type:"Zabójstwo", title:"Czarna szklarniowa róża", scene:"greenhouse", victim:"Klara Wysocka",
    opening:"Kuratorzy znaleźli martwą Klarę Wysocką, organizatorkę wystawy w oranżerii. Dwie teczki z nazwiskami właścicieli kolekcji zostały zamienione.",
    topic:"Spór o kolekcję", rumor:"Przed otwarciem wystawy organizatorka poinformowała zespół, że zakwestionuje pochodzenie jednej z kolekcji.",
    explanations:["zmieniono dokumenty pochodzenia kolekcji","kolekcję przeniesiono z powodu usterek","organizatorka zamierzała odwołać wystawę z powodów pogodowych"],
    leads:[
      ["Zamiana teczek","greenhouse",2,"Etykieta teczki","Numer na etykiecie należy do innej partii akt.","market",1,"Potwierdzenie dostawy","Na oryginalnym potwierdzeniu błędny numer przypisano osobie: ${who}."],
      ["Tożsamość ostatniego gościa","greenhouse",0,"Zdjęcie z wystawy","O ${time} w tle fotografii widać charakterystyczny wygląd: ${look}.","hotel",2,"Fotografia z odprawy","Inne zdjęcie z tego wieczoru identyfikuje osobę: ${who}."],
      ["Spór o własność","houses",2,"Szkic katalogu","Przy jednej kolekcji zapisano, że dokumenty pochodzenia są sprzeczne.","archives",1,"Starszy katalog","Starsze akta przeczą wersji, którą przedstawiła osoba: ${who}."],
    ],
  },
  {
    id:"dworzec", type:"Zaginięcie", title:"Bilet bez powrotu", scene:"station", victim:"Marta Zawada", destination:"hotel", personQuestion:"Kto odebrał Martę?",
    opening:"Marta Zawada miała wrócić pociągiem. Jej walizka została na peronie, lecz nikt nie potwierdził, że wsiadła.",
    topic:"Niespodziewana zmiana trasy", rumor:"Ktoś czekał na Martę po odwołaniu połączenia. Na odprawie zgłoszono, że odjechała w inną stronę.",
    explanations:["Marta wyjechała dobrowolnie po zmianie planów","Marta wsiadła do planowanego pociągu","Marta wróciła do terminalu promowego"],
    leads:[
      ["Czy wsiadła do pociągu","station",1,"Karta wejścia","Bilet opłacono, ale znacznik wejścia nie został zatwierdzony.","station",2,"Protokół odwołania kursu","Połączenie odwołano przed otwarciem bramek. Rejestr wskazuje, że bilet nie był użyty."],
      ["Kto odebrał Martę","station",0,"Kartka z umówionym odbiorem","Na kartce jest ${time} i opis osoby: ${look}.","workshop",1,"Kopia zlecenia przejazdu","Dyspozytor zweryfikował osobę odbierającą: ${who}."],
      ["Miejsce pobytu","hotel",0,"Depozyt z walizki","Marta wcześniej przekazała numer kontaktowy do recepcji.","houses",1,"Wiadomość głosowa Marty","Marta mówi, że jest bezpieczna i dobrowolnie zatrzymała się w Hotelu Fala. Z recepcją zgadza się numer kontaktowy."],
    ],
  },
  {
    id:"wzgorze", type:"Zaginięcie", title:"Mgła na wzgórzu", scene:"observatory", victim:"Artur Janik", destination:"observatory", personQuestion:"Kto pierwszy poprosił o pomoc?",
    opening:"Artur Janik nie wrócił z wieczornego obchodu wzgórza. Ostatni sygnał radiowy urwał się po zgłoszeniu zamkniętej ścieżki.",
    topic:"Wieczorny obchód", rumor:"Artur znał dwie drogi powrotne. Jedną zamknięto, ale mapa dla dyżurnych mogła być nieaktualna.",
    explanations:["Artur czeka na pomoc po urazie na tarasie","Artur zszedł do przystani przed zmrokiem","Artur wyjechał dobrowolnie na urlop"],
    leads:[
      ["Ostatni sygnał","observatory",0,"Zapis radiowy","Zarejestrowano połączenie o ${time} z sygnałem zwrotnym stacji pogodowej.","workshop",2,"Schemat stacji pogodowych","Odpowiadała stacja na tarasie obserwatorium. Pozostałe były tego wieczoru wyłączone."],
      ["Autor zgłoszenia","greenhouse",1,"Notatnik dyżurnego","Pierwszą prośbę o pomoc złożyła osoba o wyglądzie: ${look}.","clinic",2,"Notatka dyspozytorska","Dyspozytor zidentyfikował zgłaszającą osobę: ${who}."],
      ["Stan zaginionego","observatory",2,"Opaska znaleziona przy ławce","Numer opaski odpowiada wypożyczeniu dla Artura.","clinic",1,"Karta interwencji","Ratownicy potwierdzili tożsamość i uraz. Artur czekał na tarasie na pomoc."],
    ],
  },
  {
    id:"prom", type:"Zaginięcie", title:"Przed świtem odpływa prom", scene:"docks", victim:"Nela Czarnecka", destination:"cafe", personQuestion:"Kto odwołał spotkanie?",
    opening:"Nela Czarnecka nie pojawiła się w pracy. W kapitanacie znaleziono jej identyfikator, a znajomi przypuszczają, że wypłynęła ostatnim promem.",
    topic:"Obietnica spotkania", rumor:"Nela chciała spotkać się z kimś w sprawie anonimowej wiadomości. W kapitanacie zostawiła identyfikator wcześniej.",
    explanations:["Nela czekała w innym miejscu po odwołaniu spotkania","Nela wypłynęła ostatnim promem","Nela nie opuściła miejsca pracy"],
    leads:[
      ["Pasażerowie ostatniego rejsu","docks",1,"Lista rezerwacji","Nazwisko widnieje w rezerwacjach, ale bez potwierdzenia wejścia.","archives",2,"Lista po odprawie","Spis faktycznych pasażerów nie zawiera Neli."],
      ["Nadawca odwołania","cafe",2,"Wydruk powiadomienia","Spotkanie odwołano o ${time}. W polu podpisu widnieje skrót, a nie nazwisko.","market",1,"Potwierdzenie zgłoszenia","W punkcie obsługi zarejestrowano nadawcę wiadomości: ${who}."],
      ["Potwierdzenie bezpieczeństwa","hotel",1,"Wiadomość pozostawiona na tarasie","Nela napisała, że czeka przy umówionym stoliku poza portem.","cafe",0,"Zapis zmiany i relacja obsługi","Nela potwierdziła swoją tożsamość i pozostała w kawiarni po odwołaniu spotkania."],
    ],
  },
];
