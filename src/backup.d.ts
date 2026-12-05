import type { AppState } from "./domain";
export function validateState(data:unknown):data is AppState;
export function readBackup(file:File):Promise<AppState>;
export function exportBackup(data:AppState):void;
export function readBackupDetails(file:File):Promise<{data:AppState;exportedAt:string|null;version:number|null}>;
export function backupSummary(data:AppState):{activities:number;completions:number;challenges:number};
export function progressCsv(data:AppState):string;
export function exportProgress(data:AppState):void;
