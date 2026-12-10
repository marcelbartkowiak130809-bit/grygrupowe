// Each line starts with a category, followed by its original Polish puzzles.
export const studioPuzzles = [
  "Po godzinach|Nocny spacer po plaży|Kino pod gołym niebem|Pierwsza lekcja tańca|Piknik nad jeziorem|Teatr cieni na ścianie|Zbieranie muszli|Trening na rolkach|Podchody w parku|Rodzinny turniej szachowy|Wyprawa z aparatem",
  "Kuchnia|Naleśniki z jagodami|Pieczenie chleba|Zupa dyniowa|Pierogi z truskawkami|Gorąca czekolada|Popcorn z karmelem|Makaron z pesto|Kompot z wiśni|Domowa lemoniada|Jabłka pod kruszonką",
  "Podróże|Pociąg przez Alpy|Latarnia nad Bałtykiem|Mapa w plecaku|Nocleg w schronisku|Rowerem wzdłuż Wisły|Zachód słońca w Tatrach|Rejs po jeziorze|Podziemia starego miasta|Pocztówka z wakacji|Zamek na wzgórzu",
  "Przyroda|Wydra nad rzeką|Sowa uszata|Lis na skraju lasu|Wędrówka żurawi|Żubr w puszczy|Nora pod korzeniami|Jeż wśród liści|Skowronek nad polem|Kapibara przy wodzie|Niedźwiedź polarny",
  "Zjawiska na niebie|Zaćmienie Słońca|Tęcza nad miastem|Spadająca gwiazda|Srebrny sierp Księżyca|Zorza nad horyzontem|Droga Mleczna latem|Świt nad morzem|Chmury przed burzą|Księżyc w pełni|Pierwszy śnieg",
  "Powiedzenia|Co dwie głowy to nie jedna|Lepszy wróbel w garści|Cicha woda brzegi rwie|Czas to pieniądz|Z deszczu pod rynnę|Kuj żelazo póki gorące|Nie ma róży bez kolców|Kto pyta nie błądzi|Gdzie kucharek sześć|Apetyt rośnie w miarę jedzenia",
  "Rzeczy wokół nas|Budzik na stoliku|Klucz pod wycieraczką|Latarka na baterie|Pudełko po butach|Notes w kratkę|Niebieska konewka|Ładowarka do telefonu|Kubek z uchem|Lusterko w windzie|Koc w czerwone pasy",
  "W świecie gier|Ostatnie serce|Ukryte przejście|Runda bez podpowiedzi|Wieża z klocków|Kostka do gry|Skarb za wodospadem|Awans na wyższy poziom|Mapa tajemniczej wyspy|Król na szachownicy|Wyścig po bonus",
  "Muzyka i scena|Solo na perkusji|Taniec w świetle reflektorów|Koncert na dachu|Próba przed występem|Gitara w futerale|Skrzypce na scenie|Piosenka na bis|Wokal za kulisami|Bilet do filharmonii|Mikrofon bez kabla",
  "Wyobraźnia|Smok na dachu wieży|Robot z parasolem|List z przyszłości|Biblioteka pod wodą|Pociąg do jutra|Sekret pod schodami|Miasto w chmurach|Ogród na Księżycu|Drzwi do innego świata|Zegarek cofający czas",
].flatMap(line=>{
  const [category,...answers]=line.split("|");
  return answers.map(answer=>({category,answer}));
});
