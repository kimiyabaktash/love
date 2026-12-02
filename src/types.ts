export type Mood = { id: string; owner: string; emoji: string; label: string; note: string; createdAt: string }
export type Dream = { id: string; title: string; done: boolean; createdAt: string }
export type QuizQuestion = { id: string; packId: string; fa: string; en: string; optionsFa: string[]; optionsEn: string[] }\nexport type MemoryAlbum = { id: string; title: string; createdAt: string }
export type Memory = { id: string; title: string; note: string; createdAt: string; albumId?: string; photos?: string[] }
export type CalendarEvent = { id: string; title: string; note: string; date: string; createdAt: string }
export type PeriodCycle = { id: string; startDate: string; endDate: string; pmsDays: number; createdAt: string }
export type MusicTrack = { id: string; title: string; artist: string; mood: string; createdAt: string; memory: string; link?: string }
export type LocalState = { moods: Mood[]; dreams: Dream[]; memories: Memory[]; albums?: MemoryAlbum[]; events?: CalendarEvent[]; music?: MusicTrack[]; deletedMusicIds?: string[]; deletedEventIds?: string[]; deletedDreamIds?: string[]; deletedMemoryIds?: string[]; quizCustomQuestions?: QuizQuestion[] }
