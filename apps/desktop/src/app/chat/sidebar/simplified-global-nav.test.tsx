import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter, useNavigate } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { connectionsCopy } from '@/app/capabilities/connectors/redesign/connections-copy'
import { group, split } from '@/components/pane-shell/tree/model'
import { $layoutTree, noteActiveTreeGroup } from '@/components/pane-shell/tree/store'
import { RootTooltipProvider } from '@/components/ui/tooltip'
import type { CronJob } from '@/hermes'
import { en } from '@/i18n/en'
import { $cronJobs } from '@/store/cron'
import {
  $globalNavCollapsed,
  $globalNavDragWidth,
  $globalNavWidth,
  clampGlobalNavWidth,
  GLOBAL_NAV_DEFAULT_WIDTH,
  GLOBAL_NAV_MAX_WIDTH,
  setGlobalNavWidth
} from '@/store/global-nav'
import { $sidebarOpen, setSidebarOpen } from '@/store/layout'
import { $selectedStoredSessionId } from '@/store/session'

import { usePageSidebarOpen } from '../../overlays/page-sidebar'
import { $widthClass } from '../../redesign/breakpoints'
import { sessionRoute } from '../../routes'
import { $routineSelection, selectRoutine } from '../../routines/routines-store'

import { SimplifiedGlobalNav } from './simplified-global-nav'
const CONNECTIONS = connectionsCopy('en').page.title

afterEach(() => {
  cleanup()
  document.documentElement.removeAttribute('data-renderer-animations-paused')
  $layoutTree.set(null)
  noteActiveTreeGroup(null)
  $selectedStoredSessionId.set(null)
  $globalNavDragWidth.set(null)
  $globalNavCollapsed.set(false)
  $globalNavWidth.set(GLOBAL_NAV_DEFAULT_WIDTH)
  $cronJobs.set([])
  selectRoutine(null)
})

/** A page that owns a sidebar panel (Agents, Schedules, Settings) is on screen. */
function PanelPage() {
  usePageSidebarOpen()

  return null
}

function mount(route = '/', page?: ReactNode) {
  const navigate = vi.fn()
  render(
    <MemoryRouter initialEntries={[route]}>
      <RootTooltipProvider>
        <SimplifiedGlobalNav onNavigate={navigate} />
        {page}
      </RootTooltipProvider>
    </MemoryRouter>
  )

  return navigate
}

it.each([
  [en.profiles.title, '/profiles'],
  [CONNECTIONS, '/connections'],
  ['Hermes Market', '/capabilities'],
  [en.simplifiedAgents.library, '/artifacts'],
  [en.cron.title, '/cron']
])('opens %s using its existing destination', (label, route) => {
  const navigate = mount()
  fireEvent.click(screen.getByRole('button', { name: label }))
  expect(navigate).toHaveBeenCalledWith(expect.objectContaining({ route }))
})

it('lands Routines on its list, even when a routine is open on Routines already', () => {
  selectRoutine({ id: 'job-brief', profile: 'default' })
  const navigate = mount('/cron')

  fireEvent.click(screen.getByRole('button', { name: en.cron.title }))

  expect(navigate).toHaveBeenCalledWith(expect.objectContaining({ route: '/cron' }))
  expect($routineSelection.get()).toBeNull()
})

it('keeps the six redesign destinations in order, each with its own glyph', () => {
  mount('/')

  const core = screen.getByRole('navigation').querySelector('[data-slot="rail-core"]') as HTMLElement
  const buttons = within(core).getAllByRole('button')
  expect(buttons.map(button => button.getAttribute('aria-label'))).toEqual([
    en.simplifiedAgents.chats,
    en.profiles.title,
    CONNECTIONS,
    'Hermes Market',
    en.simplifiedAgents.library,
    en.cron.title
  ])
  const glyphs = buttons.map(button => button.querySelector('svg path')?.getAttribute('d'))
  expect(glyphs.every(Boolean)).toBe(true)
  expect(new Set(glyphs).size).toBe(glyphs.length)
})

it.each(['skills', 'plugins'])(
  'keeps Hermes Market active for its %s tab without a dropdown',
  tab => {
    const navigate = mount(`/capabilities?tab=${tab}`)
    const button = screen.getByRole('button', { name: 'Hermes Market' })
    expect(button.getAttribute('aria-current')).toBe('page')
    expect(screen.queryByRole('button', { name: 'Skills' })).toBeNull()
    fireEvent.click(button)
    expect(navigate).toHaveBeenCalledWith(expect.objectContaining({ route: '/capabilities' }))
    expect(screen.queryByRole('menu')).toBeNull()
  }
)

it.each(['connectors', 'messaging'])('keeps Connections active for its %s tab', tab => {
  const navigate = mount(`/connections?tab=${tab}`)
  const button = screen.getByRole('button', { name: CONNECTIONS })
  expect(button.getAttribute('aria-current')).toBe('page')
  expect(screen.getByRole('button', { name: 'Hermes Market' }).hasAttribute('aria-current')).toBe(false)
  fireEvent.click(button)
  expect(navigate).toHaveBeenCalledWith(expect.objectContaining({ route: '/connections' }))
})

it.each([
  ['/settings?agentProfile=research&panel=settings&tab=config:model', en.profiles.title],
  ['/settings?tab=config:appearance', 'Settings']
])('marks the owning rail destination on %s', (route, label) => {
  mount(route)
  expect(screen.getByRole('button', { current: 'page' }).getAttribute('aria-label')).toBe(label)
})

it('opens the Settings popover menu with sections, Agent settings and Documentation (HADESK-265)', () => {
  render(
    <MemoryRouter initialEntries={['/']}>
      <RootTooltipProvider>
        <SimplifiedGlobalNav onNavigate={vi.fn()} />
      </RootTooltipProvider>
    </MemoryRouter>
  )
  fireEvent.click(screen.getByRole('button', { name: 'Settings' }))
  const menu = screen.getByRole('menu', { name: 'Settings' })
  expect(within(menu).getByRole('menuitem', { name: /Account & Plan/i })).toBeTruthy()
  expect(within(menu).getByRole('menuitem', { name: /Agent settings/i })).toBeTruthy()
  expect(within(menu).getByRole('menuitem', { name: /System/i })).toBeTruthy()
  expect(within(menu).getByRole('menuitem', { name: /Documentation/i })).toBeTruthy()

  // HADESK-388: System is a Settings page now — the menu no longer swaps in a status popover.
  fireEvent.click(within(menu).getByRole('menuitem', { name: /System/i }))
  expect(screen.queryByText('System status body')).toBeNull()
})

it('stays an icon strip: no brand, no search button, no resize handle, and `[` does nothing', () => {
  mount('/')
  const nav = screen.getByRole('navigation')
  expect(nav.getAttribute('data-collapsed')).toBe('true')
  expect(nav.style.width).toBe('80px')
  expect(screen.queryByText('Hermes Agent')).toBeNull()
  expect(screen.queryByRole('button', { name: en.titlebar.search })).toBeNull()
  expect(screen.queryByRole('separator', { name: /sidebar/ })).toBeNull()

  fireEvent.keyDown(window, { key: '[' })
  expect(nav.getAttribute('data-collapsed')).toBe('true')
  expect(nav.style.width).toBe('80px')
})

it('follows the focused chat tile instead of the workspace page underneath it', () => {
  $layoutTree.set(
    split('row', [
      group(['workspace'], { id: 'workspace-group' }),
      group(['session-tile:chat-one'], { id: 'chat-group' })
    ])
  )
  noteActiveTreeGroup('workspace-group')
  mount('/capabilities?tab=skills')
  const capabilities = screen.getByRole('button', { name: 'Hermes Market' })
  const chats = screen.getByRole('button', { name: 'Chats' })
  expect(capabilities.getAttribute('aria-current')).toBe('page')
  act(() => noteActiveTreeGroup('chat-group'))
  expect(chats.getAttribute('aria-current')).toBe('page')
  expect(capabilities.hasAttribute('aria-current')).toBe(false)
  act(() => noteActiveTreeGroup('workspace-group'))
  expect(capabilities.getAttribute('aria-current')).toBe('page')
  expect(chats.hasAttribute('aria-current')).toBe(false)
})

it('leaves an overlay for the chat from Chats while a chat tile has focus', () => {
  $selectedStoredSessionId.set('main-chat')
  $layoutTree.set(
    split('row', [
      group(['workspace'], { id: 'workspace-group' }),
      group(['session-tile:chat-one'], { id: 'chat-group' })
    ])
  )
  noteActiveTreeGroup('chat-group')
  const navigate = mount('/settings?tab=config:appearance')
  const chats = screen.getByRole('button', { name: 'Chats' })

  expect(screen.getByRole('button', { current: 'page' }).getAttribute('aria-label')).toBe('Settings')
  fireEvent.click(chats)
  // Back to the layout under Settings: the main chat's route, with the tile still beside it.
  expect(navigate).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ route: sessionRoute('main-chat') }))
})

describe('the open destination folds its own panel (Figma 1054:20985 / 1054:21668)', () => {
  afterEach(() => {
    act(() => setSidebarOpen(true))
    $widthClass.set('wide')
  })

  async function tooltipOf(button: HTMLElement) {
    fireEvent.pointerMove(button, { pointerType: 'mouse' })

    return (await screen.findByRole('tooltip')).textContent
  }

  it('hides and shows the chat sidebar from the open Chats button, which stays the open destination', async () => {
    $widthClass.set('wide')
    $globalNavCollapsed.set(true)
    const navigate = mount('/')
    const chats = screen.getByRole('button', { name: 'Chats' })

    expect(chats.getAttribute('aria-expanded')).toBe('true')
    expect(await tooltipOf(chats)).toContain(en.simplifiedAgents.hideChats)

    fireEvent.click(chats)
    expect($sidebarOpen.get()).toBe(false)
    expect(chats.getAttribute('aria-expanded')).toBe('false')
    expect(chats.getAttribute('aria-current')).toBe('page')
    expect(navigate).not.toHaveBeenCalled()

    fireEvent.click(chats)
    expect($sidebarOpen.get()).toBe(true)
    expect(navigate).not.toHaveBeenCalled()
  })

  it('names the hidden sidebar "Show chats" in collapsed icon mode', async () => {
    $widthClass.set('wide')
    $globalNavCollapsed.set(true)
    act(() => setSidebarOpen(false))
    mount('/')

    expect(await tooltipOf(screen.getByRole('button', { name: 'Chats' }))).toContain(en.simplifiedAgents.showChats)
  })

  /** The rail with real routing: a pick lands on its route, as in the app. */
  function mountRouted(route = '/') {
    function Routed() {
      const go = useNavigate()

      return <SimplifiedGlobalNav onNavigate={item => item.route && go(item.route)} />
    }

    render(
      <MemoryRouter initialEntries={[route]}>
        <RootTooltipProvider>
          <Routed />
        </RootTooltipProvider>
      </MemoryRouter>
    )
  }

  it.each([
    en.simplifiedAgents.library,
    en.profiles.title,
    CONNECTIONS,
    'Hermes Market',
    en.cron.title
  ])('keeps a hidden chat list hidden after a trip to %s and back', label => {
    $widthClass.set('wide')
    mountRouted('/')
    const chats = screen.getByRole('button', { name: 'Chats' })

    fireEvent.click(chats)
    expect($sidebarOpen.get()).toBe(false)

    fireEvent.click(screen.getByRole('button', { name: label }))
    expect(screen.getByRole('button', { name: label }).getAttribute('aria-current')).toBe('page')
    fireEvent.click(chats)

    expect(chats.getAttribute('aria-current')).toBe('page')
    expect($sidebarOpen.get()).toBe(false)
    expect(chats.getAttribute('aria-expanded')).toBe('false')
  })

  it.each([
    ['hidden', false],
    ['shown', true]
  ])('returns from Settings to the chats with the list still %s', (_state, open) => {
    $widthClass.set('wide')
    act(() => setSidebarOpen(open))
    mountRouted('/settings?tab=config:appearance')
    const chats = screen.getByRole('button', { name: 'Chats' })

    fireEvent.click(chats)

    expect(chats.getAttribute('aria-current')).toBe('page')
    expect($sidebarOpen.get()).toBe(open)
    expect(chats.getAttribute('aria-expanded')).toBe(String(open))
  })

  it('keeps a shown chat list shown after a trip to Library and back', () => {
    $widthClass.set('wide')
    mountRouted('/')
    const chats = screen.getByRole('button', { name: 'Chats' })

    fireEvent.click(screen.getByRole('button', { name: en.simplifiedAgents.library }))
    fireEvent.click(chats)

    expect($sidebarOpen.get()).toBe(true)
    expect(chats.getAttribute('aria-expanded')).toBe('true')
  })

  it('leaves a folded sidebar alone when the pick has no panel', () => {
    $widthClass.set('wide')
    act(() => setSidebarOpen(false))
    const navigate = mount('/')

    fireEvent.click(screen.getByRole('button', { name: 'Library' }))
    expect(navigate).toHaveBeenCalledWith(expect.objectContaining({ route: '/artifacts' }))
    expect($sidebarOpen.get()).toBe(false)
  })

  it('re-picks non-chat destinations directly without a page panel (HADESK-265)', () => {
    $widthClass.set('wide')
    const navigate = mount('/capabilities', <PanelPage />)
    const capabilities = screen.getByRole('button', { name: 'Hermes Market' })

    expect(capabilities.hasAttribute('aria-expanded')).toBe(false)
    fireEvent.click(capabilities)
    expect(navigate).toHaveBeenCalledWith(expect.objectContaining({ route: '/capabilities' }))
  })
})

const failingRoutine = {
  deliver: 'local',
  enabled: true,
  failure_streak: 1,
  id: 'job-flights',
  last_error: 'RuntimeError: The request timed out. Retry later.',
  latest_execution: { id: 'e1', status: 'failed' },
  name: 'Flight price monitor',
  next_run_at: '2099-01-01T07:00:00Z',
  profile: 'ops',
  prompt: 'Brief me',
  schedule: { expr: '0 7 * * *', kind: 'cron' },
  state: 'scheduled'
} as CronJob

describe('the icon strip (HADESK-326)', () => {
  it('anchors the Routines alert dot to the icon box at every width', () => {
    $cronJobs.set([failingRoutine])
    mount('/')
    const icon = screen.getByRole('button', { name: en.cron.title }).querySelector('.portal-nav-row-icon') as HTMLElement
    const dot = icon.querySelector('[data-slot="rail-alert"]') as HTMLElement

    expect(dot).toBeTruthy()
    expect(screen.getByRole('button', { name: en.cron.title }).getAttribute('aria-description')).toContain('routine')

    act(() => $globalNavDragWidth.set(160))
    expect(icon.querySelector('[data-slot="rail-alert"]')).toBe(dot)
    act(() => $globalNavDragWidth.set(240))
    expect(icon.querySelector('[data-slot="rail-alert"]')).toBe(dot)
  })

  it('offers the Settings tooltip when compact collapses the rail', async () => {
    $widthClass.set('compact')
    mount('/')
    const settings = screen.getByRole('button', { name: en.commandCenter.settings })

    fireEvent.pointerMove(settings, { pointerType: 'mouse' })
    expect((await screen.findByRole('tooltip')).textContent).toContain(en.commandCenter.settings)

    act(() => $widthClass.set('wide'))
  })

  it('clamps any persisted wider width to the 240px maximum', () => {
    setGlobalNavWidth(GLOBAL_NAV_MAX_WIDTH + 80)
    expect($globalNavWidth.get()).toBe(GLOBAL_NAV_MAX_WIDTH)
    expect(clampGlobalNavWidth(GLOBAL_NAV_MAX_WIDTH + 80)).toBe(GLOBAL_NAV_MAX_WIDTH)
  })

})
