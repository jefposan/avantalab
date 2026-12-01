export const COMMERCIAL_ORDER_WORKFLOW_REQUEST_TYPE: 'AVANTALAB_VENDAS_ORDER_WORKFLOW_REQUEST_V1';
export const COMMERCIAL_ORDER_WORKFLOW_RESPONSE_TYPE: 'AVANTALAB_VENDAS_ORDER_WORKFLOW_RESPONSE_V1';
export function createCommercialOrderWorkflowRequest(input?: Record<string, any>): Readonly<Record<string, any>> | null;
export function parseCommercialOrderWorkflowResponse(data: unknown): Readonly<Record<string, any>> | null;
export function isCommercialOrderVersionConflict(code?: string): boolean;
