'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { useResources } from '@/hooks/data/useResources';
import styles from './topics-workspace.module.css';
import WorkspaceSidebar from './WorkspaceSidebar';
import WorkspaceMain from './WorkspaceMain';
import QuestionDock from './QuestionDock';
import QuestionRail from './QuestionRail';
import ResourcePicker from './ResourcePicker';
import MobileViewToggle, { type MobileView } from './MobileViewToggle';
import { ResourceSkeleton } from './WorkspaceSkeletons';
import { useWorkspace } from './useWorkspace';
import { useQuestionResourceSelection } from './useQuestionResourceSelection';

interface DomainWorkspaceProps {
  domain: string;
}

const MIN_RAIL_WIDTH = 260;
const MAX_RAIL_WIDTH = 620;
const FALLBACK_SIDEBAR_WIDTH = 260;
// v3: earlier defaults were auto-persisted; ignore them so the rail follows
// the sidebar width until the user explicitly resizes it.
const RAIL_STORAGE_KEY = 'workspace_rail_width_v3';

export default function DomainWorkspace({ domain }: DomainWorkspaceProps) {
  const workspace = useWorkspace(domain);
  const questionId = workspace.selectedQuestion?.id ?? null;

  // null means "follow the sidebar width"; only an explicit resize overrides it.
  const [railWidth, setRailWidth] = useState<number | null>(null);
  const [defaultRailWidth, setDefaultRailWidth] = useState(FALLBACK_SIDEBAR_WIDTH);
  const [railHydrated, setRailHydrated] = useState(false);
  const [isDraggingRail, setIsDraggingRail] = useState(false);
  const [mobileView, setMobileView] = useState<MobileView>('resource');
  const [resourcesExpanded, setResourcesExpanded] = useState(false);
  const workspaceRef = useRef<HTMLDivElement>(null);
  const railSlotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const declaredWidth = parseFloat(
      getComputedStyle(workspaceRef.current!).getPropertyValue('--sidebar-width')
    );
    if (Number.isFinite(declaredWidth)) setDefaultRailWidth(declaredWidth);

    const stored = Number(localStorage.getItem(RAIL_STORAGE_KEY));
    if (Number.isFinite(stored) && stored >= MIN_RAIL_WIDTH && stored <= MAX_RAIL_WIDTH) {
      setRailWidth(stored);
    }
    setRailHydrated(true);
  }, []);

  useEffect(() => {
    if (!railHydrated) return;
    if (railWidth === null) localStorage.removeItem(RAIL_STORAGE_KEY);
    else localStorage.setItem(RAIL_STORAGE_KEY, String(railWidth));
  }, [railWidth, railHydrated]);

  const effectiveRailWidth = railWidth ?? defaultRailWidth;

  const clampRailWidth = useCallback((width: number) => {
    // Leave room for the sidebar, grid gaps and a usable main pane.
    const upperBound = Math.max(
      MIN_RAIL_WIDTH,
      Math.min(MAX_RAIL_WIDTH, window.innerWidth - 360 - 300)
    );
    return Math.max(MIN_RAIL_WIDTH, Math.min(Math.round(width), upperBound));
  }, []);

  useEffect(() => {
    const clampForViewport = () => {
      if (!window.matchMedia('(min-width: 1024px)').matches) return;
      setRailWidth((width) => (width === null ? null : clampRailWidth(width)));
    };
    window.addEventListener('resize', clampForViewport);
    return () => window.removeEventListener('resize', clampForViewport);
  }, [clampRailWidth]);

  const handleRailPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (window.matchMedia('(max-width: 1023px)').matches) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDraggingRail(true);
    event.preventDefault();
  };

  const handleRailPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const rightEdge = railSlotRef.current?.getBoundingClientRect().right ?? window.innerWidth;
    setRailWidth(clampRailWidth(rightEdge - event.clientX));
  };

  const handleRailPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setIsDraggingRail(false);
  };

  const handleRailKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 48 : 16;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setRailWidth((width) => clampRailWidth((width ?? defaultRailWidth) + step));
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      setRailWidth((width) => clampRailWidth((width ?? defaultRailWidth) - step));
    } else if (event.key === 'Home') {
      event.preventDefault();
      setRailWidth(null);
    }
  };

  const resources = useResources({ questionId });

  const resourceSelection = useQuestionResourceSelection(
    resources.resources,
    questionId
  );

  useEffect(() => {
    setResourcesExpanded(false);
  }, [questionId]);

  useEffect(() => {
    if (!resourcesExpanded) return;

    // Collapse when a pointer presses anywhere outside either picker instance.
    // The desktop and mobile pickers are both mounted, so match on any of them.
    const handlePointerDown = (event: globalThis.PointerEvent) => {
      const target = event.target;
      if (target instanceof Element && target.closest('[data-resource-picker]')) return;
      setResourcesExpanded(false);
    };

    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [resourcesExpanded]);

  useEffect(() => {
    const shell = document.querySelector('.topics-surface');
    const scroller = Array.from(shell?.children ?? []).find((element) =>
      element.classList.contains('paper-scroll')
    );
    scroller?.scrollTo({ top: 0, behavior: 'auto' });
  }, [workspace.activeSectionId, workspace.activeTopicId]);

  const resourcePickerProps = {
    tabs: resourceSelection.tabs,
    activeType: resourceSelection.activeType,
    selectedResourceId: resourceSelection.selectedResourceId,
    loading: resources.loading,
    error: resources.error,
    expanded: resourcesExpanded,
    onToggleExpanded: () => setResourcesExpanded((value) => !value),
    onSelectType: resourceSelection.setType,
    onSelectResource: resourceSelection.selectResource,
    onRetry: resources.refetch,
  };

  return (
    <div
      ref={workspaceRef}
      className={styles.workspace}
      data-mobile-view={mobileView}
      style={
        railWidth === null
          ? undefined
          : ({ '--rail-width': `${railWidth}px` } as CSSProperties)
      }
    >
      <WorkspaceSidebar
        domain={domain}
        sections={workspace.sections}
        activeSectionId={workspace.activeSectionId}
        topics={workspace.topics}
        activeTopicId={workspace.activeTopicId}
        sectionsLoading={workspace.sectionsLoading}
        topicsLoading={workspace.topicsLoading}
        sectionsError={workspace.sectionsError}
        topicsError={workspace.topicsError}
        onSelectSection={workspace.selectSection}
        onSelectTopic={workspace.selectTopic}
        retrySections={workspace.retrySections}
        retryTopics={workspace.retryTopics}
        className={styles.sidebar ?? undefined}
      />

      <div className={`${styles.viewTabs} lg:hidden`}>
        <MobileViewToggle value={mobileView} onChange={setMobileView} />
      </div>

      <div className={styles.main}>
        <WorkspaceMain
          workspace={workspace}
          resources={resources}
          resourceSelection={resourceSelection}
          resourceFooter={
            workspace.selectedQuestion ? (
              <ResourcePicker {...resourcePickerProps} embedded />
            ) : undefined
          }
          resourceFooterExpanded={resourcesExpanded}
        />
      </div>

      <div className={styles.questionDock}>
        <QuestionDock workspace={workspace} />
      </div>

      <div ref={railSlotRef} className={styles.railSlot}>
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize answer panel"
          aria-valuenow={effectiveRailWidth}
          aria-valuemin={MIN_RAIL_WIDTH}
          aria-valuemax={MAX_RAIL_WIDTH}
          tabIndex={0}
          data-dragging={isDraggingRail}
          className={styles.railResizeHandle}
          onPointerDown={handleRailPointerDown}
          onPointerMove={handleRailPointerMove}
          onPointerUp={handleRailPointerUp}
          onPointerCancel={handleRailPointerUp}
          onKeyDown={handleRailKeyDown}
          onDoubleClick={() => setRailWidth(null)}
        />

        <div className={styles.answerSlot}>
          <QuestionRail workspace={workspace} />
        </div>

        <div className={styles.resourceDock}>
          {workspace.selectedQuestion ? (
            <ResourcePicker {...resourcePickerProps} />
          ) : (
            <ResourceSkeleton loading={workspace.topicLoading || resources.loading} />
          )}
        </div>
      </div>
    </div>
  );
}
