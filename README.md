# PRINTWEAR DTF PL — Konfigurator

Aplikacja pozwala klientowi wybrać produkt, kolor, rozmiar i miejsce nadruku, dodać obraz i/lub tekst, zobaczyć podgląd oraz wysłać projekt e-mailem.

## Uruchomienie lokalne

1. Wymagany Node.js 20 lub nowszy.
2. `npm install`
3. Skopiuj `.env.example` do `.env` i uzupełnij dane SMTP (nie publikuj `.env`).
4. `npm start`
5. Otwórz `http://localhost:10000`.

## Zmienne środowiskowe

- `ORDER_EMAIL` — adres odbiorcy; domyślnie `allegro.printweardtfpl@gmail.com`.
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` — konfiguracja SMTP.
- `SMTP_FROM` — opcjonalny nadawca.
- `PORT` — port HTTP; Render ustawia go automatycznie.

Dla Gmaila użyj weryfikacji dwuetapowej i hasła aplikacji Google. Nie używaj zwykłego hasła do konta.

## Wiadomość e-mail

Każde zgłoszenie zawiera trzy załączniki: oryginalny obraz klienta, wygenerowany PNG projektu oraz PNG podglądu produktu. Plik PNG projektu ma obszar 28 × 35 cm w rozdzielczości 300 pikseli/cal. Jest to raster wygenerowany przez przeglądarkę; rzeczywistą jakość druku ogranicza rozdzielczość materiału źródłowego.

## Render

- Build Command: `npm install`
- Start Command: `npm start`
- Dodaj zmienne SMTP w zakładce Environment.

## Ograniczenia i dalsze prace

- Aktualny podgląd produktu jest poglądową wizualizacją koszulki; wybór bluzy jest zbierany w danych projektu, ale na razie nie zmienia kształtu mockupu.
- Edytor pozwala dodać obraz i tekst; rozmieszczenie jest automatyczne i nie ma jeszcze niezależnego przeciągania ani skalowania elementów.
- Aplikacja nie przechowuje projektów na serwerze. Dostarczenie projektu zależy od prawidłowej konfiguracji SMTP i dostarczenia wiadomości przez operatora poczty.
- Przed użyciem produkcyjnym należy dodać pełną informację RODO/politykę prywatności, testy antyspamowe i dopracować edycję elementów oraz mockupy produktów.
