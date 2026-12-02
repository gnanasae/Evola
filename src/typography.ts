export const fontChoices=[
 {value:'system',name:'Standard',font:"'Evola Outfit',-apple-system,BlinkMacSystemFont,sans-serif"},
 {value:'classic',name:'Classic serif',font:"Georgia,'Times New Roman',serif"},
 {value:'handwritten',name:'Handwritten',font:"'Segoe Print','Bradley Hand',cursive"},
 {value:'mono',name:'Monospace',font:"'SFMono-Regular',Consolas,'Courier New',monospace"}
] as const;
export type FontStyle=typeof fontChoices[number]['value'];
export const fontScales={small:.94,standard:1,large:1.12,extra:1.24} as const;
