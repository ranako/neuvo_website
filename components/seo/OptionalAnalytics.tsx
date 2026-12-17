/** No script or tracking request is emitted until the owner explicitly opts in. */
export function OptionalAnalytics(){
  const id=process.env.GA4_MEASUREMENT_ID
  if(process.env.ENABLE_GA4!=='true'||!id||!/^G-[A-Z0-9]{5,20}$/.test(id))return null
  return <><script async src={`https://www.googletagmanager.com/gtag/js?id=${id}`}/>
    <script id="ga4-configuration" dangerouslySetInnerHTML={{__html:`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config',${JSON.stringify(id)});`}}/></>
}
