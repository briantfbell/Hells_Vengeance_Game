# Continue and export in two browser tabs

Each tab can be playing a different chapter. If another tab changes the checkpoint while a map is loading, the game now asks you to load again. Cancelling or losing a map download leaves the other tab’s save intact.

**Export save** identifies the chapter and source of the download. During ordinary exploration it captures the current party. During a conversation it exports the last safe checkpoint in this tab. From the title it exports the checkpoint offered by **Continue**. If the game reports that progress is in this tab only, export it before closing or reloading the page.

## Two-tab check

In two fresh Edge tabs on Windows, the first party continued Chapter 42. The second loaded Slot 2 in Chapter 13 and walked into Chapter 14. The caves were saved only in the checkpoint. The first tab then tried **Load checkpoint** with one cave image blocked. After dismissing the artwork warning, the player opened Pause and returned to the title.

| Earlier fresh Continue | Corrected fresh Continue |
| --- | --- |
| ![The first tab overwrote the caves with the Chapter 42 debrief](continue-and-export/continue-before.png) | ![The new tab resumes the Chapter 14 caves](continue-and-export/continue-after.png) |

The first tab retains its own party for export. Separate checks changed the second party’s position during a successful image download, cancelled from the title, blocked storage reads and simulated full browser storage. A new write in the second tab stayed intact. Once storage was available again the player could save to a slot and continue from the restored position.

With the first party talking in Egorian, the toolbar previously downloaded the other tab’s cave checkpoint. The downloaded file now contains the Egorian party, and the receipt identifies Chapter 42.

![Chapter 42 export receipt during a party conversation](continue-and-export/party-export.png)

The two regression tests use the browser’s real save validation and replay data. Run `node --test tests/checkpoint-storage.test.cjs tests/replay-navigation.test.cjs`. The browser checks used separate tabs on one origin and disposable save data. They exercise changes observed before a write. Browser storage cannot make two tabs’ independent reads and writes a single transaction.
