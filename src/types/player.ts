export type RepeatModeType = 'off' | 'track' | 'queue';

export type PlaybackSpeed = 0.5 | 0.75 | 1 | 1.25 | 1.5 | 2;

export type SortField = 'title' | 'dateAdded' | 'duration' | 'artist';
export type SortDirection = 'asc' | 'desc';

export interface SortConfig {
  field: SortField;
  direction: SortDirection;
}

export interface SleepTimerState {
  active: boolean;
  endsAt: number | null;
  durationMinutes: number | null;
}
