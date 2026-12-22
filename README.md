# Speed Lens

Rozszerzenie Chrome (Manifest V3) do analizy aktywnej strony w Google PageSpeed Insights.

## Instalacja i test

1. Rozpakuj ZIP. Otwórz chrome://extensions/ i włącz tryb dewelopera.
2. Kliknij „Załaduj rozpakowane” i wybierz folder zawierający manifest.json.
3. Na publicznej stronie kliknij ikonę rozszerzenia, wybierz urządzenie i kliknij „Sprawdź stronę”. Pozostaw okienko otwarte. Zamknięcie przerywa oczekiwanie i usuwa wyniki.
4. Przełącz urządzenie i uruchom drugi pomiar. Wyniki obu testów możesz porównać, przełączając zakładki.

Oceny Lighthouse mają skalę 0–100. Kreska oznacza brak danych. FCP i LCP mierzą czas do wyświetlenia pierwszej i największej treści. TBT to łączny czas blokowania, CLS mierzy przesunięcia układu, SI to Speed Index. To test laboratoryjny. Link do PageSpeed uruchamia osobną analizę, której wynik może się różnić.

## Dostęp i prywatność

activeTab odczytuje URL po otwarciu rozszerzenia. Test wysyła do Google adres wraz z parametrami bez fragmentu po #. Nie testuj prywatnych adresów ani linków z tokenami. Rozszerzenie nie wysyła cookies strony ani jej treści. Google samodzielnie odwiedza adres.

Przy limicie zapytań możesz dodać [własny klucz PageSpeed Insights API](https://developers.google.com/speed/docs/insights/v5/get-started). Włącz tę usługę w projekcie Google Cloud i ogranicz klucz do niej. Klucz jest przechowywany lokalnie w chrome.storage.local bez dodatkowego szyfrowania. Aby go usunąć, zapisz puste pole. Nie umieszczaj klucza w repozytorium.

Brak zależności i etapu kompilacji.
