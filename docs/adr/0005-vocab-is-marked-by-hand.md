# Vocab in sentences is marked by hand

Learners can look up vocab inside dialogues and example sentences. Which words belong to which vocab is written into the content as `Ich [kümmere mich](sich-kuemmern-um) sofort [darum](sich-kuemmern-um).`, one mark per stretch of text and the same ID on each part of a split verb.

We considered matching vocab automatically, but it would miss inflected and split forms, and would mistake lookalikes such as "sein" the verb and "sein" the possessive.

## Consequences

The build turns each sentence into its parts, so plain text for audio and flags has to be asked for with `plainText`. It fails when a mark is malformed or points to vocab that doesn't exist. New vocab doesn't show up in older sentences until someone marks it there.
