export type AlbumRecord = {
  id: string;
  name: string;
  createdAt: number;
  coverPhotoId?: string;
  photoIds: string[];
};

export type PhotoRecord = {
  id: string;
  _id?: string;
  albumId?: string;
  name: string;
  tags: string[];
  faces: string[];
  createdAt: number;
  encryptedBlob: string;
  iv: string;
  hash: string;
};

export type JournalEntryRecord = {
  id: string;
  _id?: string;
  encryptedContent: string;
  iv: string;
  mood?: string | null;
  stickers?: string[];
  createdAt: number;
  hash: string;
};

export type EvidenceRecord = {
  id: string;
  _id?: string;
  type: string;
  name: string;
  encryptedBlob: string;
  iv: string;
  createdAt: number;
  tamperHash: string;
  hidden: boolean;
};

export type SettingsRecord = {
  id: string;
  passphraseHash: string;
  pin?: string;
  decoyMode?: boolean;
  panicGesture?: string;
  onboardingComplete: boolean;
};

export type LocalSchema = {
  albums: AlbumRecord;
  photos: PhotoRecord;
  journalEntries: JournalEntryRecord;
  evidence: EvidenceRecord;
  settings: SettingsRecord;
};

export const schema: { [K in keyof LocalSchema]: true } = {
  albums: true,
  photos: true,
  journalEntries: true,
  evidence: true,
  settings: true,
};
