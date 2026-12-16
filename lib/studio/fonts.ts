export type StudioFont={id:string;name:string;url:string;variable:boolean}
export const fontAccept='.ttf,.otf,.woff,.woff2'
export const maxFontBytes=5*1024*1024
export const fontFamily=(id:string)=>'StudioFont_'+id.replace(/-/g,'')
export const fontValue=(id:string)=>fontFamily(id)+', sans-serif'
export function fontFaceCss(fonts:StudioFont[]=[]){
 return fonts.filter(font=>/^[a-f0-9-]{36}$/i.test(font.id)&&font.url===`/api/studio/media/${font.id}`).map(font=>`@font-face{font-family:${fontFamily(font.id)};src:url("${font.url}");font-display:swap;font-style:normal;font-weight:${font.variable?'100 900':'400'};}`).join('')
}
