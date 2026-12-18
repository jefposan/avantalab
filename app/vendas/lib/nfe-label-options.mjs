export const DANFE_LABEL_FORMATS = Object.freeze({
  '100x100': Object.freeze([100, 100]),
  '100x150': Object.freeze([100, 150]),
  '125x150': Object.freeze([125, 150]),
});

export function allowsDanfeLabelFormat(format, accessKey) {
  return Object.hasOwn(DANFE_LABEL_FORMATS, format) && (!/[A-Z]/.test(accessKey) || format === '125x150');
}

export function normalizeDanfeLabelOptions(value) {
  if (!value || !Object.hasOwn(DANFE_LABEL_FORMATS, value.format)
    || [value.showTotal, value.showItems, value.showItemValues].some(option => typeof option !== 'boolean')) return null;
  return {
    format: value.format,
    showTotal: value.showTotal,
    showItems: value.showItems,
    showItemValues: value.showItems && value.showItemValues,
  };
}
