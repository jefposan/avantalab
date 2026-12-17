type FiscalValidationIssue = {field?:string;code?:string;message?:string;statusCode?:string};
export function fiscalRecipientNotice(statusCode?: string | number): string | undefined;
export function fiscalSefazRejectionField(statusCode?: string | number): string;
export function fiscalRecipientCorrectionField(issue?: FiscalValidationIssue): '' | 'document' | 'stateRegistration' | 'stateRegistrationIndicator' | 'consumerFinal';
export function fiscalValidationTarget(issue?: FiscalValidationIssue): string;
export function fiscalValidationIssue<T extends {field?:string;code?:string;message?:string;statusCode?:string}>(issue:T,form?:{issueDate?:string;exitDate?:string}):T;
