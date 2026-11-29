export const fontChoices=[
 {value:'system',name:'Standard',font:"'Evola Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif"},
 {value:'outfit',name:'Modern',font:"'Evola Outfit',sans-serif"},
 {value:'rounded',name:'Soft Rounded',font:"'Evola Quicksand',sans-serif"},
 {value:'serif',name:'Inter',font:"'Evola Inter',-apple-system,BlinkMacSystemFont,sans-serif"},
 {value:'manrope',name:'Manrope',font:"'Evola Manrope',sans-serif"},
 {value:'dmSans',name:'DM Sans',font:"'Evola DM Sans',sans-serif"}
] as const;
export type FontStyle=typeof fontChoices[number]['value'];
export const fontScales={small:.94,standard:1,large:1.12,extra:1.24} as const;
