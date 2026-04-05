export type Tone = 'positive' | 'neutral' | 'warning'

export type DashboardStat = {
  label: string
  value: string
  delta: string
  note: string
  tone: Tone
}

export type CampaignRow = {
  title: string
  audience: string
  status: string
  revenue: string
  conversion: string
}

export type ScheduleItem = {
  time: string
  title: string
  owner: string
  status: string
}

export type TaskRow = {
  title: string
  due: string
  assignee: string
  priority: string
}

export type TranscriptEntry = {
  from: 'fan' | 'agent'
  text: string
  time: string
}

export type Conversation = {
  id: string
  fan: string
  segment: string
  preview: string
  time: string
  unread: number
  orderValue: string
  lastSeen: string
  tags: string[]
  transcript: TranscriptEntry[]
}

export type CreatorRow = {
  name: string
  platform: string
  status: string
  manager: string
  revenue: string
  responseRate: string
  activeFans: string
}

export type ContentCard = {
  title: string
  type: string
  assets: string
  updated: string
  state: string
  accent: string
}

export type AnalyticsBar = {
  label: string
  sent: number
  opened: number
  converted: number
}

export type WalletStat = {
  label: string
  value: string
  change: string
  helper: string
  tone: Tone
}

export type PayoutRow = {
  date: string
  creator: string
  destination: string
  amount: string
  status: string
}

export type SettingsItem = {
  key: string
  label: string
  description: string
  kind: 'toggle' | 'select' | 'text'
  value: string | boolean
  options?: string[]
}

export type SettingsGroup = {
  title: string
  description: string
  items: SettingsItem[]
}

export type FeatureModuleMetric = {
  label: string
  value: string
  detail: string
}

export type FeatureModuleRow = {
  title: string
  meta: string
  value: string
  status: string
}

export type FeatureModule = {
  intro: string
  metrics: FeatureModuleMetric[]
  queueTitle: string
  queueRows: FeatureModuleRow[]
  controlTitle: string
  controlRows: FeatureModuleRow[]
  notes: string[]
}

export const creatorAccounts = [
  { id: 'ns', name: 'Nova Sage', handle: '@nova', initials: 'NS', accent: '#3467ff', live: true },
  { id: 'vm', name: 'Vera Moon', handle: '@vera', initials: 'VM', accent: '#9b6bff', live: false },
  { id: 'ak', name: 'Ari Knox', handle: '@ari', initials: 'AK', accent: '#ff8b54', live: true },
  { id: 'sl', name: 'Sienna Lux', handle: '@sienna', initials: 'SL', accent: '#2ad4ac', live: false },
] as const

export const dashboardStats: DashboardStat[] = [
  {
    label: 'Net revenue',
    value: '$412.6k',
    delta: '+18.4%',
    note: 'vs last 30 days',
    tone: 'positive',
  },
  {
    label: 'Messages sent',
    value: '148,220',
    delta: '+12.1%',
    note: 'direct + mass messaging',
    tone: 'positive',
  },
  {
    label: 'Active fans',
    value: '18,942',
    delta: '+6.8%',
    note: 'across all creators',
    tone: 'positive',
  },
  {
    label: 'Reply time',
    value: '03m 48s',
    delta: '-14.0%',
    note: 'median first reply',
    tone: 'neutral',
  },
]

export const revenueTrend = [96, 108, 112, 128, 141, 156, 149, 164, 181, 194, 210, 222]

export const messageVolume = [58, 74, 69, 82, 88, 104, 112]

export const campaignRows: CampaignRow[] = [
  {
    title: 'Spring VIP Reactivation',
    audience: 'Dormant VIPs',
    status: 'Live',
    revenue: '$28.4k',
    conversion: '22.8%',
  },
  {
    title: 'New Subscriber Warmup',
    audience: '0-7 day fans',
    status: 'Queued',
    revenue: '$11.2k',
    conversion: '14.9%',
  },
  {
    title: 'PPV Upsell Ladder',
    audience: 'High spenders',
    status: 'Testing',
    revenue: '$43.7k',
    conversion: '28.3%',
  },
]

export const scheduleItems: ScheduleItem[] = [
  { time: '09:30', title: 'Mass message A/B review', owner: 'Vera Moon', status: 'Today' },
  { time: '11:00', title: 'Creator onboarding sync', owner: 'Agency lead', status: 'Today' },
  { time: '13:15', title: 'Vault batch upload', owner: 'Nova Sage', status: 'In progress' },
  { time: '17:00', title: 'Weekly payout lock', owner: 'Finance desk', status: 'Upcoming' },
]

export const taskRows: TaskRow[] = [
  {
    title: 'Finalize weekend promo copy',
    due: '2h left',
    assignee: 'Mila',
    priority: 'High',
  },
  {
    title: 'Approve 6 content bundles',
    due: 'Today',
    assignee: 'Content',
    priority: 'Medium',
  },
  {
    title: 'Review AI chatbot fallback prompts',
    due: 'Tomorrow',
    assignee: 'Ops',
    priority: 'Medium',
  },
  {
    title: 'Clean creator tags for CRM',
    due: 'Tomorrow',
    assignee: 'CRM',
    priority: 'Low',
  },
]

export const conversations: Conversation[] = [
  {
    id: 'fan-1',
    fan: 'Liam Carter',
    segment: 'High spender',
    preview: 'That custom set was perfect. Do you have a late-night bundle too?',
    time: '2m ago',
    unread: 3,
    orderValue: '$1,420',
    lastSeen: 'Online now',
    tags: ['VIP', 'Late-night', 'Upsell ready'],
    transcript: [
      { from: 'fan', text: 'Hey, the last PPV was amazing. Do you have a darker follow-up set?', time: '18:21' },
      { from: 'agent', text: 'I do. I can send a curated bundle with two exclusives and a voice note.', time: '18:23' },
      { from: 'fan', text: 'That sounds good. How much for the full bundle?', time: '18:24' },
      { from: 'agent', text: 'I can package it at $85 and include one unreleased clip.', time: '18:25' },
    ],
  },
  {
    id: 'fan-2',
    fan: 'Noah West',
    segment: 'Warm lead',
    preview: 'Can you remind me when the next drop goes live?',
    time: '14m ago',
    unread: 1,
    orderValue: '$382',
    lastSeen: 'Seen 7m ago',
    tags: ['Launch list', 'SMS opt-in'],
    transcript: [
      { from: 'fan', text: 'Can you remind me when the next drop goes live?', time: '17:40' },
      { from: 'agent', text: 'Absolutely. I can ping you 10 minutes before it lands.', time: '17:41' },
      { from: 'fan', text: 'Perfect, thank you.', time: '17:42' },
    ],
  },
  {
    id: 'fan-3',
    fan: 'Ethan Vale',
    segment: 'Churn risk',
    preview: 'I have not been around for a bit, what did I miss?',
    time: '49m ago',
    unread: 0,
    orderValue: '$910',
    lastSeen: 'Seen 18m ago',
    tags: ['Win-back', 'Promo'],
    transcript: [
      { from: 'fan', text: 'I have not been around for a bit, what did I miss?', time: '16:55' },
      { from: 'agent', text: 'A lot of new behind-the-scenes drops. I can send a catch-up pack if you want.', time: '16:57' },
      { from: 'fan', text: 'Yes, send me the best one.', time: '16:58' },
    ],
  },
  {
    id: 'fan-4',
    fan: 'Mason Gray',
    segment: 'New subscriber',
    preview: 'Just subscribed today. Where should I start?',
    time: '1h ago',
    unread: 2,
    orderValue: '$74',
    lastSeen: 'Online now',
    tags: ['Onboarding', 'Welcome flow'],
    transcript: [
      { from: 'fan', text: 'Just subscribed today. Where should I start?', time: '16:14' },
      { from: 'agent', text: 'Welcome in. I put together a starter collection and a voice intro for new fans.', time: '16:15' },
      { from: 'fan', text: 'That sounds fun.', time: '16:16' },
    ],
  },
]

export const creatorRows: CreatorRow[] = [
  {
    name: 'Nova Sage',
    platform: 'OnlyFans',
    status: 'Active',
    manager: 'Mila D.',
    revenue: '$126.8k',
    responseRate: '91%',
    activeFans: '5,420',
  },
  {
    name: 'Vera Moon',
    platform: 'Fansly',
    status: 'Active',
    manager: 'Kai R.',
    revenue: '$98.2k',
    responseRate: '88%',
    activeFans: '4,905',
  },
  {
    name: 'Ari Knox',
    platform: 'OnlyFans',
    status: 'Onboarding',
    manager: 'June F.',
    revenue: '$42.1k',
    responseRate: '83%',
    activeFans: '2,381',
  },
  {
    name: 'Sienna Lux',
    platform: 'Fansly',
    status: 'Paused',
    manager: 'Rae M.',
    revenue: '$37.4k',
    responseRate: '79%',
    activeFans: '1,927',
  },
  {
    name: 'Lola Hart',
    platform: 'OnlyFans',
    status: 'Active',
    manager: 'Mila D.',
    revenue: '$56.0k',
    responseRate: '86%',
    activeFans: '2,998',
  },
  {
    name: 'Niko Vale',
    platform: 'MYM',
    status: 'Review',
    manager: 'Ops',
    revenue: '$18.6k',
    responseRate: '74%',
    activeFans: '911',
  },
]

export const contentCards: ContentCard[] = [
  {
    title: 'Midnight Tease Bundle',
    type: 'PPV Collection',
    assets: '12 assets',
    updated: 'Updated 18m ago',
    state: 'Ready',
    accent: 'linear-gradient(135deg, #3467ff 0%, #1d3d9f 100%)',
  },
  {
    title: 'Soft Launch Starter Pack',
    type: 'Welcome Flow',
    assets: '8 assets',
    updated: 'Updated 1h ago',
    state: 'Scheduled',
    accent: 'linear-gradient(135deg, #9b6bff 0%, #5e35b1 100%)',
  },
  {
    title: 'VIP Retention Scripts',
    type: 'Text Templates',
    assets: '21 snippets',
    updated: 'Updated today',
    state: 'Live',
    accent: 'linear-gradient(135deg, #2ad4ac 0%, #178c71 100%)',
  },
  {
    title: 'Late Night Voice Notes',
    type: 'Audio Vault',
    assets: '14 files',
    updated: 'Updated today',
    state: 'Needs review',
    accent: 'linear-gradient(135deg, #ff8b54 0%, #b54a18 100%)',
  },
  {
    title: 'Anniversary Upsell Set',
    type: 'Promo Bundle',
    assets: '9 assets',
    updated: 'Updated yesterday',
    state: 'Ready',
    accent: 'linear-gradient(135deg, #ff5f84 0%, #b52a57 100%)',
  },
  {
    title: 'Top Spender Callback Prompts',
    type: 'AI Playbook',
    assets: '37 prompts',
    updated: 'Updated yesterday',
    state: 'Testing',
    accent: 'linear-gradient(135deg, #54b7ff 0%, #0e6aa9 100%)',
  },
]

export const analyticsBars: AnalyticsBar[] = [
  { label: 'Mon', sent: 68, opened: 51, converted: 19 },
  { label: 'Tue', sent: 74, opened: 57, converted: 24 },
  { label: 'Wed', sent: 71, opened: 55, converted: 22 },
  { label: 'Thu', sent: 88, opened: 67, converted: 29 },
  { label: 'Fri', sent: 94, opened: 73, converted: 31 },
  { label: 'Sat', sent: 82, opened: 65, converted: 27 },
]

export const walletStats: WalletStat[] = [
  {
    label: 'Available balance',
    value: '$72,430',
    change: '+$8,920',
    helper: 'cleared in the last 7 days',
    tone: 'positive',
  },
  {
    label: 'Pending payouts',
    value: '$18,660',
    change: '4 creators',
    helper: 'next release on Friday',
    tone: 'warning',
  },
  {
    label: 'Processing fees',
    value: '$6,280',
    change: '-3.2%',
    helper: 'blended gateway + transfer fees',
    tone: 'neutral',
  },
  {
    label: 'Chargebacks',
    value: '$1,140',
    change: '0.28%',
    helper: 'share of gross revenue',
    tone: 'neutral',
  },
]

export const payoutRows: PayoutRow[] = [
  {
    date: 'Mar 22, 2026',
    creator: 'Nova Sage',
    destination: 'Wise EUR',
    amount: '$18,420',
    status: 'Completed',
  },
  {
    date: 'Mar 22, 2026',
    creator: 'Vera Moon',
    destination: 'ACH USD',
    amount: '$15,870',
    status: 'Completed',
  },
  {
    date: 'Mar 23, 2026',
    creator: 'Ari Knox',
    destination: 'ACH USD',
    amount: '$8,910',
    status: 'Queued',
  },
  {
    date: 'Mar 23, 2026',
    creator: 'Sienna Lux',
    destination: 'Wise GBP',
    amount: '$6,400',
    status: 'Review',
  },
]

export const settingsGroups: SettingsGroup[] = [
  {
    title: 'Messaging automation',
    description: 'Defaults for campaign routing, AI assistant usage, and team assignment.',
    items: [
      {
        key: 'aiCopilot',
        label: 'Enable AI copilot',
        description: 'Draft smart replies and fill personalization blocks for agents.',
        kind: 'toggle',
        value: true,
      },
      {
        key: 'autoAssign',
        label: 'Auto assignment mode',
        description: 'Balance inbox load across available agents.',
        kind: 'select',
        value: 'Balanced',
        options: ['Balanced', 'Round robin', 'Manual only'],
      },
      {
        key: 'followUps',
        label: 'Follow-up cadence',
        description: 'Default schedule for non-responders in active campaigns.',
        kind: 'select',
        value: '12 hours',
        options: ['6 hours', '12 hours', '24 hours'],
      },
    ],
  },
  {
    title: 'Creator operations',
    description: 'Workspace-wide defaults for payouts, reports, and approval flows.',
    items: [
      {
        key: 'payoutCycle',
        label: 'Payout cycle',
        description: 'How often cleared balances are grouped and released.',
        kind: 'select',
        value: 'Weekly',
        options: ['Daily', 'Weekly', 'Bi-weekly'],
      },
      {
        key: 'approvalRequired',
        label: 'Require content approval',
        description: 'Hold scheduled vault content until a lead signs off.',
        kind: 'toggle',
        value: true,
      },
      {
        key: 'workspaceTimezone',
        label: 'Workspace time zone',
        description: 'Used for campaign schedules, reports, and payout batches.',
        kind: 'text',
        value: 'UTC +4 (Tbilisi)',
      },
    ],
  },
  {
    title: 'Security and access',
    description: 'Safeguards for the shared agency desktop and creator-level access.',
    items: [
      {
        key: 'sessionTimeout',
        label: 'Session timeout',
        description: 'Auto lock the workspace after inactivity.',
        kind: 'select',
        value: '30 minutes',
        options: ['15 minutes', '30 minutes', '60 minutes'],
      },
      {
        key: 'deviceTrust',
        label: 'Trusted devices only',
        description: 'Restrict sign-in to previously approved agency devices.',
        kind: 'toggle',
        value: false,
      },
      {
        key: 'notifyOnPayouts',
        label: 'Payout notifications',
        description: 'Send a summary notification whenever a payout batch is released.',
        kind: 'toggle',
        value: true,
      },
    ],
  },
]

export const featureModules: Record<string, FeatureModule> = {
  crm: {
    intro: 'Creator and fan relationship workspace with lifecycle segments, smart lists, and ownership context.',
    metrics: [
      { label: 'Tagged fans', value: '42,118', detail: 'across smart + manual lists' },
      { label: 'Hot leads', value: '1,284', detail: 'high-intent this week' },
      { label: 'Retention score', value: '78 / 100', detail: 'agency average' },
    ],
    queueTitle: 'Smart lists',
    queueRows: [
      { title: 'VIP Dormant', meta: 'No spend in 14 days', value: '184 fans', status: 'Active' },
      { title: 'New Subscribers', meta: '0-7 day cohort', value: '522 fans', status: 'Ready' },
      { title: 'Win-back Queue', meta: 'Expired or about to expire', value: '611 fans', status: 'Testing' },
    ],
    controlTitle: 'CRM actions',
    controlRows: [
      { title: 'Bulk tag sync', meta: 'Fan tags and creator tags', value: '3 jobs', status: 'Queued' },
      { title: 'Birthday automations', meta: 'Wish fans happy birthday', value: 'Enabled', status: 'Live' },
      { title: 'Specific lists import', meta: 'External fan list upload', value: 'Ready', status: 'Ready' },
    ],
    notes: [
      'Mirror real CRM filters with saved query presets and list ownership.',
      'Keep fan segmentation API-driven so message and report modules reuse the same cohort definitions.',
      'Treat creator tags and fan tags as separate taxonomies in the backend contract.',
    ],
  },
  campaigns: {
    intro: 'Promotion campaigns, source tracking, and growth experiments for paid acquisition and in-app funnels.',
    metrics: [
      { label: 'Live campaigns', value: '12', detail: '6 paid, 6 organic' },
      { label: 'Tracked spend', value: '$28.4k', detail: 'last 30 days' },
      { label: 'ROAS', value: '3.7x', detail: 'average paid source return' },
    ],
    queueTitle: 'Campaign pipeline',
    queueRows: [
      { title: 'Spring reacquisition', meta: 'Meta ads + creator links', value: '$8.7k', status: 'Live' },
      { title: 'VIP retargeting', meta: 'Dormant high spenders', value: '$6.1k', status: 'Testing' },
      { title: 'Profile promotion A/B', meta: 'OnlyFans funnel', value: '$3.4k', status: 'Queued' },
    ],
    controlTitle: 'Controls',
    controlRows: [
      { title: 'Source rules', meta: 'UTM and referral mapping', value: '14 rules', status: 'Active' },
      { title: 'Promo cost presets', meta: 'Default source costs', value: 'Synced', status: 'Ready' },
      { title: 'Attribution window', meta: 'First-touch vs blended', value: '7 days', status: 'Review' },
    ],
    notes: [
      'Keep campaign source, trial links, and tracking links under a shared growth domain model.',
      'Revenue attribution needs creator, source, and fan-level joins.',
      'The frontend should support cost editing inline for media buyers.',
    ],
  },
  massMessages: {
    intro: 'Broadcast workflows for OF mass messages, priority mass messages, and unsend logic.',
    metrics: [
      { label: 'Mass sends', value: '84', detail: 'last 7 days' },
      { label: 'Gross sales', value: '$63.8k', detail: 'mass-message attributable' },
      { label: 'Open rate', value: '71%', detail: 'best on Friday' },
    ],
    queueTitle: 'Mass message queues',
    queueRows: [
      { title: 'Weekend VIP Drop', meta: 'OnlyFans mass messages', value: '4,102 recipients', status: 'Live' },
      { title: 'Priority upsell ladder', meta: 'Top spenders only', value: '512 recipients', status: 'Testing' },
      { title: 'Unsend audit', meta: 'Auto-withdraw free or locked content', value: '2 rules', status: 'Active' },
    ],
    controlTitle: 'Mass message controls',
    controlRows: [
      { title: 'Senders selector', meta: 'Assign chatter or creator sender', value: '12 sender pools', status: 'Ready' },
      { title: 'Unsend settings', meta: 'Follow / auto unsend', value: 'Configured', status: 'Review' },
      { title: 'Sales settings', meta: 'Discounts and bundles', value: 'Healthy', status: 'Active' },
    ],
    notes: [
      'Mass messaging needs campaign-grade filters but creator-specific send rules.',
      'Model unsend states and audits explicitly so the UI can surface why a withdrawal happened.',
      'Support exports from the message dashboard without rebuilding the list query.',
    ],
  },
  smartMessages: {
    intro: 'Trigger-based automations for buyer flows, online fans, new fans, and subscription milestones.',
    metrics: [
      { label: 'Smart messages', value: '37', detail: 'active automations' },
      { label: 'Triggered today', value: '2,148', detail: 'all creators combined' },
      { label: 'Conversion uplift', value: '+14%', detail: 'vs baseline outreach' },
    ],
    queueTitle: 'Automation library',
    queueRows: [
      { title: 'Fans Come Online', meta: 'Messages fans when they come online', value: 'Enabled', status: 'Live' },
      { title: 'Birthday greeting', meta: 'Wish fans happy birthday', value: 'Enabled', status: 'Ready' },
      { title: 'Resubscribe flow', meta: 'Greet fans when they resubscribe', value: 'Draft', status: 'Testing' },
    ],
    controlTitle: 'Smart triggers',
    controlRows: [
      { title: 'Buyers segment', meta: 'Fans who purchased PPV', value: '12 cohorts', status: 'Active' },
      { title: 'Trigger priority', meta: 'Avoid overlap and spam', value: 'Healthy', status: 'Ready' },
      { title: 'Withdraw logic', meta: 'Terminate or retract messages', value: 'Configured', status: 'Review' },
    ],
    notes: [
      'Use composable trigger definitions so one fan event can route to multiple modules safely.',
      'Backend should expose dry-run previews for trigger audiences.',
      'A single automation store can feed Smart Messages and AI Chatbot flows.',
    ],
  },
  vaultPro: {
    intro: 'Vault Pro media collections, bundles, labels, and cross-creator script sharing.',
    metrics: [
      { label: 'Media assets', value: '1,842', detail: 'images, clips, audio, scripts' },
      { label: 'Collections', value: '96', detail: 'creator + campaign scoped' },
      { label: 'Ready bundles', value: '44', detail: 'sellable in chat and AI flows' },
    ],
    queueTitle: 'Vault collections',
    queueRows: [
      { title: 'VIP Midnight Bundle', meta: 'Media + voice note + scripts', value: '12 assets', status: 'Ready' },
      { title: 'New fan starter pack', meta: 'Onboarding collection', value: '8 assets', status: 'Active' },
      { title: 'Content steering set', meta: 'Tagged by persona', value: '27 assets', status: 'Review' },
    ],
    controlTitle: 'Vault operations',
    controlRows: [
      { title: 'Label sources', meta: 'Content tags and labels', value: '31 labels', status: 'Active' },
      { title: 'Bulk uploads', meta: 'Source upload and complete upload', value: 'Healthy', status: 'Ready' },
      { title: 'Cross-share scripts', meta: 'Share with other creators', value: 'Enabled', status: 'Live' },
    ],
    notes: [
      'Keep vault items normalized so AI chatbot bundles can reference media without duplication.',
      'Support hidden/release-form states for platform-specific distribution.',
      'Frontend will benefit from an asset detail drawer instead of modal-only workflows.',
    ],
  },
  aiChatbot: {
    intro: 'AI chatbot control center with creator credits, bundle selling, reports, and safety switches.',
    metrics: [
      { label: 'Active chatbots', value: '9', detail: 'creator-scoped' },
      { label: 'Credits used', value: '12.4k', detail: 'last billing cycle' },
      { label: 'Bundle sales', value: '$18.9k', detail: 'AI-driven upsells' },
    ],
    queueTitle: 'Chatbot roster',
    queueRows: [
      { title: 'Nova Sage bot', meta: 'Late-night persona', value: 'Activated', status: 'Live' },
      { title: 'Vera Moon bot', meta: 'Warm-lead closer', value: 'Draft update', status: 'Testing' },
      { title: 'Ari Knox bot', meta: 'Needs creator credits', value: 'Paused', status: 'Review' },
    ],
    controlTitle: 'Chatbot controls',
    controlRows: [
      { title: 'Bundle selling', meta: 'Sell bundles to fans', value: 'Enabled', status: 'Active' },
      { title: 'Persona settings', meta: 'Purpose and tone', value: 'Healthy', status: 'Ready' },
      { title: 'Human escalation', meta: 'Action needed fallback', value: 'Configured', status: 'Queued' },
    ],
    notes: [
      'Chatbot settings should be creator-scoped but inherit agency defaults.',
      'Expose reports for credits, conversions, and escalation counts in one backend surface.',
      'Bundle inventory can be shared with Vault Pro to avoid duplicate media modeling.',
    ],
  },
  employees: {
    intro: 'Employee management, chatter performance, shift schedules, and role settings.',
    metrics: [
      { label: 'Employees', value: '28', detail: '11 on chatter role' },
      { label: 'Clocked in', value: '16', detail: 'current active shift count' },
      { label: 'Coverage', value: '92%', detail: 'scheduled creator coverage' },
    ],
    queueTitle: 'Team operations',
    queueRows: [
      { title: 'Shift schedule', meta: 'Employees - Shift schedule', value: '7 creators covered', status: 'Active' },
      { title: 'Create shift', meta: 'Assign employees to creators', value: '3 pending edits', status: 'Review' },
      { title: 'Role settings', meta: 'Chatter-only filters', value: 'Updated', status: 'Ready' },
    ],
    controlTitle: 'Employee controls',
    controlRows: [
      { title: 'Manage employees', meta: 'Add, deactivate, resend invite', value: 'Healthy', status: 'Active' },
      { title: 'Creator assignment', meta: 'Employee by creator mapping', value: '28 links', status: 'Ready' },
      { title: 'Tip read queue', meta: 'Agency tip alerts', value: '4 unread', status: 'Queued' },
    ],
    notes: [
      'Employees and shifts should reuse creator ownership objects from the CRM module.',
      'Shift history needs a schedule + attendance model instead of flat lists.',
      'Reports should key off employee IDs rather than names to keep exports stable.',
    ],
  },
  creatorReports: {
    intro: 'Creator reports, earnings summaries, creator statistics, and performance views.',
    metrics: [
      { label: 'Gross revenue', value: '$412.6k', detail: 'current 30-day window' },
      { label: 'Top creator', value: 'Nova Sage', detail: '$126.8k generated' },
      { label: 'Creator growth', value: '+11.2%', detail: 'new fans and spend' },
    ],
    queueTitle: 'Report views',
    queueRows: [
      { title: 'Overview', meta: 'Creator reports - Overview', value: 'Healthy', status: 'Active' },
      { title: 'Creator performance', meta: 'Creator Reports - Creator Performance', value: 'Updated', status: 'Ready' },
      { title: 'Earnings summary', meta: 'Creator earnings overview', value: 'Syncing', status: 'Queued' },
    ],
    controlTitle: 'Export surfaces',
    controlRows: [
      { title: 'Statistics export', meta: 'creator_statistics_download', value: 'CSV', status: 'Ready' },
      { title: 'Earnings v2', meta: 'creator_earnings_v2', value: 'Live', status: 'Active' },
      { title: 'Wallet drilldown', meta: 'creator/earnings/wallet', value: 'Connected', status: 'Review' },
    ],
    notes: [
      'Creator reports should share filters with CRM and campaign modules.',
      'Build chart surfaces around server-ready aggregation payloads instead of client math.',
      'Exports need to mirror on-screen filters exactly.',
    ],
  },
  employeeReports: {
    intro: 'Employee activity, sales, performance comparisons, and chatter efficiency reporting.',
    metrics: [
      { label: 'Replies sent', value: '18,420', detail: 'current week' },
      { label: 'Sales from chat', value: '$94.3k', detail: 'employee-attributed' },
      { label: 'Avg handle time', value: '4m 12s', detail: 'by employee' },
    ],
    queueTitle: 'Employee report views',
    queueRows: [
      { title: 'Overview', meta: 'Employee reports - Overview', value: 'Healthy', status: 'Active' },
      { title: 'Employee performance', meta: 'Employee Reports - Employee Performance', value: 'Updated', status: 'Ready' },
      { title: 'Comparison mode', meta: 'Select up to three employees', value: 'Enabled', status: 'Testing' },
    ],
    controlTitle: 'Reporting controls',
    controlRows: [
      { title: 'Daily numbers', meta: 'Display daily numbers for each employee', value: 'On', status: 'Active' },
      { title: 'By creator split', meta: 'Performance by creator', value: 'Ready', status: 'Ready' },
      { title: 'Export employee stats', meta: 'employee_statistics_download', value: 'CSV', status: 'Queued' },
    ],
    notes: [
      'Shift data and employee attribution need to align or the UI will show misleading results.',
      'Comparison views work best with normalized time windows and creator filters.',
      'This module should power coaching workflows later.',
    ],
  },
  fansReports: {
    intro: 'Fan reports, traffic source trends, retention, top fans, and purchased-count reporting.',
    metrics: [
      { label: 'Active fans', value: '18,942', detail: 'across all active creators' },
      { label: 'Retention', value: '67%', detail: 'subscription kept rate' },
      { label: 'Top fan spend', value: '$4,820', detail: 'highest spender in window' },
    ],
    queueTitle: 'Fans report views',
    queueRows: [
      { title: 'Fan retention', meta: 'analysis/fans/fan-retention_v2', value: 'Updated', status: 'Ready' },
      { title: 'Top fans', meta: 'analysis/fans/topfans_v2', value: 'Healthy', status: 'Active' },
      { title: 'Traffic source', meta: 'analysis/fans/traffic-source_v2', value: 'Live', status: 'Testing' },
    ],
    controlTitle: 'Audience controls',
    controlRows: [
      { title: 'Specific lists', meta: 'Fans and cohort selection', value: '12 saved lists', status: 'Active' },
      { title: 'Growth & trends', meta: 'New fans and total fans', value: 'Available', status: 'Ready' },
      { title: 'Purchased count', meta: 'Fans who spent money', value: '3 exports', status: 'Queued' },
    ],
    notes: [
      'Fans reports should reuse campaign source attribution so traffic-source views stay consistent.',
      'Top fans and growth views need identical creator and date filters.',
      'This area is ideal for cohort charts once the backend is ready.',
    ],
  },
  messageDashboard: {
    intro: 'Message dashboard for direct messages, OF mass messages, unsend metrics, and exports.',
    metrics: [
      { label: 'Direct messages', value: '148,220', detail: 'last 30 days' },
      { label: 'Mass sales', value: '$63.8k', detail: 'OF + priority mass messages' },
      { label: 'Unsend rate', value: '2.1%', detail: 'free + locked content withdrawal' },
    ],
    queueTitle: 'Dashboard sections',
    queueRows: [
      { title: 'Direct Messages', meta: 'Message dashboard - Direct Messages', value: 'Live', status: 'Active' },
      { title: 'OF Mass Messages', meta: 'Message Dashboard - OF Mass Messages', value: 'Updated', status: 'Ready' },
      { title: 'Unsend', meta: 'Message Dashboard - Unsend', value: '4 rules', status: 'Review' },
    ],
    controlTitle: 'Exports and checks',
    controlRows: [
      { title: 'Export apply', meta: 'message-dashboard/export/apply', value: 'Queued', status: 'Queued' },
      { title: 'Task check export', meta: 'employee/task-check', value: 'Healthy', status: 'Active' },
      { title: 'Sales breakdown', meta: 'Priority and OF message sales', value: 'Ready', status: 'Testing' },
    ],
    notes: [
      'Keep message dashboard filters centralized so exports and widgets share one query state.',
      'A combined endpoint for direct + mass metrics will simplify the UI greatly.',
      'Mass-message and unsend states should be drillable to the underlying send jobs.',
    ],
  },
  affiliates: {
    intro: 'Affiliate and referral surfaces for invite links, billing share, and performance tracking.',
    metrics: [
      { label: 'Affiliate links', value: '24', detail: 'active invite/share links' },
      { label: 'Partner revenue', value: '$14.2k', detail: 'current month' },
      { label: 'Conversion', value: '12.8%', detail: 'invite to paid outcome' },
    ],
    queueTitle: 'Affiliate surfaces',
    queueRows: [
      { title: 'Invitation billing', meta: 'affiliate invitation billing page', value: 'Healthy', status: 'Active' },
      { title: 'Share invite links', meta: 'affiliate/share/invite/links', value: '24 links', status: 'Ready' },
      { title: 'Partner detail', meta: 'affiliate/detail', value: 'Updated', status: 'Testing' },
    ],
    controlTitle: 'Affiliate controls',
    controlRows: [
      { title: 'Copy link views', meta: 'Affiliates - Copy Link', value: 'Enabled', status: 'Active' },
      { title: 'Commission stats', meta: 'commission/stats', value: 'Ready', status: 'Ready' },
      { title: 'Billing share config', meta: 'account/token/exchange/affiliate', value: 'Connected', status: 'Review' },
    ],
    notes: [
      'Affiliates can share much of the campaign/tracking data model.',
      'Keep invite link generation and commission analytics as separate API concerns.',
      'This module should eventually share filters with Wallet and Campaigns.',
    ],
  },
}
