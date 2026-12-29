# Manual testing

Run `npm start` with Node.js 24.12+ and open http://localhost:3000 in Chrome. Start each case with a fresh page, all cities and categories selected, and Saved off.

| ID | What to check | Steps | Expected result |
| --- | --- | --- | --- |
| TC-01 | Provider API | Send `GET http://localhost:3000/api/providers` in Postman. Inspect the body and Test Results. | HTTP 200 and a JSON array of exactly 10 records. Each record has a name, category and city. All three collection checks pass. |
| TC-02 | Initial directory | Load the page. Count the cards and compare the first card with the first API object. | The count and grid both show 10 providers. Arjun Verma appears first with Plumbing, Mumbai, a 4.9 rating and ₹350 per visit. |
| TC-03 | Name search | Type `  aRJUn  ` with spaces around the word. Clear the search field. | Only Arjun Verma appears, then all 10 cards return. |
| TC-04 | Category and search together | Select Cleaning. Then type `Bengaluru` in the search field. | Cleaning lists Priya Sharma and Anita Rao. Adding the city leaves only Priya Sharma. |
| TC-05 | No results and recovery | Select Cleaning and search for `Delhi`. Click **Clear filters**. | The page shows zero providers and a no-match message. Reset empties the search, selects All categories and restores all 10 cards. |

## Bug GMS-01 — A damaged saved list leaves the directory blank

**Severity** High · **Priority** P2 · **Status** Fixed and retested

**Environment** Windows 11, Chrome 159.0.8154.113, local production build

**Steps to reproduce on the original build**

1. Open the directory in a disposable browser profile.
2. In DevTools, open Application → Local storage → http://localhost:3000.
3. Create or edit the key `saved`, set its value to `invalid` without quotes, and reload.

**Expected** The directory loads all 10 cards and treats the invalid list as empty.

**Observed** No cards or controls render. The console reports a JSON parsing error during initialization.

**Cause and fix** The page parsed the stored value during its first render without handling malformed JSON. It now falls back to an empty list when storage is unreadable and accepts only integer IDs from arrays.

**Retest result** All 10 cards rendered after reloading with the damaged value. Saving Arjun Verma and reloading again showed him under Saved. The automated storage test also covers the malformed value and subsequent write.
