'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  TYPE_DISPLAY_INFO,
  TYPE_DISPLAY_ORDER,
  type Resource,
} from '@/types/resources.types';

export interface ResourceTab {
  type: string;
  title: string;
  Icon: React.ElementType | null;
  resources: Resource[];
}

export interface ResourceSelection {
  tabs: ResourceTab[];
  activeType: string | null;
  activeTab: ResourceTab | null;
  primaryResource: Resource | null;
  selectedResourceId: number | null;
  setType: (type: string) => void;
  selectResource: (resource: Resource) => void;
}

export function useQuestionResourceSelection(
  resources: Resource[],
  questionId: number | null
): ResourceSelection {
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [selectedResourceId, setSelectedResourceId] = useState<number | null>(null);

  useEffect(() => {
    setSelectedType(null);
    setSelectedResourceId(null);
  }, [questionId]);

  const tabs = useMemo(() => {
    return TYPE_DISPLAY_ORDER.flatMap((type) => {
      const resourcesForType = resources.filter((resource) => resource.type === type);
      if (resourcesForType.length === 0) return [];
      const info = TYPE_DISPLAY_INFO[type];
      return [
        {
          type,
          title: info?.title ?? 'Resources',
          Icon: info?.Icon ?? null,
          resources: resourcesForType,
        },
      ];
    });
  }, [resources]);

  const activeType =
    selectedType && tabs.some((tab) => tab.type === selectedType)
      ? selectedType
      : tabs[0]?.type ?? null;

  const activeTab = tabs.find((tab) => tab.type === activeType) ?? null;

  const selectedResource =
    selectedResourceId === null
      ? null
      : resources.find((resource) => resource.id === selectedResourceId) ?? null;

  const primaryResource =
    selectedResource && (!selectedType || selectedResource.type === activeType)
      ? selectedResource
      : activeTab?.resources[0] ?? null;

  const setType = (type: string) => {
    setSelectedType(type);
    setSelectedResourceId(null);
  };

  const selectResource = (resource: Resource) => {
    setSelectedType(resource.type);
    setSelectedResourceId(resource.id);
  };

  return {
    tabs,
    activeType,
    activeTab,
    primaryResource,
    selectedResourceId,
    setType,
    selectResource,
  };
}
