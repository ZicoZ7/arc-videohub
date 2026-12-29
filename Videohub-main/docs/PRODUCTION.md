# Production: a visual batch board, talk in Codex

1. Create a batch (e.g. Day 1). Drop or select local reference videos. Each
   video gets a playable card. The optional note can contain any style mix,
   scene details, or instructions. Batch notes apply to all videos; individual
   notes override them. Blank notes are valid. Originals remain untouched.
2. Tell Codex **Process Day 1**; no copied prompt, IDs or manual film linking.
   The agent calls hub_production({action:"get",batch:"Day 1"}), checks the
   references, notes and existing results, and follows the direction supplied
   in Codex. If no style was requested, use the existing style defaults or
   reference-driven judgment, asking only when a meaningful decision is needed.
3. Claim each unfinished ready item. Build in its assigned filmFolder or resume
   the existing film. The assigned folder automatically associates it to the
   item; an agent can use hub_production(action:"link") for a different folder.
   Verify hub_live and mark review. The Live preview button opens the existing
   full review player. The owner never needs to link films manually.
4. Render only after the owner asks/approves, through the existing protected
   queue. Every final is collected automatically in its local Results folder
   and displayed next to the reference. Choose a result if several exist and
   check Done manually. Existing film details retain titles/posts/captions.
5. Resume unfinished work, skip active jobs and completed results. Never
   publish, delete originals or mark Done automatically.

More options retain local path import, extra references, folder access and
manual association of older films/results if needed. All files stay local.

The three-dot menus on batches, cards and individual files contain rename,
folder and Move to Trash actions. Production Trash removes entries from the
board but keeps local files and editable films. Restore from the sidebar Trash.
An active render blocks removal; final output associations remain stable.
Open local folder launches the system file manager; Copy folder path is a fallback.

### Clear Production Trash

Production Trash and Cleanup share the same entry list. Restore is reversible; Delete from Trash and Empty Trash require a fresh file review and explicit confirmation. Only registered Production reference or result copies/hard-link names and verified generated brief files are sent to the system Recycle Bin/Trash. Original files, editable film folders, unregistered files and directories are not recursively removed. A blocked or failed item remains in Production Trash; if some of its files were already recycled, review and retry the remainder. File changes invalidate confirmation. The UI estimates underlying bytes potentially recovered only after system Trash is emptied and only when all known hard-link names are being removed. Safe/deep render cleanup never automatically empties Production Trash.
