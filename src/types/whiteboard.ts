export type WhiteboardMode = 'ask' | 'create_itinerary' | 'create_checklist';
export type WhiteboardRuntimeMode = 'ai' | 'mock';

export interface WhiteboardBoardContext {
  title: string;
  source: string;
  collectionName: string;
  intent: string;
  stylePreference: string[];
}

export interface WhiteboardNote {
  id: string;
  title: string;
  author: string;
  date: string;
  collectedAt: string;
  collection: '东京' | '默认收藏夹';
  source: 'saved' | 'unclassified' | 'recommended';
  tags: string[];
  location?: string;
  summary: string;
  usefulDetails: string[];
  comments: string[];
  image?: string;
}

export interface WhiteboardGenerateRequest {
  mode: WhiteboardMode;
  runtimeMode?: WhiteboardRuntimeMode;
  question: string;
  boardContext: WhiteboardBoardContext;
  notes: WhiteboardNote[];
}

export type WhiteboardSourceType = 'saved_note' | 'unclassified_note' | 'comment';

export interface WhiteboardSource {
  id: string;
  type: WhiteboardSourceType;
  noteId: string;
  title: string;
  quote: string;
  usedFor: string[];
}

export type WhiteboardCardType = 'route' | 'insight' | 'warning' | 'note_group';

export interface WhiteboardCardPayload {
  locations?: string[];
  warnings?: string[];
  noteIds?: string[];
  tips?: string[];
}

export interface WhiteboardCard {
  id: string;
  cardType: WhiteboardCardType;
  title: string;
  description: string;
  tags: string[];
  sourceIds: string[];
  priority: number;
  payload: WhiteboardCardPayload;
}

export interface WhiteboardMainAnswer {
  title: string;
  summary: string;
}

export interface WhiteboardChecklistSection {
  title: string;
  items: string[];
}

export interface WhiteboardChecklist {
  title: string;
  summary: string;
  tags: string[];
  sections: WhiteboardChecklistSection[];
}

export interface WhiteboardAskResponse {
  type: 'ask';
  mainAnswer: WhiteboardMainAnswer;
  tags: string[];
  sources: WhiteboardSource[];
  cards: WhiteboardCard[];
}

export interface WhiteboardItineraryDay {
  day: number;
  title: string;
  theme: string;
  route: string[];
  description: string;
  warnings: string[];
  sourceIds: string[];
  missingInfo: string[];
}

export interface WhiteboardItinerary {
  title: string;
  days: WhiteboardItineraryDay[];
}

export interface WhiteboardCreateItineraryResponse {
  type: 'create_itinerary';
  mainAnswer: WhiteboardMainAnswer;
  tags: string[];
  sources: WhiteboardSource[];
  cards: WhiteboardCard[];
  itinerary: WhiteboardItinerary;
}

export interface WhiteboardCreateChecklistResponse {
  type: 'create_checklist';
  mainAnswer: WhiteboardMainAnswer;
  tags: string[];
  sources: WhiteboardSource[];
  checklist: WhiteboardChecklist;
}

export type WhiteboardResponse =
  | WhiteboardAskResponse
  | WhiteboardCreateItineraryResponse
  | WhiteboardCreateChecklistResponse;

export interface WhiteboardMessage {
  id: string;
  mode: WhiteboardMode;
  question: string;
  response: WhiteboardResponse;
}
