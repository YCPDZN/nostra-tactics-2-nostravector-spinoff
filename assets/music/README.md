# Battle music

Each battle plays its own track from this folder while you fight. Drop an MP3 in with the battle's file name and it plays, looping, from the next time that battle starts. A version of a battle with no file of its own plays its base battle's file instead: Croxian's Mercury (`mercuryC.mp3`) and Chapter 7B (`mercuryB.mp3`) play `mercury.mp3`, Croxian's New London plays `london.mp3`, and so on. A battle with neither plays the game's synthesised battle score, as before.

The boss theme (`assets/the_light_egg.mp3`) still cuts in over the battle's track when Archamus or the Traveller appears, and the briefing keeps "Under Fire".

## The Wanderer's campaign

| File | Battle |
|---|---|
| `rossW.mp3` | Chapter 1: The Battle of the Ross Sea (plays `ross.mp3` until it has its own) |
| `london.mp3` | Chapter 2: Exodus from New London |
| `mars.mp3` | Chapter 3: The Martian on Mars |
| `luna.mp3` | Chapter 4: Pontifex Maximus (plays `ross.mp3` until it has its own) |
| `janira.mp3` | Chapter 5: The Blockade of Janira Prime |
| `eris.mp3` | Chapter 6A: The Erisian Restoration |
| `erisB.mp3` | Chapter 6B |
| `mercury.mp3` | Chapter 7A: The Imperarch Is Dead |
| `mercuryB.mp3` | Chapter 7B |

## Croxian Mascar's campaign

| File | Battle |
|---|---|
| `ross.mp3` | The Battle of the Ross Sea |
| `londonC.mp3` | New London |
| `marsC.mp3` | Mars |
| `janiraC.mp3` | The Siege of Janira Prime |
| `mercuryC.mp3` | Mercury |
| `archiostal.mp3` | The Siege of Archiostal |
| `carax.mp3` | The Siege of Carax |

## Free mode

Free mode plays the same file as the battle it is fought on, from either army's side (`london.mp3` for New London, and so on; `ross.mp3` or `rossW.mp3` for the Ross Sea).

## Sharing a track

The Ross Sea from both sides and Pontifex Maximus share `ross.mp3` (`MUSIC_SHARE` in `js/campaign.js`); add a line there to share another.


To have one battle use another's track, give it `music` in `js/campaign.js`, for example `BATTLES.londonC.music='london'` plays `london.mp3` there too.

## Hak Chompjak V's campaign

Chapters 1 to 4 play the SEVIRRUS prequel's own score (github.com/YCPDZN/sevirrus-nostravector-prequel); Chapters 6 to 10 share the Wanderer's battles' tracks (`MUSIC_SHARE` in `js/hak.js`).

| File | Battle |
|---|---|
| `hakA.mp3` | Chapter 1: The Assassination of Jakal XVI (the prequel's *Siege of Aridaxx*; also its cutscenes) |
| `hakK.mp3` | Chapter 2: The Battle of Kesh (the prequel's *Siege of Kesh*) |
| `hakD.mp3` | Chapter 3: The Battle of Alphinos (plays `hakA.mp3` until it has its own) |
| `hakC.mp3` | Chapter 4: Return to Carax (the prequel's *Demons of Laniakea*, the drive across Carax) |
| `hakT.mp3` | Chapter 5: The Battle of Timpur (plays `janira.mp3` until it has its own) |
| `marsH.mp3`, `janiraH.mp3`, `erisH.mp3`, `mercuryH.mp3` | Chapters 6 to 9 (play `mars`, `janira`, `eris` and `mercury.mp3`) |
| `caraxH.mp3` | Chapter 10: The Battle of Carax (plays `carax.mp3`) |
