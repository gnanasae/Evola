import type { AppState } from "./domain";
export function validateState(data:unknown):data is AppState;
export function readBackup(file:File):Promise<AppState>;
export function exportBackup(data:AppState):void;
