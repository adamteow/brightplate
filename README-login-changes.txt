LOGIN CHANGES - what to replace (paths are inside the brightplate-authentication folder)

1. js/login.js                 -> NEW CONTENT (was empty). Does the customer + vendor login.
2. login.html                  -> REPLACE. Loads only js/login.js now; test-account note updated.
3. mockoon/data/users.json     -> REPLACE. Same users, but "password" now holds a SHA-256 hash of demo123.
4. mockoon/api-env.json        -> OPTIONAL. Same routes, but file paths are relative (./data/...) so it works on every machine.

Test accounts (password demo123 for all):
  Customer: daniel@acmeoffice.example (also aisha.r@, priya.n@, ryan.toh@example.com, aaron@brightdental.example, meiling@harbour.example)
  Vendor:   rachel@leanplate.example (also benny@dailybowl, priya@heritagespice, marcus@freshtiers, siti@kampungtable, kenji@sakuraseoul .example)
Customer opens index.html, vendor opens vendor-dashboard.html. Admin accounts are refused.
