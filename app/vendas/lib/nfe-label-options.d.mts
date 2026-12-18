export type DanfeLabelFormat = '100x100' | '100x150' | '125x150';
export type DanfeLabelOptions = { format: DanfeLabelFormat; showTotal: boolean; showItems: boolean; showItemValues: boolean };
export const DANFE_LABEL_FORMATS: Readonly<Record<DanfeLabelFormat, readonly [number, number]>>;
export function allowsDanfeLabelFormat(format: string, accessKey: string): boolean;
export function normalizeDanfeLabelOptions(value: unknown): DanfeLabelOptions | null;
