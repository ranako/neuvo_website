export const services = [
  { id: 'video', label: 'Video', title: 'Video & Motion', description: 'Editing, storytelling, and motion for your next release.', estimated: true,
    features: ['Footage editing', 'Color and audio cleanup', 'Platform-ready exports', 'Captions', 'Motion titles', 'Sound design', 'Custom animation', 'Multiple formats', 'Campaign delivery'],
    prices: [15000, 50000, 150000], descriptions: ['A focused video edit', 'A polished production', 'A complete video campaign'], included: [4, 7, 9] },
  { id: 'web', label: 'Web Development', title: 'Web Development', description: 'Responsive websites built around your business.', estimated: true,
    features: ['Responsive development', 'Core page build', 'Contact forms', 'Performance basics', 'CMS integration', 'Custom interactions', 'Analytics setup', 'Complex integrations', 'Launch support'],
    prices: [20000, 60000, 150000], descriptions: ['A focused business website', 'A custom CMS website', 'An integrated web platform'], included: [4, 7, 9] },
  { id: 'uiux', label: 'UI/UX Design', title: 'UI/UX Design', description: 'User-centered interfaces that convert', estimated: false,
    features: ['Core user flows', 'Wireframes', 'Basic UI kit', 'Mobile-first design', 'Design system', 'UX research', 'Micro-interactions', 'Multi-platform design', 'Developer handoff'],
    prices: [50500, 150500, 450500], descriptions: ['Optimized for budget', 'Optimized for large projects', 'Research-driven UX at scale'], included: [4, 7, 9] },
  { id: 'brand', label: 'Brand Design', title: 'Brand Design', description: 'A clear identity, made to be remembered.', estimated: true,
    features: ['Brand discovery', 'Logo direction', 'Color palette', 'Typography selection', 'Brand guidelines', 'Brand applications', 'Social templates', 'Brand strategy', 'Launch assets'],
    prices: [8000, 25000, 75000], descriptions: ['The identity essentials', 'A complete visual identity', 'A strategic brand system'], included: [4, 7, 9] },
  { id: 'graphic', label: 'Graphic', title: 'Graphic Design', description: 'Thoughtful visuals for your brand and campaigns.', estimated: true,
    features: ['Creative brief', 'Visual concepts', 'Digital artwork', 'Export-ready files', 'Collateral set', 'Social templates', 'Campaign adaptations', 'Packaging artwork', 'Multi-format campaign assets'],
    prices: [1500, 8000, 20000], descriptions: ['A single design piece', 'A coordinated design set', 'A full creative campaign'], included: [4, 7, 9] },
] as const
export type ServiceId = typeof services[number]['id']
