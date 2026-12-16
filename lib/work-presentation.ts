const PROJECT_SURFACES:Record<string,string>={'move-on':'#210343','vapor-verse':'#010109','encurn-studio':'#64c0e5','medontime':'#b1d8ff','paytm':'#0059ff','beanstalk':'#f56c0e','tarang':'#7573f2','rnkd':'#020202'}
export const WORK_NOTES:Record<string,string>={
 'move-on':'A compact symbol, explored through contrast and repetition.',
 'medontime':'A healthcare identity across interfaces and applications.',
 'paytm':'A familiar wordmark with a bold digital presence.',
 'vapor-verse':'A sharp visual contrast between symbol and wordmark.',
 'encurn-studio':'An expressive studio identity with a clear graphic voice.',
 'beanstalk':'A geometric mark, explored through colour and scale.',
 'tarang':'Visual rhythm and an expressive digital presence.',
 'rnkd':'An identity exploration built around strong letterforms.',
}

export const WORK_SURFACES:Record<string,string>=Object.fromEntries(Object.entries(PROJECT_SURFACES).map(([slug,color])=>[slug,`var(--studio-project-${slug},${color})`]))
