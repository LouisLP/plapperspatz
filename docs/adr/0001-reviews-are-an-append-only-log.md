# Reviews are an append-only log

Progress has to survive offline practice on several devices. We store every review as an immutable event with its own ID and derive card schedules from the log, instead of storing and syncing the schedules themselves. Merging two devices is then a union of events, with no conflicts to resolve and no lost reviews.

## Consequences

Schedules can be rebuilt when the scheduling algorithm changes. A review can't be edited in place, so an undo has to be modelled as another event.
