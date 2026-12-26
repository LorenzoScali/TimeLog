TimeLog for Windows, Linux and Android

Extract the ZIP and open index.html in your browser to try TimeLog.
On Android, open the file in Chrome from your file manager. File previews
may prevent the app from running.

If you see Temporary mode, save a JSON backup before closing the page.
Try recording a short session and reopening the same file to confirm that
your browser keeps your data.

To install TimeLog on your computer, open a terminal in the folder containing
index.html. With Python 3 installed, run the command for your system.

Windows
py -3 -m http.server 8765 --bind 127.0.0.1

Linux or macOS
python3 -m http.server 8765 --bind 127.0.0.1

Open http://127.0.0.1:8765/index.html in Chrome or Edge and choose Install
TimeLog. Once installation and offline caching have finished, press Ctrl+C
in the terminal to stop the server. That address works only on the computer
running the server. For installation on a phone, host the files over HTTPS.

Use the same browser profile, address and port to keep your study history.
The installed app and a file opened directly have separate storage.
To move between them, choose Settings → Create backup and then Restore backup
in the new copy. Restoring replaces the data already in that copy.
