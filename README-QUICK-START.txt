JESUS YOUTH CAMPUS CHHATTISGARH — QUICK START

MAC (EASIEST)
1. Extract the ZIP file.
2. Open the extracted jy-site folder.
3. Double-click START-HERE.command.
4. If macOS asks for confirmation, choose Open.
5. Your browser will open the site. Keep the Terminal window open while using it.
6. Press Control-C in Terminal to stop the preview server.

IF DOUBLE-CLICK DOES NOT WORK
Open Terminal and run:
  cd ~/Downloads/"jy-site"
  python3 -m http.server 8000
Then visit http://localhost:8000

IMPORTANT
Do not double-click index.html directly. The site loads its content from JSON files,
so it must be served over localhost or a web host.

PROJECT CONTENT
- content/: editable site text, teams, programmes, links and updates
- assets/: portraits, campus photos, logo and map
- css/ and js/: website styles and behaviour
- admin/: content editor interface

The site is static and can be hosted on GitHub Pages, Netlify, or any static web host.
