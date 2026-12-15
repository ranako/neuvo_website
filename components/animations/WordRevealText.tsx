'use client'
import { createContext,type ReactNode } from 'react'

// React must own the word spans so Studio can safely update their text.
export const WordRevealContext=createContext(false)
export function WordRevealScope({children}:{children:ReactNode}){
 return <WordRevealContext.Provider value>{children}</WordRevealContext.Provider>
}
export function WordRevealText({text,studioId}:{text:string;studioId?:string}){
 return <>{text.split(/(\s+)/).filter(Boolean).map((token,index)=>/^\s+$/.test(token)?token:<span className="founder-word-mask" key={index} data-studio-id={studioId} data-studio-kind={studioId?'text':undefined}><span className="founder-word">{token}</span></span>)}</>
}
