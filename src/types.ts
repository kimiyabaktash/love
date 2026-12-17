// 1.0.356.0 — unified «حال دل ما»: one record per person per day carries
// the sticker feelings plus energy / today's need / energizers / legacy
// text feelings (merged from the old «ثبت حال امروز» care form).
export type Mood = { id: string; owner: string; creator?: 'Kimia' | 'Ramin'; userId?: 'Kimia' | 'Ramin'; emoji: string; label: string; labels?: string[]; note: string; createdAt: string; updatedAt?: string; energyLevel?: number; energy?: string; needs?: string[]; helps?: string[]; careFeelings?: string[]; wish?: string }
export type RelationshipLog = { id: string; feeling: string; gratitude: string; plan: string; createdAt: string }
export type Dream = { id: string; title: string; done: boolean; author?: 'Kimia' | 'Ramin'; createdAt: string; doneAt?: string }
export type QuizQuestion = { id: string; packId: string; fa: string; en: string; optionsFa: string[]; optionsEn: string[]; hidden?: boolean }
export type MemoryAlbum = { id: string; title: string; createdAt: string; cover?: string; kind?: 'album' | 'seasonal' | 'food' }
export type Memory = { id: string; title: string; note: string; author?: 'Kimia' | 'Ramin'; createdAt: string; albumId?: string; photos?: string[]; kind?: 'memory' | 'food'; rating?: number }
export type CalendarEvent = { id: string; title: string; note: string; date: string; startAt?: string; timeZone?: string; createdAt: string }
export type WorkRecurrenceException = { skipped?: boolean; startTime?: string; endTime?: string; note?: string; movedTo?: string; timeZone?: string }
export type WorkRecurrence = { weekdays: number[]; until?: string; exceptions?: Record<string, WorkRecurrenceException> }
export type WorkOccurrenceExceptionInfo = { kind: 'moved' | 'changed' | 'merged'; fromDate?: string; toDate?: string }
export type WorkEvent = { id: string; date: string; owner: 'Kimia' | 'Ramin'; startTime: string; endTime: string; startAt?: string; endAt?: string; timeZone?: string; note: string; createdAt: string; recurrence?: WorkRecurrence; occurrenceDate?: string; occurrenceException?: WorkOccurrenceExceptionInfo }
export type PeriodCycle = { id: string; startDate: string; endDate: string; pmsDays: number; createdAt: string }
export type MusicTrack = { id: string; title: string; artist: string; mood: string; createdAt: string; sentDate?: string; memory: string; link?: string; lyrics?: string; author?: 'Kimia' | 'Ramin'; favorite?: boolean }
export type WheelItem = { id: string; category: 'surprise' | 'decision'; text: string }
export type Dispute = { id: string; topic: string; kimia: string; ramin: string; status: 'solved' | 'talking' | 'turns'; createdAt: string }
export type LocalState = { wheelItems?: WheelItem[]; disputes?: Dispute[]; moods: Mood[]; dreams: Dream[]; memories: Memory[]; albums?: MemoryAlbum[]; events?: CalendarEvent[]; music?: MusicTrack[]; deletedMusicIds?: string[]; deletedEventIds?: string[]; deletedDreamIds?: string[]; deletedMemoryIds?: string[]; deletedAlbumIds?: string[]; quizCustomQuestions?: QuizQuestion[]; quizResponses?: Record<string, Record<string, Partial<Record<'Kimia'|'Ramin', number>>>>; relationshipLogs?: RelationshipLog[]; workEvents?: WorkEvent[]; accountExpenses?: SharedExpense[]; shoppingItems?: ShoppingItem[]; trips?: SharedTrip[]; sharedMedia?: SharedMedia[]; timeCapsules?: TimeCapsule[]; letters?: LoveLetter[]; stickerSends?: StickerSend[]; giftOptions?: GiftOption[]; stickerTexts?: StickerTextVersion[]; customLoveCards?: CustomLoveCard[]; savedCardTexts?: SavedCardText[]; dailyTasks?: DailyTask[]; budgetEntries?: BudgetEntry[]; fhsaEntries?: FhsaEntry[]; fhsaGoal?: FhsaGoal; longingEnvelopes?: LongingEnvelope[]; falRecords?: FalRecord[]; mealRecords?: MealRecord[]; mealTimeSettings?: MealTimeSetting[]; careShare?: import('./care-support').CareShare; careIdeas?: import('./care-support').CareIdea[]; supportMessages?: import('./care-support').SupportMessage[]; albumSeasonModels?: Record<string,string>; albumPhotoFrame?: string; syncMeta?: SyncMeta; lastSyncedAt?: string; presence?: Partial<Record<'Kimia'|'Ramin', string>> }

// Sync bookkeeping stored inside the shared state. Times are epoch ms.
// modified: section → record id → last edit; deleted: section → record id → delete time;
// fields: top-level non-record field → last edit.
export type SyncMeta = { modified?: Record<string, Record<string, number>>; deleted?: Record<string, Record<string, number>>; fields?: Record<string, number> }

export type SharedExpense = { id:string; title:string; amount:number; currency:'تومان'|'CAD'|'USD'; date:string; note?:string; sourceType:'shopping'|'trip'|'trip-task'|'manual'; sourceId:string; sourceLabel:string; createdAt:string }
export type ShoppingItem = { id:string; title:string; category:string; priority:'necessary'|'nice'; price:number; currency:'تومان'|'CAD'|'USD'; note:string; bought:boolean; createdAt:string }
export type TripTask = { id:string; text:string; done:boolean; amount?:number; currency?:'تومان'|'CAD'|'USD' }
export type SharedTrip = { id:string; title:string; destination:string; dateRange:string; sourceDreamId?:string; checklist:TripTask[]; experiences:TripTask[]; budget:number; currency:'تومان'|'CAD'|'USD'; completed:boolean; createdAt:string }
export type SharedMedia = { id:string; kind:'فیلم'|'سریال'|'کتاب'; title:string; note?:string; status:'در نوبت'|'در حال تجربه'|'در حال دیدن یا خواندن'|'تمام‌شده'; kimiaRating:number; kimiaNote:string; raminRating:number; raminNote:string; createdAt:string }
export type TimeCapsule = { id:string; title:string; body:string; unlockDate:string; createdAt:string }

export type LoveLetter = { id:string; title:string; body:string; author:'Kimia'|'Ramin'; date:string; unlockDate?:string; photo?:string; voiceNoteUrl?:string; envelopeStyle?:'blush'|'lavender'; waxSeal?:'glass'|'rose'|'pearl'; envelopeModel?:string; sheetModel?:'rose'|'golomorgh'|'pastel'|'night'|'shiraz'|'snow'|'autumn'|'music'|'sky'|'gold'; writtenAt?:string; unlockAt?:string; signature?:string; signatureModel?:'rose'|'heart'|'golomorgh'|'music'|'blossom'|'ribbon'|'shiraz'|'gold'|'wax'|'satin'|'minimal'; createdAt:string }

// A sent sticker carries its image like a photo: imageHash points at
// the slimmed image blob in the couple's private Drive space (never
// base64 in shared state). stickerDef is a small metadata snapshot so
// the receiver's library can add the sticker and send it back.
export type StickerSendDef = { id:string; owner:'Kimia'|'Ramin'|'both'; category:string; emoji:string; labelFa:string; labelEn:string; captionFa:string; captionEn:string }
export type StickerSend = { id:string; stickerId:string; caption:string; author:'Kimia'|'Ramin'; gift?:boolean; artId?:string; owner?:'Kimia'|'Ramin'|'both'; background?:string; imageHash?:string; imageMime?:string; imageSize?:number; stickerDef?:StickerSendDef; createdAt:string }
// A card made in the card builder: sticker mood/art, editable text and
// background are shared as a record; the image itself stays in the
// private sticker vault and travels only when the card is sent.
export type CustomLoveCard = { id:string; owner:'Kimia'|'Ramin'|'both'; mood:string; artId?:string; captionFa:string; captionEn:string; background:string; author:'Kimia'|'Ramin'; createdAt:string; updatedAt:string }
export type SavedCardText = { id:string; text:string; author:'Kimia'|'Ramin'; createdAt:string }
// Scratch-gift option override/addition. Records matching a default sticker id
// edit or hide that default; custom records are new options. Synced as records.
export type GiftOption = { id:string; emoji?:string; labelFa?:string; labelEn?:string; captionFa?:string; captionEn?:string; hidden?:boolean; custom?:boolean; createdAt:string }

// One immutable version of the editable text under a love-card sticker.
// Every edit/reset is its own record, so concurrent edits from both
// phones merge as a union and no version is lost; the newest wins.
export type StickerTextVersion = { id:string; cardId:string; captionFa?:string; captionEn?:string; reset?:boolean; author?:'Kimia'|'Ramin'; createdAt:string; updatedAt:string }

export type TaskOwner = 'Kimia' | 'Ramin' | 'both'
export type DailyTask = { id: string; text: string; owner: TaskOwner; date: string; done: boolean; important?: boolean; createdAt: string; updatedAt?: string; doneAt?: string }
export type MealKind = 'breakfast' | 'lunch' | 'dinner'
export type MealRecord = { id: string; date: string; person: 'Kimia' | 'Ramin'; meal: MealKind; status?: 'eaten' | 'skipped'; snoozeUntil?: string; createdAt: string; updatedAt?: string }
export type MealTimeSetting = { id: 'Kimia' | 'Ramin'; breakfast: string; lunch: string; dinner: string; createdAt: string; updatedAt?: string }
// 1.0.353.0 — shared bank card: واریز/برداشت/پس‌انداز (قلک). 'saving'
// moves money from موجودی into the piggy, 'saving-withdrawal' brings it back.
// 1.0.351.0 — one unified fund («پولی که رامین فرستاده»): Ramin transfers
// money to Kimiya and she spends it on language, counseling or other
// things. Legacy 1.0.346.0 two-budget records (budget + kind 'session')
// are migrated in state-normalize; budget/category stay optional for that.
export type BudgetKind = 'language' | 'counseling'
export type FundCategory = 'language' | 'counseling' | 'other'
export type BudgetEntry = { id: string; budget?: BudgetKind; kind: 'deposit' | 'expense' | 'session' | 'saving' | 'saving-withdrawal' | 'tithe'; category?: FundCategory; categoryLabel?: string; amount: number; currency: 'تومان'|'CAD'|'USD'; date: string; by?: 'Kimia' | 'Ramin'; note?: string; createdAt: string; updatedAt?: string }
export type FhsaEntry = { id: string; amount: number; currency: 'تومان'|'CAD'|'USD'; date: string; note?: string; createdAt: string; updatedAt?: string }
export type FhsaGoal = { goal: number; currency: 'تومان'|'CAD'|'USD'; updatedAt?: string }
export type LongingEnvelope = { id: string; title: string; body: string; author: 'Kimia' | 'Ramin'; createdAt: string; openedAt?: string; openedBy?: 'Kimia' | 'Ramin' }

// 1.0.354.0 — «فال امروز ما» records: one per Tehran day, kept OUT of
// letters (legacy fal letters migrate here in state-normalize). The poem
// text is snapshotted so history stays stable if the poem list changes.
export type FalRecord = { id: string; date: string; poemIndex?: number; poemFa: string; poemEn?: string; reflectionFa?: string; reflectionEn?: string; author?: 'Kimia' | 'Ramin'; createdAt: string }
