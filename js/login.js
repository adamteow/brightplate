// ===== login.js : makes the Customer login and the Vendor login work on login.html =====
// It reads the users from the Mockoon mock server, checks the email and password, saves who logged in, then opens the right page.

const API_BASE = "http://localhost:3001"; // address of the Mockoon mock server (same as the other files use)
const USERS_URL = API_BASE + "/api/users"; // the Mockoon route that gives back users.json
const SESSION_KEY = "loggedInUser"; // the name under which the logged-in user is saved in the browser
const HOME_PAGE = { customer: "index.html", vendor: "vendor-dashboard.html" }; // which page each role opens after login

function sha256(text) { // turns a password into a 64-letter fingerprint (hash) so we never compare plain passwords
  const bytes = new TextEncoder().encode(text); // turn the text into bytes
  const K = [ // 64 fixed numbers that the SHA-256 recipe needs
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, // numbers 1-8
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, // numbers 9-16
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, // numbers 17-24
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, // numbers 25-32
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, // numbers 33-40
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, // numbers 41-48
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, // numbers 49-56
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2 // numbers 57-64
  ]; // end of the fixed numbers
  const h = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]; // the 8 starting values
  const padded = new Uint8Array(((bytes.length + 9 + 63) >> 6) << 6); // room for the bytes + padding, in blocks of 64
  padded.set(bytes); // copy the password bytes in
  padded[bytes.length] = 0x80; // a single 1-bit marks the end of the message
  new DataView(padded.buffer).setUint32(padded.length - 4, bytes.length * 8); // the message length in bits goes at the very end
  const rotr = (x, n) => (x >>> n) | (x << (32 - n)); // helper: rotate the bits of a number to the right
  for (let i = 0; i < padded.length; i += 64) { // process the message one 64-byte block at a time
    const w = new Uint32Array(64); // 64 working numbers for this block
    for (let t = 0; t < 16; t++) { w[t] = new DataView(padded.buffer).getUint32(i + t * 4); } // the first 16 come from the block itself
    for (let t = 16; t < 64; t++) { // the other 48 are mixed from earlier ones
      const s0 = rotr(w[t - 15], 7) ^ rotr(w[t - 15], 18) ^ (w[t - 15] >>> 3); // mixing step 1
      const s1 = rotr(w[t - 2], 17) ^ rotr(w[t - 2], 19) ^ (w[t - 2] >>> 10); // mixing step 2
      w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0; // add them up
    } // end of mixing
    let [a, b, c, d, e, f, g, hh] = h; // copy the 8 values to work on
    for (let t = 0; t < 64; t++) { // 64 rounds of scrambling
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25); // scramble part 1
      const ch = (e & f) ^ (~e & g); // scramble part 2
      const t1 = (hh + S1 + ch + K[t] + w[t]) | 0; // scramble part 3
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22); // scramble part 4
      const maj = (a & b) ^ (a & c) ^ (b & c); // scramble part 5
      const t2 = (S0 + maj) | 0; // scramble part 6
      hh = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0; // shift the values along
    } // end of the 64 rounds
    h[0] = (h[0] + a) | 0; h[1] = (h[1] + b) | 0; h[2] = (h[2] + c) | 0; h[3] = (h[3] + d) | 0; // add this block's result into the 8 values (1-4)
    h[4] = (h[4] + e) | 0; h[5] = (h[5] + f) | 0; h[6] = (h[6] + g) | 0; h[7] = (h[7] + hh) | 0; // add this block's result into the 8 values (5-8)
  } // end of all the blocks
  return h.map((n) => (n >>> 0).toString(16).padStart(8, "0")).join(""); // write the 8 values as one 64-letter text
} // end of sha256

function showLoginMessage(text) { // shows a red message under the Log in button
  const line = document.getElementById("login-message"); // the message line on the page
  line.textContent = text; // put the message in
  line.hidden = false; // make it visible
} // end of showLoginMessage

async function fetchUsers() { // asks Mockoon for the list of users
  const response = await fetch(USERS_URL); // send the request
  if (!response.ok) { throw new Error("Mockoon answered " + response.status); } // a bad answer counts as a failure
  return response.json(); // turn the answer into a list
} // end of fetchUsers

function saveSession(user, remember) { // remembers who is logged in (never saves the password)
  const session = { // only the details the other pages need
    id: user.id, // user number
    name: user.first_name + " " + user.last_name, // full name for "Welcome back"
    email: user.email, // email address
    role: user.role, // customer or vendor
    company: user.company_name || "", // business name (customers may have none)
    logo: user.company_logo || "" // logo picture file (may be empty)
  }; // end of the session details
  localStorage.removeItem(SESSION_KEY); // clear any older login first
  sessionStorage.removeItem(SESSION_KEY); // clear any older login first
  (remember ? localStorage : sessionStorage).setItem(SESSION_KEY, JSON.stringify(session)); // "Remember me" keeps it after the browser closes
} // end of saveSession

async function handleLogin(event) { // runs when the Log in button is pressed
  event.preventDefault(); // stop the page from reloading
  const email = document.getElementById("login-email").value.trim().toLowerCase(); // typed email
  const password = document.getElementById("login-password").value; // typed password
  const remember = document.querySelector('#login-form input[name="remember"]').checked; // is "Remember me" ticked?
  document.getElementById("login-message").hidden = true; // hide any old message
  if (!email || !password) { showLoginMessage("Please enter your email and password."); return; } // both are needed
  let users; // the list of users from Mockoon
  try { users = await fetchUsers(); } // try to get the users
  catch (error) { showLoginMessage("Cannot reach the mock server. Please start Mockoon (port 3001) and try again."); return; } // Mockoon is off or the address is wrong
  const user = users.find((u) => u.email.toLowerCase() === email); // find the user with this email
  if (!user || user.password !== sha256(password)) { showLoginMessage("Wrong email or password. Please try again."); return; } // same message for both so nobody can guess which emails exist
  if (user.account_status !== "active") { showLoginMessage("This account is not active. Please contact BrightPlate."); return; } // blocked accounts cannot log in
  if (!HOME_PAGE[user.role]) { showLoginMessage("Only customer and vendor logins are available on this website."); return; } // e.g. admin accounts are not part of this site
  saveSession(user, remember); // remember who logged in
  window.location.href = HOME_PAGE[user.role]; // open the customer's or the vendor's own page
} // end of handleLogin

function handleRegister(event) { // runs when "Create account" is pressed
  event.preventDefault(); // stop the page from reloading
  const line = document.getElementById("register-message"); // the message line under the button
  line.textContent = "Registration is not available in this demo yet. Please use one of the test accounts to log in."; // Mockoon can only read data, so it cannot save new users
  line.hidden = false; // show the message
} // end of handleRegister

function handleReset(event) { // runs when "Reset demo data" is clicked
  event.preventDefault(); // stop the link from jumping to the top
  localStorage.removeItem(SESSION_KEY); // forget any saved login
  sessionStorage.removeItem(SESSION_KEY); // forget any temporary login
  showLoginMessage("Saved login cleared."); // tell the visitor it worked
} // end of handleReset

document.getElementById("login-form").addEventListener("submit", handleLogin); // connect the Log in form
document.getElementById("register-form").addEventListener("submit", handleRegister); // connect the Create account form
document.getElementById("reset-demo").addEventListener("click", handleReset); // connect the reset link
