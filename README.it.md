<p align="center">
  <img src="src/tempo.svg" width="72" height="72" alt="">
</p>

<h1 align="center">TimeLog</h1>

<p align="center">
  Misura il tempo di studio per materia, imposta un obiettivo per ogni giorno e riprendi da dove eri rimasto.<br>
  Lo storico resta sul tuo dispositivo. Non serve un account.
</p>

<p align="center">
  <a href="README.md">English</a> · <strong>Italiano</strong> · <a href="CHANGELOG.md">Novità</a> · <a href="LICENSE">Licenza MIT</a>
</p>

<p align="center">
  <a href="../../releases/latest/download/TimeLog-macOS.zip"><strong>↓ macOS</strong></a> &nbsp; · &nbsp;
  <a href="../../releases/latest/download/TimeLog-Web.zip"><strong>↓ App web</strong></a> &nbsp; · &nbsp;
  <a href="../../releases/latest/download/TimeLog.html"><strong>↓ File HTML</strong></a>
</p>

![Oggi in tema chiaro con il timer di Programmazione attivo, quattro sessioni e 45 minuti per raggiungere l’obiettivo](docs/screenshots/today-it.png)

## Come iniziare

Scegli un file in **[Releases](../../releases) → Assets**. Se hai scaricato il codice sorgente, puoi anche aprire il file locale [src/index.html](src/index.html) nel browser.

| Piattaforma | Download | Primo avvio |
| --- | --- | --- |
| macOS 13 o successivi, Apple Silicon e Intel | [TimeLog-macOS.zip](../../releases/latest/download/TimeLog-macOS.zip) | Estrai lo ZIP, trascina `TimeLog.app` in Applicazioni e aprila. |
| Windows, Linux o macOS | [TimeLog-Web.zip](../../releases/latest/download/TimeLog-Web.zip) | Estrai la cartella e apri `index.html`. Per installare l’app e usarla offline segui la [guida](web/LEGGIMI.txt). |
| Android o browser desktop | [TimeLog.html](../../releases/latest/download/TimeLog.html) | Apri il file scaricato nel browser. Su Android seleziona Chrome dal gestore dei file. |

**Distribuzione su Mac.** L’app ha una firma locale ad hoc e non è notarizzata da Apple. Se macOS blocca l’app scaricata, puoi compilarla sul tuo Mac o usare la versione web.

**Salvataggio nel browser.** Registra una breve sessione e riapri lo stesso file per controllare che il browser l’abbia salvata. Se compare **Modalità temporanea**, scegli **Impostazioni → Crea backup** prima di chiudere la pagina.

## Una giornata di studio

- **Avvia il timer.** Clicca su una materia per iniziare o mettere in pausa. Se cambi materia, la sessione precedente termina nello stesso istante in cui inizia la successiva.
- **Pianifica un obiettivo.** In **Oggi** scegli una data e premi **Imposta obiettivo**. Puoi assegnare a ogni giorno, anche futuro, un obiettivo da 1 minuto a 24 ore. Il timer continua a contare quando lo raggiungi.
- **Prendi appunti.** Apri una sessione per aggiungere note o correggere gli orari. Lascia **Fine** vuoto per mantenere attivo il timer. Se hai dimenticato di avviarlo, usa **Aggiungi sessione**.
- **Organizza le materie.** Puoi rinominare, colorare e trascinare le sei materie iniziali. Nascondi una materia per toglierla da Oggi o archivala per conservarne lo storico. Se la elimini, cancelli anche le sue sessioni.
- **Controlla i progressi.** In **Statistiche** puoi confrontare giorni, settimane, mesi e anni. Se una sessione attraversa la mezzanotte, il tempo viene ripartito fra i giorni secondo l’ora locale. Le note rimangono associate alla sessione intera.

![Statistiche in tema scuro con il grafico della settimana e la distribuzione di 22 ore e 40 minuti fra sei materie](docs/screenshots/stats-it.png)

## Sul Mac

Quando chiudi la finestra, il cronometro rimane nella barra dei menu. Da lì puoi cambiare materia, mettere in pausa il timer o riaprire la finestra. Se esci dall’app durante una sessione, il timer conserva l’orario di inizio. Anche il tempo a computer spento o sospeso viene conteggiato finché non fermi il timer o correggi l’orario di fine.

| Scorciatoia | Azione |
| --- | --- |
| ⌘1 / ⌘2 | Oggi / Statistiche |
| ⌘N | Nuova materia |
| ⌘E | Esporta sessioni in CSV |
| ⌘, | Impostazioni |
| ⌘W / ⌘Q | Chiudi finestra / Esci |

In **Impostazioni → Aspetto → Lingua** puoi scegliere italiano, inglese o la lingua di sistema. I nomi delle tue materie restano invariati.

## Dati e backup

Sul Mac i dati si trovano in `~/Library/Application Support/TimeLog/TimeLog.sqlite`. Il database conserva la versione corrente e le due precedenti. La versione web usa la memoria locale del profilo del browser per l’indirizzo aperto. Le due versioni hanno archivi separati.

Per trasferire lo storico scegli **Impostazioni → Crea backup** sul primo dispositivo, poi **Ripristina backup** sul dispositivo di destinazione. Se quest’ultimo contiene già dei dati, creane prima una copia. **Il ripristino sostituisce i dati presenti a destinazione.**

- **JSON** conserva materie, preferenze, obiettivi, sessioni, note e l’eventuale timer attivo. Il file è leggibile in chiaro. Tienilo privato.
- **CSV** elenca le sessioni in ordine cronologico con date, orari locali, durata, stato e note. Per ripristinare lo storico usa il JSON.

## Compilazione e test

Per la compilazione completa servono un Mac con gli strumenti di sviluppo Apple, Python 3 e Node.js 20 o successivo. Non occorrono pacchetti di terze parti. Esegui questi comandi dalla cartella principale del progetto.

```sh
./scripts/build.sh
./scripts/test.sh
```

La compilazione genera l’app universale per Mac e i tre file da distribuire in `dist/`. I test usano dati temporanei e verificano il salvataggio in SQLite, la ripresa del timer, i backup, la firma dell’app e i due pacchetti web.

Per generare e verificare solo i pacchetti web su macOS aggiungi `--web-only` a entrambi i comandi. La generazione delle icone usa gli strumenti Apple. Su qualsiasi piattaforma con Node.js puoi eseguire i test dei sorgenti con `node --test tests/app.test.cjs`.

| Cartella | Contenuto |
| --- | --- |
| `src/` | HTML, stili, JavaScript, traduzioni e logo condivisi |
| `macOS/` | App Swift, barra dei menu, archivio SQLite e generatore delle icone |
| `web/` | Manifest, servizio per l’uso offline e guide all’installazione |
| `scripts/` | Script di compilazione, creazione dei pacchetti e verifica |
| `tests/` | Test JavaScript, Swift e di integrazione |

## Rilasci

Ogni push e pull request avvia il [flusso di verifica](.github/workflows/timelog.yml). L’invio di un tag di versione come `v1.1.0` pubblica anche i tre pacchetti verificati se la versione coincide con `CFBundleShortVersionString` in [Info.plist](macOS/Info.plist) e compare nel [registro delle novità](CHANGELOG.md).
