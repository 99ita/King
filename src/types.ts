export type ContractId =
  | 'vasas'
  | 'copas'
  | 'reis'
  | 'rainhas'
  | 'reiCopas'
  | 'ultimasVasas'
  | 'positiva1'
  | 'positiva2'
  | 'positiva3'
  | 'positiva4';

export type Phase = 'negative' | 'positive';

export interface ContractDef {
  id: ContractId;
  label: string;
  phase: Phase;
  maxTotal: number;
  unitCount: number;
  pointsPerUnit: number;
  description: string;
}

export type PlayerIndex = 0 | 1 | 2 | 3;

export type GameVariant = 'classic' | 'auction';

export type AuctionType = 'positive' | 'nulls';

export interface AuctionInfo {
  hadAuction: boolean;
  winnerId: number | null;
  auctionType: AuctionType;
  vasasPromised: number;
  beneficiaryId: number;
}

export type ContractResult = {
  contractId: ContractId;
  scores: [number, number, number, number];
  auction?: AuctionInfo;
};

export type GamePhase = 'setup' | 'playing' | 'finished';

export interface GameState {
  gamePhase: GamePhase;
  players: [string, string, string, string];
  results: ContractResult[];
  activeContractIndex: number;
  darkMode: boolean;
  variant: GameVariant;
}
