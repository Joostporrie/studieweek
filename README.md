# Studieweek

Een Nederlandstalige studieplanner voor scholieren. Verdeel je huiswerk over de week, vink taken af en zie hoeveel minuten werk je nog hebt.

## Aan de slag

Open `index.html` in je browser. Je hebt geen account of installatie nodig.

1. Kies een dag en klik op **Nieuwe taak**.
2. Vul bijvoorbeeld **Oefentoets maken** in, kies als vak **Wiskunde** en plan 45 minuten.
3. Start de focustimer voor 25 minuten. Kies daarna **Pauze** en druk op **Start** voor vijf minuten rust.
4. Vink de taak af of verplaats hem via **Wijzig** naar een andere dag.

De tijd boven de taken is het dagtotaal. Het weekoverzicht telt alleen openstaande minuten. De timer staat los van de taken en begint opnieuw bij het herladen.

## Opslag

De app gebruikt HTML, CSS en JavaScript zonder externe diensten. Taken blijven in de lokale browseropslag van het huidige webadres staan. Bij het wissen van sitegegevens raak je ze kwijt. Er is geen synchronisatie tussen apparaten. Bij rechtstreeks openen van een lokaal bestand verschilt opslag per browser.

## Op GitHub zetten

Pak het archief uit. Maak op [GitHub](https://github.com/new) een lege repository met de naam `studieweek`. Kies **uploading an existing file**, selecteer alle bestanden uit de uitgepakte map en bevestig met **Commit changes**. Zorg dat `index.html` direct in de hoofdmap staat.

Voor een online versie kun je bij **Settings → Pages** de optie **Deploy from a branch** kiezen met branch **main** en map **/(root)**. Sla op en open na publicatie de link die GitHub toont.

## Optionele browsertest

Voer vanuit de projectmap met Python 3 de volgende opdrachten uit.

```sh
python -m pip install playwright
python -m playwright install chromium
python test_planner.py
```

De test gebruikt een leeg browserprofiel en controleert taken, opslag, weeknavigatie, paginabreedte en de pauzetimer bij 360 en 1280 pixels.
