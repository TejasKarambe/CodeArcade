# CodeArcade — mechanics and rules sheet

This is a practice web app, not an action game. These are the numbers and rules that shape how it plays.

| Value | Setting | Where it came from |
| --- | --- | --- |
| Total problems | 60 | Person's request (levels 1–5, 12 problems each) |
| Levels | 5 | Person's request |
| Languages | JavaScript, Java, Python | Person's request (Python added later) |
| Tests per problem | 2–4 | Estimated; every problem now has 2–4 cases covering typical and edge inputs |
| JavaScript time limit | 2500 ms | Estimated, guards against infinite loops |
| Java run time limit | 20 s | Estimated, public runner cold start |
| Python step limit | 500,000 traced lines | Estimated, stops an infinite loop without freezing the page |
| Autosave delay | 350 ms | Estimated, feels instant while typing |
| Save location | Browser localStorage key `codearcade.v1` | Implementation choice |
| Filters | All, Solved, To do | Estimated, standard practice layout |
| Progress display | Solved count / 60 with bar | Estimated |
| Solved condition | Submit with every test passing | Person's request ("pass test cases after run automatically") |
| Run vs Submit | Run checks cases; Submit also marks solved | Estimated, LeetCode convention |
| Java execution | Wandbox public Java compiler when online | Estimated; browser cannot run Java itself |
| Python execution | Pyodide 0.27.7 in the browser, downloaded on first run | Estimated; browser cannot run Python without an engine |
| Screenshot frames | ~2500 ms virtual time, 1440×900 | Estimated, check requirement |

Controls: click a problem in the list, choose JavaScript, Java or Python, type in the editor, press **Run tests** to check cases, press **Submit** to record a solution. Search and filter boxes narrow the list. **Reset code** restores the starter; **Reset** clears all saved work.

On-screen information: top bar shows progress and language; left column lists all 60 problems with solved ticks; middle column shows problem number, title, level, description, signature and example tests; right column holds the editor and test results.

Unknowns: Java cannot execute offline in a browser; when the public runner cannot be reached, the app says so clearly and still keeps the answer saved locally. Python needs an internet connection the first time the engine is downloaded; answers are always saved locally either way.
