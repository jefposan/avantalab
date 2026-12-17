export const NFE_DANFE_REFERENCE: string;
export const NFE_DANFE_MAX_ITEMS: number;
export function nfeDanfeFileName(accessKey: unknown): string;
export function nfeDanfeLogoPlacement(imageWidth: number, imageHeight: number): { bottomMm: number; x: number; y: number; continuationY: number; width: number; height: number };
export function buildNfeDanfe(options?: { processedXml?: string; expectedAccessKey?: string; expectedEnvironment?: "homologacao" | "producao"; sampleMode?: boolean; logoBottomMm?: number | null }): { valid: boolean; errors: Array<{ code: string; field: string; message: string }>; pdf: Uint8Array; fileName: string; pageCount: number; accessKey: string; protocolNumber?: string; sampleMode: boolean; xmlReturned: false };
