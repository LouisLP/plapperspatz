# Own words are a log of changes

Own words can be edited and deleted on several offline devices. Like [reviews](0001-reviews-are-an-append-only-log.md), they are stored as an append-only log: adding, editing and deleting each append a change holding the whole word, or nothing for a deletion. The latest change to a word wins. This reuses the sync we already have instead of adding updates, tombstones and conflict rules to it.

Their IDs start with `own:`. The content schema doesn't allow a colon in a published ID, so the two can never clash.

## Consequences

If two devices change the same word before syncing, only the later change shows. Earlier versions and deleted words stay in the learner's private log.
