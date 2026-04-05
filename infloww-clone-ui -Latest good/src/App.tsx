import { useMemo, useState } from 'react'
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  Bell,
  Bot,
  CircleHelp,
  ChevronDown,
  CircleDollarSign,
  Clock3,
  CreditCard,
  ExternalLink,
  FileText,
  FolderKanban,
  Globe2,
  Landmark,
  LayoutDashboard,
  Lock,
  Menu,
  MessageSquareText,
  Plus,
  Search,
  Send,
  Settings2,
  ShieldCheck,
  Sparkles,
  Trophy,
  UsersRound,
  Wallet,
  type LucideIcon,
} from 'lucide-react'
import {
  HashRouter,
  Link,
  NavLink,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom'
import {
  analyticsBars,
  campaignRows,
  contentCards,
  conversations,
  creatorAccounts,
  creatorRows,
  dashboardStats,
  payoutRows,
  revenueTrend,
  scheduleItems,
  settingsGroups,
  taskRows,
  featureModules,
  type Conversation,
  type SettingsItem,
  type Tone,
  type WalletStat,
} from './mockData'
import inflowwWordmark from './assets/infloww/infloww.png'
import messageToolbarLogo from './assets/infloww/messages/toolbar-logo.svg'
import messageSearchIcon from './assets/infloww/messages/fans-search.svg'
import messageHomeIcon from './assets/infloww/messages/msg-home.svg'
import messageHomeActiveIcon from './assets/infloww/messages/msg-home-active.svg'
import messageNoticeIcon from './assets/infloww/messages/msg-notice.svg'
import messageNoticeActiveIcon from './assets/infloww/messages/msg-notice-active.svg'
import messageTabAllIcon from './assets/infloww/messages/msg-tab-all.svg'
import messageTabAllActiveIcon from './assets/infloww/messages/msg-tab-all-active.svg'
import messageSendIcon from './assets/infloww/messages/icon-send.svg'
import messageMsgIcon from './assets/infloww/messages/icon-msg.svg'
import messageHotIcon from './assets/infloww/messages/icon-hot.svg'
import messageDollarIcon from './assets/infloww/messages/icon-dollar.svg'
import messageBackIcon from './assets/infloww/messages/fans-back.svg'
import messageChatAddIcon from './assets/infloww/messages/fans-chat-add.svg'
import messageChatCloseIcon from './assets/infloww/messages/fans-chat-close.svg'
import messageHotAvatar from './assets/infloww/messages/hot.svg'
import messageNewAvatar from './assets/infloww/messages/new.svg'
import messageOffAvatar from './assets/infloww/messages/off.svg'
import messageSnowAvatar from './assets/infloww/messages/snow.svg'
import messageSendListIcon from './assets/infloww/messages/send-list.svg'
import messageSendChatIcon from './assets/infloww/messages/send-chat.svg'
import messageVideoIcon from './assets/infloww/messages/video-icon.svg'
import messageImageIcon from './assets/infloww/messages/img-icon.svg'
import messageEmojiIcon from './assets/infloww/messages/icon-emoji.svg'
import messageToolbarCloseIcon from './assets/infloww/messages/toolbar-close.svg'
import './index.css'
import './accountManager.css'
import AccountManagerPage from './components/AccountManagerPage'

type NavItem = {
  path: string
  label: string
  icon: LucideIcon
  badge?: string
}

const sidebarSections: Array<{ label: string; items: NavItem[] }> = [
  {
    label: 'Overview',
    items: [
      { path: '/home', label: 'Home', icon: LayoutDashboard },
      { path: '/accounts', label: 'Accounts', icon: Globe2 },
      { path: '/of-manager', label: 'OF Manager', icon: Send },
      { path: '/crm', label: 'CRM', icon: UsersRound },
      { path: '/campaigns', label: 'Campaigns', icon: ArrowUpRight },
      { path: '/growth', label: 'Growth', icon: ArrowUpRight },
    ],
  },
  {
    label: 'Messaging',
    items: [
      { path: '/messages', label: 'Messages', icon: MessageSquareText, badge: '12' },
      { path: '/mass-messages', label: 'Mass messages', icon: Send },
      { path: '/smart-messages', label: 'Smart Messages', icon: Sparkles },
      { path: '/vault-pro', label: 'Vault Pro', icon: FolderKanban },
      { path: '/ai-chatbot', label: 'AI chatbot', icon: Bot },
    ],
  },
  {
    label: 'Team',
    items: [
      { path: '/creators', label: 'Creators', icon: UsersRound },
      { path: '/employees', label: 'Employees', icon: UsersRound },
    ],
  },
  {
    label: 'Reports',
    items: [
      { path: '/creator-reports', label: 'Creator reports', icon: BarChart3 },
      { path: '/employee-reports', label: 'Employee reports', icon: BarChart3 },
      { path: '/fans-reports', label: 'Fans reports', icon: BarChart3 },
      { path: '/message-dashboard', label: 'Message dashboard', icon: BarChart3 },
      { path: '/affiliates', label: 'Affiliates', icon: Globe2 },
      { path: '/share-for-share', label: 'Share for Share', icon: Activity },
    ],
  },
  {
    label: 'System',
    items: [
      { path: '/wallet', label: 'Wallet', icon: Wallet },
      { path: '/settings', label: 'Settings', icon: Settings2 },
      { path: '/help-center', label: 'Help center', icon: CircleHelp },
    ],
  },
]

const allNavigation = sidebarSections.flatMap((section) => section.items)

const pageDescriptions: Record<string, string> = {
  '/home': 'Agency-wide performance, creator activity, and campaign momentum in one control room.',
  '/of-manager': 'OnlyFans operations, lifecycle actions, and creator management tools.',
  '/crm': 'Creator and fan relationship management, smart cohorts, and lifecycle targeting.',
  '/campaigns': 'Promotion campaigns, source rules, and growth experiments tied to revenue.',
  '/growth': 'Growth systems, acquisition experiments, and partnership-driven scaling playbooks.',
  '/messages': 'Conversation inbox with campaign-aware insights and quick follow-up context.',
  '/mass-messages': 'Broadcast workflows, unsend controls, and OnlyFans mass message performance.',
  '/smart-messages': 'Trigger-based messaging automations for fan lifecycle moments.',
  '/vault-pro': 'Vault collections, bundle building, and reusable content systems.',
  '/ai-chatbot': 'AI chatbot controls, credits, reports, and bundle-selling automations.',
  '/creators': 'Creator roster, manager ownership, platform status, and commercial health.',
  '/employees': 'Employee management, shift coverage, chatter assignment, and role controls.',
  '/creator-reports': 'Creator earnings, performance summaries, and export-ready reporting.',
  '/employee-reports': 'Employee activity, chatter output, and sales performance reporting.',
  '/fans-reports': 'Fan cohorts, retention, top fans, and growth reporting.',
  '/message-dashboard': 'Direct messages, OF mass messages, and unsend reporting in one surface.',
  '/affiliates': 'Affiliate invite links, share links, billing, and performance tracking.',
  '/share-for-share': 'Partner exchange, share links, and referral collaboration management.',
  '/wallet': 'Payout visibility, fee tracking, and cleared balance operations.',
  '/settings': 'Workspace defaults for automation, creator operations, and access policies.',
  '/help-center': 'Support guidance, setup checklists, and operational troubleshooting in one place.',
}

const messagesPrimaryTabs = [
  {
    label: 'Messages',
    icon: messageHomeIcon,
    activeIcon: messageHomeActiveIcon,
  },
  {
    label: 'Notice',
    icon: messageNoticeIcon,
    activeIcon: messageNoticeActiveIcon,
  },
] as const

const messagesFilterTabs = [
  {
    label: 'All',
    icon: messageTabAllIcon,
    activeIcon: messageTabAllActiveIcon,
  },
  {
    label: 'Hot',
    icon: messageHotIcon,
    activeIcon: messageHotIcon,
  },
  {
    label: 'PPV',
    icon: messageDollarIcon,
    activeIcon: messageDollarIcon,
  },
  {
    label: 'Unread',
    icon: messageMsgIcon,
    activeIcon: messageMsgIcon,
  },
] as const

const messageConversationVisuals: Record<
  string,
  {
    avatar: string
    state: string
    accentClass: string
  }
> = {
  'fan-1': {
    avatar: messageHotAvatar,
    state: 'Hot',
    accentClass: 'conversation-state-hot',
  },
  'fan-2': {
    avatar: messageNewAvatar,
    state: 'New',
    accentClass: 'conversation-state-new',
  },
  'fan-3': {
    avatar: messageSnowAvatar,
    state: 'Snow',
    accentClass: 'conversation-state-snow',
  },
  'fan-4': {
    avatar: messageOffAvatar,
    state: 'Offline',
    accentClass: 'conversation-state-off',
  },
}

type FeatureRouteKey = keyof typeof featureModules

type ModuleVisualPreset = {
  label: string
  icon: LucideIcon
  searchPlaceholder: string
  primaryTabs: string[]
  filters: string[]
  summaryLabel: string
  summaryValue: string
}

const moduleVisualPresets: Record<FeatureRouteKey, ModuleVisualPreset> = {
  crm: {
    label: 'CRM',
    icon: UsersRound,
    searchPlaceholder: 'Search fans, creators, tags...',
    primaryTabs: ['Fans', 'Creators', 'Lists'],
    filters: ['All', 'Hot leads', 'Dormant'],
    summaryLabel: 'Saved views',
    summaryValue: '12 live',
  },
  campaigns: {
    label: 'Campaigns',
    icon: ArrowUpRight,
    searchPlaceholder: 'Search campaigns, links, sources...',
    primaryTabs: ['Overview', 'Paid', 'Organic'],
    filters: ['All', 'Live', 'Testing'],
    summaryLabel: 'Tracked sources',
    summaryValue: '14 active',
  },
  massMessages: {
    label: 'Mass messages',
    icon: Send,
    searchPlaceholder: 'Search mass sends, templates, cohorts...',
    primaryTabs: ['Broadcasts', 'Priority', 'Unsend'],
    filters: ['All', 'Scheduled', 'Delivered'],
    summaryLabel: 'Pending recipients',
    summaryValue: '4.6k',
  },
  smartMessages: {
    label: 'Smart Messages',
    icon: Sparkles,
    searchPlaceholder: 'Search automations, triggers, flows...',
    primaryTabs: ['Flows', 'Triggers', 'Analytics'],
    filters: ['All', 'Live', 'Draft'],
    summaryLabel: 'Triggered today',
    summaryValue: '2.1k',
  },
  vaultPro: {
    label: 'Vault Pro',
    icon: FolderKanban,
    searchPlaceholder: 'Search bundles, assets, scripts...',
    primaryTabs: ['Collections', 'Labels', 'Uploads'],
    filters: ['All', 'Ready', 'Review'],
    summaryLabel: 'Ready bundles',
    summaryValue: '44 ready',
  },
  aiChatbot: {
    label: 'AI chatbot',
    icon: Bot,
    searchPlaceholder: 'Search bots, personas, bundle rules...',
    primaryTabs: ['Bots', 'Persona', 'Escalation'],
    filters: ['All', 'Active', 'Paused'],
    summaryLabel: 'Credits status',
    summaryValue: 'Healthy',
  },
  employees: {
    label: 'Employees',
    icon: UsersRound,
    searchPlaceholder: 'Search employees, shifts, creators...',
    primaryTabs: ['Roster', 'Shifts', 'Roles'],
    filters: ['All', 'Online', 'Pending'],
    summaryLabel: 'Coverage',
    summaryValue: '92%',
  },
  creatorReports: {
    label: 'Creator reports',
    icon: BarChart3,
    searchPlaceholder: 'Search creators, exports, report views...',
    primaryTabs: ['Overview', 'Performance', 'Earnings'],
    filters: ['30 days', '90 days', 'YTD'],
    summaryLabel: 'Export state',
    summaryValue: 'Ready',
  },
  employeeReports: {
    label: 'Employee reports',
    icon: BarChart3,
    searchPlaceholder: 'Search employees, time windows, exports...',
    primaryTabs: ['Overview', 'Performance', 'Compare'],
    filters: ['7 days', '30 days', 'Quarter'],
    summaryLabel: 'Daily numbers',
    summaryValue: 'Enabled',
  },
  fansReports: {
    label: 'Fans reports',
    icon: BarChart3,
    searchPlaceholder: 'Search cohorts, sources, top fans...',
    primaryTabs: ['Retention', 'Top fans', 'Traffic'],
    filters: ['All', 'OnlyFans', 'Fansly'],
    summaryLabel: 'Retention',
    summaryValue: '67%',
  },
  messageDashboard: {
    label: 'Message dashboard',
    icon: MessageSquareText,
    searchPlaceholder: 'Search direct, mass, unsend metrics...',
    primaryTabs: ['Direct', 'OF Mass', 'Unsend'],
    filters: ['All', 'Sales', 'Exports'],
    summaryLabel: 'Unsend rate',
    summaryValue: '2.1%',
  },
  affiliates: {
    label: 'Affiliates',
    icon: Globe2,
    searchPlaceholder: 'Search links, partners, commissions...',
    primaryTabs: ['Invites', 'Partners', 'Billing'],
    filters: ['All', 'Live', 'Review'],
    summaryLabel: 'Partner revenue',
    summaryValue: '$14.2k',
  },
}

type FeatureWorkspaceDetailPreset = {
  listHeaders: [string, string, string, string]
  contextRows: Array<{ title: string; meta: string }>
  snapshotCards: Array<{ label: string; value: string; detail: string }>
  activityTitle: string
  activityRows: Array<{ title: string; meta: string; status: string }>
  drawerFilters?: string[]
  inspectorTitle?: string
  inspectorRows?: Array<{ label: string; value: string; detail: string }>
}

const featureWorkspaceDetails: Partial<Record<FeatureRouteKey, FeatureWorkspaceDetailPreset>> = {
  crm: {
    listHeaders: ['List', 'Rule', 'Fans', 'Status'],
    contextRows: [
      { title: 'Lifecycle', meta: 'No spend / 14 days' },
      { title: 'Onboarding', meta: '0-7 day trigger' },
      { title: 'Win-back', meta: 'Expired + dormant' },
    ],
    snapshotCards: [
      { label: 'Saved views', value: '12', detail: 'VIP, churn, muted, geo' },
      { label: 'Tag jobs', value: '3', detail: 'currently syncing' },
      { label: 'Live automations', value: '8', detail: 'birthday + reactivation' },
    ],
    activityTitle: 'Recent CRM activity',
    activityRows: [
      { title: 'VIP dormant refreshed', meta: '184 fans re-entered saved filter', status: 'Updated' },
      { title: 'Tag import finished', meta: 'Specific list import mapped 522 fans', status: 'Ready' },
      { title: 'Reactivation trigger changed', meta: 'Win-back delay moved to 14 days', status: 'Review' },
    ],
    drawerFilters: ['Tags', 'Creator owner', 'Spend', 'Last reply'],
    inspectorTitle: 'List inspector',
    inspectorRows: [
      { label: 'Selection', value: 'VIP Dormant', detail: 'Saved list with 184 matching fans' },
      { label: 'Owner', value: 'Agency-wide', detail: 'Shared with all operators' },
      { label: 'Next automation', value: '12 hours', detail: 'Win-back follow-up timer' },
    ],
  },
  campaigns: {
    listHeaders: ['Campaign', 'Channel', 'Spend', 'Status'],
    contextRows: [
      { title: 'Meta Ads', meta: 'Paid social reacquisition' },
      { title: 'Retargeting', meta: 'Dormant spenders' },
      { title: 'OF Funnel', meta: 'Profile split test' },
    ],
    snapshotCards: [
      { label: 'Tracked links', value: '46', detail: 'paid + organic destinations' },
      { label: 'Launches today', value: '4', detail: 'creative and source edits' },
      { label: 'Best ROAS', value: '4.2x', detail: 'VIP retargeting stack' },
    ],
    activityTitle: 'Launch rail',
    activityRows: [
      { title: 'Spend cap raised', meta: 'Spring reacquisition +12%', status: 'Live' },
      { title: 'Source rule added', meta: 'Trial link UTM mapped to creator split', status: 'Ready' },
      { title: 'Creative variant paused', meta: 'Profile promotion B under target CTR', status: 'Paused' },
    ],
    drawerFilters: ['Source', 'Creator', 'Spend cap', 'Attribution'],
    inspectorTitle: 'Campaign inspector',
    inspectorRows: [
      { label: 'Attribution', value: '7-day window', detail: 'First-touch blended with creator split' },
      { label: 'Live spend', value: '$8.7k', detail: 'Current pipeline top spender' },
      { label: 'Best source', value: 'Meta Ads', detail: 'Highest ROAS in current window' },
    ],
  },
  massMessages: {
    listHeaders: ['Broadcast', 'Audience', 'Recipients', 'Status'],
    contextRows: [
      { title: 'VIP', meta: 'High spenders / last 30 days' },
      { title: 'Priority', meta: 'Top-value upsell cohort' },
      { title: 'Audit', meta: 'Unsend and withdraw review' },
    ],
    snapshotCards: [
      { label: 'Pending sends', value: '7', detail: 'scheduled in next 24h' },
      { label: 'Sender pools', value: '12', detail: 'creator + chatter mapped' },
      { label: 'Unsend rules', value: '2', detail: 'follow + free-lock states' },
    ],
    activityTitle: 'Mass message events',
    activityRows: [
      { title: 'Weekend drop scheduled', meta: '4,102 recipients queued for Friday', status: 'Queued' },
      { title: 'Priority ladder edited', meta: 'Upsell copy version B promoted', status: 'Ready' },
      { title: 'Withdrawal audit cleared', meta: 'No unintended message recalls found', status: 'Live' },
    ],
  },
  smartMessages: {
    listHeaders: ['Automation', 'Trigger', 'Output', 'Status'],
    contextRows: [
      { title: 'Online fan', meta: 'Real-time entry trigger' },
      { title: 'Birthday', meta: 'Date-based automation' },
      { title: 'Resubscribe', meta: 'Subscription lifecycle event' },
    ],
    snapshotCards: [
      { label: 'Dry runs', value: '5', detail: 'waiting on lead approval' },
      { label: 'Trigger groups', value: '12', detail: 'buyer, churn, online, new' },
      { label: 'Guardrails', value: '3', detail: 'spam, overlap, cooldown' },
    ],
    activityTitle: 'Automation events',
    activityRows: [
      { title: 'Fans online trigger fired', meta: '142 fans matched in last hour', status: 'Live' },
      { title: 'Birthday batch prepared', meta: '9 fans enter message window tomorrow', status: 'Ready' },
      { title: 'Cooldown rule updated', meta: 'Overlap prevention changed to 6 hours', status: 'Review' },
    ],
  },
  employees: {
    listHeaders: ['Shift', 'Creator', 'Coverage', 'Status'],
    contextRows: [
      { title: 'Morning', meta: 'Nova Sage + Lola Hart' },
      { title: 'Afternoon', meta: 'Vera Moon + Ari Knox' },
      { title: 'Night', meta: 'Overflow + tip queue' },
    ],
    snapshotCards: [
      { label: 'Online now', value: '16', detail: 'active employees clocked in' },
      { label: 'Creator links', value: '28', detail: 'employee to creator mappings' },
      { label: 'Unread tips', value: '4', detail: 'waiting on assigned chatter' },
    ],
    activityTitle: 'Shift activity',
    activityRows: [
      { title: 'Coverage updated', meta: 'Ari Knox moved to afternoon chatter pool', status: 'Ready' },
      { title: 'Invite resent', meta: 'New chatter access sent to one employee', status: 'Queued' },
      { title: 'Role rule changed', meta: 'Tip queue access restricted to leads', status: 'Review' },
    ],
  },
  creatorReports: {
    listHeaders: ['View', 'Dataset', 'Output', 'Status'],
    contextRows: [
      { title: 'Overview', meta: 'Agency-wide creator summary' },
      { title: 'Performance', meta: 'By creator and manager' },
      { title: 'Earnings', meta: 'Wallet and payout rollup' },
    ],
    snapshotCards: [
      { label: 'Exports today', value: '6', detail: 'CSV and wallet rollups' },
      { label: 'Top creator', value: 'Nova Sage', detail: '$126.8k in current window' },
      { label: 'Compared creators', value: '8', detail: 'currently loaded in report set' },
    ],
    activityTitle: 'Report events',
    activityRows: [
      { title: 'Statistics export prepared', meta: 'creator_statistics_download ready', status: 'Ready' },
      { title: 'Earnings v2 synced', meta: 'Latest payout drilldown complete', status: 'Live' },
      { title: 'Wallet dataset queued', meta: 'One report waiting on release data', status: 'Queued' },
    ],
  },
  employeeReports: {
    listHeaders: ['View', 'Dimension', 'Output', 'Status'],
    contextRows: [
      { title: 'Overview', meta: 'Employee-wide summary' },
      { title: 'Performance', meta: 'Replies, sales, handle time' },
      { title: 'Compare', meta: 'Employee-to-employee' },
    ],
    snapshotCards: [
      { label: 'Tracked employees', value: '28', detail: 'all active chatter and leads' },
      { label: 'Reply output', value: '18,420', detail: 'messages in current week' },
      { label: 'Compare sets', value: '3', detail: 'saved employee comparison views' },
    ],
    activityTitle: 'Report events',
    activityRows: [
      { title: 'Daily numbers exported', meta: 'employee_statistics_download generated', status: 'Ready' },
      { title: 'Creator split synced', meta: 'Updated performance by creator mapping', status: 'Live' },
      { title: 'Compare mode edited', meta: 'Three-employee matrix saved by lead', status: 'Queued' },
    ],
  },
  fansReports: {
    listHeaders: ['View', 'Audience', 'Output', 'Status'],
    contextRows: [
      { title: 'Retention', meta: 'Subscription hold rate' },
      { title: 'Top fans', meta: 'Spend-based ranking' },
      { title: 'Traffic source', meta: 'Attribution and growth' },
    ],
    snapshotCards: [
      { label: 'Active audiences', value: '12', detail: 'saved fan cohorts in reports' },
      { label: 'Top spend', value: '$4,820', detail: 'highest fan spend in window' },
      { label: 'Traffic views', value: '5', detail: 'source and trend breakdowns' },
    ],
    activityTitle: 'Audience report events',
    activityRows: [
      { title: 'Retention chart updated', meta: 'fan-retention_v2 received new cohort data', status: 'Ready' },
      { title: 'Top fans synced', meta: 'Latest spend ranking visible to leads', status: 'Live' },
      { title: 'Traffic source queued', meta: 'awaiting campaign attribution backfill', status: 'Queued' },
    ],
  },
  messageDashboard: {
    listHeaders: ['Section', 'Dataset', 'Output', 'Status'],
    contextRows: [
      { title: 'Direct', meta: '1:1 message metrics' },
      { title: 'OF Mass', meta: 'broadcast performance' },
      { title: 'Unsend', meta: 'withdraw and recall metrics' },
    ],
    snapshotCards: [
      { label: 'Exports today', value: '4', detail: 'dashboard CSV jobs completed' },
      { label: 'Mass sales', value: '$63.8k', detail: 'current report window' },
      { label: 'Unsend checks', value: '2', detail: 'rules under active monitoring' },
    ],
    activityTitle: 'Dashboard events',
    activityRows: [
      { title: 'Direct export applied', meta: 'message-dashboard/export/apply finished', status: 'Ready' },
      { title: 'Task check synced', meta: 'employee queue health refreshed', status: 'Live' },
      { title: 'Sales breakdown queued', meta: 'OF mass detail waiting on batch close', status: 'Queued' },
    ],
  },
}

const homeSignals = [
  { label: 'OnlyFans sync', value: '8 connected' },
  { label: 'Message automations', value: '24 live' },
  { label: 'Payout cycle', value: 'Fri 17:00' },
] as const

const homeModuleRows = [
  {
    title: 'CRM coverage',
    meta: 'Lifecycle cohorts updated across active and churn-risk fans.',
    value: '642 fans',
    status: 'Active',
  },
  {
    title: 'Mass messages',
    meta: 'Broadcast queue prepared with link tracking and recovery flows.',
    value: '7 queued',
    status: 'Queued',
  },
  {
    title: 'Vault Pro',
    meta: 'Bundles, scripts, and PPV packs available for operators right now.',
    value: '101 assets',
    status: 'Ready',
  },
  {
    title: 'Wallet',
    meta: 'Next creator payout lock and reserve review already scheduled.',
    value: '$84.2k',
    status: 'Today',
  },
] as const

type HomeDesktopSidebarItem = {
  path: string
  label: string
  icon: LucideIcon
  badge?: string
  expandable?: boolean
  external?: boolean
}

const homeDesktopSidebarSections: Array<{ items: HomeDesktopSidebarItem[] }> = [
  {
    items: [
      { path: '/home', label: 'Dashboard', icon: LayoutDashboard },
      { path: '/accounts', label: 'Accounts', icon: Globe2 },
      { path: '/of-manager', label: 'OF Manager', icon: Send, expandable: true },
      { path: '/analytics', label: 'Analytics', icon: BarChart3, expandable: true },
      {
        path: '/messages',
        label: 'Messages Pro',
        icon: MessageSquareText,
        badge: '11',
        external: true,
      },
      { path: '/growth', label: 'Growth', icon: ArrowUpRight, expandable: true },
      { path: '/share-for-share', label: 'Share for Share', icon: Activity, expandable: true },
    ],
  },
  {
    items: [
      { path: '/creators', label: 'Creators', icon: UsersRound, expandable: true },
      { path: '/employees', label: 'Employees', icon: UsersRound, expandable: true },
    ],
  },
  {
    items: [
      { path: '/settings', label: 'Settings', icon: Settings2 },
      { path: '/help-center', label: 'Help center', icon: CircleHelp },
    ],
  },
]

const homeDesktopEarningsMetrics = [
  {
    label: 'Subscriptions',
    value: '$8.00',
    icon: CircleDollarSign,
    accentClass: 'home-metric-accent-mint',
    path: '/creator-reports',
  },
  {
    label: 'Posts',
    value: '$0.00',
    icon: FileText,
    accentClass: 'home-metric-accent-teal',
    path: '/content',
  },
  {
    label: 'Messages',
    value: '$336.00',
    icon: MessageSquareText,
    accentClass: 'home-metric-accent-violet',
    path: '/messages',
  },
  {
    label: 'Tips',
    value: '$48.80',
    icon: Sparkles,
    accentClass: 'home-metric-accent-blue',
    path: '/creator-reports',
  },
  {
    label: 'Referrals',
    value: '$0.00',
    icon: UsersRound,
    accentClass: 'home-metric-accent-rose',
    path: '/affiliates',
  },
  {
    label: 'Streams',
    value: '$0.00',
    icon: Landmark,
    accentClass: 'home-metric-accent-indigo',
    path: '/analytics',
  },
] as const

const homeDesktopSalesTrend = [388, 26, 20, 18, 16, 19, 14] as const

const walletReleaseRows = [
  {
    title: 'Friday creator release',
    meta: 'Nova Sage, Vera Moon, Ari Knox',
    value: '$43,200',
    status: 'Queued',
  },
  {
    title: 'Manual review batch',
    meta: 'Sienna Lux destination confirmation',
    value: '$6,400',
    status: 'Review',
  },
  {
    title: 'Reserve unlock',
    meta: 'Chargeback hold window expires tomorrow',
    value: '$2,180',
    status: 'Ready',
  },
] as const

const walletReserveBuckets = [
  { label: 'Reserved', value: '$9,420', detail: 'chargeback and dispute hold' },
  { label: 'Pending clear', value: '$18,660', detail: 'awaiting release window' },
  { label: 'Released today', value: '$34,290', detail: 'completed provider transfers' },
] as const

const settingsActivityRows = [
  {
    title: 'AI copilot updated',
    meta: 'Messaging automation defaults changed by Lead operator',
    status: 'Today',
  },
  {
    title: 'Payout cycle confirmed',
    meta: 'Creator operations policy remains on weekly release',
    status: 'Yesterday',
  },
  {
    title: 'Trusted devices edited',
    meta: 'Security policy changed for two shared desktops',
    status: '2 days ago',
  },
] as const

const creatorAssignmentRows = [
  {
    title: 'Mila D.',
    meta: 'Nova Sage, Lola Hart',
    value: '$182.8k',
    status: '2 creators',
  },
  {
    title: 'Kai R.',
    meta: 'Vera Moon',
    value: '$98.2k',
    status: '1 creator',
  },
  {
    title: 'June F.',
    meta: 'Ari Knox onboarding',
    value: '$42.1k',
    status: 'Launch prep',
  },
] as const

const creatorOnboardingRows = [
  {
    title: 'Ari Knox payout setup',
    meta: 'ACH verification and release policy still pending',
    status: 'In progress',
  },
  {
    title: 'Sienna Lux reactivation',
    meta: 'Message cadence review before unpausing campaign stack',
    status: 'Review',
  },
  {
    title: 'Nova Sage playbook copy',
    meta: 'Winning PPV ladder ready to duplicate for Vera Moon',
    status: 'Ready',
  },
] as const

const employeeRosterRows = [
  {
    name: 'Mila D.',
    role: 'Lead manager',
    shift: '09:00 - 17:00',
    creators: 'Nova Sage, Lola Hart',
    output: '$182.8k',
    status: 'Online',
  },
  {
    name: 'Kai R.',
    role: 'Senior chatter',
    shift: '12:00 - 20:00',
    creators: 'Vera Moon',
    output: '$98.2k',
    status: 'Online',
  },
  {
    name: 'June F.',
    role: 'Onboarding ops',
    shift: '10:00 - 18:00',
    creators: 'Ari Knox',
    output: '$42.1k',
    status: 'Busy',
  },
  {
    name: 'Rae M.',
    role: 'Support lead',
    shift: '14:00 - 22:00',
    creators: 'Sienna Lux',
    output: '$37.4k',
    status: 'Review',
  },
] as const

const creatorReportExportRows = [
  {
    title: 'Creator statistics export',
    meta: 'Matched to current creator and date filters',
    status: 'Ready',
  },
  {
    title: 'Earnings v2 rollup',
    meta: 'Wallet-linked earnings dataset refreshed',
    status: 'Live',
  },
  {
    title: 'Performance comparison',
    meta: 'Multi-creator compare waiting on one sync',
    status: 'Queued',
  },
] as const

const employeePerformanceRows = [
  {
    name: 'Mila D.',
    replies: '4,822',
    sales: '$22.4k',
    handleTime: '03m 42s',
    status: 'Top',
  },
  {
    name: 'Kai R.',
    replies: '4,110',
    sales: '$19.8k',
    handleTime: '04m 05s',
    status: 'Strong',
  },
  {
    name: 'June F.',
    replies: '2,340',
    sales: '$11.2k',
    handleTime: '05m 11s',
    status: 'Review',
  },
] as const

const fansCohortRows = [
  {
    cohort: 'VIP Dormant',
    size: '184 fans',
    retention: '52%',
    spend: '$14.8k',
    status: 'Active',
  },
  {
    cohort: 'New subscribers',
    size: '522 fans',
    retention: '74%',
    spend: '$9.2k',
    status: 'Growing',
  },
  {
    cohort: 'Churn risk',
    size: '611 fans',
    retention: '34%',
    spend: '$4.7k',
    status: 'Watch',
  },
] as const

const messageDashboardRows = [
  {
    surface: 'Direct messages',
    volume: '148,220',
    sales: '$84.1k',
    export: 'Live',
    status: 'Ready',
  },
  {
    surface: 'OF mass messages',
    volume: '84 sends',
    sales: '$63.8k',
    export: 'Queued',
    status: 'Queued',
  },
  {
    surface: 'Unsend audit',
    volume: '2 rules',
    sales: '2.1%',
    export: 'Review',
    status: 'Review',
  },
] as const

const affiliatePartnerRows = [
  {
    partner: 'Creator launch partner',
    channel: 'Referral links',
    revenue: '$8.4k',
    payout: '12%',
    status: 'Live',
  },
  {
    partner: 'VIP funnel partner',
    channel: 'Tracking links',
    revenue: '$3.1k',
    payout: '10%',
    status: 'Review',
  },
  {
    partner: 'Promo bundle network',
    channel: 'Share links',
    revenue: '$2.7k',
    payout: '15%',
    status: 'Queued',
  },
] as const

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route index element={<Navigate to="/home" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard" element={<Navigate to="/home" replace />} />
        <Route path="/home" element={<HomeDesktopPage />} />
        <Route element={<AppShell />}>
          <Route path="/accounts" element={<AccountManagerPage />} />
          <Route path="/of-manager" element={<FeatureWorkspacePage routeKey="crm" />} />
          <Route path="/crm" element={<FeatureWorkspacePage routeKey="crm" />} />
          <Route path="/campaigns" element={<FeatureWorkspacePage routeKey="campaigns" />} />
          <Route path="/growth" element={<FeatureWorkspacePage routeKey="campaigns" />} />
          <Route path="/messages" element={<MessagesPage />} />
          <Route path="/mass-messages" element={<FeatureWorkspacePage routeKey="massMessages" />} />
          <Route path="/smart-messages" element={<FeatureWorkspacePage routeKey="smartMessages" />} />
          <Route path="/vault-pro" element={<FeatureWorkspacePage routeKey="vaultPro" />} />
          <Route path="/ai-chatbot" element={<FeatureWorkspacePage routeKey="aiChatbot" />} />
          <Route path="/creators" element={<CreatorsPage />} />
          <Route path="/employees" element={<EmployeesPage />} />
          <Route path="/creator-reports" element={<CreatorReportsPage />} />
          <Route path="/employee-reports" element={<EmployeeReportsPage />} />
          <Route path="/fans-reports" element={<FansReportsPage />} />
          <Route path="/message-dashboard" element={<MessageDashboardPage />} />
          <Route path="/affiliates" element={<AffiliatesPage />} />
          <Route path="/share-for-share" element={<AffiliatesPage />} />
          <Route path="/content" element={<ContentPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/wallet" element={<WalletPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/help-center" element={<HelpCenterPage />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}

function AppShell() {
  const location = useLocation()
  const activePage =
    allNavigation.find((item) => location.pathname.startsWith(item.path)) ?? allNavigation[0]

  return (
    <div className="home-desktop-shell">
      <header className="home-desktop-topbar">
        <div className="home-desktop-topbar-left">
          <Link to="/home" className="home-topbar-icon-button" aria-label="Open navigation">
            <Menu size={24} />
          </Link>
        </div>

        <div className="home-desktop-toolbar-pills">
          <Link to="/home" className="home-toolbar-pill home-toolbar-pill-status">
            <span className="home-toolbar-dot" />
            <strong>Operational</strong>
          </Link>

          <Link to="/home" className="home-toolbar-pill">
            <Clock3 size={18} />
            <strong>UTC+04:00</strong>
            <CircleHelp size={16} strokeWidth={1.8} />
          </Link>

          <Link to="/affiliates" className="home-toolbar-pill">
            <UsersRound size={18} />
            <strong>Referrals</strong>
          </Link>

          <Link to="/analytics" className="home-toolbar-pill">
            <Trophy size={18} />
            <strong>Leaderboard</strong>
          </Link>

          <div className="home-toolbar-pill home-toolbar-pill-toggle">
            <span>SFW</span>
            <span className="home-toolbar-toggle" aria-hidden="true">
              <span />
            </span>
          </div>
        </div>

        <div className="home-desktop-topbar-right">
          <Link
            to="/message-dashboard"
            className="home-topbar-icon-button home-topbar-bell"
            aria-label="Notifications"
          >
            <Bell size={22} />
            <span className="home-topbar-badge">42</span>
          </Link>

          <Link to="/settings" className="home-topbar-avatar" aria-label="Open settings">
            AT
          </Link>

          <div className="home-window-controls" aria-hidden="true">
            <button type="button">-</button>
            <button type="button">[]</button>
            <button type="button">x</button>
          </div>
        </div>
      </header>

      <div className="home-desktop-body">
        <aside className="home-desktop-sidebar">
          <Link to="/of-manager" className="home-platform-card">
            <div className="home-platform-brand">
              <span className="home-platform-logo">OF</span>
              <strong>OnlyFans</strong>
            </div>

            <div className="home-platform-side">
              <span className="home-platform-live-dot" />
              <ChevronDown size={18} />
            </div>
          </Link>

          {homeDesktopSidebarSections.map((section, index) => (
            <div key={`section-${index}`} className="home-sidebar-section">
              {section.items.map((item) => {
                const Icon = item.icon

                return (
                  <NavLink
                    key={item.label}
                    to={item.path}
                    className={({ isActive }) =>
                      isActive ? 'home-menu-link home-menu-link-active' : 'home-menu-link'
                    }
                  >
                    <div className="home-menu-link-main">
                      <Icon size={20} />
                      <span>{item.label}</span>
                    </div>

                    <div className="home-menu-link-side">
                      {item.badge ? <span className="home-menu-badge">{item.badge}</span> : null}
                      {item.external ? <ExternalLink size={15} /> : null}
                      {item.expandable ? <ChevronDown size={16} /> : null}
                    </div>
                  </NavLink>
                )
              })}
            </div>
          ))}

          <span className="home-sidebar-version">Version 5.7.7</span>
        </aside>

        <main className="home-desktop-content home-desktop-content-workspace">
          {location.pathname !== '/home' ? (
            <section className="workspace-overview-banner">
              <div className="workspace-overview-copy">
                <span className="workspace-overview-label">Workspace</span>
                <h1>{activePage.label}</h1>
                <p>{pageDescriptions[activePage.path]}</p>
              </div>

              <div className="workspace-overview-actions">
                <label className="workspace-overview-search" aria-label="Search">
                  <Search size={16} />
                  <input defaultValue="" placeholder="Search creators, fans, campaigns..." />
                </label>
                <button className="workspace-overview-button workspace-overview-button-primary">
                  <Plus size={16} />
                  New item
                </button>
              </div>
            </section>
          ) : null}

          <div className="mobile-nav">
            {allNavigation.map((item) => {
              const Icon = item.icon

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    isActive ? 'mobile-nav-link mobile-nav-link-active' : 'mobile-nav-link'
                  }
                >
                  <Icon size={16} />
                  <span>{item.label}</span>
                </NavLink>
              )
            })}
          </div>

          <Outlet />

          <Link to="/help-center" className="home-support-bubble" aria-label="Open support chat">
            <MessageSquareText size={26} />
            <span className="home-support-bubble-dot" />
          </Link>
        </main>
      </div>
    </div>
  )
}

function HomeDesktopPage() {
  return (
    <div className="home-desktop-shell">
      <header className="home-desktop-topbar">
        <div className="home-desktop-topbar-left">
          <Link to="/home" className="home-topbar-icon-button" aria-label="Open navigation">
            <Menu size={24} />
          </Link>
        </div>

        <div className="home-desktop-toolbar-pills">
          <Link to="/home" className="home-toolbar-pill home-toolbar-pill-status">
            <span className="home-toolbar-dot" />
            <strong>Operational</strong>
          </Link>

          <Link to="/home" className="home-toolbar-pill">
            <Clock3 size={18} />
            <strong>UTC+04:00</strong>
            <CircleHelp size={16} strokeWidth={1.8} />
          </Link>

          <Link to="/affiliates" className="home-toolbar-pill">
            <UsersRound size={18} />
            <strong>Referrals</strong>
          </Link>

          <Link to="/analytics" className="home-toolbar-pill">
            <Trophy size={18} />
            <strong>Leaderboard</strong>
          </Link>

          <div className="home-toolbar-pill home-toolbar-pill-toggle">
            <span>SFW</span>
            <span className="home-toolbar-toggle" aria-hidden="true">
              <span />
            </span>
          </div>
        </div>

        <div className="home-desktop-topbar-right">
          <Link
            to="/message-dashboard"
            className="home-topbar-icon-button home-topbar-bell"
            aria-label="Notifications"
          >
            <Bell size={22} />
            <span className="home-topbar-badge">42</span>
          </Link>

          <Link to="/settings" className="home-topbar-avatar" aria-label="Open settings">
            AT
          </Link>

          <div className="home-window-controls" aria-hidden="true">
            <button type="button">-</button>
            <button type="button">□</button>
            <button type="button">×</button>
          </div>
        </div>
      </header>

      <div className="home-desktop-body">
        <aside className="home-desktop-sidebar">
          <Link to="/home" className="home-platform-card">
            <div className="home-platform-brand">
              <span className="home-platform-logo">OF</span>
              <strong>OnlyFans</strong>
            </div>

            <div className="home-platform-side">
              <span className="home-platform-live-dot" />
              <ChevronDown size={18} />
            </div>
          </Link>

          {homeDesktopSidebarSections.map((section, index) => (
            <div key={`section-${index}`} className="home-sidebar-section">
              {section.items.map((item) => {
                const Icon = item.icon

                return (
                  <NavLink
                    key={item.label}
                    to={item.path}
                    className={({ isActive }) =>
                      isActive ? 'home-menu-link home-menu-link-active' : 'home-menu-link'
                    }
                  >
                    <div className="home-menu-link-main">
                      <Icon size={20} />
                      <span>{item.label}</span>
                    </div>

                    <div className="home-menu-link-side">
                      {item.badge ? <span className="home-menu-badge">{item.badge}</span> : null}
                      {item.external ? <ExternalLink size={15} /> : null}
                      {item.expandable ? <ChevronDown size={16} /> : null}
                    </div>
                  </NavLink>
                )
              })}
            </div>
          ))}

          <span className="home-sidebar-version">Version 5.7.7</span>
        </aside>

        <main className="home-desktop-content">
          <section className="home-earnings-card">
            <div className="home-earnings-header">
              <div className="home-card-title-group">
                <h1>Creator earnings overview</h1>
                <CircleHelp size={16} strokeWidth={1.8} />
                <span className="home-card-timezone">UTC+04:00</span>
                <CircleHelp size={16} strokeWidth={1.8} />
              </div>

              <div className="home-earnings-controls">
                <Link to="/creator-reports" className="home-select-button">
                  <span>Net earnings</span>
                  <ChevronDown size={18} />
                </Link>

                <div className="home-range-tabs">
                  {['Yesterday', 'Today', 'This week', 'This month'].map((range) => (
                    <button
                      key={range}
                      className={range === 'This week' ? 'home-range-tab home-range-tab-active' : 'home-range-tab'}
                    >
                      {range}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="home-earnings-grid">
              <Link to="/creator-reports" className="home-total-earnings-card home-card-link-surface">
                <div className="home-total-earnings-logo">OF</div>
                <span>Total earnings</span>
                <strong>$392.80</strong>
              </Link>

              {homeDesktopEarningsMetrics.map((metric) => {
                const Icon = metric.icon

                return (
                  <Link
                    key={metric.label}
                    to={metric.path}
                    className="home-earnings-metric home-card-link-surface"
                  >
                    <div>
                      <strong>{metric.value}</strong>
                      <span>{metric.label}</span>
                    </div>

                    <div className={`home-metric-icon ${metric.accentClass}`}>
                      <Icon size={20} />
                    </div>
                  </Link>
                )
              })}
            </div>
          </section>

          <div className="home-dashboard-panels">
            <section className="home-panel home-panel-shifts">
              <header className="home-panel-header">
                <div className="home-panel-title-row">
                  <h2>My shifts</h2>
                  <CircleHelp size={16} strokeWidth={1.8} />
                </div>

                <Link to="/employees" className="home-panel-cta">
                  Open
                </Link>
              </header>

              <HomeEmptyState caption="No data" linkTo="/employees" linkLabel="Go to employees" />
            </section>

            <div className="home-dashboard-right-column">
              <section className="home-panel">
                <header className="home-panel-header">
                  <div className="home-panel-title-row">
                    <h2>Current clocked-in employees</h2>
                    <div className="home-inline-count">
                      <UsersRound size={16} />
                      <span>0</span>
                    </div>
                  </div>

                  <Link to="/employees" className="home-panel-cta">
                    Open
                  </Link>
                </header>

                <HomeEmptyState
                  caption="No employees have clocked in."
                  linkTo="/employees"
                  linkLabel="Open employees"
                />
              </section>

              <section className="home-panel home-panel-sales">
                <header className="home-panel-header">
                  <div className="home-panel-title-row">
                    <h2>Employee sales</h2>
                    <CircleHelp size={16} strokeWidth={1.8} />
                  </div>

                  <Link to="/employee-reports" className="home-panel-cta">
                    Open
                  </Link>
                </header>

                <Link to="/employee-reports" className="home-sales-chart home-card-link-surface">
                  <div className="home-sales-yaxis">
                    <span>400</span>
                    <span>300</span>
                    <span>200</span>
                  </div>

                  <div className="home-sales-plot">
                    <Sparkline data={[...homeDesktopSalesTrend]} id="home-desktop-sales" />
                  </div>
                </Link>
              </section>
            </div>
          </div>

          <Link to="/help-center" className="home-support-bubble" aria-label="Open support chat">
            <MessageSquareText size={26} />
            <span className="home-support-bubble-dot" />
          </Link>
        </main>
      </div>
    </div>
  )
}

function HomeEmptyState({
  caption,
  linkTo,
  linkLabel,
}: {
  caption: string
  linkTo?: string
  linkLabel?: string
}) {
  return (
    <div className="home-empty-state">
      <div className="home-empty-illustration">
        <div className="home-empty-paper">
          <div className="home-empty-paper-corner" />
          <span className="home-empty-paper-line home-empty-paper-line-muted" />
          <span className="home-empty-paper-line home-empty-paper-line-muted" />
          <span className="home-empty-paper-line home-empty-paper-line-accent" />
          <span className="home-empty-paper-line home-empty-paper-line-accent short" />
        </div>
      </div>

      <span>{caption}</span>
      {linkTo && linkLabel ? (
        <Link to={linkTo} className="home-empty-link">
          {linkLabel}
        </Link>
      ) : null}
    </div>
  )
}

function BrandLockup({ light = false }: { light?: boolean }) {
  return (
    <div className={light ? 'sidebar-brand sidebar-brand-light' : 'sidebar-brand'}>
      <img src={inflowwWordmark} alt="Infloww" className="sidebar-brand-wordmark" />
      <span className="sidebar-brand-platform">for agencies</span>
    </div>
  )
}

function WorkspaceDenseHeader({
  label,
  title,
  chips,
  summaryLabel,
  summaryValue,
  icon: Icon,
}: {
  label: string
  title: string
  chips: string[]
  summaryLabel: string
  summaryValue: string
  icon: LucideIcon
}) {
  return (
    <section className="workspace-dense-header">
      <div className="workspace-dense-copy">
        <div className="workspace-dense-title-row">
          <div>
            <p className="eyebrow">{label}</p>
            <h2>{title}</h2>
          </div>

          <div className="workspace-dense-summary">
            <div className="workspace-dense-icon">
              <Icon size={16} />
            </div>
            <div className="workspace-dense-summary-copy">
              <span>{summaryLabel}</span>
              <strong>{summaryValue}</strong>
            </div>
          </div>
        </div>

        <div className="workspace-chip-row">
          {chips.map((chip, index) => (
            <span key={chip} className={index === 0 ? 'workspace-chip workspace-chip-active' : 'workspace-chip'}>
              {chip}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}

function CompactMetricStrip({
  metrics,
}: {
  metrics: Array<{ label: string; value: string; detail: string }>
}) {
  return (
    <div className="workspace-metric-strip">
      {metrics.map((metric) => (
        <div key={metric.label} className="workspace-metric-tile">
          <span>{metric.label}</span>
          <strong>{metric.value}</strong>
          <p>{metric.detail}</p>
        </div>
      ))}
    </div>
  )
}

function ProjectRail() {
  return (
    <aside className="project-rail">
      <div className="project-rail-top">
        {creatorAccounts.map((account, index) => (
          <button
            key={account.id}
            className={index === 0 ? 'creator-chip creator-chip-active' : 'creator-chip'}
            title={`${account.name} ${account.handle}`}
          >
            <span className="creator-chip-inner" style={{ backgroundColor: account.accent }}>
              {account.initials}
            </span>
            {account.live ? <span className="creator-chip-live" /> : null}
          </button>
        ))}
      </div>

      <div className="project-rail-bottom">
        <button className="project-rail-add" aria-label="Add creator">
          <Plus size={18} />
        </button>
      </div>
    </aside>
  )
}

void ProjectRail

function Sidebar() {
  return (
    <aside className="sidebar">
      <BrandLockup />

      {sidebarSections.map((section) => (
        <div key={section.label} className="sidebar-nav-group">
          <div className="sidebar-section-label">{section.label}</div>
          <nav className="sidebar-nav" aria-label={section.label}>
            {section.items.map((item) => (
              <SidebarLink key={item.path} item={item} />
            ))}
          </nav>
        </div>
      ))}

      <div className="sidebar-footer">
        <Link className="sidebar-ghost-link" to="/login">
          <ShieldCheck size={16} />
          <span>Login preview</span>
        </Link>
      </div>
    </aside>
  )
}

void Sidebar

function SidebarLink({ item }: { item: NavItem }) {
  const Icon = item.icon

  return (
    <NavLink
      to={item.path}
      className={({ isActive }) => (isActive ? 'sidebar-link sidebar-link-active' : 'sidebar-link')}
    >
      <div className="sidebar-link-left">
        <Icon size={18} />
        <span>{item.label}</span>
      </div>
      {item.badge ? <span className="nav-badge">{item.badge}</span> : null}
    </NavLink>
  )
}

function DashboardPage() {
  return (
    <div className="page-stack">
      <section className="home-command-card">
        <div className="home-command-copy">
          <div>
            <p className="eyebrow">Home</p>
            <h2>Agency command center</h2>
            <p>
              Track creator performance, CRM follow-up, outbound messaging, and payout readiness
              from one dense desktop workspace.
            </p>
          </div>
          <div className="home-pill-row">
            {homeSignals.map((signal) => (
              <div key={signal.label} className="home-signal">
                <span>{signal.label}</span>
                <strong>{signal.value}</strong>
              </div>
            ))}
          </div>
        </div>

        <div className="home-command-side">
          <div className="chart-header">
            <div>
              <span className="muted-label">Revenue trend</span>
              <strong>$222k</strong>
            </div>
            <span className="tone-pill tone-pill-positive">+9.8% MoM</span>
          </div>
          <Sparkline data={revenueTrend} id="dashboard-revenue" />
          <div className="chart-axis">
            <span>Apr</span>
            <span>Jun</span>
            <span>Aug</span>
            <span>Oct</span>
            <span>Dec</span>
            <span>Mar</span>
          </div>
          <span className="home-inline-note">
            Live desktop app refreshes this view every few minutes.
          </span>
        </div>
      </section>

      <div className="stats-grid stats-grid-tight">
        {dashboardStats.map((item) => (
          <StatCard key={item.label} {...item} />
        ))}
      </div>

      <div className="home-grid-primary">
        <Panel
          title="Operations queue"
          subtitle="Today's approvals, launches, and operator follow-up work."
        >
          <div className="home-split-grid">
            <div className="home-section-block">
              <span className="home-section-label">Today</span>
              <div className="timeline">
                {scheduleItems.map((item) => (
                  <div key={`${item.time}-${item.title}`} className="timeline-item">
                    <span className="timeline-time">{item.time}</span>
                    <div className="timeline-card">
                      <strong>{item.title}</strong>
                      <span>{item.owner}</span>
                    </div>
                    <StatusPill status={item.status} compact />
                  </div>
                ))}
              </div>
            </div>

            <div className="home-section-block">
              <span className="home-section-label">Tasks</span>
              <div className="task-list">
                {taskRows.map((task) => (
                  <div key={task.title} className="task-row">
                    <div className="task-check">
                      <Clock3 size={14} />
                    </div>
                    <div>
                      <strong>{task.title}</strong>
                      <span>
                        {task.assignee} · {task.due}
                      </span>
                    </div>
                    <PriorityBadge value={task.priority} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Panel>

        <Panel
          title="Workspace coverage"
          subtitle="The most active modules across your team right now."
        >
          <div className="home-module-list">
            {homeModuleRows.map((row) => (
              <div key={row.title} className="home-module-row">
                <div>
                  <strong>{row.title}</strong>
                  <span>{row.meta}</span>
                </div>
                <div className="home-row-side">
                  <b>{row.value}</b>
                  <StatusPill status={row.status} compact />
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <div className="three-panel-grid">
        <Panel
          title="Campaign momentum"
          subtitle="Your highest-value outbound plays this week."
          actions={<button className="panel-link">View all</button>}
        >
          <div className="table-list">
            {campaignRows.map((row) => (
              <div key={row.title} className="table-row">
                <div>
                  <strong>{row.title}</strong>
                  <span>{row.audience}</span>
                </div>
                <div>
                  <strong>{row.revenue}</strong>
                  <span>{row.conversion} conversion</span>
                </div>
                <StatusPill status={row.status} />
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Creator focus" subtitle="High-priority accounts with the biggest current impact.">
          <div className="task-list">
            {taskRows.map((task) => (
              <div key={task.title} className="task-row">
                <div className="task-check">
                  <Clock3 size={14} />
                </div>
                <div>
                  <strong>{task.title}</strong>
                  <span>
                    {task.assignee} · {task.due}
                  </span>
                </div>
                <PriorityBadge value={task.priority} />
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Workspace snapshot" subtitle="Static cards you can later drive from APIs.">
          <div className="insight-list">
            <InsightCard
              icon={Sparkles}
              title="AI chatbot coverage"
              value="64%"
              helper="handled by automation"
            />
            <InsightCard
              icon={UsersRound}
              title="Managed creators"
              value="12"
              helper="4 active today"
            />
            <InsightCard
              icon={CircleDollarSign}
              title="Average order value"
              value="$47.30"
              helper="up 6.2% this month"
            />
          </div>
        </Panel>
      </div>
    </div>
  )
}

void DashboardPage

function DashboardReplicaPage() {
  const automationRows = featureModules.smartMessages.controlRows.slice(0, 4)

  return (
    <div className="page-stack">
      <section className="home-command-card">
        <div className="home-command-copy">
          <div>
            <p className="eyebrow">Home</p>
            <h2>Agency command center</h2>
            <p>
              Track creator performance, CRM follow-up, outbound messaging, and payout readiness
              from one dense desktop workspace.
            </p>
          </div>
          <div className="home-pill-row">
            {homeSignals.map((signal) => (
              <div key={signal.label} className="home-signal">
                <span>{signal.label}</span>
                <strong>{signal.value}</strong>
              </div>
            ))}
          </div>
        </div>

        <div className="home-command-side">
          <div className="chart-header">
            <div>
              <span className="muted-label">Revenue trend</span>
              <strong>$222k</strong>
            </div>
            <span className="tone-pill tone-pill-positive">+9.8% MoM</span>
          </div>
          <Sparkline data={revenueTrend} id="dashboard-replica-revenue" />
          <div className="chart-axis">
            <span>Apr</span>
            <span>Jun</span>
            <span>Aug</span>
            <span>Oct</span>
            <span>Dec</span>
            <span>Mar</span>
          </div>
          <span className="home-inline-note">
            Live desktop app refreshes this view every few minutes.
          </span>
        </div>
      </section>

      <div className="stats-grid stats-grid-tight">
        {dashboardStats.map((item) => (
          <StatCard key={item.label} {...item} />
        ))}
      </div>

      <div className="home-grid-primary">
        <Panel
          title="Operations queue"
          subtitle="Today's approvals, launches, and operator follow-up work."
        >
          <div className="home-split-grid">
            <div className="home-section-block">
              <span className="home-section-label">Today</span>
              <div className="timeline">
                {scheduleItems.map((item) => (
                  <div key={`${item.time}-${item.title}`} className="timeline-item">
                    <span className="timeline-time">{item.time}</span>
                    <div className="timeline-card">
                      <strong>{item.title}</strong>
                      <span>{item.owner}</span>
                    </div>
                    <StatusPill status={item.status} compact />
                  </div>
                ))}
              </div>
            </div>

            <div className="home-section-block">
              <span className="home-section-label">Tasks</span>
              <div className="task-list">
                {taskRows.map((task) => (
                  <div key={task.title} className="task-row">
                    <div className="task-check">
                      <Clock3 size={14} />
                    </div>
                    <div>
                      <strong>{task.title}</strong>
                      <span>
                        {task.assignee} · {task.due}
                      </span>
                    </div>
                    <PriorityBadge value={task.priority} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Panel>

        <Panel
          title="Workspace coverage"
          subtitle="The most active modules across your team right now."
        >
          <div className="home-module-list">
            {homeModuleRows.map((row) => (
              <div key={row.title} className="home-module-row">
                <div>
                  <strong>{row.title}</strong>
                  <span>{row.meta}</span>
                </div>
                <div className="home-row-side">
                  <b>{row.value}</b>
                  <StatusPill status={row.status} compact />
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <div className="three-panel-grid">
        <Panel
          title="Campaign momentum"
          subtitle="Your highest-value outbound plays this week."
          actions={<button className="panel-link">View all</button>}
        >
          <div className="table-list">
            {campaignRows.map((row) => (
              <div key={row.title} className="table-row">
                <div>
                  <strong>{row.title}</strong>
                  <span>{row.audience}</span>
                </div>
                <div>
                  <strong>{row.revenue}</strong>
                  <span>{row.conversion} conversion</span>
                </div>
                <StatusPill status={row.status} />
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Creator focus" subtitle="High-priority accounts with the biggest current impact.">
          <div className="creator-focus-list">
            {creatorRows.slice(0, 4).map((row) => (
              <div key={row.name} className="creator-focus-row">
                <div>
                  <strong>{row.name}</strong>
                  <span>
                    {row.platform} · {row.manager}
                  </span>
                </div>
                <div className="home-row-side">
                  <b>{row.revenue}</b>
                  <StatusPill status={row.status} compact />
                </div>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Automation health" subtitle="Smart message and assistive flows waiting on operators.">
          <div className="home-module-list">
            {automationRows.map((row) => (
              <div key={row.title} className="home-module-row">
                <div>
                  <strong>{row.title}</strong>
                  <span>{row.meta}</span>
                </div>
                <div className="home-row-side">
                  <b>{row.value}</b>
                  <StatusPill status={row.status} compact />
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  )
}

void DashboardReplicaPage

function MessagesPage() {
  const [selectedId, setSelectedId] = useState(conversations[0]?.id ?? '')
  const activeConversation =
    conversations.find((conversation) => conversation.id === selectedId) ?? conversations[0]
  const activeConversationVisual =
    messageConversationVisuals[activeConversation.id] ?? messageConversationVisuals['fan-1']
  const recentMedia = [
    { label: 'Photo set', type: 'Image', price: '$85', icon: messageImageIcon },
    { label: 'Voice tease', type: 'Audio', price: '$45', icon: messageEmojiIcon },
    { label: 'Late-night clip', type: 'Video', price: '$120', icon: messageVideoIcon },
  ]

  return (
    <div className="page-stack">
      <div className="messages-layout">
        <Panel
          title="Inbox"
          subtitle="Priority fans and live conversations."
          className="panel-tall"
          actions={
            <div className="messages-panel-actions">
              <img src={messageToolbarLogo} alt="" className="icon-image icon-image-16" />
              <span className="messages-panel-badge">Sync live</span>
            </div>
          }
        >
          <div className="messages-toolbar-shell">
            <div className="messages-mode-row">
              {messagesPrimaryTabs.map((tab, index) => {
                const active = index === 0

                return (
                  <button
                    key={tab.label}
                    className={active ? 'messages-mode-tab messages-mode-tab-active' : 'messages-mode-tab'}
                  >
                    <img
                      src={active ? tab.activeIcon : tab.icon}
                      alt=""
                      className="icon-image icon-image-20"
                    />
                    <span>{tab.label}</span>
                  </button>
                )
              })}
            </div>

            <label className="messages-search-field" aria-label="Search fans">
              <img src={messageSearchIcon} alt="" className="icon-image icon-image-16" />
              <input defaultValue="" placeholder="Search fans..." />
            </label>

            <div className="messages-filter-row">
              {messagesFilterTabs.map((tab, index) => {
                const active = index === 0

                return (
                  <button
                    key={tab.label}
                    className={
                      active
                        ? 'messages-filter-tab messages-filter-tab-active'
                        : 'messages-filter-tab'
                    }
                  >
                    <img
                      src={active ? tab.activeIcon : tab.icon}
                      alt=""
                      className="icon-image icon-image-16"
                    />
                    <span>{tab.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="conversation-list">
            {conversations.map((conversation) => {
              const visual =
                messageConversationVisuals[conversation.id] ?? messageConversationVisuals['fan-1']

              return (
                <button
                  key={conversation.id}
                  className={
                    conversation.id === activeConversation.id
                      ? 'conversation-card conversation-card-active'
                      : 'conversation-card'
                  }
                  onClick={() => setSelectedId(conversation.id)}
                >
                  <div className="conversation-card-avatar">
                    <img src={visual.avatar} alt="" className="conversation-card-avatar-icon" />
                  </div>

                  <div className="conversation-card-copy">
                    <div className="conversation-card-head">
                      <strong>{conversation.fan}</strong>
                      <span>{conversation.segment}</span>
                    </div>
                    <p className="conversation-card-preview">{conversation.preview}</p>
                    <div className="conversation-card-footer">
                      <span className={`conversation-state-pill ${visual.accentClass}`}>
                        {visual.state}
                      </span>
                      <div className="tag-row">
                        {conversation.tags.slice(0, 2).map((tag) => (
                          <span key={tag} className="tag-pill">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="conversation-card-meta">
                    <span>{conversation.time}</span>
                    {conversation.unread ? <em>{conversation.unread}</em> : null}
                  </div>
                </button>
              )
            })}
          </div>
        </Panel>

        <Panel
          title={activeConversation.fan}
          subtitle={`${activeConversation.segment} · ${activeConversation.lastSeen}`}
          className="panel-tall"
          actions={
            <div className="messages-thread-header-actions">
              <button className="message-icon-button" aria-label="Back">
                <img src={messageBackIcon} alt="" className="icon-image icon-image-16" />
              </button>
              <button className="message-icon-button" aria-label="Add to chat">
                <img src={messageChatAddIcon} alt="" className="icon-image icon-image-16" />
              </button>
              <button className="message-icon-button" aria-label="Close chat">
                <img src={messageChatCloseIcon} alt="" className="icon-image icon-image-16" />
              </button>
            </div>
          }
        >
          <div className="messages-thread-overview">
            <div className="messages-thread-profile">
              <img
                src={activeConversationVisual.avatar}
                alt=""
                className="messages-thread-profile-avatar"
              />
              <div className="messages-thread-profile-copy">
                <strong>{activeConversation.fan}</strong>
                <span>{activeConversation.segment}</span>
              </div>
            </div>

            <div className="messages-thread-overview-metrics">
              <div className="messages-thread-overview-card">
                <span>Spend</span>
                <strong>{activeConversation.orderValue}</strong>
              </div>
              <div className="messages-thread-overview-card">
                <span>Status</span>
                <strong>{activeConversationVisual.state}</strong>
              </div>
              <div className="messages-thread-overview-card">
                <span>Seen</span>
                <strong>{activeConversation.lastSeen}</strong>
              </div>
            </div>
          </div>

          <div className="message-thread">
            {activeConversation.transcript.map((entry, index) => (
              <MessageBubble key={`${entry.time}-${index}`} entry={entry} />
            ))}
          </div>

          <div className="composer-box">
            <div className="composer-tools composer-tools-replica">
              <button className="soft-chip soft-chip-active">
                <img src={messageSendChatIcon} alt="" className="icon-image icon-image-16" />
                Smart reply
              </button>
              <button className="soft-chip">
                <img src={messageSendListIcon} alt="" className="icon-image icon-image-16" />
                Quick list
              </button>
              <button className="soft-chip">
                <img src={messageToolbarCloseIcon} alt="" className="icon-image icon-image-16" />
                Close loop
              </button>
            </div>
            <div className="composer-field">
              <div className="composer-draft">
                <p>
                  I can send you a custom bundle with two unreleased clips and a voice note. Want
                  me to package it for tonight?
                </p>
              </div>

              <div className="composer-bottom-row">
                <div className="composer-inline-tools">
                  <button className="composer-inline-button" aria-label="Image">
                    <img src={messageImageIcon} alt="" className="icon-image icon-image-16" />
                  </button>
                  <button className="composer-inline-button" aria-label="Video">
                    <img src={messageVideoIcon} alt="" className="icon-image icon-image-16" />
                  </button>
                  <button className="composer-inline-button" aria-label="Emoji">
                    <img src={messageEmojiIcon} alt="" className="icon-image icon-image-16" />
                  </button>
                </div>

                <button className="action-button action-button-primary">
                  <img src={messageSendIcon} alt="" className="icon-image icon-image-16" />
                  Send mock reply
                </button>
              </div>
            </div>
          </div>
        </Panel>

        <Panel title="Fan info" subtitle="CRM signals, recent PPV, and automation state." className="panel-tall">
          <div className="message-context-shell">
            <div className="message-context-profile-card">
              <div className="message-context-profile">
                <img
                  src={activeConversationVisual.avatar}
                  alt=""
                  className="message-context-profile-avatar"
                />
                <div className="message-context-profile-copy">
                  <strong>{activeConversation.fan}</strong>
                  <span>{activeConversation.segment}</span>
                </div>
              </div>

              <div className="message-context-metrics">
                <div className="message-context-metric">
                  <span>Lifetime spend</span>
                  <strong>{activeConversation.orderValue}</strong>
                </div>
                <div className="message-context-metric">
                  <span>Intent score</span>
                  <strong>82 / 100</strong>
                </div>
                <div className="message-context-metric">
                  <span>Last active</span>
                  <strong>{activeConversation.lastSeen}</strong>
                </div>
              </div>
            </div>
          </div>

          <div className="stack-card">
            <h3>Recent PPV</h3>
            <div className="message-media-grid">
              {recentMedia.map((item) => (
                <article key={item.label} className="message-media-card">
                  <div className="message-media-icon">
                    <img src={item.icon} alt="" className="icon-image icon-image-16" />
                  </div>
                  <div className="message-media-copy">
                    <strong>{item.label}</strong>
                    <span>{item.type}</span>
                  </div>
                  <b>{item.price}</b>
                </article>
              ))}
            </div>
          </div>

          <div className="stack-card">
            <h3>Automation hooks</h3>
            <div className="switch-list">
              <ToggleRow label="Auto follow-up" enabled />
              <ToggleRow label="AI draft assist" enabled />
              <ToggleRow label="Upsell reminders" enabled={false} />
            </div>
          </div>

          <div className="stack-card">
            <h3>Recommended actions</h3>
            <ul className="plain-list">
              <li>Offer a premium late-night bundle with a voice note upsell.</li>
              <li>Keep the reply window under 5 minutes while the fan is active.</li>
              <li>Tag this chat for VIP follow-up if no purchase lands in 12 hours.</li>
            </ul>
          </div>
        </Panel>
      </div>
    </div>
  )
}

function CreatorsPage() {
  return (
    <div className="page-stack">
      <WorkspaceDenseHeader
        label="Creators"
        title="Creator roster"
        chips={['Roster', 'Assignments', 'Performance']}
        summaryLabel="Active creators"
        summaryValue="8 tracked"
        icon={UsersRound}
      />

      <CompactMetricStrip
        metrics={[
          { label: 'Active creators', value: '8', detail: '2 onboarding, 1 paused' },
          { label: 'Platform mix', value: '3', detail: 'OF, Fansly, MYM' },
          { label: 'Avg reply rate', value: '84%', detail: 'current agency average' },
        ]}
      />

      <div className="two-column-grid two-column-grid-wide">
        <Panel
          title="Creator roster"
          subtitle="Every row is mock data and ready for API binding later."
          actions={<button className="panel-link">Export CSV</button>}
        >
          <div className="table-header">
            <span>Creator</span>
            <span>Platform</span>
            <span>Status</span>
            <span>Manager</span>
            <span>Revenue</span>
            <span>Reply rate</span>
            <span>Fans</span>
          </div>
          {creatorRows.map((row) => (
            <div key={row.name} className="table-grid-row">
              <span className="table-strong">{row.name}</span>
              <span>{row.platform}</span>
              <StatusPill status={row.status} compact />
              <span>{row.manager}</span>
              <span>{row.revenue}</span>
              <span>{row.responseRate}</span>
              <span>{row.activeFans}</span>
            </div>
          ))}
        </Panel>

        <div className="page-stack">
          <Panel title="Assignments desk" subtitle="Manager ownership and creator load split.">
            <div className="module-row-list">
              {creatorAssignmentRows.map((row) => (
                <div key={row.title} className="module-row">
                  <div>
                    <strong>{row.title}</strong>
                    <span>{row.meta}</span>
                  </div>
                  <div className="module-row-side">
                    <b>{row.value}</b>
                    <StatusPill status={row.status} compact />
                  </div>
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="Onboarding queue" subtitle="Creator launch and reactivation follow-up tasks.">
            <div className="task-list">
              {creatorOnboardingRows.map((row) => (
                <div key={row.title} className="task-row">
                  <div className="task-check task-check-pending">
                    <Clock3 size={14} />
                  </div>
                  <div>
                    <strong>{row.title}</strong>
                    <span>{row.meta}</span>
                  </div>
                  <StatusPill status={row.status} compact />
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="Health summary" subtitle="High level agency distribution by state.">
            <div className="insight-list">
              <InsightCard icon={UsersRound} title="Active creators" value="8" helper="2 onboarding" />
              <InsightCard icon={Globe2} title="Platforms" value="3" helper="OF, Fansly, MYM" />
              <InsightCard icon={BarChart3} title="Avg reply rate" value="84%" helper="across managers" />
            </div>
          </Panel>
        </div>
      </div>
    </div>
  )
}

function EmployeesPage() {
  const config = featureModules.employees

  return (
    <div className="page-stack">
      <WorkspaceDenseHeader
        label="Employees"
        title="Employee operations"
        chips={['Roster', 'Shifts', 'Roles']}
        summaryLabel="Coverage"
        summaryValue="92%"
        icon={UsersRound}
      />

      <CompactMetricStrip metrics={config.metrics} />

      <div className="wallet-stage-grid">
        <Panel title="Employee roster" subtitle={config.intro}>
          <div className="feature-list-shell">
            <div className="feature-list-header">
              <span>Employee</span>
              <span>Shift</span>
              <span>Output</span>
              <span>Status</span>
            </div>

            {employeeRosterRows.map((row) => (
              <div key={row.name} className="feature-list-row">
                <div className="feature-list-copy">
                  <strong>{row.name}</strong>
                  <span>{row.role}</span>
                </div>
                <div className="feature-list-copy">
                  <strong>{row.shift}</strong>
                  <span>{row.creators}</span>
                </div>
                <div className="feature-list-value">{row.output}</div>
                <StatusPill status={row.status} compact />
              </div>
            ))}
          </div>
        </Panel>

        <div className="feature-side-stack">
          <Panel title="Shift coverage" subtitle="Creator assignment and role management.">
            <div className="module-row-list">
              {config.controlRows.map((row) => (
                <div key={row.title} className="module-row">
                  <div>
                    <strong>{row.title}</strong>
                    <span>{row.meta}</span>
                  </div>
                  <div className="module-row-side">
                    <b>{row.value}</b>
                    <StatusPill status={row.status} compact />
                  </div>
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="Team notes" subtitle="Operational guidance for shift and access changes.">
            <div className="feature-note-grid">
              {config.notes.map((note, index) => (
                <article key={note} className="feature-note-card">
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <p>{note}</p>
                </article>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  )
}

function CreatorReportsPage() {
  const config = featureModules.creatorReports

  return (
    <div className="page-stack">
      <WorkspaceDenseHeader
        label="Creator reports"
        title="Creator reporting"
        chips={['Overview', 'Performance', 'Earnings']}
        summaryLabel="Export state"
        summaryValue="Ready"
        icon={BarChart3}
      />

      <CompactMetricStrip metrics={config.metrics} />

      <div className="wallet-stage-grid">
        <Panel title="Creator performance" subtitle={config.intro}>
          <div className="table-header">
            <span>Creator</span>
            <span>Platform</span>
            <span>Status</span>
            <span>Manager</span>
            <span>Revenue</span>
            <span>Reply rate</span>
            <span>Fans</span>
          </div>
          {creatorRows.map((row) => (
            <div key={row.name} className="table-grid-row">
              <span className="table-strong">{row.name}</span>
              <span>{row.platform}</span>
              <StatusPill status={row.status} compact />
              <span>{row.manager}</span>
              <span>{row.revenue}</span>
              <span>{row.responseRate}</span>
              <span>{row.activeFans}</span>
            </div>
          ))}
        </Panel>

        <div className="feature-side-stack">
          <Panel title="Report exports" subtitle="Creator export and earnings rollup events.">
            <div className="feature-activity-list">
              {creatorReportExportRows.map((row) => (
                <div key={row.title} className="feature-activity-row">
                  <div className="feature-activity-copy">
                    <strong>{row.title}</strong>
                    <span>{row.meta}</span>
                  </div>
                  <StatusPill status={row.status} compact />
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="Report notes" subtitle="Current creator-report implementation assumptions.">
            <div className="feature-note-grid">
              {config.notes.map((note, index) => (
                <article key={note} className="feature-note-card">
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <p>{note}</p>
                </article>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  )
}

function EmployeeReportsPage() {
  const config = featureModules.employeeReports

  return (
    <div className="page-stack">
      <WorkspaceDenseHeader
        label="Employee reports"
        title="Employee reporting"
        chips={['Overview', 'Performance', 'Compare']}
        summaryLabel="Daily numbers"
        summaryValue="Enabled"
        icon={BarChart3}
      />

      <CompactMetricStrip metrics={config.metrics} />

      <div className="wallet-stage-grid">
        <Panel title="Employee performance" subtitle={config.intro}>
          <div className="feature-list-shell">
            <div className="feature-list-header">
              <span>Employee</span>
              <span>Replies</span>
              <span>Sales</span>
              <span>Status</span>
            </div>

            {employeePerformanceRows.map((row) => (
              <div key={row.name} className="feature-list-row">
                <div className="feature-list-copy">
                  <strong>{row.name}</strong>
                  <span>{row.handleTime} avg handle time</span>
                </div>
                <div className="feature-list-value">{row.replies}</div>
                <div className="feature-list-value">{row.sales}</div>
                <StatusPill status={row.status} compact />
              </div>
            ))}
          </div>
        </Panel>

        <div className="feature-side-stack">
          <Panel title="Reporting controls" subtitle="Compare mode and split reporting state.">
            <div className="module-row-list">
              {config.controlRows.map((row) => (
                <div key={row.title} className="module-row">
                  <div>
                    <strong>{row.title}</strong>
                    <span>{row.meta}</span>
                  </div>
                  <div className="module-row-side">
                    <b>{row.value}</b>
                    <StatusPill status={row.status} compact />
                  </div>
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="Report notes" subtitle="Current employee-report implementation assumptions.">
            <div className="feature-note-grid">
              {config.notes.map((note, index) => (
                <article key={note} className="feature-note-card">
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <p>{note}</p>
                </article>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  )
}

function FansReportsPage() {
  const config = featureModules.fansReports

  return (
    <div className="page-stack">
      <WorkspaceDenseHeader
        label="Fans reports"
        title="Audience reporting"
        chips={['Retention', 'Top fans', 'Traffic']}
        summaryLabel="Retention"
        summaryValue="67%"
        icon={BarChart3}
      />

      <CompactMetricStrip metrics={config.metrics} />

      <div className="wallet-stage-grid">
        <Panel title="Audience cohorts" subtitle={config.intro}>
          <div className="feature-list-shell">
            <div className="feature-list-header">
              <span>Cohort</span>
              <span>Audience</span>
              <span>Spend</span>
              <span>Status</span>
            </div>

            {fansCohortRows.map((row) => (
              <div key={row.cohort} className="feature-list-row">
                <div className="feature-list-copy">
                  <strong>{row.cohort}</strong>
                  <span>{row.retention} retention</span>
                </div>
                <div className="feature-list-copy">
                  <strong>{row.size}</strong>
                  <span>current tracked audience</span>
                </div>
                <div className="feature-list-value">{row.spend}</div>
                <StatusPill status={row.status} compact />
              </div>
            ))}
          </div>
        </Panel>

        <div className="feature-side-stack">
          <Panel title="Audience controls" subtitle="Saved lists, growth views, and cohort exports.">
            <div className="module-row-list">
              {config.controlRows.map((row) => (
                <div key={row.title} className="module-row">
                  <div>
                    <strong>{row.title}</strong>
                    <span>{row.meta}</span>
                  </div>
                  <div className="module-row-side">
                    <b>{row.value}</b>
                    <StatusPill status={row.status} compact />
                  </div>
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="Report notes" subtitle="Current fan-report implementation assumptions.">
            <div className="feature-note-grid">
              {config.notes.map((note, index) => (
                <article key={note} className="feature-note-card">
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <p>{note}</p>
                </article>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  )
}

function MessageDashboardPage() {
  const config = featureModules.messageDashboard

  return (
    <div className="page-stack">
      <WorkspaceDenseHeader
        label="Message dashboard"
        title="Messaging analytics"
        chips={['Direct', 'OF Mass', 'Unsend']}
        summaryLabel="Unsend rate"
        summaryValue="2.1%"
        icon={MessageSquareText}
      />

      <CompactMetricStrip metrics={config.metrics} />

      <div className="wallet-stage-grid">
        <Panel title="Dashboard sections" subtitle={config.intro}>
          <div className="feature-list-shell">
            <div className="feature-list-header">
              <span>Surface</span>
              <span>Volume</span>
              <span>Sales</span>
              <span>Status</span>
            </div>

            {messageDashboardRows.map((row) => (
              <div key={row.surface} className="feature-list-row">
                <div className="feature-list-copy">
                  <strong>{row.surface}</strong>
                  <span>{row.export} export state</span>
                </div>
                <div className="feature-list-value">{row.volume}</div>
                <div className="feature-list-value">{row.sales}</div>
                <StatusPill status={row.status} compact />
              </div>
            ))}
          </div>
        </Panel>

        <div className="feature-side-stack">
          <Panel title="Exports and checks" subtitle="Message dashboard operational state.">
            <div className="module-row-list">
              {config.controlRows.map((row) => (
                <div key={row.title} className="module-row">
                  <div>
                    <strong>{row.title}</strong>
                    <span>{row.meta}</span>
                  </div>
                  <div className="module-row-side">
                    <b>{row.value}</b>
                    <StatusPill status={row.status} compact />
                  </div>
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="Dashboard notes" subtitle="Current message-dashboard implementation assumptions.">
            <div className="feature-note-grid">
              {config.notes.map((note, index) => (
                <article key={note} className="feature-note-card">
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <p>{note}</p>
                </article>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  )
}

function AffiliatesPage() {
  const config = featureModules.affiliates

  return (
    <div className="page-stack">
      <WorkspaceDenseHeader
        label="Affiliates"
        title="Affiliate operations"
        chips={['Invites', 'Partners', 'Billing']}
        summaryLabel="Partner revenue"
        summaryValue="$14.2k"
        icon={Globe2}
      />

      <CompactMetricStrip metrics={config.metrics} />

      <div className="wallet-stage-grid">
        <Panel title="Partner links" subtitle={config.intro}>
          <div className="feature-list-shell">
            <div className="feature-list-header">
              <span>Partner</span>
              <span>Channel</span>
              <span>Revenue</span>
              <span>Status</span>
            </div>

            {affiliatePartnerRows.map((row) => (
              <div key={row.partner} className="feature-list-row">
                <div className="feature-list-copy">
                  <strong>{row.partner}</strong>
                  <span>{row.payout} payout share</span>
                </div>
                <div className="feature-list-copy">
                  <strong>{row.channel}</strong>
                  <span>tracked affiliate distribution</span>
                </div>
                <div className="feature-list-value">{row.revenue}</div>
                <StatusPill status={row.status} compact />
              </div>
            ))}
          </div>
        </Panel>

        <div className="feature-side-stack">
          <Panel title="Affiliate controls" subtitle="Invite links, billing, and partner monitoring.">
            <div className="module-row-list">
              {config.controlRows.map((row) => (
                <div key={row.title} className="module-row">
                  <div>
                    <strong>{row.title}</strong>
                    <span>{row.meta}</span>
                  </div>
                  <div className="module-row-side">
                    <b>{row.value}</b>
                    <StatusPill status={row.status} compact />
                  </div>
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="Affiliate notes" subtitle="Current affiliate implementation assumptions.">
            <div className="feature-note-grid">
              {config.notes.map((note, index) => (
                <article key={note} className="feature-note-card">
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <p>{note}</p>
                </article>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  )
}

function HelpCenterPage() {
  return (
    <div className="page-stack">
      <WorkspaceDenseHeader
        label="Help center"
        title="Support and guidance"
        chips={['Guides', 'Operations', 'Security']}
        summaryLabel="Support status"
        summaryValue="Operational"
        icon={CircleHelp}
      />

      <CompactMetricStrip
        metrics={[
          { label: 'Open guides', value: '28', detail: 'setup and troubleshooting articles' },
          { label: 'Priority tickets', value: '2', detail: 'awaiting operator feedback' },
          { label: 'Avg response', value: '12 min', detail: 'internal support benchmark' },
        ]}
      />

      <div className="three-panel-grid">
        <Panel
          title="Getting started"
          subtitle="The fastest links for onboarding and workspace setup."
          actions={<button className="panel-link">Open docs</button>}
        >
          <div className="table-list">
            <div className="table-row">
              <div>
                <strong>Creator onboarding checklist</strong>
                <span>Payout setup, permissions, and launch steps</span>
              </div>
              <StatusPill status="Ready" />
            </div>
            <div className="table-row">
              <div>
                <strong>Messaging playbook</strong>
                <span>Inbox handling, PPV flow, and smart replies</span>
              </div>
              <StatusPill status="Live" />
            </div>
            <div className="table-row">
              <div>
                <strong>Growth launch guide</strong>
                <span>Campaigns, referral links, and attribution setup</span>
              </div>
              <StatusPill status="Queued" />
            </div>
          </div>
        </Panel>

        <Panel
          title="Support queue"
          subtitle="High-priority requests and escalations."
          actions={<button className="panel-link">Create ticket</button>}
        >
          <div className="home-module-list">
            <div className="home-module-row">
              <div>
                <strong>Wallet release confirmation</strong>
                <span>Finance desk needs destination approval for one creator.</span>
              </div>
              <div className="home-row-side">
                <b>High</b>
                <StatusPill status="Review" compact />
              </div>
            </div>
            <div className="home-module-row">
              <div>
                <strong>AI chatbot fallback tuning</strong>
                <span>Prompt safety thresholds flagged during live chat.</span>
              </div>
              <div className="home-row-side">
                <b>Medium</b>
                <StatusPill status="Active" compact />
              </div>
            </div>
            <div className="home-module-row">
              <div>
                <strong>Creator access reset</strong>
                <span>New device trust request is waiting for confirmation.</span>
              </div>
              <div className="home-row-side">
                <b>Low</b>
                <StatusPill status="Today" compact />
              </div>
            </div>
          </div>
        </Panel>

        <Panel title="Security and status" subtitle="Operational health and policy reminders.">
          <div className="insight-list">
            <InsightCard
              icon={ShieldCheck}
              title="Trusted devices"
              value="14 active"
              helper="2 require review after the latest policy change"
            />
            <InsightCard
              icon={Bell}
              title="System notices"
              value="3 unread"
              helper="Scheduled maintenance and release notes"
            />
            <InsightCard
              icon={Search}
              title="Audit coverage"
              value="98%"
              helper="Most sensitive actions already logged and searchable"
            />
          </div>
        </Panel>
      </div>
    </div>
  )
}

function ContentPage() {
  return (
    <div className="page-stack">
      <WorkspaceDenseHeader
        label="Vault Pro"
        title="Media vault"
        chips={['Collections', 'Scripts', 'Approvals']}
        summaryLabel="Tracked assets"
        summaryValue="101 ready"
        icon={FolderKanban}
      />

      <Panel
        title="Media vault"
        subtitle="Bundles, scripts, voice notes, and AI prompt packs."
        actions={
          <div className="panel-inline-chip">
            <FolderKanban size={14} />
            101 total assets
          </div>
        }
      >
        <div className="content-grid">
          {contentCards.map((card) => (
            <article key={card.title} className="content-card">
              <div className="content-card-art" style={{ background: card.accent }}>
                <span>{card.type}</span>
                <strong>{card.state}</strong>
              </div>
              <div className="content-card-body">
                <h3>{card.title}</h3>
                <p>{card.assets}</p>
                <div className="content-card-footer">
                  <span>{card.updated}</span>
                  <ArrowUpRight size={15} />
                </div>
              </div>
            </article>
          ))}
        </div>
      </Panel>

      <div className="two-column-grid">
        <Panel title="Collection notes" subtitle="Use this area later for connected CMS metadata.">
          <div className="stack-card">
            <h3>Recommended structure</h3>
            <ul className="plain-list">
              <li>Keep vault collections normalized by creator, campaign, and content type.</li>
              <li>Attach tags for upsell stage, content intensity, and approved platform usage.</li>
              <li>Store preview thumbnails separately so this grid stays fast when you wire real media.</li>
            </ul>
          </div>
        </Panel>

        <Panel title="Approval lane" subtitle="Simple frontend-only review board.">
          <div className="task-list">
            <div className="task-row">
              <div className="task-check task-check-pending">
                <Clock3 size={14} />
              </div>
              <div>
                <strong>Late Night Voice Notes</strong>
                <span>Audio bundle pending compliance review</span>
              </div>
              <StatusPill status="Needs review" compact />
            </div>
            <div className="task-row">
              <div className="task-check">
                <Activity size={14} />
              </div>
              <div>
                <strong>VIP Retention Scripts</strong>
                <span>Approved by lead and ready for publishing</span>
              </div>
              <StatusPill status="Ready" compact />
            </div>
          </div>
        </Panel>
      </div>
    </div>
  )
}

function AnalyticsPage() {
  return (
    <div className="page-stack">
      <WorkspaceDenseHeader
        label="Reports"
        title="Performance analytics"
        chips={['Overview', 'Messages', 'Cohorts']}
        summaryLabel="Reporting window"
        summaryValue="Last 30 days"
        icon={BarChart3}
      />

      <CompactMetricStrip
        metrics={[
          { label: 'Outbound efficiency', value: '74%', detail: 'opened after first touch' },
          { label: 'AI assist win rate', value: '19%', detail: 'higher than manual baseline' },
          { label: 'Best cohort', value: 'VIP Dormant', detail: 'strongest reactivation segment' },
        ]}
      />

      <div className="two-column-grid two-column-grid-wide">
        <Panel title="Message dashboard" subtitle="Sent, opened, and converted over the last six days.">
          <div className="analytics-bars">
            {analyticsBars.map((bar) => (
              <div key={bar.label} className="analytics-bar-column">
                <div className="analytics-bar-stack">
                  <div className="analytics-bar analytics-bar-sent" style={{ height: `${bar.sent}%` }} />
                  <div className="analytics-bar analytics-bar-opened" style={{ height: `${bar.opened}%` }} />
                  <div
                    className="analytics-bar analytics-bar-converted"
                    style={{ height: `${bar.converted}%` }}
                  />
                </div>
                <strong>{bar.label}</strong>
                <span>{bar.converted}% CVR</span>
              </div>
            ))}
          </div>
          <div className="legend-row">
            <Legend label="Sent" className="analytics-bar-sent" />
            <Legend label="Opened" className="analytics-bar-opened" />
            <Legend label="Converted" className="analytics-bar-converted" />
          </div>
        </Panel>

        <Panel title="Performance notes" subtitle="Static summary blocks to map to real analytics endpoints.">
          <div className="insight-list">
            <InsightCard icon={Send} title="Outbound efficiency" value="74%" helper="messages opened" />
            <InsightCard icon={Sparkles} title="AI assist win rate" value="19%" helper="higher conversion vs manual" />
            <InsightCard icon={UsersRound} title="Top cohort" value="VIP Dormant" helper="best reactivation segment" />
          </div>
          <div className="stack-card">
            <h3>Takeaways</h3>
            <ul className="plain-list">
              <li>Thursday and Friday are the strongest days for premium bundle upsells.</li>
              <li>Warm leads are converting better when the first follow-up lands within 12 hours.</li>
              <li>AI-assisted replies outperform the baseline most clearly in high-spender segments.</li>
            </ul>
          </div>
        </Panel>
      </div>
    </div>
  )
}

function FeatureWorkspacePage({
  routeKey,
}: {
  routeKey: FeatureRouteKey
}) {
  const config = featureModules[routeKey]
  const preset = moduleVisualPresets[routeKey]
  const detailPreset = featureWorkspaceDetails[routeKey] ?? {
    listHeaders: ['Surface', 'Context', 'Value', 'Status'],
    contextRows: config.queueRows.map((_, index) => ({
      title: preset.label,
      meta: preset.primaryTabs[Math.min(index, preset.primaryTabs.length - 1)] ?? preset.primaryTabs[0],
    })),
    snapshotCards: config.metrics,
    activityTitle: 'Recent activity',
    activityRows: config.controlRows.map((row) => ({
      title: row.title,
      meta: row.meta,
      status: row.status,
    })),
  }

  return (
    <div className="page-stack">
      <WorkspaceDenseHeader
        label={preset.label}
        title={preset.label}
        chips={preset.primaryTabs}
        summaryLabel={preset.summaryLabel}
        summaryValue={preset.summaryValue}
        icon={preset.icon}
      />

      <CompactMetricStrip metrics={config.metrics} />

      <div className="feature-stage-grid">
        <Panel title={config.queueTitle} subtitle={config.intro}>
          <div className="feature-toolbar">
            <label className="feature-search-field" aria-label={preset.searchPlaceholder}>
              <Search size={15} />
              <input defaultValue="" placeholder={preset.searchPlaceholder} />
            </label>

            <div className="feature-filter-row">
              {preset.filters.map((filter, index) => (
                <button
                  key={filter}
                  className={index === 0 ? 'workspace-chip workspace-chip-active' : 'workspace-chip'}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          <div className="feature-snapshot-strip">
            {detailPreset.snapshotCards.map((card) => (
              <article key={card.label} className="feature-snapshot-card">
                <span>{card.label}</span>
                <strong>{card.value}</strong>
                <p>{card.detail}</p>
              </article>
            ))}
          </div>

          {detailPreset.drawerFilters ? (
            <div className="feature-drawer-strip">
              {detailPreset.drawerFilters.map((filter) => (
                <button key={filter} className="feature-drawer-chip">
                  {filter}
                </button>
              ))}
            </div>
          ) : null}

          <div className="feature-list-shell">
            <div className="feature-list-header">
              {detailPreset.listHeaders.map((header) => (
                <span key={header}>{header}</span>
              ))}
            </div>

            {config.queueRows.map((row, index) => {
              const contextRow = detailPreset.contextRows[index] ?? detailPreset.contextRows[0]

              return (
              <div key={row.title} className="feature-list-row">
                <div className="feature-list-copy">
                  <strong>{row.title}</strong>
                  <span>{row.meta}</span>
                </div>
                <div className="feature-list-copy">
                  <strong>{contextRow.title}</strong>
                  <span>{contextRow.meta}</span>
                </div>
                <div className="feature-list-value">{row.value}</div>
                <StatusPill status={row.status} compact />
              </div>
              )
            })}
          </div>
        </Panel>

        <div className="feature-side-stack">
          {detailPreset.inspectorRows ? (
            <Panel title={detailPreset.inspectorTitle ?? 'Inspector'} subtitle="Focused row and filter detail surface.">
              <div className="feature-inspector-list">
                {detailPreset.inspectorRows.map((row) => (
                  <div key={row.label} className="feature-inspector-row">
                    <div className="feature-inspector-copy">
                      <span>{row.label}</span>
                      <strong>{row.value}</strong>
                    </div>
                    <p>{row.detail}</p>
                  </div>
                ))}
              </div>
            </Panel>
          ) : null}

          <Panel title={config.controlTitle} subtitle="Operator controls, system health, and desk actions.">
            <div className="module-row-list">
              {config.controlRows.map((row) => (
                <div key={row.title} className="module-row">
                  <div>
                    <strong>{row.title}</strong>
                    <span>{row.meta}</span>
                  </div>
                  <div className="module-row-side">
                    <b>{row.value}</b>
                    <StatusPill status={row.status} compact />
                  </div>
                </div>
              ))}
            </div>
          </Panel>

          <Panel title={detailPreset.activityTitle} subtitle="Recent changes, launches, and operator events.">
            <div className="feature-activity-list">
              {detailPreset.activityRows.map((row) => (
                <div key={row.title} className="feature-activity-row">
                  <div className="feature-activity-copy">
                    <strong>{row.title}</strong>
                    <span>{row.meta}</span>
                  </div>
                  <StatusPill status={row.status} compact />
                </div>
              ))}
            </div>

            <div className="feature-note-grid">
              {config.notes.map((note, index) => (
                <article key={note} className="feature-note-card">
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <p>{note}</p>
                </article>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  )
}

function WalletPage() {
  const walletStats = useWalletStats()

  return (
    <div className="page-stack">
      <WorkspaceDenseHeader
        label="Wallet"
        title="Payout operations"
        chips={['Payouts', 'Fees', 'Reserves']}
        summaryLabel="Release cycle"
        summaryValue="Friday 17:00"
        icon={Wallet}
      />

      <div className="stats-grid">
        {walletStats.map((item) => (
          <StatCard
            key={item.label}
            label={item.label}
            value={item.value}
            delta={item.change}
            note={item.helper}
            tone={item.tone}
          />
        ))}
      </div>

      <div className="wallet-stage-grid">
        <Panel title="Payout activity" subtitle="Frontend-only table with mock destinations and statuses.">
          <div className="table-header wallet-table-header">
            <span>Date</span>
            <span>Creator</span>
            <span>Destination</span>
            <span>Amount</span>
            <span>Status</span>
          </div>
          {payoutRows.map((row) => (
            <div key={`${row.date}-${row.creator}`} className="table-grid-row wallet-table-row">
              <span>{row.date}</span>
              <span className="table-strong">{row.creator}</span>
              <span>{row.destination}</span>
              <span>{row.amount}</span>
              <StatusPill status={row.status} compact />
            </div>
          ))}

          <div className="wallet-summary-strip">
            {walletReserveBuckets.map((bucket) => (
              <article key={bucket.label} className="wallet-summary-card">
                <span>{bucket.label}</span>
                <strong>{bucket.value}</strong>
                <p>{bucket.detail}</p>
              </article>
            ))}
          </div>
        </Panel>

        <div className="feature-side-stack">
          <Panel title="Release queue" subtitle="Upcoming payout and reserve actions.">
            <div className="wallet-release-list">
              {walletReleaseRows.map((row) => (
                <div key={row.title} className="wallet-release-row">
                  <div className="wallet-release-copy">
                    <strong>{row.title}</strong>
                    <span>{row.meta}</span>
                  </div>
                  <div className="wallet-release-side">
                    <b>{row.value}</b>
                    <StatusPill status={row.status} compact />
                  </div>
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="Payment rails" subtitle="Transfer and provider operations.">
            <div className="wallet-tool-list">
              <ToolCard icon={Landmark} title="Release payouts" helper="Batch creator balances by cycle." />
              <ToolCard
                icon={CreditCard}
                title="Fee breakdown"
                helper="Compare gateways, providers, and transfer costs."
              />
              <ToolCard
                icon={Lock}
                title="Reserve controls"
                helper="Hold partial balances for disputes or chargebacks."
              />
            </div>
          </Panel>

          <Panel title="Finance notes" subtitle="Implementation hints for the future backend hookup.">
            <div className="stack-card">
              <ul className="plain-list">
                <li>Keep payout rows immutable and derive ledger totals from transaction history.</li>
                <li>Model balance states separately: available, pending, reserved, and released.</li>
                <li>Expose transfer provider metadata so the frontend can show ACH, Wise, or crypto destinations cleanly.</li>
              </ul>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  )
}

function SettingsPage() {
  const [values, setValues] = useState<Record<string, string | boolean>>(() =>
    Object.fromEntries(
      settingsGroups.flatMap((group) => group.items.map((item) => [item.key, item.value])),
    ),
  )
  const [activeGroupTitle, setActiveGroupTitle] = useState(settingsGroups[0]?.title ?? '')
  const activeGroup =
    settingsGroups.find((group) => group.title === activeGroupTitle) ?? settingsGroups[0]
  const activeToggleCount = activeGroup.items.filter((item) => item.kind === 'toggle').length

  return (
    <div className="page-stack">
      <WorkspaceDenseHeader
        label="Settings"
        title="Workspace settings"
        chips={['Messaging', 'Operations', 'Security']}
        summaryLabel="Protected by"
        summaryValue="2FA + device rules"
        icon={Settings2}
      />

      <div className="settings-shell">
        <aside className="settings-nav-card">
          <div className="sidebar-section-label">Sections</div>
          <label className="settings-search-field" aria-label="Search settings">
            <Search size={14} />
            <input defaultValue="" placeholder="Search settings..." />
          </label>
          <div className="settings-nav-list">
            {settingsGroups.map((group) => (
              <button
                key={group.title}
                className={
                  group.title === activeGroup.title
                    ? 'settings-nav-item settings-nav-item-active'
                    : 'settings-nav-item'
                }
                onClick={() => setActiveGroupTitle(group.title)}
              >
                <strong>{group.title}</strong>
                <span>{group.items.length} controls</span>
              </button>
            ))}
          </div>
        </aside>

        <div className="settings-main-stack">
          <Panel title={activeGroup.title} subtitle={activeGroup.description}>
            <div className="settings-group">
              {activeGroup.items.map((item) => (
                <SettingField
                  key={item.key}
                  item={item}
                  value={values[item.key]}
                  onChange={(nextValue) =>
                    setValues((current) => ({
                      ...current,
                      [item.key]: nextValue,
                    }))
                  }
                />
              ))}
            </div>
          </Panel>

          <Panel title="Workspace status" subtitle="Quick readout for the selected settings section.">
            <div className="settings-summary-grid">
              <div className="settings-summary-card">
                <span>Controls</span>
                <strong>{activeGroup.items.length}</strong>
                <p>Available in this section</p>
              </div>
              <div className="settings-summary-card">
                <span>Toggles</span>
                <strong>{activeToggleCount}</strong>
                <p>Boolean controls currently exposed</p>
              </div>
              <div className="settings-summary-card">
                <span>Section</span>
                <strong>{activeGroup.title}</strong>
                <p>Focused control surface</p>
              </div>
            </div>
          </Panel>

          <Panel title="Policy activity" subtitle="Recent workspace changes and audit-style events.">
            <div className="settings-activity-list">
              {settingsActivityRows.map((row) => (
                <div key={row.title} className="settings-activity-row">
                  <div className="settings-activity-copy">
                    <strong>{row.title}</strong>
                    <span>{row.meta}</span>
                  </div>
                  <StatusPill status={row.status} compact />
                </div>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  )
}

function LoginPage() {
  return (
    <div className="login-shell">
      <section className="login-marketing">
        <div className="login-marketing-inner">
          <span className="login-tag">Agency workspace</span>
          <h1>Desktop-style creator operations frontend with an Infloww-inspired shell.</h1>
          <p>
            The interface is already structured for dashboards, messaging, CRM, vault content,
            analytics, and wallet workflows. You can connect your backend later without redesigning
            the surface.
          </p>

          <div className="login-feature-list">
            <Feature
              icon={LayoutDashboard}
              title="Dark desktop chrome"
              text="Top window bar, project rail, and dense operator shell."
            />
            <Feature
              icon={MessageSquareText}
              title="Three-column inbox"
              text="Conversation list, transcript area, and CRM insight panel."
            />
            <Feature
              icon={Wallet}
              title="Finance workspace"
              text="Wallet overview, payout states, and balance summaries."
            />
          </div>
        </div>
      </section>

      <section className="login-panel">
        <div className="login-card">
          <BrandLockup light />

          <div className="login-copy">
            <h2>Sign in preview</h2>
            <p>Static form for the frontend clone. No backend is connected yet.</p>
          </div>

          <div className="login-fields">
            <label className="login-field">
              <span>Email</span>
              <input placeholder="agency@workspace.com" />
            </label>
            <label className="login-field">
              <span>Password</span>
              <input placeholder="**********" type="password" />
            </label>
          </div>

          <div className="login-actions">
            <Link className="action-button action-button-primary action-button-full" to="/home">
              <ShieldCheck size={16} />
              Enter workspace
            </Link>
            <div className="login-meta">
              <span>2FA ready</span>
              <span>Desktop shell responsive</span>
              <span>Mock data loaded</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

function StatCard({
  label,
  value,
  delta,
  note,
  tone,
}: {
  label: string
  value: string
  delta: string
  note: string
  tone: Tone
}) {
  return (
    <article className="stat-card">
      <div className="stat-card-head">
        <span>{label}</span>
        <TonePill tone={tone}>{delta}</TonePill>
      </div>
      <strong>{value}</strong>
      <p>{note}</p>
    </article>
  )
}

function Panel({
  title,
  subtitle,
  children,
  actions,
  className,
}: {
  title: string
  subtitle: string
  children: React.ReactNode
  actions?: React.ReactNode
  className?: string
}) {
  return (
    <section className={className ? `panel ${className}` : 'panel'}>
      <div className="panel-header">
        <div>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
        {actions ? <div className="panel-actions">{actions}</div> : null}
      </div>
      {children}
    </section>
  )
}

function MessageBubble({ entry }: { entry: Conversation['transcript'][number] }) {
  const fanMessage = entry.from === 'fan'

  return (
    <div className={fanMessage ? 'message-bubble' : 'message-bubble message-bubble-agent'}>
      <div className="message-author">
        <strong>{fanMessage ? 'Fan' : 'Agent'}</strong>
        <span>{entry.time}</span>
      </div>
      <p>{entry.text}</p>
    </div>
  )
}

function StatusPill({ status, compact = false }: { status: string; compact?: boolean }) {
  const normalized = status.toLowerCase().replace(/\s+/g, '-')
  const className = compact
    ? `status-pill status-pill-${normalized} status-pill-compact`
    : `status-pill status-pill-${normalized}`

  return <span className={className}>{status}</span>
}

function PriorityBadge({ value }: { value: string }) {
  return <span className={`priority-badge priority-badge-${value.toLowerCase()}`}>{value}</span>
}

function InsightCard({
  icon: Icon,
  title,
  value,
  helper,
}: {
  icon: LucideIcon
  title: string
  value: string
  helper: string
}) {
  return (
    <article className="insight-card">
      <div className="insight-card-icon">
        <Icon size={18} />
      </div>
      <div>
        <strong>{title}</strong>
        <b>{value}</b>
        <span>{helper}</span>
      </div>
    </article>
  )
}

function ToggleRow({ label, enabled }: { label: string; enabled: boolean }) {
  return (
    <div className="toggle-row">
      <span>{label}</span>
      <button className={enabled ? 'toggle toggle-enabled' : 'toggle'} aria-pressed={enabled}>
        <span />
      </button>
    </div>
  )
}

function SettingField({
  item,
  value,
  onChange,
}: {
  item: SettingsItem
  value: string | boolean
  onChange: (nextValue: string | boolean) => void
}) {
  return (
    <div className="setting-field">
      <div className="setting-copy">
        <strong>{item.label}</strong>
        <p>{item.description}</p>
      </div>
      <div className="setting-control">
        {item.kind === 'toggle' ? (
          <button
            className={value === true ? 'toggle toggle-enabled' : 'toggle'}
            onClick={() => onChange(value !== true)}
            aria-pressed={value === true}
          >
            <span />
          </button>
        ) : null}

        {item.kind === 'select' ? (
          <label className="select-field">
            <select value={String(value)} onChange={(event) => onChange(event.target.value)}>
              {item.options?.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <ChevronDown size={14} />
          </label>
        ) : null}

        {item.kind === 'text' ? (
          <input
            className="text-field"
            value={String(value)}
            onChange={(event) => onChange(event.target.value)}
          />
        ) : null}
      </div>
    </div>
  )
}

function TonePill({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return <span className={`tone-pill tone-pill-${tone}`}>{children}</span>
}

function Legend({ label, className }: { label: string; className: string }) {
  return (
    <span className="legend-pill">
      <i className={`legend-dot ${className}`} />
      {label}
    </span>
  )
}

function ToolCard({
  icon: Icon,
  title,
  helper,
}: {
  icon: LucideIcon
  title: string
  helper: string
}) {
  return (
    <div className="tool-card">
      <div className="tool-card-icon">
        <Icon size={18} />
      </div>
      <div>
        <strong>{title}</strong>
        <span>{helper}</span>
      </div>
    </div>
  )
}

function Feature({
  icon: Icon,
  title,
  text,
}: {
  icon: LucideIcon
  title: string
  text: string
}) {
  return (
    <article className="login-feature">
      <div className="login-feature-icon">
        <Icon size={18} />
      </div>
      <div>
        <strong>{title}</strong>
        <p>{text}</p>
      </div>
    </article>
  )
}

function Sparkline({ data, id }: { data: number[]; id: string }) {
  const width = 520
  const height = 180
  const padding = 16
  const max = Math.max(...data)
  const min = Math.min(...data)
  const range = max - min || 1

  const points = useMemo(
    () =>
      data
        .map((value, index) => {
          const x = padding + (index * (width - padding * 2)) / (data.length - 1)
          const y = height - padding - ((value - min) / range) * (height - padding * 2)
          return `${x},${y}`
        })
        .join(' '),
    [data, height, min, padding, range, width],
  )

  const areaPoints = `${padding},${height - padding} ${points} ${width - padding},${height - padding}`

  return (
    <svg className="sparkline" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Trend chart">
      <defs>
        <linearGradient id={id} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="rgba(52,103,255,0.34)" />
          <stop offset="100%" stopColor="rgba(52,103,255,0.03)" />
        </linearGradient>
      </defs>
      <polygon points={areaPoints} fill={`url(#${id})`} />
      <polyline points={points} fill="none" stroke="#3467ff" strokeWidth="4" strokeLinecap="round" />
      {data.map((value, index) => {
        const x = padding + (index * (width - padding * 2)) / (data.length - 1)
        const y = height - padding - ((value - min) / range) * (height - padding * 2)

        return (
          <circle
            key={`${value}-${index}`}
            cx={x}
            cy={y}
            r="4.5"
            fill="#ffffff"
            stroke="#3467ff"
            strokeWidth="3"
          />
        )
      })}
    </svg>
  )
}

function useWalletStats() {
  return useMemo<WalletStat[]>(
    () => [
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
        helper: 'gateway and transfer costs',
        tone: 'neutral',
      },
      {
        label: 'Chargebacks',
        value: '$1,140',
        change: '0.28%',
        helper: 'share of gross revenue',
        tone: 'neutral',
      },
    ],
    [],
  )
}

export default App
