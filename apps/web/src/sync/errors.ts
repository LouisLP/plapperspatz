import { Data } from 'effect'

export class LoggedOut extends Data.TaggedError('LoggedOut') {}

export class Unreachable extends Data.TaggedError('Unreachable')<{ readonly cause: unknown }> {}

export class Refused extends Data.TaggedError('Refused')<{ readonly cause: unknown }> {}

export class Unreadable extends Data.TaggedError('Unreadable')<{ readonly cause: unknown }> {}

export class DeviceStorageFailed extends Data.TaggedError('DeviceStorageFailed')<{ readonly cause: unknown }> {}

export type SyncError = LoggedOut | Unreachable | Refused | Unreadable | DeviceStorageFailed
