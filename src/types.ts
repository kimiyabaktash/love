export type Mood = { id: string; owner: string; emoji: string; label: string; note: string; createdAt: string }
export type Dream = { id: string; title: string; done: boolean; createdAt: string }
export type Memory = { id: string; title: string; note: string; createdAt: string }
export type CalendarEvent = { id: string; title: string; note: string; date: string; createdAt: string }
export type LocalState = { moods: Mood[]; dreams: Dream[]; memories: Memory[]; events?: CalendarEvent[]; deletedEventIds?: string[]; deletedDreamIds?: string[]; deletedMemoryIds?: string[] }
