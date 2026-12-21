# Sito BC Graph

Sito statico (HTML, CSS, JS) di BC Graph snc. Ogni push su `main` viene caricato su Netsons via FTP dalla GitHub Action in `.github/workflows/pubblica.yml`.

Segreti richiesti (Settings > Secrets and variables > Actions): `FTP_SERVER`, `FTP_USERNAME`, `FTP_PASSWORD`.
L'account FTP deve puntare alla cartella `public_html` del dominio. Vedi `LEGGIMI.txt` per i contenuti da completare.
